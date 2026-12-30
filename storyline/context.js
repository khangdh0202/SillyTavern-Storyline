/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
import { chat, max_context, getMaxPromptTokens } from '../../../../../script.js';
import { IGNORE_SYMBOL } from '../../../../../scripts/constants.js';
import {
    DEFAULT_STORYTELLER_PROMPT,
    DEFAULT_OUTPUT_REMINDER,
    DEFAULT_FUNCTIONS_REMINDER,
    PERSPECTIVE_INSTRUCTIONS,
    CONTINUE_INSTRUCTION,
    IMPERSONATE_INSTRUCTION,
    CHARS_PER_TOKEN,
    LOREBOOK_SCAN_MESSAGES,
} from './constants.js';
import { dropLegacyDefault } from './legacy-prompts.js';
import { getStoryline } from './storage.js';
import { readChatState, getChatSettings } from './chat.js';
import { selectRelevantCharacters, getCardText, getCardBookEntries, truncateToTokenBudget, estimateTokens } from './characters.js';
import { getUsableFunctionsForChat, getEffectiveInstruction, isFunctionCallingAvailable, isToolPathUsable } from './functions.js';
import { buildNpcSection, listNpcs, PROMPT_NPC_LIMIT } from './data.js';
import { buildLorebookContext } from './lorebooks.js';
import { buildWorldStateContext, isWorldStateAvailable, isWorldStateFunctionActive, resolveName, stripStateMarkers } from './world-state-bridge.js';
import { buildDiceContext, stripDiceMarkers } from './dice-weaver-bridge.js';
import { buildMemoryContext, RECENT_WINDOW as RECENT_SCAN_MESSAGES } from './memory-weaver-bridge.js';
import { buildMilestoneContext, buildTruthsSection } from './milestone-prompt.js';
import { extractMilestoneTags, getSourceMessages, hasMilestones, isMilestoneInvocation } from './milestones.js';
import { getHostInfo } from './host.js';
import { fillPlayerMacros, loadPlayer } from './player.js';
import { tr } from './i18n.js';

export let lastBuildInfo = null;

/* Prompt budget planner (invariant #20): the override must fit max_context.
   The override owns ~85% of the window; system blocks + tail instructions go
   first, history gets whatever remains (never below MIN_HISTORY_BUDGET).
   ST does NOT trim the overridden prompt afterwards (script.js hands
   generate_data.prompt straight to the network), so overflowing here means
   an API error or silent server-side cut — this planner is the only guard. */
const PROMPT_BUDGET_SHARE = 0.85;
const MIN_HISTORY_BUDGET = 256;

/* Cut scale — cheapest narrative loss first. Protected (never listed):
   storyteller, functions, reminder, a persona description, milestones, the
   player's world_state sheet, tail output rules. A `shrinks` step replaces its
   block with a shorter version instead of dropping it; a block without a
   shorter version (The Player when playing as a persona) stays whole. */
const BUDGET_CUT_SCALE = [
    { id: 'npcs', label: 'Known NPCs' },
    { id: 'characters', label: 'Relevant Characters (from #2)', shrinks: true },
    { id: 'lorebooks', label: 'World Lorebooks' },
    { id: 'world_state_directory', label: 'Character State Directory' },
    { id: 'memories', label: 'Story Memories' },
    { id: 'truths', label: 'Older Truths', shrinks: true },
    { id: 'scene', label: 'Current Scene' },
    { id: 'world_time', label: 'World Time' },
    { id: 'state_updates', label: 'State Updates' },
    { id: 'persona', label: 'Player Card (shortened)', shrinks: true },
];

/* Usable prompt window for the CURRENT API (v0.2.0 — C1). `max_context` is
   the text-completion slider only; chat completion uses
   oai_settings.openai_max_context. getMaxPromptTokens() picks the right one
   per API and already subtracts the response length. */
export function getPromptWindowTokens() {
    try {
        const tokens = Number(getMaxPromptTokens());
        if (Number.isFinite(tokens) && tokens > 0) return tokens;
    } catch (error) {
        console.warn('[Storyline] getMaxPromptTokens failed, falling back to max_context:', error);
    }
    return Number(max_context);
}

/* Eligible history, oldest → newest. v0.2.0:
   - C6: history is NOT macro-substituted (ST never does it either —
     re-running {{setvar}}/{{roll}}/{{random}} in old messages every
     generation mutated variables and rewrote the past).
   - P1: walk newest → oldest and stop once both the scan windows and the
     largest possible history budget are covered (O(budget), not O(chat)). */
/* Tool runs in history: the old `[Story tool] name({json}) => result` line
   looked like callable syntax, and models copied it into replies as plain
   text — the "call" never ran and nothing was updated. History now carries a
   past-tense record without the arguments, and fake transcripts already
   written into replies are stripped so they do not teach the pattern. */
const FAKE_TOOL_LINE_RE = /^[ \t]*(?:\[Story tool\][ \t]*)?[a-z_][a-z0-9_]*\(\s*\{[^\n]*\}\s*\)[ \t]*=>[^\n]*$/gim;

export function hasFakeToolTranscript(text) {
    FAKE_TOOL_LINE_RE.lastIndex = 0;
    return FAKE_TOOL_LINE_RE.test(String(text ?? ''));
}

export function stripFakeToolTranscripts(text) {
    const input = String(text ?? '');
    if (!hasFakeToolTranscript(input)) return input;
    return input
        .replace(FAKE_TOOL_LINE_RE, '')
        /* The scene-break dash models put before the fake block. */
        .replace(/\n+[ \t]*[\u2014\u2013-]{1,3}[ \t]*\s*$/, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function collectHistoryMessages(source, { minMessages = 0, maxTokens = Infinity, stripMilestoneTags = false } = {}) {
    const items = [];
    let tokens = 0;
    for (let i = source.length - 1; i >= 0; i--) {
        if (items.length >= minMessages && tokens > maxTokens) break;
        const mes = source[i];
        const allInvocations = Array.isArray(mes?.extra?.tool_invocations) ? mes.extra.tool_invocations : null;
        /* Lần gọi cột mốc KHÔNG vào lịch sử (ngoại lệ của invariant #14):
           block Story Milestones nói thay, tính từ dấu, nên rút lại dấu là
           prompt quên luôn. */
        const toolInvocations = allInvocations?.filter((invocation) => !isMilestoneInvocation(invocation)) ?? null;
        if (allInvocations?.length && !toolInvocations.length) continue;
        if (mes?.is_system && !toolInvocations) continue;
        if (mes?.extra?.type === 'narrator') continue;
        if (mes?.extra?.[IGNORE_SYMBOL]) continue;
        let content;
        if (toolInvocations) {
            const lines = toolInvocations.map((invocation) => {
                const result = String(invocation?.result ?? '').trim().slice(0, 400);
                return `- ${invocation?.name ?? 'tool'}: ${result || 'done'}`;
            });
            content = `(System record, not story text: the system already ran these tools through the tool interface. Never write a record like this in a reply.)\n${lines.join('\n')}`;
        } else {
            content = stripDiceMarkers(String(mes?.mes ?? '').trim());
            if (!mes?.is_user) content = stripFakeToolTranscripts(stripStateMarkers(content));
            if (!mes?.is_user && stripMilestoneTags) content = extractMilestoneTags(content).text;
        }
        if (!content) continue;
        items.push({ isUser: mes.is_user === true || !!toolInvocations, content });
        tokens += estimateTokens(content) + 8;
    }
    return items.reverse();
}

/* Fit the collected history into the token budget, newest first. The latest
   message is ALWAYS kept — it is the player's action — and is truncated to
   the remaining budget when it alone would overflow the whole allocation. */
function trimHistoryToBudget(items, tokenBudget) {
    let used = 0;
    let count = 0;
    let truncated = false;
    for (let i = items.length - 1; i >= 0; i--) {
        const cost = estimateTokens(items[i].content) + 8;
        if (count === 0 && cost > tokenBudget) {
            const shrunk = truncateToTokenBudget(items[i].content, Math.max(1, tokenBudget - 8));
            items = [...items.slice(0, i), { ...items[i], content: shrunk }, ...items.slice(i + 1)];
            truncated = true;
        } else if (count > 0 && used + cost > tokenBudget) {
            break;
        }
        used += estimateTokens(items[i].content) + 8;
        count++;
    }
    return { history: items.slice(items.length - count), truncated };
}

/* Block The Player. Thẻ người chơi KHÔNG BAO GIỜ là người nói hay host của chat,
   và KHÔNG kèm gì của persona: một phiên chỉ có một người chơi.
   `text` đã điền macro (thân thẻ được điền sẵn ở loadPlayer). `shortText` là bản
   dùng khi prompt tràn, rỗng khi chơi bằng persona. */
function buildPlayerSection(player) {
    const { mode, avatar, card, name, sheet, shortSheet } = player;
    const info = {
        avatar,
        name: card ? name : '',
        tokens: card ? estimateTokens(sheet) : 0,
        source: card ? 'card' : (sheet ? 'persona' : 'none'),
        fallback: '',
        mode,
    };
    if (avatar && !card) {
        info.fallback = 'card not found — persona used instead';
        console.warn(`[Storyline] Player card "${avatar}" was not found — falling back to the persona description.`);
    }
    const intro = `The player plays as "${name}".`;
    if (!card) return { text: sheet ? fillPlayerMacros(`${intro}\n\n${sheet}`, player) : '', shortText: '', info };

    const describe = (body) => (body ? `${intro}\n\n[Player character: ${name}]\n\n${body}` : intro);
    return { text: describe(sheet), shortText: describe(shortSheet), info };
}

export async function buildStorylineContext({ type = 'normal', options = {} } = {}) {
    const chatState = readChatState();
    if (!chatState) return null;

    const storyline = getStoryline(chatState.storylineId);
    if (!storyline) {
        console.warn(`[Storyline] Storyline "${chatState.storylineId}" referenced by this chat no longer exists. Skipping Storyline context.`);
        window.toastr?.error?.(tr('The Storyline linked to this chat was not found. Detach it via the Storylines menu or restore the storyline.'), 'Storyline');
        return null;
    }

    const settings = storyline.settings;
    const perspective = getChatSettings().perspective;

    /* Tải TRƯỚC mọi block: chữ nào của truyện cũng có thể nhắc tới người chơi. */
    const player = await loadPlayer(storyline, chatState);
    const fillMacros = (text) => fillPlayerMacros(String(text ?? ''), player).trim();

    const sections = [];
    /* `isFilled`: chữ đã điền macro ở nơi dựng. Mỗi đoạn chỉ chạy macro MỘT lần:
       chạy lại là {{setvar}} ghi hai lần và chữ do macro sinh ra bị thay tiếp. */
    const readyText = ({ text, isFilled = false }) => (isFilled ? text.trim() : fillMacros(text));
    const addSection = (id, title, content, isFilled = false) => {
        const text = readyText({ text: content, isFilled });
        if (text) sections.push({ id, title, text });
    };

    const storytellerOverride = dropLegacyDefault('storyteller', chatState.settings?.storytellerPromptOverride).trim();
    const storytellerBase = storytellerOverride || storyline.storytellerPrompt.trim() || DEFAULT_STORYTELLER_PROMPT;
    const storytellerText = `${storytellerBase}\n\n${PERSPECTIVE_INSTRUCTIONS[perspective]}`;
    addSection('storyteller', 'Storyteller Instructions', storytellerText);
    addSection('plot', 'Story Context', storyline.plotAI);

    const sourceMessages = getSourceMessages(chat, type);
    const diceContext = buildDiceContext(storyline, chatState, type);
    const milestoneContext = buildMilestoneContext(storyline, sourceMessages, {
        type,
        canCallTool: isToolPathUsable(type),
        isDiceToolActive: diceContext.info.usesTool === true,
    });
    const truths = buildTruthsSection(milestoneContext.knownTruths.map(fillMacros));
    addSection(truths.id, truths.title, truths.text, true);
    addSection('milestones', 'Story Milestones', milestoneContext.text);

    addSection('guideline', 'Story Guidelines', storyline.promptGuideline);

    /* Collect ALL eligible history first: the planner needs the full
       system-side token cost before it can decide how much history fits, and
       the lorebook key scan runs over a slice of the same window. */
    const windowTokens = getPromptWindowTokens();
    /* Non-finite window should never happen, but NaN would poison every
       comparison below AND trimHistoryToBudget — disable the planner instead
       of silently keeping an overflowing prompt. */
    const contextShare = Number.isFinite(windowTokens) && windowTokens > 0
        ? Math.floor(windowTokens * PROMPT_BUDGET_SHARE)
        : Infinity;
    const allHistory = collectHistoryMessages(sourceMessages, {
        minMessages: Math.max(LOREBOOK_SCAN_MESSAGES, RECENT_SCAN_MESSAGES, Number(settings.relevanceWindow) || 6),
        maxTokens: contextShare,
        stripMilestoneTags: hasMilestones(storyline),
    });

    /* Linked lorebooks (v0.1.23): the ONLY path World Info content reaches a
       Storyline prompt — ST never activates the linked books here (the
       selected character is the host card) and the override discards ST's
       own activation output anyway. */
    const lorebookContext = await buildLorebookContext(
        storyline,
        allHistory.slice(-LOREBOOK_SCAN_MESSAGES).map((item) => item.content),
        player,
    );
    for (const section of lorebookContext.sections) {
        addSection('lorebooks', section.title, section.text);
    }

    const activeFunctions = getUsableFunctionsForChat(storyline, chatState);
    if (activeFunctions.length) {
        const functionLines = ['The story AI has the following functions available while writing. Tool functions are real tools the AI can call; context-only functions only add guidance or context and expose no tool — never pretend to call them. Follow each function\'s usage guidance.'];
        for (const activeFunction of activeFunctions) {
            const toolLabel = activeFunction.def.toolName ? `tool: ${activeFunction.def.toolName}` : 'context-only, no tool';
            functionLines.push(`[${activeFunction.def.name} \u2014 ${toolLabel}]\n${getEffectiveInstruction(activeFunction)}`);
        }
        const functionsPrompt = storyline.functions?.prompt?.trim();
        if (functionsPrompt) {
            functionLines.push(`Game mechanics and rules for these functions:\n${functionsPrompt}`);
        }
        /* Chỉ khi có tool thật sự bị dừng: World State và Dice Roller đã tự đổi sang thẻ chữ. */
        if (!isFunctionCallingAvailable() && activeFunctions.some(({ def }) => def.toolName)) {
            functionLines.push('NOTE: The current model or API does not support function calling, so these tools cannot actually run. Do not pretend to call them; continue writing the story normally.');
        }
        addSection('functions', 'Story Functions', functionLines.join('\n\n'));
    }

    addSection('reminder', 'Important Story Facts', storyline.aiReminder);

    const playerSection = buildPlayerSection(player);
    addSection('persona', 'The Player', playerSection.text, true);

    const windowSize = Math.max(1, Number(settings.relevanceWindow) || 6);
    const recentTexts = allHistory.slice(-windowSize).map((item) => item.content);
    const { relevant, missing } = await selectRelevantCharacters(storyline, recentTexts);
    /* Chữ của từng nhân vật: {{char}} là tên trên thẻ của CHÍNH nhân vật đó. Ghi
       chú được dùng ở cả Relevant Characters lẫn World Runtime State, nên điền
       một lần ở đây rồi cả hai nơi dùng chung. */
    const cast = relevant.map(({ link, card }) => {
        const cardText = getCardText(card);
        const name = fillMacros(cardText.name || link.name);
        const fill = (text) => fillPlayerMacros(text, player, name).trim();
        return { link: { ...link, note: fill(link.note) }, card, cardText, name, fill };
    });
    const relevantLinks = cast.map(({ link }) => link);

    /* Hoisted for the budget planner: step 2 of the cut scale rebuilds the
       characters section from these parts (keep the first character, keep
       every FULL-card part — the user explicitly owns those tokens). */
    const characterParts = [];
    const characterPartFull = [];
    const skippedCharacters = [];
    if (cast.length) {
        /* Only REGULAR parts count toward maxTotalCharacterTokens — full-card
           parts are user-owned and must not starve (or drive a negative
           perBudget for) the regular cast listed after them. */
        let totalUsed = 0;
        for (const { link, card, cardText, name, fill } of cast) {
            /* Full-card links bypass every budget — the user owns the token
               cost; the real size is still counted for the planner. Regular
               links past the cap are SKIPPED (continue, not break): a later
               full card must still make it into the prompt (D1). */
            if (!link.full && totalUsed >= settings.maxTotalCharacterTokens) {
                skippedCharacters.push(name);
                continue;
            }
            const perBudget = Math.max(0, Math.min(settings.maxTokensPerCharacter, settings.maxTotalCharacterTokens - totalUsed));
            let body = '';
            if (link.note) body += `${link.note}\n\n`;
            const description = fill(cardText.description);
            const personality = fill(cardText.personality);
            if (link.full) {
                if (description) body += `${description}\n\n`;
                if (personality) body += `[Personality & inner core]\n${personality}\n\n`;
                const scenario = fill(cardText.scenario);
                if (scenario) body += `[Scenario — world & setting]\n${scenario}\n\n`;
                for (const bookEntry of getCardBookEntries(card)) {
                    body += `[Lorebook: ${fill(bookEntry.name)}]\n${fill(bookEntry.content)}\n\n`;
                }
            } else {
                /* Macros are filled BEFORE the cut, so no macro is cut in half. */
                if (description) body += `${truncateToTokenBudget(description, perBudget)}\n\n`;
                if (personality) {
                    body += truncateToTokenBudget(personality, Math.max(0, perBudget - estimateTokens(body)));
                }
            }
            const part = `[Character: ${name}${link.full ? ' \u2014 FULL CARD' : ''}]\n${body.trim()}`;
            if (!link.full) totalUsed += estimateTokens(part);
            characterParts.push(part);
            characterPartFull.push(!!link.full);
        }
        addSection('characters', 'Relevant Characters', characterParts.join('\n\n'), true);
    }

    let trackedNames = null;
    if (isWorldStateFunctionActive(storyline, chatState) && isWorldStateAvailable()) {
        /* Only the NPCs the block actually shows need the [tracked] probe:
           resolving the whole archive cost one Character State call per NPC
           on every generation. Same newest-first order as buildNpcSection. */
        trackedNames = new Set(listNpcs(PROMPT_NPC_LIMIT).map((npc) => npc.name).filter((name) => !!resolveName(name)));
    }

    addSection('npcs', 'Known NPCs', buildNpcSection(trackedNames));

    /* Scene-mention window for the memory bridge: a wider slice than the
       character relevance window so the story can "return" to side NPCs and
       places that are not linked cast cards. buildMemoryContext is async —
       the bounded recall barrier (deadlineMs) delays prompt capture at most
       by that wait. */
    const recentMemoryText = allHistory.slice(-RECENT_SCAN_MESSAGES).map((item) => item.content).join('\n');
    const memoryContext = await buildMemoryContext(storyline, chatState, relevantLinks, recentMemoryText);
    for (const section of memoryContext.sections) {
        addSection(section.id, section.title, section.text);
    }

    const fillStateText = (text) => fillPlayerMacros(text, player);
    let worldStateContext = await buildWorldStateContext(storyline, chatState, relevantLinks, fillStateText, { type });
    for (const section of worldStateContext.sections) {
        addSection(section.id, section.title, section.text, section.isFilled);
    }

    for (const section of diceContext.sections) {
        addSection(section.id, section.title, section.text);
    }

    const outputReminderOverride = dropLegacyDefault('outputReminder', chatState.settings?.outputReminderOverride).trim();
    let tailInstructions = outputReminderOverride || storyline.aiOutputReminder.trim() || DEFAULT_OUTPUT_REMINDER;
    tailInstructions = fillPlayerMacros(tailInstructions, player);
    tailInstructions += '\n' + PERSPECTIVE_INSTRUCTIONS[perspective];
    if (activeFunctions.length) {
        const functionsReminder = storyline.functions?.reminder?.trim()
            || (isFunctionCallingAvailable() ? DEFAULT_FUNCTIONS_REMINDER : worldStateContext.info.textReminder);
        if (functionsReminder) tailInstructions += '\n\n' + fillPlayerMacros(functionsReminder, player);
    }
    /* Continue only means "extend the last reply" when the last message IS a
       story reply. After a tool-only turn the last message is a system
       message (e.g. a dice card) that history skips, so the model would
       "continue" the player's message — it echoed it, then narrated. Write
       the next reply instead. */
    const lastMessage = chat[chat.length - 1];
    if (type === 'continue' && lastMessage && !lastMessage.is_user && !lastMessage.is_system) {
        tailInstructions += '\n\n' + CONTINUE_INSTRUCTION;
    }
    if (milestoneContext.reminder) {
        tailInstructions += '\n\n' + milestoneContext.reminder;
    }
    if (type === 'impersonate') {
        tailInstructions += '\n\n' + IMPERSONATE_INSTRUCTION;
    }

    /* ---- Prompt budget planner (invariant #20) ---- */
    const tailTokens = estimateTokens(tailInstructions);
    const systemTokensOf = (list) => list.reduce((sum, section) => sum + estimateTokens(section.text), 0) + tailTokens;
    let kept = [...sections];
    let systemTokens = systemTokensOf(kept);
    const dropped = [];

    /* The shorter version of each `shrinks` block. Characters: keep the first
       CHARACTER and every FULL-card part (user-owned, D1-era contract), drop
       the remaining regular part #2+. */
    const shrunkBlocks = {
        characters: { text: characterParts.filter((_, index) => index === 0 || characterPartFull[index]).join('\n\n'), isFilled: true },
        truths: { text: truths.recentTruths, isFilled: true },
        persona: { text: playerSection.shortText, isFilled: true },
    };

    if (systemTokens + MIN_HISTORY_BUDGET > contextShare) {
        for (const step of BUDGET_CUT_SCALE) {
            if (systemTokens + MIN_HISTORY_BUDGET <= contextShare) break;
            const matching = kept.filter((section) => section.id === step.id);
            if (!matching.length) continue;
            if (step.shrinks) {
                const [section] = matching;
                const shrunkText = readyText(shrunkBlocks[step.id]);
                if (shrunkText && estimateTokens(shrunkText) < estimateTokens(section.text)) {
                    const index = kept.indexOf(section);
                    kept[index] = { ...section, text: shrunkText };
                    dropped.push(step.label);
                    systemTokens = systemTokensOf(kept);
                }
                continue;
            }
            kept = kept.filter((section) => section.id !== step.id);
            dropped.push(step.label);
            systemTokens = systemTokensOf(kept);
        }

        /* Stage 6 — world_state: tighten the bridge's total budget so side
           entities drop while the player's sheet (injected first, invariant
           #13) stays. No room left at all: drop the whole block. */
        if (systemTokens + MIN_HISTORY_BUDGET > contextShare) {
            const worldSection = kept.find((section) => section.id === 'world_state');
            if (worldSection) {
                /* Reserve the history floor: systemTokens already includes the
                   tail, so the true room is share − floor − non-world system.
                   Clamp to the CURRENT world size too — a rebuild must never
                   render MORE world state than the first build. */
                const roomForWorld = contextShare - MIN_HISTORY_BUDGET - (systemTokens - estimateTokens(worldSection.text));
                const minWorldBudget = Math.max(100, Math.min(roomForWorld, 800, estimateTokens(worldSection.text)));
                if (roomForWorld >= 100) {
                    const capped = await buildWorldStateContext(storyline, chatState, relevantLinks, fillStateText, {
                        type,
                        budgetOverride: { maxTotalCharacterTokens: minWorldBudget },
                    });
                    const preservedIds = new Set(kept.filter((section) => section.id !== 'world_state').map((section) => section.id));
                    const firstIndex = kept.findIndex((section) => section.id === 'world_state');
                    const rebuilt = kept.filter((section) => section.id !== 'world_state');
                    for (const section of capped.sections) {
                        /* world_state itself is spliced back at its original
                           slot below — pushing it here too duplicated the
                           block exactly when the prompt was overflowing (C2). */
                        if (section.id === 'world_state') continue;
                        if (!preservedIds.has(section.id)) continue;
                        const text = readyText(section);
                        if (!text) continue;
                        const index = rebuilt.findIndex((existing) => existing.id === section.id);
                        if (index !== -1) rebuilt[index] = { id: section.id, title: section.title, text };
                        else rebuilt.push({ id: section.id, title: section.title, text });
                    }
                    const worldEntry = capped.sections.find((section) => section.id === 'world_state');
                    if (worldEntry) {
                        const text = readyText(worldEntry);
                        if (text) rebuilt.splice(Math.min(firstIndex === -1 ? rebuilt.length : firstIndex, rebuilt.length), 0, { id: 'world_state', title: worldEntry.title, text });
                    }
                    kept = rebuilt;
                    /* Merge call-1 provenance into the capped info: the first
                       build did real seeding/reads — debug must not lose it,
                       and bridge calls genuinely happened twice. */
                    worldStateContext = {
                        sections: capped.sections,
                        info: {
                            ...capped.info,
                            bridgeCalls: (worldStateContext.info.bridgeCalls ?? 0) + (capped.info.bridgeCalls ?? 0),
                            seeded: [...(worldStateContext.info.seeded ?? []), ...(capped.info.seeded ?? [])],
                        },
                    };
                    dropped.push(capped.sections.some((section) => section.id === 'world_state')
                        ? 'World Runtime State (side entities trimmed)'
                        : 'World Runtime State');
                } else {
                    kept = kept.filter((section) => section.id !== 'world_state');
                    dropped.push('World Runtime State');
                }
                systemTokens = systemTokensOf(kept);
            }
        }
    }

    let systemText = kept.map((section) => `## ${section.title}\n${section.text}`).join('\n\n');
    if (dropped.length) {
        const budgetNote = `## Prompt Budget\nSome context blocks were cut to fit the ${windowTokens}-token prompt window: ${dropped.join('; ')}. The cut details remain true \u2014 rely on the state_* tools or ask when needed.`;
        systemText = systemText ? `${systemText}\n\n${budgetNote}` : budgetNote;
        /* The note itself rides in the system prompt — charge it BEFORE the
           history split so the total stays inside the share (A6). */
        systemTokens += estimateTokens(budgetNote);
    }

    const historyBudget = Math.max(MIN_HISTORY_BUDGET, contextShare - systemTokens);
    const { history, truncated: historyTruncated } = trimHistoryToBudget(allHistory, historyBudget);

    const messages = [];
    if (systemText) messages.push({ role: 'system', content: systemText });
    for (const item of history) {
        messages.push({ role: item.isUser ? 'user' : 'assistant', content: item.content });
    }
    messages.push({ role: 'system', content: tailInstructions });

    const flatten = [
        systemText,
        ...history.map((item) => item.content),
        `## Output Rules\n${tailInstructions}`,
    ].filter(Boolean).join('\n\n');

    lastBuildInfo = {
        storylineId: storyline.id,
        storylineTitle: storyline.title,
        generationType: type,
        perspective,
        hostCharacter: getHostInfo(),
        chatOverrides: {
            storyteller: !!storytellerOverride,
            outputReminder: !!outputReminderOverride,
        },
        worldState: worldStateContext.info,
        dice: diceContext.info,
        memoryKeeper: memoryContext.info,
        lorebooks: lorebookContext.info,
        /* null khi truyện không có cột mốc nào. */
        journey: milestoneContext.journey,
        player: playerSection.info,
        activeFunctions: activeFunctions.map((activeFunction) => activeFunction.def.id),
        sections: kept.map((section) => ({ id: section.id, title: section.title, tokens: estimateTokens(section.text) })),
        historyMessages: history.length,
        historyTokens: history.reduce((sum, item) => sum + estimateTokens(item.content), 0),
        relevantCharacters: relevant.map(({ link, card }) => card.name || link.name),
        missingCharacters: missing,
        totalTokensEstimate: estimateTokens(flatten),
        budgetCharsPerToken: CHARS_PER_TOKEN,
        budget: {
            windowTokens,
            contextShare,
            systemTokens,
            historyBudget,
            dropped,
            skippedCharacters,
            historyTruncated,
        },
    };

    if (missing.length) {
        console.warn('[Storyline] Linked characters not found (treated as unavailable):', missing.join(', '));
    }

    return { storyline, chatState, perspective, sections: kept, history, messages, flatten };
}
