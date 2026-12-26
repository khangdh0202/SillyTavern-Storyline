/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Truyện mẫu đi kèm extension và dải tin mới của Library. Chỉ tìm / nhập truyện
   và dựng nút; Library quyết định khi nào hiện và tự mở màn Start. */

import { EXTENSION_FOLDER, RELEASE_NOTICE_ID } from '../storyline/constants.js';
import { tr } from '../storyline/i18n.js';
import { findMatchingStoryline, importStoryline, isNoticeSeen, markNoticeSeen } from '../storyline/storage.js';
import { makeButton, makeEl, runUiAction } from './util.js';

/* Truyện mẫu trong Library: bản y hệt đang có, không có thì nhập bản mới. null
   khi không tải được (đã báo lỗi). */
export async function loadExampleStory() {
    try {
        const response = await fetch(`/scripts/extensions/${EXTENSION_FOLDER}/examples/sample-storyline.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const jsonText = await response.text();
        const existing = findMatchingStoryline(jsonText);
        if (existing) return existing;
        const result = importStoryline(jsonText);
        if (!result.ok) throw new Error(result.error);
        return result.storyline;
    } catch (error) {
        toastr.error(tr('Could not load the example story: {message}', { message: error.message }), 'Storyline');
        return null;
    }
}

/* Mọi nút mở truyện mẫu dựng ở đây. `onPlay` là đường mở của Library. */
export function buildExampleButton({ isPrimary = false, onPlay }) {
    const button = makeButton({
        icon: 'fa-solid fa-play',
        label: tr('Play the example story'),
        className: `menu_button interactable storyline_button storyline_example_button${isPrimary ? ' storyline_button_primary' : ''}`,
    });
    button.addEventListener('click', () => runUiAction(button, onPlay));
    return button;
}

export function isReleaseNoticeDue() {
    return !isNoticeSeen(RELEASE_NOTICE_ID);
}

export function closeReleaseNotice() {
    markNoticeSeen(RELEASE_NOTICE_ID);
}

export function buildReleaseNotice({ onPlay, onDismiss }) {
    const notice = makeEl('div', 'storyline_release_notice');
    notice.setAttribute('role', 'note');
    const symbol = makeEl('span', 'storyline_release_notice_symbol', '\u2726');
    symbol.setAttribute('aria-hidden', 'true');
    const text = makeEl('div', 'storyline_release_notice_text');
    text.append(
        makeEl('div', 'storyline_release_notice_title', tr('New: secrets the AI can\'t spoil')),
        makeEl('div', 'storyline_field_hint', tr('The storyteller learns each secret only when you get there.')),
        buildExampleButton({ isPrimary: true, onPlay }),
    );
    const dismiss = makeButton({ icon: 'fa-solid fa-xmark', title: tr('Dismiss'), className: 'storyline_release_notice_dismiss' });
    dismiss.addEventListener('click', onDismiss);
    notice.append(symbol, text, dismiss);
    return notice;
}
