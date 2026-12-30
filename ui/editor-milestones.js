/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Phần Milestones và Endings của tab Arc. Bản nháp là nguồn duy nhất: ô nhập ghi
   thẳng vào nháp, mọi nhãn và nút vẽ lại từ nháp. Luật nằm hết ở
   storyline/milestone-editing.js. */

import { POPUP_RESULT, POPUP_TYPE, callGenericPopup } from '../../../../../scripts/popup.js';
import { uuidv4 } from '../../../../../scripts/utils.js';
import { BUILT_IN_FUNCTIONS, MILESTONE_LIMITS } from '../storyline/constants.js';
import { formatNumber, tr } from '../storyline/i18n.js';
import { describeIntegrationStatus, getIntegrationStatus, isIntegrationReady } from '../storyline/integrations.js';
import {
    ARC_ISSUES,
    TRIGGERS,
    checkMove,
    createArc,
    createDraft,
    findArcIssues,
    findParent,
    getLabel,
    isArcFull,
    isBlank,
    listChildren,
    listParentChoices,
    moveDraft,
    removeDraft,
    toDefinitions,
} from '../storyline/milestone-editing.js';
import { STAT_SYMBOLS } from '../storyline/milestones.js';
import { WORLD_STATE_FUNCTION_ID } from '../storyline/world-state-bridge.js';
import { makeMoveButtons, requestRefresh, wrapWithExpandButton } from './editor-controls.js';
import { buildEmptyState, escapeHtml, makeButton, makeEl, runUiAction, scrollToTopOf, upgradeControl } from './util.js';

const PLAYER_NAME = '{{user}}';

/* Bảng có thể dài: Check chỉ kể vài tên đầu. */
const STAT_NAMES_IN_ISSUE = 8;

function getWording(isEnding) {
    return isEnding ? {
        title: tr('The ninth flame'),
        moment: tr('{{user}} climbs the tower and relights the Ninth Lamp.'),
        truth: tr('The drowned stop at the tideline. Someone {{user}} knew is standing among them.'),
        truthHint: tr('How the last scene should play out.'),
        clues: tr('There is still oil in the lamp. The stair is unguarded at low tide.'),
        hint: tr('A dark lamp can be lit again.'),
        remove: tr('Delete this ending'),
    } : {
        title: tr('Who put out the lamp'),
        moment: tr('{{user}} gets the Guildmaster alone and asks about the lamp.'),
        truth: tr('Orsa put the lamp out herself, to bargain with what lives under the harbor.'),
        truthHint: tr('The secret itself.'),
        clues: tr('Lamp oil on her gloves. She never looks at the water.'),
        hint: tr('The Guildmaster smells of lamp oil.'),
        remove: tr('Delete this milestone'),
    };
}

/* ---- Ô nhập ---- */

const ARC_LONG_TEXT_ROWS = 4;

const AUDIENCES = {
    AI: () => ({ tone: 'ai', icon: 'fa-robot', label: tr('Sent to AI') }),
    AI_WHEN_REACHED: () => ({ tone: 'reached', icon: 'fa-lock', label: tr('Sent to AI when reached') }),
    PLAYER: () => ({ tone: 'player', icon: 'fa-eye', label: tr('Players only') }),
};

function buildFieldLabel(text, audience) {
    const label = makeEl('span', 'storyline_field_label', text);
    if (!audience) return label;
    const { tone, icon, label: audienceLabel } = audience();
    const chip = makeEl('span', `storyline_audience storyline_audience_${tone}`);
    chip.append(makeEl('i', `fa-solid ${icon} fa-fw`), audienceLabel);
    label.append(' ', chip);
    return label;
}

function buildField(text, control, { audience = null, hint = '' } = {}) {
    const field = makeEl('label', 'storyline_field');
    field.append(buildFieldLabel(text, audience));
    if (hint) field.append(makeEl('span', 'storyline_field_hint', hint));
    field.append(control);
    if (control.tagName === 'TEXTAREA') wrapWithExpandButton(control);
    return field;
}

/* Ô chữ gắn với một trường của nháp. Editor nghe `input` ở phần tử gốc nên ở đây
   chỉ cần ghi giá trị. */
function buildTextControl(target, key, { rows = 0, maxLength = MILESTONE_LIMITS[key], placeholder = '' } = {}) {
    const control = document.createElement(rows ? 'textarea' : 'input');
    if (rows) control.rows = rows;
    else control.type = 'text';
    control.className = `storyline_control${rows ? ' storyline_textarea' : ''}`;
    control.maxLength = maxLength;
    control.placeholder = placeholder;
    control.value = target[key];
    control.addEventListener('input', () => { target[key] = control.value; });
    return control;
}

function buildOption(value, text) {
    const option = makeEl('option', '', text);
    option.value = value;
    return option;
}

function buildStatFields(draft, { fillIntegrationSlot, getStatNames }) {
    const { stat } = draft;
    const box = makeEl('div', 'storyline_arc_stat');
    const source = makeEl('div', 'storyline_field_hint', tr('Stats live in the Character State extension, on each character\'s sheet. Storyline only reads them. Example: Lise \u00b7 Trust \u2265 70 opens this once Trust gets to 70.'));
    const maxLength = MILESTONE_LIMITS.statName;
    const character = buildTextControl(stat, 'character', { maxLength, placeholder: tr('Character') });
    character.setAttribute('list', 'storyline_editor_stat_characters');
    const name = buildTextControl(stat, 'name', { maxLength, placeholder: tr('Stat, e.g. Trust') });
    const names = makeEl('datalist');
    names.id = `storyline_stat_names_${draft.id}`;
    name.setAttribute('list', names.id);
    /* Hỏi lúc sắp gõ: nhân vật vừa được chọn ở ô bên cạnh. */
    name.addEventListener('focus', () => names.replaceChildren(...getStatNames(stat.character).map((known) => buildOption(known, known))));

    const test = makeEl('select', 'storyline_control storyline_arc_stat_test');
    test.append(...Object.entries(STAT_SYMBOLS).map(([op, symbol]) => buildOption(op, symbol)));
    test.value = stat.op;
    test.addEventListener('change', () => { stat.op = test.value; });

    const value = makeEl('input', 'storyline_control storyline_arc_stat_value');
    value.type = 'number';
    value.step = 'any';
    value.placeholder = '70';
    value.value = stat.value ?? '';
    value.addEventListener('input', () => { stat.value = value.value === '' ? null : Number(value.value); });

    for (const [control, label] of [[character, tr('Character')], [name, tr('Stat')], [test, tr('Comparison')], [value, tr('Value')]]) {
        control.setAttribute('aria-label', label);
    }
    const slot = makeEl('div', 'storyline_integration_slot');
    slot.dataset.functionId = WORLD_STATE_FUNCTION_ID;
    fillIntegrationSlot(slot);
    box.append(source, character, name, test, value, names, slot);
    return { box, firstControl: character, name };
}

function buildTriggerField(draft, wording, host) {
    const field = makeEl('div', 'storyline_field');
    field.setAttribute('role', 'radiogroup');
    field.setAttribute('aria-label', tr('Reached when'));

    const moment = buildTextControl(draft, 'moment', { rows: 2, placeholder: wording.moment });
    const momentBox = buildField(tr('Write the moment, not the answer.'), moment, {
        audience: AUDIENCES.AI,
        hint: tr('Best when it is something the player does: opens, asks, goes somewhere.'),
    });
    const stat = buildStatFields(draft, host);
    const showSelected = () => {
        momentBox.classList.toggle('storyline_hidden', draft.trigger !== TRIGGERS.MOMENT);
        stat.box.classList.toggle('storyline_hidden', draft.trigger !== TRIGGERS.STAT);
    };

    const choices = makeEl('div', 'storyline_arc_triggers');
    for (const [trigger, text] of [[TRIGGERS.MOMENT, tr('A moment in the story')], [TRIGGERS.STAT, tr('A stat reaches a value')]]) {
        const choice = makeEl('label', 'storyline_arc_trigger');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = `storyline_trigger_${draft.id}`;
        radio.value = trigger;
        radio.checked = draft.trigger === trigger;
        radio.addEventListener('change', () => {
            draft.trigger = trigger;
            showSelected();
        });
        choice.append(radio, makeEl('span', '', text));
        choices.append(choice);
    }
    showSelected();
    field.append(buildFieldLabel(tr('Reached when')), choices, momentBox, stat.box);

    /* Không có Character State thì khỏi mời chọn chỉ số. Mục mở Editor ra đã dùng
       chỉ số thì vẫn cho đổi qua lại. */
    const startsWithStat = draft.trigger === TRIGGERS.STAT;
    const refresh = ({ isStatReady }) => choices.classList.toggle('storyline_hidden', !isStatReady && !startsWithStat && draft.trigger !== TRIGGERS.STAT);
    return { field, moment, stat: stat.firstControl, statName: stat.name, refresh };
}

/* ---- Một hàng ---- */

function getDisplayTitle(draft) {
    return draft.title.trim() || tr('(no title)');
}

function getDisplayName(arc, draft) {
    return `${getLabel(arc, draft)} \u00b7 ${getDisplayTitle(draft)}`;
}

/* Nút ở đầu / cuối danh sách thì ẩn; vướng cha con thì mờ đi và nói vì sao. */
function refreshMoveButton(button, { isPossible, isBlocked }, title) {
    button.classList.toggle('storyline_invisible', !isPossible && !isBlocked);
    button.disabled = isBlocked;
    button.title = title;
}

function buildRow(editor, draft, { isEnding }) {
    const { arc } = editor;
    const wording = getWording(isEnding);
    const list = isEnding ? arc.endings : arc.milestones;
    const element = makeEl('div', 'storyline_arc_row');
    element.dataset.id = draft.id;

    const index = makeEl('span', 'storyline_row_index');
    const branch = makeEl('span', 'storyline_arc_branch', '\u2514');
    branch.setAttribute('aria-hidden', 'true');
    const titleText = makeEl('span', 'storyline_arc_title');
    const afterText = makeEl('span', 'storyline_arc_after');
    const summary = makeButton({ className: 'storyline_arc_summary' });
    summary.append(branch, titleText, afterText);

    const [up, down] = makeMoveButtons((direction) => {
        if (!moveDraft(list, draft, direction)) return;
        editor.syncRows();
        requestRefresh(element);
    });
    const remove = makeButton({ icon: 'fa-solid fa-trash-can', title: wording.remove, className: 'menu_button menu_button_icon interactable storyline_row_remove' });
    remove.addEventListener('click', () => runUiAction(remove, () => editor.remove(draft)));
    const expand = makeButton({ icon: 'fa-solid fa-chevron-down', title: tr('Show or hide the details'), className: 'menu_button menu_button_icon interactable storyline_cast_expand' });
    const head = makeEl('div', 'storyline_row_header storyline_arc_head');
    head.append(index, summary, up, down, remove, expand);

    const title = buildTextControl(draft, 'title', { placeholder: wording.title });
    const after = makeEl('select', 'storyline_control');
    after.addEventListener('change', () => { draft.after = after.value; });
    const trigger = buildTriggerField(draft, wording, editor.host);
    const truth = buildTextControl(draft, 'truth', { rows: ARC_LONG_TEXT_ROWS, placeholder: wording.truth });

    const extras = makeEl('details', 'storyline_arc_extras');
    extras.append(
        makeEl('summary', '', tr('Clues and player hint')),
        buildField(tr('Clues to plant'), buildTextControl(draft, 'clues', { rows: ARC_LONG_TEXT_ROWS, placeholder: wording.clues }), {
            audience: AUDIENCES.AI,
            hint: tr('What the storyteller may let slip before the story gets here.'),
        }),
        buildField(tr('Hint for the player'), buildTextControl(draft, 'hint', { placeholder: wording.hint }), {
            audience: AUDIENCES.PLAYER,
            hint: tr('Shown in the Story Hub until this is reached. Empty shows "???".'),
        }),
    );

    const body = makeEl('div', 'storyline_arc_body');
    body.append(
        buildField(tr('Title'), title),
        buildField(tr('Opens after'), after),
        trigger.field,
        buildField(tr('The truth'), truth, { audience: AUDIENCES.AI_WHEN_REACHED, hint: wording.truthHint }),
        extras,
    );
    element.append(head, body);

    const setOpen = (isOpen) => {
        body.classList.toggle('storyline_hidden', !isOpen);
        expand.classList.toggle('storyline_open', isOpen);
        for (const button of [summary, expand]) button.setAttribute('aria-expanded', String(isOpen));
    };
    for (const button of [summary, expand]) {
        button.addEventListener('click', () => setOpen(body.classList.contains('storyline_hidden')));
    }
    setOpen(false);

    const refresh = (status) => {
        const parent = findParent(arc, draft);
        trigger.refresh(status);
        index.textContent = getLabel(arc, draft);
        branch.classList.toggle('storyline_hidden', isEnding || !parent);
        titleText.textContent = getDisplayTitle(draft);
        afterText.textContent = parent ? tr('After {label}', { label: getLabel(arc, parent) }) : tr('Anytime');
        after.replaceChildren(
            buildOption('', tr('Anytime')),
            ...listParentChoices(arc, draft).map((choice) => buildOption(choice.id, getDisplayName(arc, choice))),
        );
        after.value = draft.after;
        const [upwards, downwards] = [checkMove(list, draft, -1), checkMove(list, draft, 1)];
        refreshMoveButton(up, upwards, upwards.isBlocked ? tr('This opens after the milestone above it') : tr('Move up'));
        refreshMoveButton(down, downwards, downwards.isBlocked ? tr('The milestone below opens after this one') : tr('Move down'));
    };

    return { element, refresh, setOpen, controls: { title, truth, moment: trigger.moment, stat: trigger.stat, statName: trigger.statName } };
}

/* Thùng rác nằm ngay trên hàng nên mục đã có chữ thì hỏi trước. Có con thì nói
   rõ con của nó đổi chỗ mở. */
async function confirmRemoval(arc, draft) {
    const children = listChildren(arc, draft);
    if (!children.length && isBlank(draft)) return true;
    const parent = findParent(arc, draft);
    const names = {
        name: getDisplayName(arc, draft),
        children: children.map((child) => getDisplayName(arc, child)).join(', '),
        parent: parent ? getDisplayName(arc, parent) : '',
    };
    const getQuestion = () => {
        if (!children.length) return tr('Delete "{name}"?', names);
        return parent
            ? tr('Delete "{name}"? These will open after "{parent}" instead: {children}.', names)
            : tr('Delete "{name}"? These will open anytime instead: {children}.', names);
    };
    const answer = await callGenericPopup(escapeHtml(getQuestion()), POPUP_TYPE.CONFIRM, '', { okButton: tr('Delete'), cancelButton: tr('Cancel') });
    return answer === POPUP_RESULT.AFFIRMATIVE;
}

/* ---- Tab Check ---- */

const ISSUE_LEVELS = {
    [ARC_ISSUES.NO_MOMENT]: 'error',
    [ARC_ISSUES.INCOMPLETE_STAT]: 'error',
    [ARC_ISSUES.STAT_NOT_READY]: 'warn',
    [ARC_ISSUES.STAT_ADD_ON_OFF]: 'warn',
    [ARC_ISSUES.UNKNOWN_STAT]: 'warn',
    [ARC_ISSUES.NO_TRUTH]: 'warn',
    [ARC_ISSUES.NO_ENDING]: 'info',
};

const ISSUE_CONTROLS = {
    [ARC_ISSUES.NO_MOMENT]: 'moment',
    [ARC_ISSUES.INCOMPLETE_STAT]: 'stat',
    [ARC_ISSUES.STAT_NOT_READY]: 'stat',
    [ARC_ISSUES.UNKNOWN_STAT]: 'statName',
    [ARC_ISSUES.NO_TRUTH]: 'truth',
};

function describeIssue(arc, { kind, draft }, getStatNames) {
    const names = draft && { name: getDisplayName(arc, draft) };
    switch (kind) {
        case ARC_ISSUES.NO_MOMENT: return tr('"{name}" has no moment, so the story can never reach it.', names);
        case ARC_ISSUES.INCOMPLETE_STAT: return tr('"{name}" needs a character, a stat and a value before the story can reach it.', names);
        case ARC_ISSUES.STAT_NOT_READY: return tr('Milestones that use a stat cannot be reached yet. {status}', { status: describeIntegrationStatus(getIntegrationStatus(WORLD_STATE_FUNCTION_ID)) });
        case ARC_ISSUES.STAT_ADD_ON_OFF: return tr('A milestone waits for a stat, but the "{addon}" add-on is not on from the start. Without it the storyteller does not follow the numbers, and the milestone may never open.', { addon: tr(BUILT_IN_FUNCTIONS.find(({ id }) => id === WORLD_STATE_FUNCTION_ID).name) });
        case ARC_ISSUES.UNKNOWN_STAT: return tr('"{name}": {character} has no number called "{stat}" in Character State. Found: {stats}.', {
            ...names,
            character: draft.stat.character === PLAYER_NAME ? tr('You (the player)') : draft.stat.character,
            stat: draft.stat.name,
            stats: getStatNames(draft.stat.character).slice(0, STAT_NAMES_IN_ISSUE).join(', '),
        });
        case ARC_ISSUES.NO_TRUTH: return arc.endings.includes(draft)
            ? tr('"{name}" has no truth: the storyteller will make up the last scene.', names)
            : tr('"{name}" has no truth: nothing comes out when the story gets there.', names);
        case ARC_ISSUES.NO_ENDING: return tr('There are milestones but no ending, so the story never closes.');
        default: throw new Error(`Unknown arc issue "${kind}"`);
    }
}

/* ---- Nối vào Editor ---- */

/* `host`: những gì chỉ Editor biết.
   - `countOpenings()`, `getCastNames()`: mở đầu và dàn nhân vật đang có.
   - `fillIntegrationSlot(slot)`: vẽ dòng cảnh báo + nút cài extension bạn bè.
   - `isAddOnOn(functionId)`: truyện có bật sẵn add-on này không.
   - `openAddOns()`: mở chỗ quản lý add-on, trả phần tử để cuộn tới.
   - `getStatNames(character)`: tên chỉ số đã biết, rỗng = không biết. */
export function initArcEditor(root, storyline, host) {
    const { countOpenings, getCastNames, isAddOnOn, getStatNames, openAddOns } = host;
    const arc = createArc(storyline);
    const rows = new Map();
    const groups = [
        { drafts: arc.milestones, isEnding: false, list: root.querySelector('#storyline_editor_milestones'), add: root.querySelector('.storyline_act_add_milestone') },
        { drafts: arc.endings, isEnding: true, list: root.querySelector('#storyline_editor_endings'), add: root.querySelector('.storyline_act_add_ending') },
    ];
    const editor = { arc, host };
    let castNames = null;

    /* Khối gập mở chứa hai danh sách. Truyện đã có mục thì mở sẵn, chưa có thì
       gập: người không dùng cột mốc chỉ thấy một dòng tên. */
    const hasDrafts = () => groups.some(({ drafts }) => drafts.length > 0);
    const optional = root.querySelector('#storyline_arc_optional');
    optional.open = hasDrafts();

    /* Thanh nhảy đầu tab Arc, chỉ hiện khi đã có mục để nhảy tới. */
    const jumpBar = root.querySelector('#storyline_arc_jumps');
    const jumps = [
        { name: 'openings', count: countOpenings },
        { name: 'milestones', count: () => arc.milestones.length },
        { name: 'endings', count: () => arc.endings.length },
    ].map(({ name, count }) => {
        const section = root.querySelector(`#storyline_arc_${name}`);
        root.querySelector(`.storyline_act_jump_${name}`).addEventListener('click', () => {
            if (name !== 'openings') optional.open = true;
            scrollToTopOf(section.closest('.storyline_shell_body'), section);
        });
        return { count, counter: root.querySelector(`#storyline_arc_count_${name}`) };
    });

    const buildEmptyList = (isEnding) => buildEmptyState(isEnding
        ? { icon: 'fa-solid fa-star', sub: tr('No endings yet. Add one for each way this story can close; a session reaches only one.') }
        : { icon: 'fa-solid fa-route', sub: tr('No milestones yet. Add one for each secret or turning point, and the storyteller learns the truth only when the player gets there.') });

    /* Danh sách trên màn hình theo đúng thứ tự trong nháp. */
    editor.syncRows = () => {
        for (const { drafts, isEnding, list } of groups) {
            for (const draft of drafts) {
                if (!rows.has(draft)) rows.set(draft, buildRow(editor, draft, { isEnding }));
            }
            list.replaceChildren(...(drafts.length ? drafts.map((draft) => rows.get(draft).element) : [buildEmptyList(isEnding)]));
        }
        refresh();
    };

    const refresh = () => {
        const status = { isStatReady: isIntegrationReady(WORLD_STATE_FUNCTION_ID) };
        for (const { drafts } of groups) {
            for (const draft of drafts) rows.get(draft).refresh(status);
        }
        const isFull = isArcFull(arc);
        for (const { add } of groups) add.disabled = isFull;
        for (const note of root.querySelectorAll('.storyline_arc_full')) note.classList.toggle('storyline_hidden', !isFull);
        for (const { count, counter } of jumps) counter.textContent = formatNumber(count());
        jumpBar.classList.toggle('storyline_hidden', !hasDrafts());
        refreshCharacterChoices();
    };

    /* Vẽ lại danh sách gợi ý sẽ đóng nó ngay trước mắt người đang gõ, nên chỉ vẽ
       khi dàn nhân vật thật sự đổi. */
    const refreshCharacterChoices = () => {
        const names = getCastNames();
        if (castNames?.join('\n') === names.join('\n')) return;
        castNames = names;
        root.querySelector('#storyline_editor_stat_characters').replaceChildren(
            buildOption(PLAYER_NAME, tr('You (the player)')),
            ...names.map((name) => buildOption(name, name)),
        );
    };

    editor.remove = async (draft) => {
        if (!await confirmRemoval(arc, draft)) return;
        const { add } = groups.find(({ drafts }) => drafts.includes(draft));
        removeDraft(arc, draft);
        rows.delete(draft);
        editor.syncRows();
        requestRefresh(root);
        add.focus();
    };

    for (const { drafts, add } of groups) {
        upgradeControl(add, { label: add.textContent.trim() });
        add.addEventListener('click', () => {
            const draft = createDraft(uuidv4());
            drafts.push(draft);
            editor.syncRows();
            rows.get(draft).setOpen(true);
            rows.get(draft).controls.title.focus();
            requestRefresh(root);
        });
    }
    for (const note of root.querySelectorAll('.storyline_arc_full')) {
        note.textContent = tr('A storyline holds up to {max} milestones and endings together. Delete one to add another.', { max: MILESTONE_LIMITS.perStory });
    }
    editor.syncRows();

    const openIssueRow = ({ kind, draft }) => {
        optional.open = true;
        if (!draft) return groups.find(({ isEnding }) => isEnding).add;
        const row = rows.get(draft);
        row.setOpen(true);
        return row.controls[ISSUE_CONTROLS[kind]];
    };

    return {
        refresh,
        collect: () => toDefinitions(arc),
        /* Mục cho tab Check. `openTarget()` mở khối và đúng hàng rồi trả ô cần sửa. */
        getReadiness: () => findArcIssues(arc, {
            isStatReady: isIntegrationReady(WORLD_STATE_FUNCTION_ID),
            isStatAddOnOn: isAddOnOn(WORLD_STATE_FUNCTION_ID),
            getStatNames,
        }).map((issue) => {
            const isFixedInExtras = issue.kind === ARC_ISSUES.STAT_ADD_ON_OFF;
            return {
                level: ISSUE_LEVELS[issue.kind],
                text: describeIssue(arc, issue, getStatNames),
                tab: isFixedInExtras ? 'extras' : 'arc',
                openTarget: isFixedInExtras ? openAddOns : () => openIssueRow(issue),
            };
        }),
    };
}
