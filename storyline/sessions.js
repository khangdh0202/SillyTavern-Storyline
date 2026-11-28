/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Sessions of a storyline (v0.3.0). A session is one chat file under the
   storyline's hidden host card; this module lists, reopens and deletes them
   so the player never has to dig the host card out of the character list.
   Only exported SillyTavern functions are used. */

import { characters, getPastCharacterChats, selectCharacterById, openCharacterChat, deleteCharacterChatByName, deleteCharacter, is_send_press } from '../../../../../script.js';
import { getContext } from '../../../../../scripts/st-context.js';
import { tr } from './i18n.js';

/* Index of the storyline's host card in the live character list, or -1.
   Always resolved by avatar: indexes shift whenever a card is deleted. */
export function findHostIndex(storyline) {
    const avatar = String(storyline?.hostAvatar ?? '');
    return avatar ? characters.findIndex((card) => card?.avatar === avatar) : -1;
}

function toTimestamp(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    const parsed = Date.parse(String(value ?? ''));
    return Number.isFinite(parsed) ? parsed : 0;
}

/* The last message as one readable line: tool-call blocks, HTML and the
   inline markers other extensions leave in the text ("[CSEVENT:…]") are
   noise in a preview. */
function cleanPreview(text) {
    return String(text ?? '')
        .replace(/<details[\s\S]*?<\/details>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\[[A-Z][A-Z0-9 _-]*(?::[^\]]*)?\]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/* Newest first. `lastPlayed` is an ISO string ('' when unknown). */
export async function listSessions(storyline) {
    const hostIndex = findHostIndex(storyline);
    if (hostIndex === -1) return [];
    const past = await getPastCharacterChats(hostIndex);
    return (Array.isArray(past) ? past : [])
        .map((entry) => {
            const stamp = toTimestamp(entry?.last_mes);
            return {
                name: String(entry?.file_name ?? '').replace(/\.jsonl$/i, ''),
                messages: Number(entry?.chat_items) || 0,
                stamp,
                lastPlayed: stamp ? new Date(stamp).toISOString() : '',
                preview: cleanPreview(entry?.mes),
            };
        })
        .filter((session) => session.name)
        .sort((a, b) => b.stamp - a.stamp || b.name.localeCompare(a.name));
}

/* True when this session is the chat on screen right now. */
export function isSessionOpen(storyline, sessionName) {
    const hostIndex = findHostIndex(storyline);
    if (hostIndex === -1) return false;
    const context = getContext();
    if (context.groupId) return false;
    if (context.characterId === undefined || context.characterId === null) return false;
    return Number(context.characterId) === hostIndex && characters[hostIndex]?.chat === sessionName;
}

function canSwitchChat() {
    if (getContext().groupId) {
        toastr.warning(tr('Storyline chats are not supported in group chats.'), 'Storyline');
        return false;
    }
    if (is_send_press) {
        toastr.warning(tr('Wait for the current reply to finish (or stop it) first.'), 'Storyline');
        return false;
    }
    return true;
}

/* Bring a saved session back on screen. Returns true when it is open. */
export async function openSession(storyline, sessionName) {
    const hostIndex = findHostIndex(storyline);
    if (hostIndex === -1 || !sessionName) {
        toastr.error(tr('This session could not be found.'), 'Storyline');
        return false;
    }
    if (isSessionOpen(storyline, sessionName)) return true;
    if (!canSwitchChat()) return false;
    try {
        const context = getContext();
        const hostSelected = context.characterId !== undefined && context.characterId !== null
            && Number(context.characterId) === hostIndex;
        if (!hostSelected) {
            await selectCharacterById(hostIndex);
            if (Number(getContext().characterId) !== hostIndex) {
                throw new Error(tr('Could not switch to the Storyline host chat. Stop the current generation and try again.'));
            }
        }
        if (characters[hostIndex]?.chat !== sessionName) await openCharacterChat(sessionName);
    } catch (error) {
        console.error('[Storyline] Failed to open a session:', error);
        toastr.error(String(error?.message ?? error), 'Storyline');
        return false;
    }
    return true;
}

/* Delete one saved session. The session on screen is never deleted from
   here — the caller disables that control. */
export async function deleteSession(storyline, sessionName) {
    const hostIndex = findHostIndex(storyline);
    if (hostIndex === -1 || !sessionName || isSessionOpen(storyline, sessionName)) return false;
    await deleteCharacterChatByName(hostIndex, sessionName);
    const remaining = await listSessions(storyline);
    return !remaining.some((session) => session.name === sessionName);
}

/* Remove the hidden host card together with every session under it.
   SillyTavern closes the chat that is open while it does this. */
export async function deleteHostCardWithSessions(storyline) {
    if (findHostIndex(storyline) === -1) return true;
    if (is_send_press) {
        toastr.warning(tr('Wait for the current reply to finish (or stop it) first.'), 'Storyline');
        return false;
    }
    return !!(await deleteCharacter(storyline.hostAvatar, { deleteChats: true }));
}
