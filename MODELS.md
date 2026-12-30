# Tested AI models

**English** · [Tiếng Việt](MODELS.vi.md)

**← [Back to README](README.md)**

This page covers [Storyline](https://github.com/khangdh0202/SillyTavern-Storyline), [Character State](https://github.com/khangdh0202/SillyTavern-CharacterStats) and [Dice Weaver](https://github.com/khangdh0202/SillyTavern-DiceWeaver) running together. Any chat completion model should work; these are the ones that were actually measured.

## In short

- **Turn on *Enable function calling*** (AI Response Configuration). Milestones opened and dice rolled far more often with it.
- **Let the model think**: *Request model reasoning* on, *Reasoning Effort* **Medium**. With thinking off, replies are faster but more gets forgotten.
- **A model forgets. The extensions do not.** They can only record what the AI reports. If a small model with thinking off skips the clock or a roll, that is the model; change the settings above first, then try a stronger model.

| Model | Verdict | Known habits |
|---|---|---|
| **GLM 5.3 Flash** (`z-ai/glm-5.3-flash`) | ⭐ Most dependable: told every scene and rolled every time | Leaves the clock alone during short talk. Its thinking cannot be turned off |
| **Tencent HY 4.1 Flash** (`tencent/hy4.1-flash`) | Best bookkeeping, but slow with thinking on | Reads the character sheet again and again. With thinking off it never rolled dice |
| **DeepSeek V4.1 Flash** (`deepseek/deepseek-v4.1-flash-1214`) | Fast, and always rolls with function calling on | Sometimes rolls and ends its reply without telling the scene: send your next message or swipe. Rarely, a reply comes back empty: swipe |

## Results: full play sessions

Each row is **3 sessions of 8 turns** in a real SillyTavern, with the same eight player messages: talk to a stranger, win someone's trust, climb a tower for ten minutes, pick a lock, fall and get hurt, sleep until morning, small talk, sneak past guards.

| Function calling | Thinking | Model | Scene told | Clock moved | Ten-minute walk | Night's sleep | Injury on the sheet | Dice rolled | Milestones opened | Seconds per turn |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **On** | Medium | GLM 5.3 Flash | 24/24 | 5/24 | 3/3 | 2/3 | 3/3 | 6/6 | 5/6 | 19 |
| **On** | Medium | HY 4.1 Flash | 23/24 | 12/24 | 3/3 | 3/3 | 3/3 | 6/6 | 6/6 | 42 |
| **On** | Medium | DeepSeek V4.1 Flash | 20/24 | 10/24 | 3/3 | 2/3 | 3/3 | 6/6 | 4/6 | 16 |
| **On** | Off | HY 4.1 Flash | 24/24 | 6/24 | 3/3 | 3/3 | 2/3 | 0/6 | 6/6 | 10 |
| **On** | Off | DeepSeek V4.1 Flash | 15/24 | 6/24 | 2/3 | 2/3 | 2/3 | 6/6 | 3/6 | 7 |
| Off | Medium | GLM 5.3 Flash | 24/24 | 15/24 | 2/3 | 3/3 | 3/3 | 6/6 | 2/6 | 19 |
| Off | Medium | HY 4.1 Flash | 22/24 | 22/24 | 2/3 | 3/3 | 3/3 | 4/6 | 3/6 | 71 |
| Off | Medium | DeepSeek V4.1 Flash | 24/24 | 9/24 | 1/3 | 1/3 | 2/3 | 3/6 | 1/6 | 11 |
| Off | Off | HY 4.1 Flash | 24/24 | 16/24 | 2/3 | 2/3 | 3/3 | 0/6 | 1/6 | 8 |
| Off | Off | DeepSeek V4.1 Flash | 24/24 | 8/24 | 3/3 | 2/3 | 2/3 | 0/6 | 2/6 | 7 |

How to read it:

- **Scene told**: replies that contain narration, not only a dice card or a tool call.
- **Clock moved**: every turn takes some time in the story, so 24/24 would be ideal. Models mostly skip the turns that last a minute or two.
- **Ten-minute walk / Night's sleep**: the clock moved by a believable amount (10–90 minutes, 3–25 hours).
- **Dice rolled**: two of the eight messages are risky actions.
- **Milestones opened**: the first two secrets of the example story, *The Salt Ledger*.

Across all 240 turns, no hidden block (`<TIME>`, `<STATE_UPDATE>`, `<roll>`, `<milestone>`) was visible in the chat, and no dice card used a stat that was not on the sheet. One card out of 49 was signed with the wrong name.

With function calling **off**, the clock moves more often but less precisely: HY 4.1 Flash with thinking off sometimes jumped several hours at once, or took the same wound off HP again on later turns. You can correct the clock and any stat by hand.

## Results: single situations

Ten separate runs of each situation per model, function calling on where it matters. GLM and DeepSeek with thinking on Medium, HY with thinking off.

| Situation | DeepSeek V4.1 Flash | GLM 5.3 Flash | HY 4.1 Flash |
|---|---:|---:|---:|
| Tells the scene of a milestone just reached | 10/10 | 10/10 | 6/10 |
| Tells the whole ending the author wrote | 1/10 | 8/10 | 7/10 |
| Rolls with the right stat and scale (8/10 → +2) | 9/10 | 10/10 | 10/10 |
| No number on the sheet: rolls without making one up | 6/10 ¹ | 9/10 | 10/10 |
| Trivial action (an unlocked door): does not roll | 10/10 | 10/10 | 10/10 |

¹ The other four did not roll at all.

## How it was tested

- **When**: December 2026, with the builds that became Storyline 0.5.3, Character State 3.7.3 and Dice Weaver 0.7.1. One fix went in after the 30 full sessions (the AI could write a stat change to the card that only holds the save file); four more sessions checked it.
- **App**: SillyTavern 1.19.0 in a Chromium browser, streaming on, all three extensions on with their default settings.
- **API**: OpenRouter as a chat completion source, temperature 1, response limit 16,000 tokens (thinking counts towards it). GLM was pinned to the Z.AI provider.
- **"Thinking off"** means *Request model reasoning* off and *Reasoning Effort* Minimum. GLM refuses this setting, so it has no such row.
- **AI tools used in the sessions**: `story_milestone` (Storyline), `roll_dice` (Dice Weaver), `state_get`, `state_update`, `state_advance_time`, `state_add_effect`, `state_remove_effect` (Character State). With function calling off: the hidden text blocks.
- **Story**: *The Salt Ledger*, in English. The scoring is automatic, from the chat file, the clock and the sheet.

Three sessions per row are enough to show a habit, not to rank models that are close to each other. Models and providers also change over time. Text completion APIs were not tested.

Tried another model? Tell us how it went in [GitHub Issues](https://github.com/khangdh0202/SillyTavern-Storyline/issues/new/choose): model, thinking setting, function calling on or off.
