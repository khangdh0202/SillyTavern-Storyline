/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Luật soạn cột mốc & kết cục trong Editor. THUẦN: không DOM, không import
   SillyTavern. Editor giữ một BẢN NHÁP { milestones, endings }; mỗi mục nháp
   giữ cả khoảnh khắc lẫn chỉ số để đổi qua lại không mất chữ đã gõ. */

import { MILESTONE_LIMITS } from './constants.js';
import { STAT_TESTS, isSameStatName } from './milestones.js';

/* Tới bằng cách nào. */
export const TRIGGERS = { MOMENT: 'moment', STAT: 'stat' };

export const ARC_ISSUES = {
    NO_MOMENT: 'no-moment',
    INCOMPLETE_STAT: 'incomplete-stat',
    NO_TRUTH: 'no-truth',
    STAT_NOT_READY: 'stat-not-ready',
    STAT_ADD_ON_OFF: 'stat-add-on-off',
    UNKNOWN_STAT: 'unknown-stat',
    NO_ENDING: 'no-ending',
};

/* ---- Bản nháp <-> định nghĩa truyện ---- */

function toDraft({ stat, ...definition }) {
    return {
        ...definition,
        trigger: stat ? TRIGGERS.STAT : TRIGGERS.MOMENT,
        stat: stat ? { ...stat } : { character: '', name: '', op: '>=', value: null },
    };
}

/* `id` do bên gọi cấp và KHÔNG BAO GIỜ đổi: dấu trên tin nhắn bám theo nó. */
export function createDraft(id) {
    return toDraft({ id, title: '', after: '', moment: '', stat: null, clues: '', truth: '', hint: '' });
}

/* Mục vừa thêm, chưa gõ gì: xoá không mất chữ nào. */
export function isBlank({ title, moment, clues, truth, hint, stat }) {
    return ![title, moment, clues, truth, hint, stat.character, stat.name].some((text) => text.trim()) && stat.value === null;
}

export function createArc(storyline) {
    return { milestones: storyline.milestones.map(toDraft), endings: storyline.endings.map(toDraft) };
}

/* Chỉ giữ loại điều kiện đang chọn. */
function toDefinition({ trigger, ...draft }) {
    const isStat = trigger === TRIGGERS.STAT;
    return { ...draft, moment: isStat ? '' : draft.moment, stat: isStat ? { ...draft.stat } : null };
}

export function toDefinitions(arc) {
    return { milestones: arc.milestones.map(toDefinition), endings: arc.endings.map(toDefinition) };
}

/* ---- Thứ tự và quan hệ cha con ---- */

/* 0 -> A ... 25 -> Z, 26 -> AA. */
function toLetters(index) {
    return (index >= 26 ? toLetters(Math.floor(index / 26) - 1) : '') + String.fromCharCode(65 + (index % 26));
}

/* Số thứ tự hiện cho tác giả: cột mốc 1, 2, 3; kết cục A, B, C. */
export function getLabel(arc, draft) {
    const index = arc.milestones.indexOf(draft);
    return index === -1 ? toLetters(arc.endings.indexOf(draft)) : String(index + 1);
}

export function findParent(arc, draft) {
    return arc.milestones.find(({ id }) => id === draft.after) ?? null;
}

/* Cột mốc chỉ mở sau thứ nằm TRÊN nó, nên không thể có vòng lặp. */
export function listParentChoices(arc, draft) {
    const index = arc.milestones.indexOf(draft);
    return index === -1 ? arc.milestones : arc.milestones.slice(0, index);
}

export function listChildren(arc, draft) {
    return [...arc.milestones, ...arc.endings].filter(({ after }) => after === draft.id);
}

/* `direction`: -1 lên, 1 xuống. `isBlocked`: có hàng kế bên nhưng đó là cha
   (khi đi lên) hoặc con (khi đi xuống). */
export function checkMove(list, draft, direction) {
    const index = list.indexOf(draft);
    const neighbor = list[index + direction];
    const [parent, child] = direction < 0 ? [neighbor, draft] : [draft, neighbor];
    const isBlocked = !!neighbor && child.after === parent.id;
    return { isPossible: !!neighbor && !isBlocked, isBlocked };
}

export function moveDraft(list, draft, direction) {
    if (!checkMove(list, draft, direction).isPossible) return false;
    const index = list.indexOf(draft);
    [list[index], list[index + direction]] = [list[index + direction], draft];
    return true;
}

/* Con của mục bị xoá chuyển sang cha của nó. */
export function removeDraft(arc, draft) {
    for (const child of listChildren(arc, draft)) child.after = draft.after;
    for (const list of [arc.milestones, arc.endings]) {
        if (list.includes(draft)) list.splice(list.indexOf(draft), 1);
    }
}

export function isArcFull(arc) {
    return arc.milestones.length + arc.endings.length >= MILESTONE_LIMITS.perStory;
}

/* ---- Tab Check ---- */

function isStatComplete({ character, name, op, value }) {
    return !!character.trim() && !!name.trim() && Object.hasOwn(STAT_TESTS, op) && value !== null;
}

/* Không biết nhân vật có chỉ số gì thì coi như đúng: đừng báo nhầm. */
function isStatKnown({ character, name }, getStatNames) {
    const names = getStatNames(character);
    return !names.length || names.some((known) => isSameStatName(known, name));
}

/* Mỗi lỗi kèm mục nháp cần sửa; NO_ENDING thì không thuộc mục nào.
   `isStatReady`: Character State đang chạy. `isStatAddOnOn`: truyện bật sẵn
   add-on của nó. `getStatNames(character)`: rỗng = không biết. */
export function findArcIssues(arc, { isStatReady, isStatAddOnOn, getStatNames }) {
    const drafts = [...arc.milestones, ...arc.endings];
    const usesStat = ({ trigger }) => trigger === TRIGGERS.STAT;
    const issues = [];
    for (const draft of drafts) {
        if (usesStat(draft) && !isStatComplete(draft.stat)) issues.push({ kind: ARC_ISSUES.INCOMPLETE_STAT, draft });
        else if (usesStat(draft) && !isStatKnown(draft.stat, getStatNames)) issues.push({ kind: ARC_ISSUES.UNKNOWN_STAT, draft });
        if (!usesStat(draft) && !draft.moment.trim()) issues.push({ kind: ARC_ISSUES.NO_MOMENT, draft });
        if (!draft.truth.trim()) issues.push({ kind: ARC_ISSUES.NO_TRUTH, draft });
    }
    const statDraft = drafts.find(usesStat);
    if (statDraft && !isStatReady) issues.push({ kind: ARC_ISSUES.STAT_NOT_READY, draft: statDraft });
    else if (statDraft && !isStatAddOnOn) issues.push({ kind: ARC_ISSUES.STAT_ADD_ON_OFF, draft: statDraft });
    if (arc.milestones.length && !arc.endings.length) issues.push({ kind: ARC_ISSUES.NO_ENDING, draft: null });
    return issues;
}
