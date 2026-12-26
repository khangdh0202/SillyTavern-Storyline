/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Thẻ cột mốc và thẻ kết cục trong chat. Chỉ là hình chiếu của dấu trên tin
   nhắn: KHÔNG ghi gì vào `mes`. Thẻ nằm NGOÀI .mes_text nên SillyTavern vẽ lại
   chữ hay mở khung sửa tin đều không làm mất thẻ. */

import { chat, eventSource, event_types, is_send_press } from '../../../../../script.js';
import { readChatState } from '../storyline/chat.js';
import { MILESTONES_CHANGED_EVENT } from '../storyline/constants.js';
import { readActiveJourney, undoMilestone } from '../storyline/milestone-tracker.js';
import { ENDING_SYMBOLS, MILESTONE_SYMBOLS, countMilestones, isMilestoneOnlyToolMessage, placeCards, summarizeEnding } from '../storyline/milestones.js';
import { resolvePlayer } from '../storyline/player.js';
import { areMilestoneCardsShown, getSeenEndings, getStoryline } from '../storyline/storage.js';
import { formatNumber, getUiLanguage, tr } from '../storyline/i18n.js';
import { buildEndingStars } from './ending-stars.js';
import { buildMoreMenu, makeButton, makeEl, runUiAction } from './util.js';

const HIDDEN_TOOL_CLASS = 'storyline_milestone_tool_hidden';

/* Việc của Hub, nhận lúc khởi động để không import ngược. */
let startNewSession = null;
let openJourney = null;
let refreshTimer = null;

/* Tin từ vị trí này trở đi đang được viết: thẻ của nó đợi viết xong mới hiện. */
let writingFrom = Infinity;

/* Cột mốc đã từng hiện thẻ trong chat này, để hiệu ứng chỉ chạy cho dấu vừa tới.
   null = chat vừa mở, mọi thẻ đều là chuyện cũ. */
let shownIds = null;

/* ---- Dùng chung với khối Journey ---- */

/* CHỈ điền tên người chơi, không chạy macro khác: thẻ vẽ lại nhiều lần, chạy
   {{setvar}} hay {{random}} ở đây là đổi biến và đổi chữ mỗi lần vẽ. */
export function fillPlayerName(text) {
    const chatState = readChatState();
    const { name } = resolvePlayer(getStoryline(chatState.storylineId), chatState);
    return text.replace(/\{\{user\}\}/gi, () => name).trim();
}

export function getMilestoneTitle({ definition, isEnding }) {
    const title = fillPlayerName(definition.title);
    return title || (isEnding ? tr('Ending') : tr('Milestone'));
}

/* Dấu bám vào tin cuối, mà tin cuối đang được viết thì chưa đụng vào được. */
export function warnWhileReplying() {
    if (is_send_press) toastr.warning(tr('Wait for the current reply to finish (or stop it) first.'), 'Storyline');
    return is_send_press;
}

export function buildUndoMenu(milestoneId) {
    return buildMoreMenu({
        icon: 'fa-solid fa-rotate-left',
        label: tr('Not yet \u2014 undo this'),
        run: () => {
            if (!warnWhileReplying()) undoMilestone(milestoneId);
        },
    });
}

/* ---- Nội dung thẻ ---- */

/* Mọi thứ hiện trên thẻ. Hai lần tính ra giống nhau thì giữ nguyên thẻ cũ. */
function describeCard({ entry, messageIndex }, { storyline, journey }) {
    const card = { id: entry.definition.id, isEnding: entry.isEnding, title: getMilestoneTitle(entry), language: getUiLanguage() };
    if (!entry.isEnding) {
        /* Thứ tự đã tới, không phải vị trí trong Editor. */
        const order = journey.reached.filter(({ isEnding }) => !isEnding).indexOf(entry) + 1;
        return { ...card, order, total: countMilestones(journey).total };
    }
    return {
        ...card,
        storyTitle: storyline.title,
        milestones: countMilestones(journey),
        found: getSeenEndings(storyline).length,
        endingTotal: storyline.endings.length,
        ...summarizeEnding(chat, messageIndex),
    };
}

function buildMilestoneCard({ id, title, order, total }) {
    const card = makeEl('div', 'storyline_milestone_card');
    const { toggle, panel } = buildUndoMenu(id);
    const symbol = makeEl('span', 'storyline_milestone_symbol', MILESTONE_SYMBOLS.reached);
    symbol.setAttribute('aria-hidden', 'true');
    const position = tr('Milestone {n} of {total}', { n: order, total });
    const open = makeButton({
        title: tr('Open the journey'),
        ariaLabel: `${title} \u2014 ${position} \u2014 ${tr('Open the journey')}`,
        className: 'storyline_milestone_open',
    });
    open.append(symbol, makeEl('span', 'storyline_milestone_title', title), makeEl('span', 'storyline_milestone_position', position));
    open.addEventListener('click', openJourney);
    card.append(open, toggle, panel);
    return card;
}

function buildEndingCard({ id, title, storyTitle, milestones, messageCount, hasMovedOn }, storyline) {
    const card = makeEl('div', 'storyline_ending_card');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', title);
    const { toggle, panel } = buildUndoMenu(id);

    /* Dạng thu gọn: một dòng, bấm vào thì mở lại. */
    const line = makeButton({ label: `${ENDING_SYMBOLS.reached} ${title}`, title: tr('Show the ending card'), ariaLabel: title, className: 'storyline_ending_line' });
    line.setAttribute('aria-expanded', 'false');

    const full = makeEl('div', 'storyline_ending_full');
    const star = makeEl('div', 'storyline_ending_star', ENDING_SYMBOLS.reached);
    star.setAttribute('aria-hidden', 'true');
    const facts = [messageCount === 1 ? tr('1 message') : tr('{n} messages', { n: formatNumber(messageCount) })];
    if (milestones.total) facts.push(tr('{n} of {total} milestones', { n: milestones.reached, total: milestones.total }));
    const found = makeEl('div', 'storyline_ending_found');
    found.append(makeEl('span', '', tr('Endings found')), buildEndingStars(storyline));

    const playAgain = makeButton({ icon: 'fa-solid fa-arrow-rotate-right', label: tr('Play again'), className: 'menu_button interactable storyline_button storyline_button_primary' });
    playAgain.addEventListener('click', () => runUiAction(playAgain, () => startNewSession(storyline.id)));
    const keepPlaying = makeButton({ label: tr('Keep playing'), className: 'menu_button interactable storyline_button' });
    const actions = makeEl('div', 'storyline_ending_actions');
    actions.append(playAgain, keepPlaying);

    full.append(
        star,
        makeEl('div', 'storyline_ending_title', title),
        makeEl('div', 'storyline_ending_story', storyTitle),
        makeEl('div', 'storyline_ending_facts', facts.join(' \u00b7 ')),
        found,
        actions,
    );

    const setCollapsed = (isCollapsed) => {
        card.classList.toggle('storyline_ending_collapsed', isCollapsed);
        line.classList.toggle('storyline_hidden', !isCollapsed);
        full.classList.toggle('storyline_hidden', isCollapsed);
    };
    keepPlaying.addEventListener('click', () => {
        setCollapsed(true);
        line.focus();
    });
    line.addEventListener('click', () => {
        setCollapsed(false);
        keepPlaying.focus();
    });
    setCollapsed(hasMovedOn);

    card.append(line, toggle, panel, full);
    return card;
}

/* ---- Vẽ lại ---- */

function insertCard(block, card, isEnding) {
    if (isEnding) block.append(card);
    else block.insertBefore(card, block.querySelector('.mes_text'));
}

/* Dòng "Tool calls: Story Milestone" của SillyTavern chỉ là hậu trường, thẻ đã
   nói thay. CHỈ ẩn bằng class. Tin tool là tin cuối mà không có gì đang viết =
   câu trả lời đã bị xoá còn dấu thì ở lại: phải thấy nó mới xoá được. */
function hideMilestoneToolMessages(isActive) {
    const isWriting = writingFrom !== Infinity;
    for (const element of document.querySelectorAll('#chat .mes')) {
        const messageId = Number(element.getAttribute('mesid'));
        const isOrphan = messageId === chat.length - 1 && !isWriting;
        const message = chat[messageId];
        element.classList.toggle(HIDDEN_TOOL_CLASS, isActive && !!message && !isOrphan && isMilestoneOnlyToolMessage(message));
    }
}

/* Chạy bao nhiêu lần cũng ra cùng kết quả. Tin chưa được nạp ra màn hình thì bỏ
   qua, MORE_MESSAGES_LOADED sẽ gọi lại. */
function drawCards() {
    const active = readActiveJourney();
    const placed = active ? placeCards(active.journey, chat) : [];
    const ready = placed.filter(({ messageIndex }) => messageIndex < writingFrom);
    const kept = new Set();
    hideMilestoneToolMessages(!!active);

    for (const placement of ready) {
        const { entry, messageIndex } = placement;
        if (!entry.isEnding && !areMilestoneCardsShown()) continue;
        const block = document.querySelector(`#chat .mes[mesid="${messageIndex}"] .mes_block`);
        if (!block) continue;

        const view = describeCard(placement, active);
        const signature = JSON.stringify(view);
        let card = [...block.querySelectorAll('.storyline_story_card')].find((candidate) => candidate.dataset.signature === signature);
        if (!card) {
            card = entry.isEnding ? buildEndingCard(view, active.storyline) : buildMilestoneCard(view);
            card.classList.add('storyline_story_card', 'storyline_theme');
            card.dataset.signature = signature;
            if (shownIds && !shownIds.has(view.id)) {
                card.classList.add('storyline_story_card_new');
                card.addEventListener('animationend', () => card.classList.remove('storyline_story_card_new'));
            }
            insertCard(block, card, entry.isEnding);
        }
        kept.add(card);
    }

    for (const card of document.querySelectorAll('#chat .storyline_story_card')) {
        if (!kept.has(card)) card.remove();
    }

    const placedIds = placed.map(({ entry }) => entry.definition.id);
    const readyIds = ready.map(({ entry }) => entry.definition.id);
    shownIds = new Set([...placedIds.filter((id) => shownIds?.has(id)), ...readyIds]);
}

/* Gộp một loạt event thành một lần vẽ, SAU khi mọi bên nghe khác đã chạy xong. */
export function refreshMilestoneCards() {
    if (refreshTimer !== null) return;
    refreshTimer = setTimeout(() => {
        refreshTimer = null;
        drawCards();
    }, 0);
}

function onGenerationStarting(type, _options, dryRun) {
    if (dryRun || type === 'quiet') return;
    const isRewriting = type === 'swipe' || (type === 'regenerate' && !chat[chat.length - 1]?.is_user);
    writingFrom = isRewriting ? chat.length - 1 : chat.length;
    refreshMilestoneCards();
}

function onGenerationOver() {
    writingFrom = Infinity;
    refreshMilestoneCards();
}

function onChatChanged() {
    writingFrom = Infinity;
    shownIds = null;
    refreshMilestoneCards();
}

/* `onPlayAgain(storylineId)`: đường mở phiên mới của Hub. `onOpenJourney()`: mở
   Hub ở khối Journey. */
export function initMilestoneCards({ onPlayAgain, onOpenJourney }) {
    startNewSession = onPlayAgain;
    openJourney = onOpenJourney;
    eventSource.on(event_types.CHAT_CHANGED, onChatChanged);
    eventSource.on(event_types.GENERATION_AFTER_COMMANDS, onGenerationStarting);
    eventSource.on(event_types.GENERATION_ENDED, onGenerationOver);
    eventSource.on(event_types.GENERATION_STOPPED, onGenerationOver);
    /* Mọi đường SillyTavern vẽ lại, chèn, đổi số hoặc bỏ tin. Tin cũ KHÔNG phát
       CHARACTER_MESSAGE_RENDERED khi mở chat hay khi bấm "Show more messages". */
    for (const event of [
        MILESTONES_CHANGED_EVENT,
        event_types.APP_READY,
        event_types.MESSAGE_RECEIVED,
        event_types.CHARACTER_MESSAGE_RENDERED,
        event_types.USER_MESSAGE_RENDERED,
        event_types.TOOL_CALLS_RENDERED,
        event_types.MESSAGE_EDITED,
        event_types.MESSAGE_UPDATED,
        event_types.MESSAGE_DELETED,
        event_types.MESSAGE_SWIPED,
        event_types.MESSAGE_SWIPE_DELETED,
        event_types.MORE_MESSAGES_LOADED,
    ]) {
        eventSource.on(event, refreshMilestoneCards);
    }
}
