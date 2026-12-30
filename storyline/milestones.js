/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Luật cột mốc & kết cục. THUẦN: không import SillyTavern, không ghi gì ngoài
   message.extra của tin được đưa vào. Trạng thái luôn được TÍNH RA từ định
   nghĩa truyện + các dấu trên tin nhắn, không có bản lưu thứ hai. */

import { MILESTONE_EXTRA_KEY, MILESTONE_LIMITS, MILESTONE_TOOL_NAME } from './constants.js';

export const MILESTONE_STATUS = { LOCKED: 'locked', OPEN: 'open', REACHED: 'reached' };

/* Đường đã ghi một dấu. */
export const MARK_SOURCES = { TOOL: 'tool', TAG: 'tag', STAT: 'stat', HAND: 'hand' };

export const REFUSALS = {
    UNKNOWN: 'unknown',
    ALREADY_REACHED: 'already-reached',
    STORY_ENDED: 'story-ended',
    LOCKED: 'locked',
    TURN_TAKEN: 'turn-taken',
    WRONG_TRIGGER: 'wrong-trigger',
    WITHDRAWN: 'withdrawn',
    NO_MESSAGE: 'no-message',
};

/* ---- Điều kiện chỉ số ---- */

export const STAT_TESTS = {
    '>=': (current, target) => current >= target,
    '<=': (current, target) => current <= target,
    '=': (current, target) => current === target,
};

/* Cách viết của cùng các phép so đó cho người đọc. */
export const STAT_SYMBOLS = { '>=': '\u2265', '<=': '\u2264', '=': '=' };

/* Ký hiệu của cột mốc và kết cục, dùng ở mọi chỗ hiển thị. */
export const MILESTONE_SYMBOLS = { reached: '\u25c6', missing: '\u25c7' };
export const ENDING_SYMBOLS = { reached: '\u2605', missing: '\u2606' };

export function getSymbol({ isEnding, status }) {
    const symbols = isEnding ? ENDING_SYMBOLS : MILESTONE_SYMBOLS;
    return status === MILESTONE_STATUS.REACHED ? symbols.reached : symbols.missing;
}

/* Tác giả gõ tên chỉ số bằng tay: không phân biệt hoa thường, khoảng trắng thừa. */
export function isSameStatName(left, right) {
    return left.trim().toLowerCase() === right.trim().toLowerCase();
}

export function meetsStatCondition(condition, current) {
    const test = STAT_TESTS[condition.op];
    return !!test && condition.value !== null && test(current, condition.value);
}

/* ---- Dấu trên tin nhắn ----
   Mỗi tin mang một DANH SÁCH { id, source, withdrawn? }: người chơi được đánh
   dấu tay nhiều cột mốc vào cùng tin cuối. */

export function readMarks(message) {
    const marks = message?.extra?.[MILESTONE_EXTRA_KEY];
    return Array.isArray(marks) ? marks : [];
}

function writeMarks(message, marks) {
    message.extra = message.extra ?? {};
    if (marks.length) message.extra[MILESTONE_EXTRA_KEY] = marks;
    else delete message.extra[MILESTONE_EXTRA_KEY];
}

export function addMark(message, id, source) {
    writeMarks(message, [...readMarks(message).filter((mark) => mark.id !== id), { id, source }]);
}

/* Rút lại. Dấu chỉ số phải để lại vết `withdrawn`: chỉ số vẫn đang đạt, gỡ
   trắng thì lần so kế tiếp gắn lại ngay. */
export function withdrawMark(message, id) {
    writeMarks(message, readMarks(message).flatMap((mark) => {
        if (mark.id !== id) return [mark];
        return mark.source === MARK_SOURCES.STAT ? [{ ...mark, withdrawn: true }] : [];
    }));
}

export function clearMarks(message) {
    writeMarks(message, []);
}

/* ---- Thẻ chữ <milestone id="m1"/> ---- */

/* Nhận cả thẻ bị cắt cụt ở cuối dòng: phần thừa đó không được lọt ra truyện. */
const MILESTONE_TAG_RE = /[ \t]*<\/?milestone\b[^>\n]*(?:>|$)/gim;
const TAG_ID_RE = /\bid\s*=\s*["'\u201c\u201d]?\s*([\w-]+)/i;

export function extractMilestoneTags(text) {
    const input = String(text ?? '');
    const tags = input.match(MILESTONE_TAG_RE) ?? [];
    if (!tags.length) return { found: false, codes: [], text: input };
    return {
        found: true,
        codes: tags.map((tag) => tag.match(TAG_ID_RE)?.[1]).filter(Boolean),
        text: input.replace(MILESTONE_TAG_RE, '').replace(/\n{3,}/g, '\n\n').trim(),
    };
}

/* ---- Hành trình của một phiên ---- */

/* Loại lượt sinh tin viết ra một câu trả lời MỚI. Chỉ những lượt này được mở
   cột mốc: continue / impersonate / quiet thì không. */
const NEW_REPLY_TYPES = [undefined, null, 'normal', 'regenerate', 'swipe'];

export function writesNewReply(generationType) {
    return NEW_REPLY_TYPES.includes(generationType);
}

/* Phần chat mà lượt sinh tin này viết tiếp. Khi swipe, SillyTavern chỉ bỏ tin
   đang viết lại khỏi bản sao riêng của nó (coreChat.pop()), `chat` vẫn còn: tính
   cả nó thì AI tưởng cảnh đã được kể và viết sang nhịp sau. Dựng prompt, đưa
   tool ra và nhận lần gọi tool PHẢI cùng dùng hàm này. */
export function getSourceMessages(messages, generationType) {
    return generationType === 'swipe' ? messages.slice(0, -1) : messages;
}

export function hasMilestones(storyline) {
    return storyline.milestones.length + storyline.endings.length > 0;
}

export function isMilestoneInvocation(invocation) {
    return invocation?.name === MILESTONE_TOOL_NAME;
}

/* Tin "Tool calls" chỉ để báo cột mốc. Có tool khác đi chung thì không phải. */
export function isMilestoneOnlyToolMessage(message) {
    return isToolMessage(message) && message.extra.tool_invocations.length > 0 && message.extra.tool_invocations.every(isMilestoneInvocation);
}

/* Câu trả lời thật của AI: không tính tin hệ thống, tin tool, lời /sys. */
function isStoryReply(message) {
    return !message.is_user && !message.is_system && message.extra?.type !== 'narrator' && String(message.mes ?? '').trim() !== '';
}

function isToolMessage(message) {
    return Array.isArray(message.extra?.tool_invocations);
}

/* Trạng thái của cả phiên, tính lại từ đầu mỗi lần gọi.
   `messages`: phần chat được tính, xem getSourceMessages.
   Mã ngắn (m1, m2...) theo vị trí trong ĐỊNH NGHĨA, không theo danh sách đang
   mở, nên không đổi nghĩa giữa lúc gửi prompt và lúc AI trả lời. */
export function resolveJourney(storyline, messages) {
    const definitions = [
        ...storyline.milestones.map((definition) => ({ definition, isEnding: false })),
        ...storyline.endings.map((definition) => ({ definition, isEnding: true })),
    ];
    const knownIds = new Set(definitions.map(({ definition }) => definition.id));
    const reachedAt = new Map();
    const withdrawnIds = new Set();
    /* Lượt hiện tại bắt đầu từ tin cuối của người chơi, hoặc từ câu trả lời thứ
       hai trong hai câu liền nhau (người chơi gửi trống để AI kể tiếp). */
    let turnStartIndex = -1;
    let lastReplyIndex = -1;
    let replyBeforeLastIndex = -1;
    let followsReply = false;
    let lastMarkIndex = -1;

    messages.forEach((message, index) => {
        if (message.is_user) {
            turnStartIndex = index;
            followsReply = false;
        } else if (isToolMessage(message)) {
            /* Chữ ngay trước tin tool chỉ là lời dẫn: câu trả lời còn viết tiếp
               sau tool, nên cảnh đang chờ vẫn chưa được kể. */
            if (followsReply && lastReplyIndex === index - 1) lastReplyIndex = replyBeforeLastIndex;
            followsReply = false;
        } else if (isStoryReply(message)) {
            if (followsReply) turnStartIndex = index;
            replyBeforeLastIndex = lastReplyIndex;
            lastReplyIndex = index;
            followsReply = true;
        }
        for (const mark of readMarks(message)) {
            if (!knownIds.has(mark.id)) continue;
            if (mark.withdrawn) {
                withdrawnIds.add(mark.id);
                continue;
            }
            lastMarkIndex = index;
            if (!reachedAt.has(mark.id)) reachedAt.set(mark.id, { messageIndex: index, source: mark.source });
        }
    });

    const entries = definitions.map(({ definition, isEnding }, position) => {
        const mark = reachedAt.get(definition.id) ?? null;
        const isUnlocked = !definition.after || reachedAt.has(definition.after);
        return {
            definition,
            isEnding,
            code: `m${position + 1}`,
            status: mark ? MILESTONE_STATUS.REACHED : (isUnlocked ? MILESTONE_STATUS.OPEN : MILESTONE_STATUS.LOCKED),
            mark,
            withdrawn: withdrawnIds.has(definition.id),
            /* Chưa có câu trả lời nào SAU dấu: cảnh hé lộ còn phải viết. */
            isAwaitingScene: !!mark && lastReplyIndex <= mark.messageIndex,
        };
    });
    const reachedOrder = [...reachedAt.keys()];
    const reached = reachedOrder.map((id) => entries.find((entry) => entry.definition.id === id));

    return {
        entries,
        /* Theo thứ tự đã tới, cũ trước. */
        reached,
        open: entries.filter((entry) => entry.status === MILESTONE_STATUS.OPEN),
        /* Có kết cục = phiên đã kết, không nhận thêm dấu nào. */
        ending: reached.find((entry) => entry.isEnding) ?? null,
        /* Một câu trả lời chỉ kể một sự thật: lượt này đã nhận dấu, hoặc còn dấu
           cũ (ở tin nào cũng vậy) đang chờ câu trả lời sắp tới kể. */
        turnTaken: (lastMarkIndex !== -1 && lastMarkIndex >= turnStartIndex)
            || entries.some((entry) => entry.isAwaitingScene),
        messagesSinceMark: messages.slice(lastMarkIndex + 1)
            .filter((message) => (message.is_user && !message.is_system) || isStoryReply(message)).length,
    };
}

/* Nơi DUY NHẤT quyết định có nhận một dấu mới không. null = nhận. */
export function getMarkRefusal(journey, entry, source) {
    if (!entry) return REFUSALS.UNKNOWN;
    if (entry.status === MILESTONE_STATUS.REACHED) return REFUSALS.ALREADY_REACHED;
    if (journey.ending) return REFUSALS.STORY_ENDED;
    if (entry.status === MILESTONE_STATUS.LOCKED) return REFUSALS.LOCKED;
    /* Người chơi tự quyết: không bị giới hạn một cột mốc mỗi câu trả lời. */
    if (source === MARK_SOURCES.HAND) return null;
    if (journey.turnTaken) return REFUSALS.TURN_TAKEN;
    if ((source === MARK_SOURCES.STAT) !== !!entry.definition.stat) return REFUSALS.WRONG_TRIGGER;
    if (source === MARK_SOURCES.STAT && entry.withdrawn) return REFUSALS.WITHDRAWN;
    return null;
}

/* Model hay chép cả ngoặc vuông từ prompt: "[m1]". */
export function findEntryByCode(journey, code) {
    const wanted = String(code ?? '').replace(/[[\]\s]/g, '').toLowerCase();
    return journey.entries.find((entry) => entry.code === wanted) ?? null;
}

/* Tiến độ khoe với người chơi: kết cục đếm riêng, không nằm trong số này. */
export function countMilestones(journey) {
    const milestones = journey.entries.filter((entry) => !entry.isEnding);
    return {
        reached: milestones.filter((entry) => entry.status === MILESTONE_STATUS.REACHED).length,
        total: milestones.length,
    };
}

/* ---- Thẻ nằm ở tin nào ---- */

/* Chữ của người kể, KỂ CẢ khi đã bị /hide khỏi prompt: người chơi vẫn thấy nó
   trong chat nên thẻ vẫn bám vào nó và số tin vẫn tính nó. */
function isStoryText(message) {
    return !message.is_user && !isToolMessage(message) && !message.extra?.type && String(message.mes ?? '').trim() !== '';
}

function findCardIndex(entry, messages) {
    const { messageIndex, source } = entry.mark;
    if (source === MARK_SOURCES.HAND) return messageIndex;
    if (!entry.isEnding && isStoryText(messages[messageIndex])) return messageIndex;

    let index = messages.findIndex((message, position) => position > messageIndex && isStoryText(message));
    /* Cảnh cuối nằm sau tin tool thì thẻ kết cục đợi ở đó, đừng hiện giữa chừng
       dưới lời dẫn. */
    while (entry.isEnding && index !== -1 && messages[index + 1] && isToolMessage(messages[index + 1])) {
        index = messages.findIndex((message, position) => position > index && isStoryText(message));
    }
    return index;
}

/* Vị trí thẻ của mọi cột mốc đã tới, theo thứ tự đã tới. Chưa có câu trả lời để
   gắn thì không có trong danh sách: không báo trước. */
export function placeCards(journey, messages) {
    return journey.reached
        .map((entry) => ({ entry, messageIndex: findCardIndex(entry, messages) }))
        .filter(({ messageIndex }) => messageIndex !== -1);
}

/* Số liệu trên thẻ kết cục nằm ở tin `cardIndex`. */
export function summarizeEnding(messages, cardIndex) {
    return {
        messageCount: messages.slice(0, cardIndex + 1).filter((message) => message.is_user || isStoryText(message)).length,
        hasMovedOn: messages.slice(cardIndex + 1).some((message) => message.is_user),
    };
}

export function needsNudge(journey) {
    return !journey.ending && journey.open.length > 0 && journey.messagesSinceMark > MILESTONE_LIMITS.messagesBeforeNudge;
}
