/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Tên người kể trên tin của AI. Nơi DUY NHẤT đặt tên đó lên tin và trả lại tên
   cũ. Chỉ sửa dữ liệu của tin; vẽ lại và lưu chat là việc của chat.js. */

import { DEFAULT_STORYLINE_SETTINGS } from './constants.js';

/* { label: tên đã đặt, original: tên trước đó }. Nằm ở gốc của tin, KHÔNG nằm
   trong `extra`: mỗi swipe có `extra` riêng, còn `name` thì cả tin dùng chung. */
const SPEAKER_KEY = 'storyline_speaker';

/* Truyện đã bị xoá (null) thì là tên mặc định. */
export function getSpeakerLabel(storyline) {
    return storyline?.settings?.speakerLabel || DEFAULT_STORYLINE_SETTINGS.speakerLabel;
}

/* Tin `/sys` là người chơi tự viết: không đụng tới, kể cả khi nó trùng tên người
   kể (`/sysname Narrator`). */
function isReply(message) {
    return !message.is_user && message.extra?.type !== 'narrator';
}

/* Tin nào mang tên người kể khi đang gắn truyện. */
export function isNarrated(message) {
    return isReply(message) && !message.is_system;
}

/* Trả true nếu có đổi. */
export function applySpeakerLabel(message, label) {
    if (!isNarrated(message) || message.name === label) return false;
    /* Tên đang có là tên Storyline đặt lần trước (tác giả đổi nhãn, gắn truyện
       khác): giữ tên gốc đã ghi. Không thì đó chính là tên gốc, kể cả khi
       SillyTavern vừa đổi nó theo tên mới của thẻ nhân vật. */
    const applied = message[SPEAKER_KEY];
    const original = applied?.label === message.name ? applied.original : message.name;
    message[SPEAKER_KEY] = { label, original };
    message.name = label;
    return true;
}

/* Trả true nếu có đổi. Tin gắn truyện từ bản 0.5.0 trở về trước không ghi tên
   gốc: tin mang đúng `label` thì lấy `characterName`, tên SillyTavern đặt cho
   mọi câu trả lời trong chat một nhân vật. KHÔNG bỏ qua `is_system`: tin người
   chơi đã ẩn vẫn là câu trả lời. */
export function restoreSpeaker(message, { label, characterName }) {
    const applied = message[SPEAKER_KEY] ?? (isReply(message) ? { label, original: characterName } : null);
    delete message[SPEAKER_KEY];
    if (message.name !== applied?.label) return false;
    message.name = applied.original;
    return true;
}
