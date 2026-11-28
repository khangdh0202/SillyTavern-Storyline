/* Storyline — Copyright (C) 2026 kdturtle — GPL-3.0, see LICENSE. */
/* Token estimation shared by the budget planner, the bridges and the UI
   counters. Pure: no SillyTavern imports, safe from any module.

   A flat "4 characters per token" is right for English but far too low for
   other scripts — measured against real tokenizers, Vietnamese costs about
   2–3 characters per token and Chinese/Japanese/Korean about 1. The planner
   trusted the flat number, so a non-English story could fill the prompt
   window well past its limit. Characters are now weighted by script; plain
   ASCII text keeps the exact old result. No async tokenizer in the hot path. */

import { CHARS_PER_TOKEN } from './constants.js';

const ASCII_ONLY = /^[\x00-\x7f]*$/;
const ASCII_WEIGHT = 1 / CHARS_PER_TOKEN;
/* Accented Latin letters and combining marks (Vietnamese, most of Europe):
   tokenizers split them off the surrounding word. */
const ACCENTED_LATIN_WEIGHT = 1;
/* Han, kana, hangul, full-width forms. */
const CJK_WEIGHT = 1.2;
/* Cyrillic, Greek, Arabic, Thai, emoji halves and everything else. */
const OTHER_WEIGHT = 0.6;

function charWeight(code) {
    if (code < 0x80) return ASCII_WEIGHT;
    if (code < 0x250 || (code >= 0x300 && code < 0x370) || (code >= 0x1e00 && code < 0x1f00)) return ACCENTED_LATIN_WEIGHT;
    if ((code >= 0x2e80 && code <= 0x9fff) || (code >= 0xac00 && code <= 0xd7af) || (code >= 0xf900 && code <= 0xfaff) || (code >= 0xff00 && code <= 0xffef)) return CJK_WEIGHT;
    return OTHER_WEIGHT;
}

export function estimateTokens(text) {
    const input = String(text ?? '');
    if (ASCII_ONLY.test(input)) return Math.ceil(input.length / CHARS_PER_TOKEN);
    let weight = 0;
    for (let index = 0; index < input.length; index++) {
        weight += charWeight(input.charCodeAt(index));
    }
    return Math.ceil(weight);
}

/* Number of leading characters of `input` that fit in `tokenBudget`. */
function charsWithinBudget(input, tokenBudget) {
    const budget = Math.max(0, Math.floor(tokenBudget));
    if (ASCII_ONLY.test(input)) return Math.min(input.length, budget * CHARS_PER_TOKEN);
    let weight = 0;
    for (let index = 0; index < input.length; index++) {
        weight += charWeight(input.charCodeAt(index));
        if (weight > budget) return index;
    }
    return input.length;
}

/* Cut `text` to the budget at a line, sentence or word boundary. */
export function truncateToTokenBudget(text, tokenBudget) {
    const input = String(text ?? '').trim();
    if (!input) return '';
    const maxChars = charsWithinBudget(input, tokenBudget);
    if (input.length <= maxChars) return input;
    const slice = input.slice(0, maxChars);
    const cut = Math.max(slice.lastIndexOf('\n'), slice.lastIndexOf('. '), slice.lastIndexOf(' '));
    return (cut > 0 ? slice.slice(0, cut) : slice).trim();
}
