# Changelog — Storyline

> **English** · [Tiếng Việt](CHANGELOG.vi.md)

All notable changes to this project. Versions match `manifest.json`.

## [0.5.3] — 2026-12-30

### Added
- **The add-ons no longer stop when function calling is off.** With Character State, the storyteller now reports stat changes and the time in short text blocks that stay hidden from the chat. Before this, the clock and the sheets simply stood still. Needs Character State 3.7.3 or newer. Milestones and dice still work far more reliably with function calling on.
- **[Tested models](MODELS.md)**: which AI models were tried, with which settings, and how well they did.

### Changed
- When a milestone is reached, the storyteller gets its whole truth for that scene, and the next moments stay hidden until the scene is told. It is also reminded, right before it writes, to tell that scene.
- The clues of a milestone can be up to 2,000 characters long.
- The storyteller is asked to write in plainer words, with fewer comparisons. Your own *Output Reminder* still replaces this.
- Dice: the AI is taught one way to roll at a time, and to roll without a modifier when the character has no number for the stat, instead of making one up.

### Fixed
- The card that only holds the save file was listed to the AI as if it were a character with a sheet, and the AI sometimes wrote stat changes to it. It is left out now.
- Marking a milestone by hand in a chat that has no message yet now shows a message, instead of doing nothing.

## [0.5.2] — 2026-12-27

### Fixed
- A reply shows the storyteller's name from its first moment. With streaming on, it showed the name of the character card until the AI had finished writing.
- Editor: the *Remove* button of an add-on no longer runs out of the window. Add-on names in the Editor and the Hub stay on one line when there is room.

## [0.5.1] — 2026-12-27

### Fixed
- **Detaching a story gives the AI's replies their old names back.** They used to keep the name *Narrator*. In a chat attached before this version, the replies take the name of the chat's character.
- The guides no longer say that the extension folder must be named `Storyline`. Installing from the link creates `SillyTavern-Storyline`, and that works.

### Changed
- Add-ons are no longer marked as alpha.
- The extension now declares that it needs SillyTavern 1.18.0 or newer.
- The README says exactly what is sent to your AI and when GitHub is contacted.

## [0.5.0] — 2026-12-27

### Milestones and endings
- **Secrets the storyteller does not know yet.** It gets the moment that opens a secret and a few clues, and is told the truth only when the player gets there. An ending works the same way and closes the story; a session reaches one ending.
- When the player presses for a secret too early, the storyteller is told to let people dodge, lie or honestly not know, instead of making up an answer. It is never told what the secret is.
- A milestone is reached by a scene, or when a stat of the Character State extension reaches a value. Models without tool calling mark it in their text instead and tell the scene one reply later.
- **In the chat**: a small card for each milestone and a larger one for the ending, both with undo.
- **Story Hub → Journey**: what you have reached, a hint for each secret that is open now, and the endings you have found. A moment the AI missed can be marked by hand.
- **Editor**: the *Openings* tab is now **Arc**, with an optional *Milestones and endings* block. *Check* lists what is missing.
- Endings found are counted per story and shown as stars on the Start screen, in the Hub and on the ending card. They stay when you delete a session, and come back when you reopen a finished one.
- The example story uses all of it, and the import format covers it.
- Stories without milestones play exactly as before.

### Play as the card you pick
- The whole story calls you by the name on the card, and your persona is no longer sent along with it.
- Your messages carry the card's name and picture. Older messages and the persona you have selected are left alone.
- The player card is sent whole, and is only shortened when the prompt would not fit.
- Memory Weaver 0.10.1 or newer is recommended: older versions file your memories under the persona's name.

### Changed
- Editor tabs stay visible on narrow screens.
- Add-ons that are switched off no longer raise warnings.
- The storyteller may answer a direct question from the player before going on with the story.

### Fixed
- `{{char}}` in a character's card, note or embedded lorebook is that character's name, not the story's.
- Text stats from Character State (such as *Mood: calm*) reached the AI as `NaN`.

## [0.4.0] — 2026-12-04

- **Storyline in the Extensions panel**: the active story, its health, and buttons to the Library and the Hub.
- **Session health**: a dot on the Story button and a panel in the Hub say what is wrong and how to fix it — no API connected, no function calling, a prompt that is too large.
- *Story Functions* are now called **Add-ons**.
- The Start screen warns when the current model cannot call tools.

## [0.3.0] — 2026-11-28

- **Continue where you left off** — a played story shows *Continue* (reopens the latest session), a **+** for a new session, and a **Sessions…** list to reopen or delete any playthrough.
- **Save without closing** — a Save button in the editor header and **Ctrl+S**; the browser warns before a reload throws away unsaved edits.
- **Reorder and duplicate** — move openings and cast up/down (cast order is budget priority), duplicate an opening, switch a linked lorebook On/Off.
- **Story Hub in three tabs** — Session · Cast · Advanced; functions are one line each, and Detach moved out of the way.
- **Token counts that fit your language** — Vietnamese, Japanese, Chinese, Korean and other scripts are no longer counted as if they were English, so long non-English stories stop overflowing the context; with the better count, the story may now use 85% of the prompt window instead of 70%.
- **Tidy deletes** — deleting a storyline can also remove its sessions and hidden card.
- **Fixes** — an opening with `{{user}}` no longer sends the raw macro to the AI, a new speaker label reaches older messages, exported file names keep non-English letters, and the player picker no longer lists hidden story cards.

## [0.2.1] — 2026-11-03

- **Genre templates** for Story Rules: Adventure, Slice of Life, Life Sim, Mystery, Romance, Horror, Comedy. A template is added to your text, never over it.
- An empty Library offers **Play the example story**.
- The Hub and the Start screen warn when no API is connected.
- **Continue** after a dice card writes the next reply instead of repeating your message.
- The extension works when its folder is not named `Storyline`, as it is after an install from the repository URL.

## [0.2.0] — 2026-10-31

- **Redesigned editor** — six tabs in the order you write a story (Story · Openings · Cast · Narration · Extras · Check), "Sent to AI" / "Players only" labels on every field, and a **Readiness checklist** that jumps to whatever is missing.
- **One Start screen** — pitch, who you play as and which opening (or a blank start) in a single popup; Cancel never creates anything.
- **Compact cast** — add many characters at once from a searchable picker with avatars; one slim row per character with Always / Full toggles.
- **Cleaner Library and Hub** — Play button + ⋯ menu, story pitch on every row, a live **prompt budget** bar in the Hub, collapsible blocks with Copy buttons in `/storyline debug`.
- **Swipes really rewrite** — the reply being swiped is no longer sent back to the model; the **active persona** is used (not the default one); the prompt budget uses the **real context size** of chat-completion APIs.
- **Linked lorebooks match like SillyTavern** — case/whole-word settings, regex flags, CJK keys, highest-order entries kept first; World Info edits apply without F5.
- **Fixes** — the editor no longer breaks on storylines with linked lorebooks, light themes are readable, changing the banner updates the story avatar, Enter no longer triggers buttons twice.
- **Tool calls typed as text** — past tool runs reach the AI as a short system record instead of copyable call syntax, fake `name({...}) => …` lines are removed from the history, and a warning tells you when a reply contains one (it did not run — swipe to regenerate).
- **Cast seeding on start** — starting a session always seeds the linked cast into Character State (when World State is active), even if that story was seeded before.
