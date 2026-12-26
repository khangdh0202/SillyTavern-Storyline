/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Nút dùng chung cho mọi danh sách và ô chữ của Editor. KHÔNG giữ trạng thái. */

import { Popup, POPUP_RESULT, POPUP_TYPE } from '../../../../../scripts/popup.js';
import { estimateTokens } from '../storyline/characters.js';
import { formatNumber, tr } from '../storyline/i18n.js';
import { makeButton, makeEl } from './util.js';

/* Báo cho Editor (nghe ở phần tử gốc) biết có hàng vừa thêm, bớt hoặc đổi. */
export function requestRefresh(element) {
    element.dispatchEvent(new CustomEvent('storyline-rows-changed', { bubbles: true }));
}

/* ---------------------------------------------------------------------------
 * Hàng tab không bao giờ khuất.
 * ------------------------------------------------------------------------ */

const COMPACT_TABS_CLASS = 'storyline_tabs_compact';

/* Đo bề ngang THẬT của hàng tab với đủ chữ; tràn thì chỉ tab đang mở giữ chữ.
   Trả { measure, stop }: gọi `measure` khi chữ trong tab đổi (hàng tab không đổi
   cỡ nên observer không biết), `stop` khi đóng Editor. */
export function watchTabFit(tabRow) {
    const measure = () => {
        /* Đang ẩn (chưa mở popup, đang ở màn con) thì chưa đo được gì. */
        if (!tabRow.clientWidth) return;
        tabRow.classList.remove(COMPACT_TABS_CLASS);
        tabRow.classList.toggle(COMPACT_TABS_CLASS, tabRow.scrollWidth > tabRow.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(tabRow);
    return { measure, stop: () => observer.disconnect() };
}

/* ---------------------------------------------------------------------------
 * Expanded textarea editor.
 * ------------------------------------------------------------------------ */

export function wrapWithExpandButton(textarea) {
    if (textarea.dataset.storylineExpandAttached) return;
    textarea.dataset.storylineExpandAttached = 'true';
    const wrapper = document.createElement('div');
    wrapper.classList.add('storyline_textarea_wrap');
    textarea.before(wrapper);
    wrapper.append(textarea);
    const button = makeButton({
        icon: 'fa-solid fa-expand',
        title: tr('Expand editor'),
        className: 'storyline_expand_button',
    });
    button.addEventListener('click', () => openExpandedEditor(textarea));
    wrapper.append(button);
}

function findExpandedEditorLabel(textarea) {
    const cardTitle = textarea.closest('.storyline_card')?.querySelector('.storyline_card_title')?.childNodes;
    const fieldLabel = textarea.closest('.storyline_field')?.querySelector('.storyline_field_label')?.firstChild?.textContent?.trim();
    if (fieldLabel) return fieldLabel;
    if (textarea.closest('.storyline_scenario_row')) return tr('Opening');
    if (textarea.closest('.storyline_function_row')) return tr('Add-on instruction');
    if (cardTitle) {
        const text = Array.from(cardTitle).filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent).join(' ').trim();
        if (text) return text;
    }
    return tr('Expanded editor');
}

async function openExpandedEditor(textarea) {
    const content = makeEl('div', 'storyline_expanded_editor storyline_theme');
    const header = makeEl('div', 'storyline_popup_hero');
    const iconBox = makeEl('div', 'storyline_popup_hero_icon');
    iconBox.append(makeEl('i', 'fa-solid fa-up-right-and-down-left-from-center fa-fw'));
    const headerMain = makeEl('div', 'storyline_popup_hero_main');
    headerMain.append(
        makeEl('div', 'storyline_popup_hero_title', findExpandedEditorLabel(textarea)),
        makeEl('div', 'storyline_popup_hero_sub', tr('Expanded editing — Apply copies the text back to the editor.')),
    );
    header.append(iconBox, headerMain);

    const big = document.createElement('textarea');
    big.classList.add('storyline_control', 'storyline_textarea', 'storyline_textarea_expanded');
    big.value = textarea.value;
    big.placeholder = textarea.placeholder;
    /* Keep the source's character cap (U14 — Apply used to bypass it). */
    if (textarea.maxLength > 0) big.maxLength = textarea.maxLength;

    const counter = makeEl('div', 'storyline_token_counter');
    const updateCounter = () => {
        counter.textContent = tr('{chars} characters · ≈ {tokens} tokens', { chars: formatNumber(big.value.length), tokens: formatNumber(estimateTokens(big.value)) });
    };
    big.addEventListener('input', updateCounter);
    updateCounter();

    content.append(header, big, counter);
    const popup = new Popup(content, POPUP_TYPE.TEXT, '', {
        okButton: tr('Apply'),
        cancelButton: tr('Cancel'),
        wide: true,
        large: true,
        allowVerticalScrolling: true,
    });
    const result = await popup.show();
    if (result !== POPUP_RESULT.AFFIRMATIVE) return;
    textarea.value = textarea.maxLength > 0 ? big.value.slice(0, textarea.maxLength) : big.value;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
}

/* ---------------------------------------------------------------------------
 * Reorderable rows: an up/down pair. The row keeps keyboard focus on the
 * button that moved it, so it can be walked several steps in a row.
 * ------------------------------------------------------------------------ */

const MOVE_CLASSES = { [-1]: 'storyline_row_move_up', 1: 'storyline_row_move_down' };

/* `move(direction)` reorders the row: -1 up, 1 down. */
export function makeMoveButtons(move) {
    const [up, down] = [-1, 1].map((direction) => makeButton({
        icon: direction < 0 ? 'fa-solid fa-arrow-up' : 'fa-solid fa-arrow-down',
        title: direction < 0 ? tr('Move up') : tr('Move down'),
        className: `menu_button menu_button_icon interactable storyline_row_move ${MOVE_CLASSES[direction]}`,
    }));
    for (const [button, other, direction] of [[up, down, -1], [down, up, 1]]) {
        button.addEventListener('click', () => {
            move(direction);
            (button.disabled || button.classList.contains('storyline_invisible') ? other : button).focus();
        });
    }
    return [up, down];
}

/* The pair for a row whose order lives in the DOM itself. */
export function makeSiblingMoveButtons(row) {
    return makeMoveButtons((direction) => {
        const sibling = direction < 0 ? row.previousElementSibling : row.nextElementSibling;
        if (!sibling) return;
        if (direction < 0) sibling.before(row);
        else sibling.after(row);
        refreshMoveButtons(row.parentElement);
        requestRefresh(row);
    });
}

/* First row has no "up", last row has no "down". */
export function refreshMoveButtons(list) {
    if (!list) return;
    const rows = Array.from(list.children).filter((child) => child.querySelector('.storyline_row_move'));
    rows.forEach((row, index) => {
        row.querySelector(`.${MOVE_CLASSES[-1]}`).classList.toggle('storyline_invisible', index === 0);
        row.querySelector(`.${MOVE_CLASSES[1]}`).classList.toggle('storyline_invisible', index === rows.length - 1);
    });
}
