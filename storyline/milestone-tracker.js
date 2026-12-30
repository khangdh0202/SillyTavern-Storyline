/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Nối luật cột mốc (milestones.js) với SillyTavern: đăng ký tool, nghe event,
   ghi / gỡ dấu trên tin nhắn và báo thay đổi. KHÔNG chứa luật. */

import { chat, eventSource, event_types, saveChatDebounced, syncMesToSwipe, updateMessageBlock } from '../../../../../script.js';
import { ToolManager } from '../../../../../scripts/tool-calling.js';
import { readChatState } from './chat.js';
import { MILESTONES_CHANGED_EVENT, MILESTONE_TOOL_NAME } from './constants.js';
import { isFunctionCallingAvailable } from './functions.js';
import {
    MARK_SOURCES,
    REFUSALS,
    addMark,
    clearMarks,
    extractMilestoneTags,
    findEntryByCode,
    getMarkRefusal,
    getSourceMessages,
    hasMilestones,
    isMilestoneInvocation,
    meetsStatCondition,
    readMarks,
    resolveJourney,
    withdrawMark,
    writesNewReply,
} from './milestones.js';
import { invitesMarking } from './milestone-prompt.js';
import { getStoryline, recordSeenEnding } from './storage.js';
import { readStat, watchStateUpdates } from './world-state-bridge.js';

/* Người chơi mở khối "Tool calls" ra đọc được các câu này: KHÔNG BAO GIỜ đưa
   tên hay sự thật của cột mốc vào đây. */
const TOOL_ACCEPTED = 'Accepted. The truth is now in your story notes. Write the scene.';
const TOOL_REFUSED = {
    [REFUSALS.TURN_TAKEN]: 'Not accepted: only one milestone can be reached in a reply. Carry on with the story.',
};
const TOOL_REFUSED_DEFAULT = 'Not accepted: that moment cannot be reached now. Carry on with the story.';

/* Cột mốc tool vừa nhận, chờ SillyTavern đưa tin tool vào chat để có chỗ gắn
   dấu. Cũng là thứ chặn lần gọi thứ hai trong cùng lượt. Tin tool không được
   lưu (gọi chung với roll_dice) thì lượt sau xoá đi: coi như chưa tới. */
let acceptedEntry = null;

/* Loại lượt sinh tin đang chạy, null khi không có lượt nào. */
let generationType = null;

/* Truyện có cột mốc của chat đang mở, không có thì null. */
function getActiveStoryline() {
    const chatState = readChatState();
    const storyline = chatState ? getStoryline(chatState.storylineId) : null;
    return storyline && hasMilestones(storyline) ? storyline : null;
}

/* Cho giao diện: { storyline, journey } của chat đang mở, null khi không có gì
   để vẽ. */
export function readActiveJourney() {
    const storyline = getActiveStoryline();
    return storyline ? { storyline, journey: resolveJourney(storyline, chat) } : null;
}

/* ---- Ghi / gỡ dấu ---- */

/* SillyTavern giữ `extra` riêng cho từng swipe: không đồng bộ thì qua lại
   swipe là mất thay đổi. */
function commitMarks(messageId) {
    syncMesToSwipe(messageId);
    saveChatDebounced();
    void eventSource.emit(MILESTONES_CHANGED_EVENT, messageId);
}

function placeMark(storyline, messageId, entry, source) {
    addMark(chat[messageId], entry.definition.id, source);
    if (entry.isEnding) recordSeenEnding(storyline.id, entry.definition.id);
    commitMarks(messageId);
}

/* Người chơi báo truyện đã tới đoạn này rồi mà AI bỏ sót.
   Trả { ok, refusal }. */
export function markMilestoneByHand(milestoneId) {
    const storyline = getActiveStoryline();
    if (!storyline) throw new Error('[Storyline] No open story chat to mark a milestone in.');
    /* Dấu nằm trên một tin nhắn: phiên chưa có tin nào thì chưa có chỗ ghi. */
    if (!chat.length) return { ok: false, refusal: REFUSALS.NO_MESSAGE };
    const journey = resolveJourney(storyline, chat);
    const entry = journey.entries.find((candidate) => candidate.definition.id === milestoneId);
    const refusal = getMarkRefusal(journey, entry, MARK_SOURCES.HAND);
    if (refusal) return { ok: false, refusal };
    placeMark(storyline, chat.length - 1, entry, MARK_SOURCES.HAND);
    return { ok: true, refusal: null };
}

/* "Chưa tới đâu, rút lại": chỉ gỡ dấu, không đụng vào chữ của tin. */
export function undoMilestone(milestoneId) {
    const entry = readActiveJourney()?.journey.reached.find((candidate) => candidate.definition.id === milestoneId);
    if (!entry) throw new Error(`[Storyline] No mark to undo for milestone "${milestoneId}".`);
    const { messageIndex } = entry.mark;
    withdrawMark(chat[messageIndex], milestoneId);
    commitMarks(messageIndex);
}

/* ---- Đường chỉ số ---- */

/* Mỗi lần nhận tối đa một, luật "một cột mốc mỗi câu trả lời" lo phần còn lại:
   cái thứ hai được nhận ở lượt sau. */
function checkStatMilestones(storyline) {
    if (!chat.length || acceptedEntry) return;
    const journey = resolveJourney(storyline, chat);
    const entry = journey.open.find((candidate) => {
        if (getMarkRefusal(journey, candidate, MARK_SOURCES.STAT)) return false;
        const { stat } = candidate.definition;
        const reading = readStat(stat.character, stat.name);
        return reading.ok && meetsStatCondition(stat, reading.value);
    });
    if (entry) placeMark(storyline, chat.length - 1, entry, MARK_SOURCES.STAT);
}

function onStateUpdated() {
    const storyline = getActiveStoryline();
    /* Chỉ số đổi giữa lúc AI đang trả lời: chưa biết câu nào là câu cuối. Tool
       chạy xong, câu trả lời tới và lượt kết thúc đều so lại. */
    if (!storyline || generationType !== null || chat[chat.length - 1]?.is_user) return;
    checkStatMilestones(storyline);
}

/* ---- Đường tool ---- */

function handleToolCall(parameters) {
    const storyline = getActiveStoryline();
    if (!storyline) return TOOL_REFUSED_DEFAULT;
    if (acceptedEntry) return TOOL_REFUSED[REFUSALS.TURN_TAKEN];
    const journey = resolveJourney(storyline, getSourceMessages(chat, generationType));
    const entry = findEntryByCode(journey, parameters?.id);
    const refusal = getMarkRefusal(journey, entry, MARK_SOURCES.TOOL);
    if (refusal) return TOOL_REFUSED[refusal] ?? TOOL_REFUSED_DEFAULT;
    acceptedEntry = entry;
    return TOOL_ACCEPTED;
}

function shouldOfferTool() {
    if (!isFunctionCallingAvailable()) return false;
    const storyline = getActiveStoryline();
    if (!storyline) return false;
    const messages = getSourceMessages(chat, generationType);
    return invitesMarking(resolveJourney(storyline, messages), messages, generationType);
}

function registerMilestoneTool() {
    ToolManager.registerFunctionTool({
        name: MILESTONE_TOOL_NAME,
        displayName: 'Story Milestone',
        description: 'Tell the system that one of the moments listed under Story Milestones is reached, by the rule given there. Call it BEFORE writing the scene: you are then told the truth behind that moment.',
        parameters: {
            $schema: 'http://json-schema.org/draft-04/schema#',
            type: 'object',
            properties: {
                id: { type: 'string', description: 'The code of the moment exactly as listed under Story Milestones, for example "m1"' },
            },
            required: ['id'],
        },
        action: async (parameters) => handleToolCall(parameters),
        /* Không hiện toast: báo trước là mất bất ngờ. */
        formatMessage: () => '',
        shouldRegister: shouldOfferTool,
        stealth: false,
    });
}

/* Chạy sau khi tin tool đã nằm trong chat và TRƯỚC khi SillyTavern dựng lại
   prompt, nên câu trả lời kế tiếp đã biết sự thật. SillyTavern tự lưu chat. */
function onToolCallsPerformed(invocations) {
    const storyline = getActiveStoryline();
    const entry = acceptedEntry;
    acceptedEntry = null;
    generationType = null;
    if (!storyline) return;
    if (entry && invocations.some(isMilestoneInvocation)) {
        placeMark(storyline, chat.length - 1, entry, MARK_SOURCES.TOOL);
    }
    checkStatMilestones(storyline);
}

/* ---- Vòng đời một lượt sinh tin ---- */

function onGenerationStarting(type, _options, dryRun) {
    if (dryRun || type === 'quiet') return;
    acceptedEntry = null;
    generationType = type ?? 'normal';
    const storyline = getActiveStoryline();
    if (!storyline) return;
    watchStateUpdates(onStateUpdated);

    const lastMessageId = chat.length - 1;
    if (type === 'swipe') {
        /* Swipe mới còn dính `extra` của swipe cũ (SillyTavern chỉ xoá các khoá
           của nó). Dấu cũ đã nằm an toàn trong swipe_info của swipe cũ. Swipe
           mới chưa có chỗ trong swipe_info nên không đồng bộ ở đây. */
        if (!readMarks(chat[lastMessageId]).length) return;
        clearMarks(chat[lastMessageId]);
        void eventSource.emit(MILESTONES_CHANGED_EVENT, lastMessageId);
        return;
    }
    /* Viết lại câu trả lời thì để dấu chỉ số theo câu trả lời mới. */
    if (writesNewReply(type) && type !== 'regenerate') checkStatMilestones(storyline);
}

/* Đường thẻ chữ. Thẻ luôn bị gỡ, kể cả khi mã sai hay lượt này không được mở
   cột mốc. */
function onMessageReceived(messageIdValue, type) {
    const storyline = getActiveStoryline();
    const messageId = Number(messageIdValue);
    const message = chat[messageId];
    if (!storyline || !message || message.is_user || message.is_system) return;
    /* Tin tạm trước lượt gọi tool: SillyTavern sắp xoá nó. */
    if (['', '...'].includes(String(message.mes ?? '').trim())) return;

    const tags = extractMilestoneTags(message.mes);
    if (tags.found) {
        message.mes = tags.text;
        syncMesToSwipe(messageId);
        /* Không streaming thì tin chưa được vẽ, và updateMessageBlock ném lỗi
           khi không thấy phần tử. SillyTavern sẽ vẽ bằng chữ đã gỡ thẻ. */
        if (document.querySelector(`#chat .mes[mesid="${messageId}"]`)) updateMessageBlock(messageId, message);
    }
    if (!writesNewReply(type)) return;

    const journey = resolveJourney(storyline, chat);
    const entry = tags.codes
        .map((code) => findEntryByCode(journey, code))
        .find((candidate) => getMarkRefusal(journey, candidate, MARK_SOURCES.TAG) === null);
    if (entry) placeMark(storyline, messageId, entry, MARK_SOURCES.TAG);
    checkStatMilestones(storyline);
}

function onGenerationOver() {
    generationType = null;
    onStateUpdated();
}

/* Dấu kết cục nằm trong chat, sao nằm trong cài đặt của SillyTavern. Mở hai tab
   thì tab này ghi đè cài đặt của tab kia: mở lại phiên đã kết là sao trở lại. */
function restoreSeenEnding() {
    const active = readActiveJourney();
    if (active?.journey.ending) recordSeenEnding(active.storyline.id, active.journey.ending.definition.id);
}

function onChatReady() {
    acceptedEntry = null;
    generationType = null;
    restoreSeenEnding();
    watchStateUpdates(onStateUpdated);
}

export function initMilestoneTracker() {
    registerMilestoneTool();
    eventSource.on(event_types.APP_READY, onChatReady);
    eventSource.on(event_types.CHAT_CHANGED, onChatReady);
    /* Character State vừa được cài hoặc bật mà không tải lại trang. */
    eventSource.on(event_types.EXTENSION_SETTINGS_LOADED, () => watchStateUpdates(onStateUpdated));
    eventSource.on(event_types.GENERATION_AFTER_COMMANDS, onGenerationStarting);
    eventSource.on(event_types.TOOL_CALLS_PERFORMED, onToolCallsPerformed);
    eventSource.on(event_types.MESSAGE_RECEIVED, onMessageReceived);
    eventSource.on(event_types.GENERATION_ENDED, onGenerationOver);
    eventSource.on(event_types.GENERATION_STOPPED, onGenerationOver);
}
