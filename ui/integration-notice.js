/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
import { callGenericPopup, POPUP_TYPE, POPUP_RESULT } from '../../../../../scripts/popup.js';
import {
    getIntegrationStatus,
    getIntegrationAction,
    describeIntegrationStatus,
    INTEGRATION_STATES,
} from '../storyline/integrations.js';
import { tr } from '../storyline/i18n.js';
import { makeEl, makeButton, runUiAction, escapeHtml } from './util.js';

/* Status line + one-click fix for a function's companion extension (Hub and
   editor). Returns null when the function needs nothing or is ready.
   `onChanged` runs after an install dialog closes so the caller can
   re-render (ST loads a freshly installed extension without a reload). */
export function buildIntegrationNotice(functionId, { onChanged = null } = {}) {
    const status = getIntegrationStatus(functionId);
    if (status.state === INTEGRATION_STATES.NONE || status.state === INTEGRATION_STATES.READY) return null;

    const notice = makeEl('div', 'storyline_integration_notice');
    notice.dataset.integrationState = status.state;
    notice.append(
        makeEl('i', 'fa-solid fa-plug-circle-exclamation fa-fw'),
        makeEl('span', 'storyline_integration_notice_text', describeIntegrationStatus(status)),
    );

    const action = getIntegrationAction(functionId, status);
    if (action) {
        const button = makeButton({
            icon: action.icon,
            label: action.label,
            title: action.title,
            className: 'menu_button interactable storyline_button storyline_integration_action',
        });
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            void runUiAction(button, async () => {
                if (action.confirm) {
                    const confirmed = await callGenericPopup(escapeHtml(action.confirm), POPUP_TYPE.CONFIRM, '', {
                        okButton: action.label,
                        cancelButton: tr('Cancel'),
                    });
                    if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return;
                }
                await action.run();
                onChanged?.();
            });
        });
        notice.append(button);
    }
    return notice;
}

/* Compact real-status badge for every Add-on row (Editor + Hub):
   ✓ Built-in / ✓ {name} installed / ✗ not installed · Get it / ✗ disabled · Enable / ⚠ Update.
   When an action exists (Install / Enable / Update), clicking the badge runs it directly. */
export function buildIntegrationBadge(functionId, { onChanged = null } = {}) {
    const status = getIntegrationStatus(functionId);
    const action = getIntegrationAction(functionId, status);

    let text = '';
    let tone = 'good';
    switch (status.state) {
        case INTEGRATION_STATES.NONE:
            text = tr('✓ Built-in');
            tone = 'good';
            break;
        case INTEGRATION_STATES.READY:
            text = tr('✓ {name} installed', { name: status.label });
            tone = 'good';
            break;
        case INTEGRATION_STATES.OUTDATED:
            text = tr('⚠ {name} · Update', { name: status.label });
            tone = 'warn';
            break;
        case INTEGRATION_STATES.MISSING:
            text = tr('✗ not installed · Get it');
            tone = 'missing';
            break;
        case INTEGRATION_STATES.DISABLED:
            text = tr('✗ disabled · Enable');
            tone = 'warn';
            break;
        case INTEGRATION_STATES.OFF:
            text = tr('✗ switched off');
            tone = 'warn';
            break;
        default:
            return null;
    }

    if (action) {
        const button = makeButton({
            label: text,
            title: action.title,
            className: `storyline_addon_badge storyline_addon_badge_${tone} storyline_addon_badge_action`,
        });
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            void runUiAction(button, async () => {
                if (action.confirm) {
                    const confirmed = await callGenericPopup(escapeHtml(action.confirm), POPUP_TYPE.CONFIRM, '', {
                        okButton: action.label,
                        cancelButton: tr('Cancel'),
                    });
                    if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return;
                }
                await action.run();
                onChanged?.();
            });
        });
        return button;
    }

    const badge = makeEl('span', `storyline_addon_badge storyline_addon_badge_${tone}`, text);
    const desc = describeIntegrationStatus(status);
    if (desc) badge.title = desc;
    return badge;
}
