/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
import { getActiveFunctionsForChat, isToolPathUsable } from './functions.js';

const DICE_FUNCTION_ID = 'dice_roller';

const ROLL_WHEN = 'an action whose outcome is genuinely uncertain and meaningful';
const ACTOR_HINT = 'the exact name of whoever attempts the action, including the player\'s character';
const SCALE_HINT = 'the highest that stat can go (10, 20, 100...)';

/* Marker format is owned by Dice Weaver (`[dice:#id outcome total vsDC]`).
   This fallback regex is only used when DiceWeaverAPI.stripMarkers is not
   available; keep it in sync with st-diceweaver/dice.js MARKER_RE. */
const DICE_MARKER_RE = /\[dice:#[0-9a-f]{6,12}(?:[ \t]+(?:crit|critfail|success|fail)(?:[ \t]+-?\d+(?:[ \t]+vs[ \t]*\d+)?)?)?\]/gi;

function getApi() {
    const api = globalThis.DiceWeaverAPI;
    return api && typeof api === 'object' ? api : null;
}

export function isDiceWeaverAvailable() {
    const api = getApi();
    return !!api && typeof api.isEnabled === 'function' && api.isEnabled() === true;
}

export function isDiceFunctionActive(storyline, chatState) {
    return getActiveFunctionsForChat(storyline, chatState).some((fn) => fn.def.id === DICE_FUNCTION_ID);
}

/* Roll outcomes must not re-enter the prompt: DW markers live inside saved
   message text (that is how cards re-render), so history serialization strips
   them — the AI should never see dice numbers or imitate marker syntax. */
export function stripDiceMarkers(text) {
    const api = getApi();
    if (api && typeof api.stripMarkers === 'function') {
        try {
            return api.stripMarkers(text);
        } catch {
            /* fall through to the local regex */
        }
    }
    return String(text ?? '')
        .replace(DICE_MARKER_RE, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trimEnd();
}

export function buildDiceContext(storyline, chatState, generationType = null) {
    const info = {
        available: isDiceWeaverAvailable(),
        active: false,
        mode: null,
        toolSupported: false,
        /* AI được phép gọi roll_dice trong lượt này. */
        usesTool: false,
        forced: false,
        trigger: '',
    };

    if (!info.available) {
        info.reason = 'Dice Weaver extension not found or disabled';
        return { sections: [], info };
    }

    if (!isDiceFunctionActive(storyline, chatState)) {
        return { sections: [], info };
    }

    info.active = true;
    const api = getApi();
    let mode = 'auto';
    try {
        if (typeof api.getMode === 'function') mode = String(api.getMode() ?? 'auto');
    } catch (error) {
        console.warn('[Storyline] Dice Weaver getMode failed:', error);
    }
    info.mode = mode;
    info.toolSupported = isToolPathUsable(generationType);
    info.usesTool = info.toolSupported && mode !== 'tag_only';
    if (typeof api.getTrigger === 'function') {
        try {
            info.trigger = String(api.getTrigger() ?? '').trim();
        } catch {
            info.trigger = '';
        }
    }

    const forcedDirective = typeof api.hasForcedRoll === 'function' && api.hasForcedRoll() && typeof api.getForcedDirective === 'function'
        ? String(api.getForcedDirective() ?? '').trim()
        : '';
    if (forcedDirective) {
        info.forced = true;
        return { sections: [{ id: 'dice', title: 'Dice Rolls', text: forcedDirective }], info };
    }

    /* One way to roll at a time: given both, DeepSeek wrote the tool call as a broken <roll_dice> tag. */
    const lines = info.usesTool ? [
        `Dice rolls: after you finish narrating ${ROLL_WHEN}, call the roll_dice tool as the LAST part of your reply, as the only tool call of that reply.`,
        `Args: character = ${ACTOR_HINT}; action = short and vivid; dc = difficulty; optional advantage ("adv"/"dis"), note.`,
        `Stats: if the notes give that character a number for a fitting stat, always pass it: stat_label = its name and value, stat_value = the bare number, stat_max = ${SCALE_HINT}. A word like "skilled" is not a number: without a number in the notes, leave all three out. Never invent one.`,
        'The system rolls and renders the result to the player. NEVER invent dice numbers, totals or outcomes yourself, and do not narrate the result — the roll card appears after your message.',
    ] : [
        `Dice rolls: after you finish narrating ${ROLL_WHEN}, end your reply with exactly one roll line and write no more story after it:`,
        '<roll char="Character name" stat="" stat_value="" stat_max="" dc="10" adv="" note="brief reason">the action being attempted</roll>',
        `char is ${ACTOR_HINT}. If the notes give that character a number for a fitting stat, always fill in all three: stat="Strength 8" stat_value="8" stat_max="10", where stat_max is ${SCALE_HINT}. If the notes give no number, leave them empty. Never invent one.`,
        'The system rolls and replaces the line with a result card. Never write dice numbers, totals or outcomes yourself.',
    ];

    return { sections: [{ id: 'dice', title: 'Dice Rolls', text: lines.join('\n') }], info };
}
