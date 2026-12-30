/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Dựng hai block prompt của cột mốc từ trạng thái phiên. KHÔNG có tác dụng phụ:
   dựng thử (dry run, /storyline debug) gọi bao nhiêu lần cũng được.
   Lời gửi AI luôn là tiếng Anh, không qua tr(). */

import { MILESTONE_LIMITS, MILESTONE_TOOL_NAME } from './constants.js';
import { MARK_SOURCES, getMarkRefusal, hasMilestones, isMilestoneInvocation, needsNudge, resolveJourney, writesNewReply } from './milestones.js';

const TRUTHS_TITLE = 'Truths Now Known';

const TRUTHS_INTRO = 'These truths have come out in the story. They are established canon now: never contradict them.';

const OPEN_RULES = [
    'The story is moving toward the moments below. You have not been told the truth behind them, on purpose.',
    '- Never invent the answer. If the player pushes on it early, let people dodge, lie, or honestly not know.',
    '- You may plant the listed clues, and only those, when they fit the scene.',
    '- Do not steer the player by force, and never mention milestones in the story.',
].join('\n');

/* Bí mật mà OPEN_RULES không nhắc tới vì AI không được thấy. Không dặn thì AI
   không biết ở đó có bí mật, và bịa ra lời giải chỏi với sự thật mở sau. Câu này
   KHÔNG nói đó là gì, và phải thắng những lời dặn "bị ép thì người ta khai" mà tác
   giả viết trong Guidelines. */
const UNLISTED_RULE = 'The story has more secrets than these notes show, and you have not been told about them. When the player presses someone on a question these notes leave open, such as what really happened or why someone did it, do not make up the answer, even if that person would normally talk: let them dodge, lie, or honestly not know. Nobody confirms a new fact about it, and neither does the narration.';

/* Thế nào là "đã tới": nơi DUY NHẤT nói luật này cho AI, dùng chung cho đường tool
   và đường thẻ. KHÔNG viết kiểu "sắp tới": AI coi gần tới là tới, mở mốc trước khi
   người chơi kịp làm rồi tự làm thay họ. */
const REACHED_RULE = 'A moment is reached only when it really happens in the reply you are about to write. Close is not enough: if a step is still missing, or it depends on something the player has not said or done yet, it is not reached. Carry on with the scene and leave that step to the player.';
const TOOL_INSTRUCTION = `${REACHED_RULE} When a moment is reached, call \`${MILESTONE_TOOL_NAME}\` with its code before writing the scene. You will then be told the truth. Write the scene after that.`;
const DICE_INSTRUCTION = `Never call \`${MILESTONE_TOOL_NAME}\` and \`roll_dice\` in the same reply: roll the dice first, and call \`${MILESTONE_TOOL_NAME}\` in a later reply, once the result is known.`;
const TAG_INSTRUCTION = `${REACHED_RULE} When a moment is reached, write up to its threshold and stop there. End the reply with the line \`<milestone id="m1"/>\`, using the code of that moment. You will learn the truth before your next reply.`;
const REFUSED_CALL_NOTE = `Your last \`${MILESTONE_TOOL_NAME}\` call was not accepted, so nothing has been revealed. Do not call it again in this reply; carry on with the story.`;
const NUDGE = 'The story has gone a while without reaching any of these moments. If the scene allows it, let a clue surface or bring one of them closer. Do not force it.';

/* Nhắc lại ở CUỐI prompt. Chỉ dặn trong Story Milestones thì lời đó nằm xa trên lịch sử chat: người chơi hỏi
   "chuyện gì vậy?" là AI né theo UNLISTED_RULE và bỏ luôn cảnh phải kể. KHÔNG nhắc nội dung bí mật ở đây. */
const SCENE_REMINDER = 'The story has just reached a moment: see the top of Story Milestones. Unless your last reply already showed that scene, write it in this reply, even if the player asked about something else. What is described there happens or comes out now, on the page.';

const ENDING_INSTRUCTION = 'This is the ending the author wrote. Bring the story to it in this reply and close the final scene. The rule against wrapping up the story does not apply here. If your last reply already told this ending, do not tell it again.';

/* Hai bản phải dùng lại cùng những dòng đã điền macro, kể cả khi tràn. */
export function buildTruthsSection(lines) {
    const format = (items) => items.length ? [TRUTHS_INTRO, ...items].join('\n\n') : '';
    return {
        id: 'truths',
        title: TRUTHS_TITLE,
        text: format(lines),
        recentTruths: format(lines.slice(-MILESTONE_LIMITS.truthsKeptOnOverflow)),
    };
}

function describeArrival(entry) {
    const { moment } = entry.definition;
    const truth = entry.definition.truth.trim();
    const arrival = `The story has just reached ${entry.isEnding ? 'its ending, ' : ''}[${entry.code}]${moment.trim() ? `: ${moment.trim()}` : '.'}`;
    const lines = [arrival];
    if (truth) {
        lines.push('This is what the scene must now bring out. The player has not seen it yet:', truth);
    }
    if (entry.isEnding) {
        lines.push(ENDING_INSTRUCTION);
    } else {
        lines.push(truth
            ? 'Write that scene now: in this reply the truth comes out, or the event happens, on the page. Do not hint at it and move on, and do not start anything that belongs later in the story.'
            : 'Write that scene now.');
        if (entry.mark.source !== MARK_SOURCES.TOOL) lines.push('If your last reply already showed it, carry on from there.');
    }
    return lines.join('\n');
}

/* AI không quyết định cột mốc chỉ số: chỉ cho nó manh mối, không cho mã. */
function describeOpenEntry(entry) {
    const { moment, clues, stat } = entry.definition;
    const clueLine = clues.trim() ? `Clues: ${clues.trim()}` : '';
    if (stat) return clueLine && `[opens on its own] ${clueLine}`;
    if (!moment.trim()) return '';
    return [`[${entry.code}] When: ${moment.trim()}`, clueLine].filter(Boolean).join('\n');
}

/* Những mục AI được thấy. Kết cục luôn được chừa chỗ: cột mốc chiếm hết thì AI
   không biết truyện khép lại được, và truyện không bao giờ kết. */
function listOpenEntries(journey) {
    if (journey.ending || journey.reached.some((entry) => entry.isAwaitingScene)) return [];
    const listed = journey.open
        .map((entry) => ({ entry, text: describeOpenEntry(entry) }))
        .filter(({ text }) => text);
    const endings = listed.filter(({ entry }) => entry.isEnding);
    const keptForEndings = Math.min(endings.length, MILESTONE_LIMITS.endingsKeptInPrompt);
    const milestones = listed.filter(({ entry }) => !entry.isEnding).slice(0, MILESTONE_LIMITS.openInPrompt - keptForEndings);
    return [...milestones, ...endings.slice(0, MILESTONE_LIMITS.openInPrompt - milestones.length)];
}

/* Còn bí mật chưa tới mà AI không được thấy: chưa mở khoá, vượt trần, hoặc mở
   bằng chỉ số mà không có manh mối. Kết cục là cảnh cuối, không phải bí mật. */
function hasUnlistedSecret(journey, listed) {
    if (journey.ending) return false;
    const listedEntries = new Set(listed.map(({ entry }) => entry));
    return journey.entries.some((entry) => !entry.isEnding && !entry.mark && entry.definition.truth.trim() && !listedEntries.has(entry));
}

/* Tin cuối là tin tool có gọi cột mốc mà không mang dấu nào: lần gọi vừa rồi
   bị từ chối. Lịch sử không kể lại lần gọi, nên không dặn thì AI gọi mãi. */
function endsWithRefusedCall(journey, messages) {
    const lastIndex = messages.length - 1;
    const invocations = messages[lastIndex]?.extra?.tool_invocations;
    return Array.isArray(invocations) && invocations.some(isMilestoneInvocation)
        && !journey.reached.some((entry) => entry.mark.messageIndex === lastIndex);
}

/* Câu trả lời sắp viết có được mở cột mốc nào trong số AI nhìn thấy không. */
function canOpenMoment(journey, type) {
    return writesNewReply(type) && listOpenEntries(journey).some(({ entry }) => getMarkRefusal(journey, entry, MARK_SOURCES.TOOL) === null);
}

function wasCallJustRefused(journey, messages, type) {
    return type === 'normal' && endsWithRefusedCall(journey, messages);
}

/* Prompt có mời AI báo cột mốc không. Tool cũng chỉ được đưa ra khi hàm này
   đúng, nên lời mời và tool luôn khớp nhau. */
export function invitesMarking(journey, messages, type) {
    return canOpenMoment(journey, type) && !wasCallJustRefused(journey, messages, type);
}

function buildMarkingInstruction(canCallTool, isDiceToolActive) {
    if (!canCallTool) return TAG_INSTRUCTION;
    return isDiceToolActive ? `${TOOL_INSTRUCTION}\n${DICE_INSTRUCTION}` : TOOL_INSTRUCTION;
}

function buildOpenText(journey, messages, { type, canCallTool, isDiceToolActive }) {
    const listed = listOpenEntries(journey);
    const unlistedRule = hasUnlistedSecret(journey, listed) ? UNLISTED_RULE : '';
    if (!listed.length) return unlistedRule;

    const parts = [OPEN_RULES, ...listed.map(({ text }) => text)];
    if (unlistedRule) parts.push(unlistedRule);
    if (invitesMarking(journey, messages, type)) parts.push(buildMarkingInstruction(canCallTool, isDiceToolActive));
    else if (canOpenMoment(journey, type)) parts.push(REFUSED_CALL_NOTE);
    if (needsNudge(journey)) parts.push(NUDGE);
    return parts.join('\n\n');
}

/* Khi swipe, messages đã bỏ tin đang viết lại. `reminder`: câu nhắc cho phần cuối prompt. */
export function buildMilestoneContext(storyline, messages, options) {
    if (!hasMilestones(storyline)) return { knownTruths: [], text: '', reminder: '', journey: null };

    const journey = resolveJourney(storyline, messages);
    const arrivals = writesNewReply(options.type) ? journey.reached.filter((entry) => entry.isAwaitingScene) : [];
    const openText = buildOpenText(journey, messages, options);

    return {
        knownTruths: journey.reached
            .filter((entry) => !arrivals.includes(entry) && entry.definition.truth.trim())
            .map((entry) => `[${entry.code}] ${entry.definition.truth.trim()}`),
        text: [...arrivals.map(describeArrival), openText].filter(Boolean).join('\n\n'),
        reminder: arrivals.length ? SCENE_REMINDER : '',
        journey,
    };
}
