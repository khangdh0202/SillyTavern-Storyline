/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Kết cục đã thấy, dạng sao và dạng chữ. DUY NHẤT nơi dựng: thẻ kết cục, Hub,
   Library và Start session đều gọi vào đây. */

import { ENDING_SYMBOLS } from '../storyline/milestones.js';
import { getSeenEndings } from '../storyline/storage.js';
import { tr } from '../storyline/i18n.js';
import { makeEl } from './util.js';

/* Sao lấp từ trái theo SỐ kết đã thấy, không theo vị trí: lấp đúng chỗ thì lộ
   kết nào còn thiếu. */
export function buildEndingStars(storyline) {
    const total = storyline.endings.length;
    const found = getSeenEndings(storyline).length;
    const stars = makeEl('span', 'storyline_stars');
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', tr('{n} of {total}', { n: found, total }));
    stars.append(
        makeEl('span', 'storyline_stars_found', ENDING_SYMBOLS.reached.repeat(found)),
        makeEl('span', 'storyline_stars_missing', ENDING_SYMBOLS.missing.repeat(total - found)),
    );
    return stars;
}

/* Library: "Endings 1/3" cho người đã chơi truyện này, rỗng khi chưa có gì để khoe. */
export function describeEndingProgress(storyline, sessionCount) {
    const total = storyline.endings.length;
    const found = getSeenEndings(storyline).length;
    if (!total || (!sessionCount && !found)) return '';
    return tr('Endings {n}/{total}', { n: found, total });
}

/* "3 secrets to uncover · 3 endings ☆☆☆" cho màn Start. Chỉ có số lượng, KHÔNG
   có tên. null khi truyện không có cột mốc lẫn kết cục. */
export function buildArcOverview(storyline) {
    const { milestones, endings } = storyline;
    const secrets = milestones.length === 1 ? tr('1 secret to uncover') : tr('{n} secrets to uncover', { n: milestones.length });
    const closings = endings.length === 1 ? tr('1 ending') : tr('{n} endings', { n: endings.length });
    const facts = [milestones.length && secrets, endings.length && closings].filter(Boolean);
    if (!facts.length) return null;
    const overview = makeEl('div', 'storyline_arc_overview', facts.join(' \u00b7 '));
    if (endings.length) overview.append(' ', buildEndingStars(storyline));
    return overview;
}
