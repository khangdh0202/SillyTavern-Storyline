/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Người chơi của phiên. Nơi DUY NHẤT quyết định ai là người chơi, tên gì, và
   điền macro của SillyTavern vào chữ do Storyline dựng. Một phiên chỉ có MỘT
   người chơi mang MỘT tên: chọn thẻ thì là thẻ, không thì là persona.
   Chỗ khác KHÔNG gọi thẳng `substituteParams`, KHÔNG lấy `name1` làm tên người
   chơi (suite `lint` canh). */

import { getThumbnailUrl, name1, substituteParams } from '../../../../../script.js';
import { power_user } from '../../../../../scripts/power-user.js';
import { estimateTokens, findCard, getCardText, resolveCard, truncateToTokenBudget } from './characters.js';

/* Chữ gửi AI: luôn tiếng Anh, KHÔNG qua tr(). */
const UNNAMED_PLAYER = 'the player';
/* Trong thẻ nhân vật, {{user}} là người đang nói chuyện VỚI nhân vật đó. Khi
   thẻ là người chơi thì điền tên người chơi vào sẽ thành tự nói về mình. */
const CARD_COUNTERPART = 'the other person';

/* Tính ngay được, dùng cho cả giao diện: SillyTavern luôn có sẵn tên của mọi
   thẻ, kể cả thẻ chưa tải phần thân.
   `card` = null là chơi bằng persona. Có `avatar` mà `card` null nghĩa là thẻ đã
   bị xoá, phiên quay về persona.
   `mode`: 'persona' | 'card' là lựa chọn của phiên; 'storyline' (cả phiên cũ
   chưa từng chọn) theo thẻ mặc định của truyện. */
export function resolvePlayer(storyline, chatState) {
    const settings = chatState?.settings ?? {};
    const mode = ['persona', 'card'].includes(settings.userCardMode) ? settings.userCardMode : 'storyline';
    const chosen = { persona: '', card: settings.userCardAvatar, storyline: storyline?.userCard?.avatar }[mode];
    const avatar = String(chosen ?? '').trim();
    const card = avatar ? findCard(avatar) : null;
    const name = String((card ? card.name : name1) ?? '').trim() || UNNAMED_PLAYER;
    return { mode, avatar, card, name };
}

/* Gắn tên và ảnh của thẻ người chơi vào tin vừa gửi. Trả true nếu có đổi.
   Tin mang tên KHÁC persona hiện tại là người chơi cố ý (`/send name=…`): giữ
   nguyên. KHÔNG ghi `original_avatar`: Character State dùng nó để tìm nhân vật
   đang nói. */
export function applyPlayerCard(message, { card, avatar, name }) {
    if (!card || !message.is_user || message.is_system || message.name !== name1) return false;
    message.name = name;
    message.force_avatar = getThumbnailUrl('avatar', avatar);
    return true;
}

/* Persona ĐANG DÙNG nằm ở power_user.persona_description. persona_descriptions
   có khoá là AVATAR của persona, không phải name1. */
function getPersonaDescription() {
    return String(power_user?.persona_description ?? '').trim();
}

/* Thân thẻ trọn, và bản cắt theo `maxTokens` cho lúc prompt tràn. Macro điền MỘT
   lần cho cả hai bản và TRƯỚC khi cắt, để không cắt đôi một macro. `{{persona}}`
   trong thẻ là mô tả của người đối diện, mà người đó không có mô tả. */
async function loadCardSheet({ avatar, name }, maxTokens) {
    const { description, personality } = getCardText(await resolveCard(avatar));
    const passages = [description, personality].map((text) => substituteParams(text, {
        name1Override: CARD_COUNTERPART,
        name2Override: name,
        dynamicMacros: { persona: '' },
    }).trim()).filter(Boolean);
    const shortened = [];
    for (const text of passages) {
        const part = truncateToTokenBudget(text, Math.max(0, maxTokens - estimateTokens(shortened.join('\n\n'))));
        if (part) shortened.push(part);
    }
    return { sheet: passages.join('\n\n'), shortSheet: shortened.join('\n\n') };
}

/* resolvePlayer + `sheet`: thân thẻ TRỌN, hoặc mô tả persona. Thẻ trống nội dung
   thì `sheet` rỗng, KHÔNG lấy persona bù vào. `shortSheet` chỉ có khi chơi bằng
   thẻ: mô tả persona không bao giờ bị rút. */
export async function loadPlayer(storyline, chatState) {
    const player = resolvePlayer(storyline, chatState);
    const sheets = player.card
        ? await loadCardSheet(player, storyline.settings.maxTokensPerCharacter)
        : { sheet: getPersonaDescription(), shortSheet: '' };
    return { ...player, ...sheets };
}

/* Điền macro theo người chơi do loadPlayer trả về. Persona thì để SillyTavern
   tự lo, đúng như chat thường. `characterName`: chữ này là của MỘT nhân vật, nên
   {{char}} là tên nhân vật đó; bỏ trống thì {{char}} là thẻ ẩn giữ chat. */
export function fillPlayerMacros(text, player, characterName = undefined) {
    const asPlayer = player.card ? { name1Override: player.name, dynamicMacros: { persona: player.sheet } } : {};
    return substituteParams(text, { ...asPlayer, name2Override: characterName });
}
