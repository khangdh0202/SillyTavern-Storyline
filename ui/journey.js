/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Khối Journey của Story Hub: đã tới đâu, đang mở gì, thấy mấy kết cục.
   KHÔNG BAO GIỜ hiện sự thật; tên cột mốc chưa tới chỉ hiện trong hộp xác nhận
   đánh dấu tay, sau khi người chơi đã bấm. */

import { chat, getFirstDisplayedMessageId, showMoreMessages } from '../../../../../script.js';
import { POPUP_RESULT, POPUP_TYPE, callGenericPopup } from '../../../../../scripts/popup.js';
import { markMilestoneByHand, readActiveJourney } from '../storyline/milestone-tracker.js';
import { MILESTONE_STATUS, countMilestones, getSymbol, placeCards } from '../storyline/milestones.js';
import { areMilestoneCardsShown, setMilestoneCardsShown } from '../storyline/storage.js';
import { readChatState } from '../storyline/chat.js';
import { isWorldStateAvailable, isWorldStateFunctionActive, readStat } from '../storyline/world-state-bridge.js';
import { tr } from '../storyline/i18n.js';
import { buildEndingStars } from './ending-stars.js';
import { buildUndoMenu, fillPlayerName, getMilestoneTitle, refreshMilestoneCards, warnWhileReplying } from './milestone-cards.js';
import { buildMoreMenu, escapeHtml, makeButton, makeEl, runUiAction, scrollToTopOf } from './util.js';

const FLASH_CLASS = 'storyline_mes_flash';

/* Tin cũ có thể chưa được nạp ra màn hình ("Show more messages"). */
async function jumpToMessage(messageId) {
    const firstShownId = getFirstDisplayedMessageId();
    if (messageId < firstShownId) await showMoreMessages(firstShownId - messageId);
    const target = document.querySelector(`#chat .mes[mesid="${messageId}"]`);
    if (!target) throw new Error(tr('Message #{n} could not be shown.', { n: messageId }));
    scrollToTopOf(document.querySelector('#chat'), target);
    target.classList.add(FLASH_CLASS);
    setTimeout(() => target.classList.remove(FLASH_CLASS), 1800);
}

function buildSymbol(entry) {
    const element = makeEl('span', `storyline_milestone_symbol${entry.isEnding ? ' storyline_ending_symbol' : ''}`, getSymbol(entry));
    element.setAttribute('aria-hidden', 'true');
    return element;
}

function buildReachedRow(entry, messageId, closeHub) {
    const row = makeEl('div', 'storyline_journey_row storyline_journey_row_reached');
    const title = getMilestoneTitle(entry);
    const jump = makeButton({
        title: tr('Go to message #{n}', { n: messageId }),
        ariaLabel: `${title} \u2014 ${tr('Go to message #{n}', { n: messageId })}`,
        className: 'storyline_journey_jump',
    });
    jump.append(
        buildSymbol(entry),
        makeEl('span', 'storyline_milestone_title', title),
        makeEl('span', 'storyline_journey_where', `#${messageId}`),
        makeEl('i', 'fa-solid fa-chevron-right fa-fw'),
    );
    jump.addEventListener('click', () => runUiAction(jump, async () => {
        await closeHub();
        await jumpToMessage(messageId);
    }));
    const { toggle, panel } = buildUndoMenu(entry.definition.id);
    row.append(jump, toggle, panel);
    return row;
}

async function confirmReached(entry) {
    if (warnWhileReplying()) return;
    const confirmed = await callGenericPopup(
        escapeHtml(tr('Did the story already get to "{title}"?', { title: getMilestoneTitle(entry) })),
        POPUP_TYPE.CONFIRM,
        '',
        { okButton: tr('Yes, mark it'), cancelButton: tr('Not yet') },
    );
    if (confirmed !== POPUP_RESULT.AFFIRMATIVE || warnWhileReplying()) return;
    if (!markMilestoneByHand(entry.definition.id).ok) toastr.warning(tr('This moment cannot be marked right now.'), 'Storyline');
}

/* Cột mốc chỉ số đứng im thì nói vì sao. '' = đọc được số, hoặc lý do nằm ở
   nội dung truyện: nói ra là lộ tên nhân vật và chỉ số. */
function describeStatBlock({ character, name }, storyline) {
    if (!isWorldStateAvailable()) return tr('Needs Character State, which is not running.');
    if (readStat(character, name).ok || isWorldStateFunctionActive(storyline, readChatState())) return '';
    return tr('Needs the Character State add-on, which is off in this session.');
}

function buildOpenRow(entry, storyline) {
    const { hint, stat } = entry.definition;
    const row = makeEl('div', 'storyline_journey_row');
    const hintText = fillPlayerName(hint);
    const text = makeEl('div', 'storyline_journey_hint', hintText ? `\u201c${hintText}\u201d` : '???');
    const note = stat && describeStatBlock(stat, storyline);
    if (note) text.append(makeEl('div', 'storyline_journey_note', note));
    const { toggle, panel } = buildMoreMenu({
        icon: 'fa-solid fa-check',
        label: tr('The story already got here'),
        run: () => confirmReached(entry),
    });
    row.append(buildSymbol(entry), text, toggle, panel);
    return row;
}

function buildCardSwitch() {
    const label = makeEl('label', 'checkbox_label storyline_journey_switch');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = areMilestoneCardsShown();
    input.addEventListener('change', () => {
        setMilestoneCardsShown(input.checked);
        refreshMilestoneCards();
    });
    label.append(input, makeEl('span', '', tr('Show milestone cards in chat')));
    return label;
}

function buildJourney({ storyline, journey }, closeHub) {
    const { reached, total } = countMilestones(journey);
    const head = makeEl('div', 'storyline_hub_card_head');
    const label = makeEl('div', 'storyline_settings_label');
    label.append(makeEl('i', 'fa-solid fa-route fa-fw'), ' ', tr('Journey'));
    head.append(label);
    if (total) head.append(makeEl('div', 'storyline_hub_count', tr('{n} of {total} milestones', { n: reached, total })));

    /* Tới tin có cảnh được kể; chưa kể thì tới tin mang dấu. */
    const cardIndexes = new Map(placeCards(journey, chat).map(({ entry, messageIndex }) => [entry, messageIndex]));
    const list = makeEl('div', 'storyline_journey_list');
    list.append(...journey.reached.map((entry) => buildReachedRow(entry, cardIndexes.get(entry) ?? entry.mark.messageIndex, closeHub)));

    /* Phiên đã kết: phần còn lại không tới được nữa. */
    if (!journey.ending) {
        list.append(...journey.open.map((entry) => buildOpenRow(entry, storyline)));
        const hidden = journey.entries.filter((entry) => !entry.isEnding && entry.status === MILESTONE_STATUS.LOCKED).length;
        if (hidden) list.append(makeEl('div', 'storyline_journey_more', tr('+{n} still hidden', { n: hidden })));
    }

    const parts = [head, list];
    if (storyline.endings.length) {
        const endings = makeEl('div', 'storyline_journey_endings');
        endings.append(makeEl('span', '', tr('Endings found')), buildEndingStars(storyline));
        parts.push(endings);
    }
    if (total) parts.push(buildCardSwitch());
    return parts;
}

/* Truyện không có cột mốc thì cả khối biến mất. `closeHub` đóng Hub đang che
   chat trước khi nhảy tới tin. */
export function renderJourney(container, { closeHub }) {
    const active = readActiveJourney();
    container.classList.toggle('storyline_hidden', !active);
    container.replaceChildren(...(active ? buildJourney(active, closeHub) : []));
}
