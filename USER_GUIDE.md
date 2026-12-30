# Storyline — User Guide

[🌐 English](USER_GUIDE.md) | [🇻🇳 Tiếng Việt](USER_GUIDE.vi.md) · ← Back to [README](README.md)

The complete manual for the Storyline extension (**v0.2.0**): every feature, every command, step by step.

---

## Table of contents

1. [Core concept: story definitions vs chat sessions](#1-core-concept)
2. [Getting started](#2-getting-started)
3. [The Story Library](#3-the-story-library)
4. [The Storyline Editor](#4-the-storyline-editor)
5. [Starting a session](#5-starting-a-session)
6. [Playing: what the Storyteller does](#6-playing-what-the-storyteller-does)
7. [The Story Hub](#7-the-story-hub)
8. [Perspective](#8-perspective)
9. [Add-ons](#9-add-ons)
10. [Custom prompts per chat](#10-custom-prompts-per-chat)
11. [Story NPCs](#11-story-npcs)
12. [Linked cast & relevance](#12-linked-cast--relevance)
13. [Slash commands](#13-slash-commands)
14. [Debugging the prompt](#14-debugging-the-prompt)
15. [Import / Export](#15-import--export)
16. [Where data lives](#16-where-data-lives)
17. [Optional integrations](#17-optional-integrations)
18. [Limitations](#18-limitations)
19. [FAQ & troubleshooting](#19-faq--troubleshooting)

---

## 1. Core concept

There are **two layers** of data, and understanding them explains most of how Storyline behaves:

| Layer | Where it lives | Who changes it |
| --- | --- | --- |
| **Story definition** (title, plot, prompts, scenarios, cast, defaults) | SillyTavern settings (`extension_settings.storyline`) | Only you — via the Editor |
| **Chat session state** (attached story, perspective, per-chat overrides, add-on toggles, recorded NPCs, milestones reached) | The current chat's metadata and local variables | You (Story Hub / commands) and the story itself |

- One storyline definition can power **many sessions**: every **Start** creates a new chat named `<Story Title> #N`.
- Editing a story never changes history in existing sessions — most edits (plot, prompts, cast) apply from the next message on.
- **Attaching** a storyline to an existing chat keeps the chat and its history; only the name on the AI's replies changes, to the story's speaker label (*Narrator* by default). **Detaching** puts the old names back and removes the Storyline key, and the chat becomes a normal chat again.

## 2. Getting started
1. Install the extension (see the [README](README.md)) and reload SillyTavern (F5).
2. Click the **golden book icon** in the top toolbar (same row as Persona / World Info) — or use the wand (Extensions) menu → *Storylines*.
3. Click **New**. Give it a **title** and write the **World & Plot** (what the AI should know about the setting). Everything else is optional and has sensible defaults.
4. (Optional) Add an **Opening** — the first narration of every session.
5. Open the **Check** tab: the readiness checklist tells you what is missing. Press **Save** (or Ctrl+S) — the editor stays open — or **Save & close**.
6. Press **Play** → choose who you play as and which opening → **Start session**. Type what your character does; the Storyteller narrates. Next time, the same button reads **Continue** and reopens your latest session.

No character card selection is needed, no group chat, nothing else to configure.

## 3. The Story Library
The Story Library is the management dashboard, reachable from the top bar, the wand menu, `/storyline open`, or the Hub's **Library** button.

- **Title bar** — **New** (create), **Import** (JSON file) and the **interface language** dropdown (English / Tiếng Việt — also `/storyline lang en|vi`).
- **Current chat strip** — one line: the storyline playing in this chat with **Hub**, **New session**, **Detach**; or *Normal chat* with **Attach…**.
- **Search** — matches title, category and pitch. The category filter appears once you have two or more categories.
- **Rows** — banner thumbnail, title (with a *Playing* chip for the current story), category · cast · openings · add-ons · last edit, a **sessions line** (*3 sessions · played 2 hours ago*) once the story has been played, and the **Pitch** (two lines).
  - Stories with endings also show how many you have found, e.g. *Endings 1/3*.
  - **Play** starts the first session (see section 5). Once sessions exist the button becomes **Continue** — it reopens the most recent one — and a **+** button next to it starts a new session.
  - Click the card itself to **edit** it.
  - **⋯** opens Sessions… / Edit / Duplicate / Export JSON / Delete. Esc or a click elsewhere closes the menu.
  - **Sessions…** lists every playthrough of the story (name, message count, last played, last line) with **Open** and **Delete**. The session that is open right now cannot be deleted from here.
- **News** — after an update that brings something new, a short strip above the list says what it is. It goes away for good once you press ✕ or play the example story. An empty library offers the example story too.
- Duplicates and imports are announced and highlighted in the list.

Deleting a storyline asks first. By default only the story definition is removed — its sessions remain as normal SillyTavern chats under the story's hidden host card. Tick **Also delete its saved sessions and the hidden story card** to remove those too (this also closes the chat that is open at that moment).

## 4. The Storyline Editor
Open via **New** or by clicking a story. The header shows the banner, title and small chips (category, openings, cast, prompt size, and **Unsaved** while you have changes). Six tabs, in the order you usually need them:

| Tab | What's in it |
| --- | --- |
| **Story** | Banner (click or drag an image), **Title**, **Category**, **Language** (also guides generated NPC names), **Pitch**, **World & Plot**, **Story Rules**, **Key Facts** |
| **Arc** | **Openings**: first narrations of a session. Several → the player picks one on the Start screen; none → the story starts blank. Reorder with ↑. **Milestones** and **Endings**: secrets, turning points and the ways the story can close (see *The Arc tab* below) |
| **Cast** | Default **Player** card for `{{user}}`, and the linked **Characters** (see section 12) |
| **Narration** | **Narration Style** (how the storyteller writes), default **perspective**, **speaker label**, **Output Reminder** |
| **Extras** | Collapsible: **Linked Lorebooks**, **Add-ons** (+ Game mechanics, Add-ons reminder), **Context Budget** |
| **Check** | **Readiness** checklist (click an item to jump to the field), **Prompt Size** per field, **Add-ons & Integrations** (✓ Ready / ⚠ Update recommended / ✗ Not installed / ✗ Disabled / ✗ Switched off per companion extension), **Export JSON**, id and dates |

Every field that reaches the AI carries a **Sent to AI** chip; the Pitch and a milestone's player hint carry **Players only**. The truth of a milestone carries **Sent to AI when reached**.

### The Arc tab: milestones and endings

An AI that knows a secret gives it away. So don't write secrets in World & Plot, Story Rules or Key Facts: the storyteller reads those from the first turn. Put each one in a **milestone**. The storyteller then knows only the moment that opens it, and is told the truth when the story gets there. An **ending** works the same way and closes the story. Both are optional; a story without them plays as before.

Both live in the **Milestones and endings** block; click its title to unfold or fold it. It starts folded in a story that has none. Once there is a row, a bar at the top of the tab counts your openings, milestones and endings; click one to jump to that list.

Click a row to open it:

- **Title** — the player sees it on the card once it is reached. It is not sent to the AI.
- **Opens after** — *Anytime*, or a milestone above it. Until that one is reached, this one stays out of the prompt completely. Endings can follow any milestone.
- **Reached when** — one of two kinds:
  - **A moment in the story**: the event that opens the secret. **Write the moment, not the answer**, because the AI reads this line from the start. Good: *{{user}} gets the Guildmaster alone and asks about the lamp.* Bad: *{{user}} learns that the Guildmaster put out the lamp.* It works best when it is something the player does: opens, asks, goes somewhere.
  - **A stat reaches a value**: a character, a number stat, ≥ / ≤ / =, and a value, such as *Lise · Trust ≥ 70*. Stats come from [Character State](#17-optional-integrations), a separate extension that keeps a sheet for each character; Storyline has none of its own, so this choice only shows up while Character State is running. Pick a cast member, *You (the player)*, or type any name; the stat box suggests the number stats on that character's sheet. Storyline compares the numbers itself, the AI has no say in it. Keep the **World State** add-on on, so that the storyteller follows the numbers.
- **The truth** — the secret to reveal or the event that must happen. For an ending, describe the final scene.
- **Clues to plant** (up to 2,000 characters) — what may slip out early. Give each milestone one or two; without them the storyteller has nothing to hint with and the secret arrives out of nowhere.
- **Hint for the player** — one line shown in the Story Hub while this is open. Empty shows "???".

**When a milestone is reached**, the storyteller gets its truth in the scene instructions for one reply. From the following reply, the truth is an established fact and the next milestone and its clues become visible.

To require two things ("she trusts you *and* she agrees to talk"), chain them: a stat milestone, then a moment milestone that opens after it.

Rows move with ↑ ↓, but never above the milestone they open after. The bin deletes a row, and asks first when there is text in it. Rows that opened after a deleted milestone then open after its parent. A storyline holds up to 30 milestones and endings together, and up to 6 open ones are shown to the AI at a time, top of the list first; two of those places are kept for open endings. The **Check** tab lists what is missing: a row that can never be reached is an error, a missing truth is a warning.

You can edit a story while people play it: sessions remember what was reached even if you rename or reorder the rows. Deleting a row makes sessions forget it.

### Prompt fields, in plain language

| Field | Role in the prompt | Default if empty |
| --- | --- | --- |
| **Pitch** | Not sent — shown in the Library and on the Start screen | — |
| **World & Plot** | The world premise, under "Story Context". No secrets: they go in the Arc tab | (no block) |
| **Story Rules** | How the world behaves, under "Story Guidelines" — wins over the Narration Style | (no block) |
| **Key Facts** | Facts that must always hold, under "Important Story Facts" | (no block) |
| **Narration Style** | The Storyteller's voice, prose, pacing and format (≤10k tokens, own sub-editor) | The built-in style |
| **Output Reminder** | The last instruction before the reply (length, trackers, format) | A built-in reminder |

Narration Style and Output Reminder can be overridden **per chat** (section 10).

**Genre templates.** Under Story Rules, the **+ Genre template…** picker adds a short, editable block for one genre (Adventure, Slice of Life, Life Sim, Mystery, Romance, Horror, Comedy): tone, pacing and the kind of complications that fit. It is appended to the end of your Story Rules and never replaces what is there; adding the same genre twice only shows a warning. Mix two if the story needs it (Romance + Mystery), and rewrite the text freely. It costs tokens only while it sits in the field.

Editor conventions:

- Every long text field has an **expand** button — a large editor with a live character/token counter.
- **Save** in the header (or **Ctrl+S** / **Cmd+S**) saves and keeps the editor open; **Save & close** saves and closes. Close / Esc / × asks *Discard unsaved changes?* only when something really changed, and reloading the page with unsaved edits makes the browser ask first.
- In the Narration Style sub-editor, **Back** keeps your edits (Save stores them).
- **Openings** can be moved up/down and duplicated. **Cast** rows can be moved up/down — the order is the priority: when the character budget runs short, cards higher in the list are kept first.
- Each **linked lorebook** has an **On / Off** switch: Off keeps the link and its settings but sends nothing to the AI.
- **Banner**: resized to ≤512 px JPEG. Changing it and saving also updates the story's avatar in existing sessions.
- **Older storylines** that still have text in the old *Plot (User)* field show a note on the Story tab with **Merge into Pitch** (that field was never shown anywhere and never sent to the AI).

## 5. Starting a session
Press **Play** on a library row — or **+** when the story already has sessions — (or `/storyline new <title|id>`). One **Start session** screen appears:

- **Pitch** of the story, with banner, category, and how many secrets and endings it holds. The endings you have found show as filled stars. Names are never shown.
- **You play as** — your persona or any character card (searchable; the story's default is on top and marked). Pick a card and the story calls you by the name on that card; your persona is not sent along. Your messages carry the card's name and picture too. Changing the player mid-session only affects new messages.
- **Opening** — pick one of the story's openings (with preview) or **Blank start**.
- **Start session** creates the chat; **Cancel** creates nothing.

Behind the scenes a dedicated, hidden **host card** named after the story holds the chat (its content is never used in prompts), and the chat is created **once**, named `<Story Title> #<N>`.

**Attach** (`/storyline attach <title|id>`, or *Attach…* in the Library) connects a storyline to your **current** chat, keeping all history. If the story has several openings and the chat is empty, a picker appears (*Start blank* skips it).

**Detach** (`/storyline detach`, or Hub → Advanced → Detach from this chat) asks for confirmation, then removes the Storyline metadata and puts the old names back on the AI's replies; the chat and its history stay. In a chat attached before 0.5.1 the replies take the name of the chat's character.

## 6. Playing: what the Storyteller does

Type what your character does; the assistant replies with narrative prose — places, events, NPCs, dialogue in quotes. Concretely, on every generation the extension rebuilds the entire prompt in this order:

1. Storyteller identity + perspective directive
2. Story Context (AI plot)
3. Truths Now Known and Story Milestones — established truths, then the scene just reached or the open moments and their clues, if any
4. Story Guidelines
5. Linked Lorebooks — one `Lorebook: <name>` block per linked book with matching entries
6. Active add-ons' instructions (Story Functions)
7. Important Story Facts (reminder)
8. **The Player** — your player card, or your persona when you play without one; never both
9. **Relevant Characters** — cast mentioned in the recent window
10. **Known NPCs** — names the story has recorded
11. Story Memories (if Memory Keeper is on)
12. World State blocks (if World State is on)
13. Dice instructions (if Dice Roller is on)
14. The story history itself — dice markers stripped; a tool run appears as a short past-tense *(System record, not story text…)* note with each tool's result but not its arguments; tool calls the AI typed into a reply as plain text (`name({...}) => …` lines) are removed
15. A final output-rules system message — the Output Reminder, the perspective line again and, when add-ons are active, the Add-ons reminder

Everything else stays native SillyTavern: streaming, abort, regenerate, swipes, message editing, branching. A **swipe** rewrites the reply being swiped (the old reply is not sent back to the model). Macros inside old messages (`{{roll}}`, `{{setvar}}`…) are never re-run. The "Narrator" chip on messages is display-only (`message.name`), never part of the content.

### Milestones and endings while you play

If the story has them, you don't have to do anything: play, and they come to you.

- **A milestone is reached** — a small card with its name appears above the reply that tells it, with how far you are (*Milestone 1 of 3*, in the order you reached them). Click the card to open the **Journey** in the Hub. One reply reaches one milestone at most. SillyTavern's own *Tool calls* line for it is hidden, unless that line is the last thing in the chat: then its reply is gone, and you may want to delete the line too.
- **It was too early** — **⋯ → Not yet — undo this** on the card. The storyteller forgets the truth again. The text of the reply is not changed, so edit or swipe it if it already says too much.
- **The AI missed it** — open the Hub, find the hint under **Journey**, and use **⋯ → The story already got here**. It asks you to confirm by name first, so the name is only revealed if you go looking for it.
- **An ending** — a larger card under the last scene: how many messages the story took, how many milestones you reached, and the endings you have found so far. **Play again** opens the Start screen; **Keep playing** folds the card and lets you write on. A session reaches only one ending, and nothing else is revealed after it.
- **Stars** — the endings you have found are counted per story and shown as stars on the Start screen, in the Hub and on the ending card (as a number in the Library). The stars fill from the left, so they never tell you which ending is missing. They stay even if you delete the session.

Swiping, deleting or branching works as you would expect: what was reached belongs to the message, so removing that message takes it back.

## 7. The Story Hub
The button next to the chat input (visible only in Storyline chats) opens the dashboard of the current session. Its badge shows the number of recorded NPCs (hidden while there are none). A warning state means add-ons are on but the model cannot call tools.

- **Header** — banner, title, category · session name, chips (perspective, active add-ons, world state, no-function-calling warning).
- **Actions** — Edit, Library, New session.
- Three tabs (the Hub remembers the one you were on while it stays open):
  - **Session** — **Journey** (only if the story has milestones or endings: what you have reached, click one to jump to its message; the hints for what is open now; how many are still hidden; endings found; and a switch to hide milestone cards in the chat, for every story), **Prompt budget** (a bar of story blocks vs. chat history against the model's real context window; **Measure** builds the prompt now without sending anything), **Perspective**, and **Add-ons** (only if the story has any): one line per add-on with its switch; the ⓘ icon shows what the add-on does.
  - **Cast** — the player card + linked characters, and **Story NPCs** (only when the name generator is used or NPCs exist).
  - **Advanced** — **This chat's prompt overrides**, **Diagnostics** (**Prompt debug**, **NPC data**) and **Detach from this chat**.
- See sections 8–12 for each block.

## 8. Perspective

Choose first, second (default) or third person — per chat. Change it from the Hub or:

```
/storyline perspective 1
/storyline perspective 2
/storyline perspective 3
```

Takes effect on the next message and survives restarts.

## 9. Add-ons

Each storyline can add built-in **add-ons** (Editor → Extras → Add-ons). Picking a mode adds the add-on: **Off by default** / **On by default** (players can switch it per chat in the Hub) or **Always on** (locked). **Remove** takes it out of the storyline.

| Add-on | What it adds | Needs |
| --- | --- | --- |
| **Character Name Generator** | The AI can invent fitting names via a real tool (`generate_character_name`) and the story records them as NPCs | Tool-calling-capable model (text fallback exists, less reliable on reasoning models) |
| **World State** | Live sheets, scenes and world time projected into context | [Character State](#17-optional-integrations) extension |
| **Dice Roller** | When/how to roll dice instructions; dice markers never re-enter the prompt | [Dice Weaver](#17-optional-integrations) extension |
| **Memory Keeper** | A "Story Memories" context block with tiered recall | [Memory Weaver](#17-optional-integrations) extension |

Each add-on also supports a **custom instruction** (≤500 tokens); story-wide **Game mechanics** and an **Add-ons reminder** live under Extras → Add-ons. If a companion extension is missing, the add-on is simply inactive — the story runs exactly as before, with no junk sections, and none of its instructions are sent to the AI. The player's on/off choice in the Hub is kept, so the add-on starts working as soon as the extension is available.

Add-on rows in the editor and the Hub show what is missing, with a one-click fix:

| Status | Meaning | Button |
|---|---|---|
| **Not installed** | The companion extension is not in this SillyTavern | **Install** — opens SillyTavern's own install dialog with the repository URL filled in (you still confirm, and can pick a branch or install for all users) |
| **Disabled** | Installed but disabled in the Extensions panel | **Enable** — asks for confirmation, then enables it; SillyTavern reloads the page |
| **Outdated** (*⚠ Update recommended*) | Installed and working, but older than the minimum version (section 17) — some features may be missing | **Update** — asks for confirmation, downloads the latest release and reloads the page |
| **Switched off** | Installed and loaded, but turned off in its own settings | — turn it on in that extension's settings |

**Without function calling** (the model has none, or *Enable function calling* is off in AI Response Configuration), only the Name Generator pauses, and the send-form button shows a warning state for it. Everything else switches to short text blocks that the AI writes at the end of its reply and that you never see: milestones, dice, stat changes and the clock (the last two need Character State 3.7.3 or newer). Keep function calling on when your model has it: milestones and dice work far more reliably with it ([MODELS.md](MODELS.md) shows how much, model by model).

## 10. Custom prompts per chat
Hub → **This chat's prompt overrides** (collapsed; opens by itself when an override is active), for this chat only:

- **Narration Style** (≤10k tokens) — replaces the storyline's style.
- **Output Reminder** (≤500 tokens) — replaces the storyline's output reminder.

Saving an empty field (or text identical to the storyline's current value) collapses back to **follows storyline** — so creator updates propagate unless the player explicitly overrides. The limit only applies to a real override.

## 11. Story NPCs

When the Character Name Generator names a character, the name (with gender/culture/style/context attributes the AI provided) is recorded in the chat's local `storylineState` variable — isolated per chat, stored inside the chat file, and inspectable via `/setvar` or `/storyline data`.

The Hub's **Story NPCs** panel (shown when the story uses the name generator or NPCs exist) lists them (searchable, with a `[tracked]` marker when Character State tracks that NPC) and allows per-entry delete. Known NPCs are injected into the prompt as a compact list (capped at 30).

## 12. Linked cast & relevance
The **Cast** tab links character cards as lightweight references. **Add characters** opens a searchable picker with avatars — tick several at once. Each cast row is one compact line:

- avatar · name · **Always** (always in the prompt) · **Full** (whole card, untrimmed) · ▾ (aliases and a story note) · remove.
- A filter box helps with large casts. Missing cards (renamed/deleted) are flagged and skipped.

How it works on every generation:

- The recent story window (the latest messages, N = *Name scan* under Extras → Context Budget) is scanned for names/aliases. Only matched characters — plus those marked **Always** — are loaded (cached) and injected.
- Each character block is trimmed to *Tokens per character*; the total is capped by *Total character tokens*.
- **Full** turns both caps off **for that character**: description, personality, scenario and the card's enabled embedded lorebook entries go in verbatim. The row shows the real token cost. Raise the model's context if needed — `/storyline debug` shows a red overflow chip when the window is still too small. Full cards are never trimmed by the budget planner and never eat the budget of the other cast.
- `{{char}}` in a character's card or note is that character's name; `{{user}}` is the player.
- The player card is always sent whole. It is trimmed to *Tokens per character* only when the prompt would not fit.
- The player card is **never** scanned as cast; the host card is **never** resolved as an entity.
- The Hub's **Cast** panel shows the player (with **Change** for this chat), the linked characters, aliases, notes and the 🌱 seed button (when Character State is installed).

**Linked Lorebooks** (Extras tab) — link SillyTavern World Info files instead of copying their content (up to 10, no duplicates). **Smart** mode injects an entry when its keys appear in the last 12 story messages, using SillyTavern's own matching rules: per-entry or global case sensitivity and whole-word settings (SillyTavern's default is plain substring matching, so Japanese/Chinese keys work), `/regex/flags` keys, `{{user}}`/`{{char}}` in keys, secondary keys with the four logic modes, and probability (only when *use probability* is on). Constant entries always inject. **Full** mode injects every enabled entry. Each book has a token cap — the **highest-order** entries are kept first. Entry titles (comments) are never sent. World Info never activates through SillyTavern itself in a Storyline chat — this block is the only path. Saving a World Info file applies on the next message (no F5 needed).

## 13. Slash commands

```
/storyline                          — status: story title, perspective, opening (default)
/storyline open                     — open the Story Library
/storyline new <title|id>           — start a new session (Start session screen)
/storyline attach <title|id>        — attach a storyline to the current chat (confirms if one is attached)
/storyline detach                   — detach after confirmation (chat becomes normal again)
/storyline perspective 1|2|3        — set narrative perspective
/storyline seedcast                 — force-seed all linked cast into Character State (skips the add-on gate)
/storyline data                     — story NPC viewer: list + raw JSON
/storyline debug                    — prompt debug: budget bar, every block with its own Copy, full prompt Copy
/storyline lang en|vi               — switch the Storyline interface language (alias: language)
```

Storylines are looked up by id or title (case-insensitive); if no title matches exactly, the first title that contains the text is used. Every path gives toastr feedback.

## 14. Debugging the prompt
`/storyline debug` (or Hub → **Prompt debug**) shows exactly what the Storyteller will see:

- **Header chips** — blocks, world state / dice / memories / lorebook status, player card, red **Context overflow** if the prompt is still larger than the window.
- **Prompt budget** — story blocks vs. history against the model's **real** prompt window (the chat-completion context size for chat APIs, minus the reply length). When the prompt would overflow, low-priority blocks are cut in a fixed order (NPCs → extra characters → lorebooks → directory → memories → older truths → scene/time → world-state side entities) and the prompt carries a `## Prompt Budget` note. The newest three truths and the open milestones are never cut.
- **Prompt blocks (in order)** — every block collapsible, with its token size and its own **Copy** button, then the chat history and the final output rules.
- **Milestones and endings** (only if the story has them) — how many were reached and how long ago. **Show spoilers** lists every one with its condition, the current stat value and its truth.
- **Runtime** — player, per-chat overrides, active add-ons, characters in scene, NPC archive, lorebooks, and rows for the companion extensions that are present (the missing/disabled ones are listed in one *Unavailable* line).
- **Copy full prompt** — the exact prompt as the API receives it (also logged to the console).

Dry runs (token counter, PromptManager) still run the override, so counts are accurate. If building the story prompt fails, the generation is **stopped with an error toast** instead of silently sending SillyTavern's default prompt.

## 15. Import / Export

Each storyline exports as a JSON file (Library → ⋯ → Export JSON, or Editor → Check → Export JSON — includes unsaved edits). Import treats the file strictly as **data**: parsed with `JSON.parse`, normalized against the schema, and assigned a **fresh id** — importing twice never overwrites. Character cards are never embedded; linked characters stay as references. The banner (a data URL), milestones and endings travel with the export; the endings you have found do not.

**Writing a storyline by hand or with an AI:** the full file format, a ready-to-paste AI prompt and a sample file are in [IMPORT_FORMAT.md](IMPORT_FORMAT.md).

## 16. Where data lives

| Data | Location |
| --- | --- |
| Storyline definitions (incl. banner) | `settings.json` → `extension_settings.storyline` |
| Session state (attached story, perspective, overrides, add-on toggles) | chat metadata key `storyline` |
| Milestones and endings reached | on the messages themselves (inside the chat file) |
| Endings found, the milestone card switch, and which news you have seen | `settings.json` → `extension_settings.storyline` |
| Story NPCs | chat-local variable `storylineState` (inside the chat file) |
| Host cards | normal character cards, `storyline-host-<id>` internal flag, content never used |

Detaching removes the metadata key and gives the AI's replies their old names back. Deleting a storyline leaves chats intact unless you tick the cleanup option in the confirmation. All of it is stored in your own SillyTavern.

## 17. Optional integrations

All three integrations are optional, independently installed extensions. Storyline reads them only through their documented `globalThis` APIs and never imports them directly.

Minimum versions this release is built for: **Character State 3.1.0**, **Dice Weaver 0.6.0**, **Memory Weaver 0.10.1**. An older version still runs, but shows *⚠ Update recommended* with an **Update** button (section 9).

### Character State → *World State*

- When the add-on is active and Character State is installed, the Storyteller context gains: **World Runtime State** (player sheet first, then relevant cast, then always-inject entities — all budget-truncated, plus a BFS-collapsed `Custom:` section and notes), a **Character State Directory** (one compact line per not-yet-injected sheet, teaching the AI to read it with `state_get`), **Current Scene**, and **World Time**.
- **Seeding**: linked cast sheets are created automatically (idempotently, never overwriting played state) when a session starts, when a chat opens, when the editor saves, or manually via Hub 🌱 / `/storyline seedcast`. Your `{{user}}` sheet is never seeded implicitly.
- **State changes never happen implicitly**: the AI changes state only through Character State's own validated updates: its tools when function calling is available, otherwise its text blocks (`<STATE_UPDATE>` and `<TIME>`), which are hidden from the chat. Narrative prose is never auto-converted into state changes.
- Without Character State: no sections, no crash. Without Storyline: Character State is untouched.

### Dice Weaver → *Dice Roller*

- Storyline adds the *when to roll* layer (uncertain, meaningful actions only) and a mode-aware *how*: Function Call instructions when tools are available, the `<roll>` tag when they are not, or a verbatim forced-roll directive for keyword triggers. The `roll_dice` tool belongs to Dice Weaver and works inside Storyline chats.
- `stripDiceMarkers` guarantees dice markers never re-enter the prompt through history.
- Per-character dice rules configured in Dice Weaver apply when the AI passes a linked character's exact name (per-character *trigger* keywords are limited to global triggers inside Storyline chats — a known limitation).

### Memory Weaver → *Memory Keeper*

- Memory Weaver compresses the chat into memory entries in the background. Because Storyline's prompt override wipes its usual injection, this add-on re-projects the stored memories as a **Story Memories** block.
- Newer Memory Weaver versions (recall API) run a vector query and pack the budget themselves (bounded to 400 ms); older versions get a tiered local fallback: scene-mentioned facts first, then core memories, then a small recency anchor (~1000 tokens, entries truncated to 200 chars). Old core facts are still picked up in very long chats.
- The AI never writes memories itself; you view/edit them in Memory Weaver's own dashboard (`/memories`).

## 18. Limitations

- **Group chats** cannot host a Storyline (the Storyteller is a single narrative pipeline, not speaker selection).
- **Text-completion APIs**: the overridden prompt is plain prose continuation (instruct-mode wrapping is bypassed); CFG guidance ≠ 1 is not overridden. Function calling requires a chat-completion API; on text APIs the add-ons use text blocks instead (section 9).
- The **PromptManager token breakdown** (OpenAI-style) shows pre-override counts — cosmetic only.
- **No background simulation**: the story advances only when you send a message or trigger a generation.
- **Milestones keep the secret, not the AI's imagination.** The storyteller is not told the truth early, but it can still make up its own answer before you get there. If it does, swipe.
- **Models without tool calling** (and text-completion APIs) learn the truth one reply late: the reply stops at the threshold and the next one tells the scene.
- **The AI decides when a moment has come**, and it can misjudge. That is what *undo* and *The story already got here* are for.
- **Stat milestones** need Character State and a number stat; without them they wait, and the **Check** tab says what is missing. You can still mark them by hand.
- **Linked lorebooks** do not support position/depth injection, recursion, vector matching, per-entry scan depth, sticky/cooldown or inclusion groups.
- **Token budgets** are estimates weighted by script (~4 chars/token for English; Vietnamese, Chinese, Japanese, Korean and other scripts count more) — deliberate, no async tokenizer in the hot path.
- **Legacy sessions**: chats created before the single-file naming flow may hold orphan `<host> - <timestamp>` files (delete manually); dense add-on-toggle maps keep later-added add-ons off until a new session is created.
- Tool-call recursion is bounded by SillyTavern's `RECURSE_LIMIT` (5); the name generator's text fallback inherits the current API/preset and can fail on reasoning models with a small completion budget.

## 19. FAQ & troubleshooting

**The golden book button doesn't appear.** Check the browser console (F12) for `[Storyline]` messages; confirm Storyline is listed and enabled in Extensions panel → **Manage extensions**; reload with F5 (ES module caching is aggressive).

**The assistant speaks with labels like `Name:`.** That's the model drifting from the output rules. Try a stronger Narration Style, an Output Reminder override, or remind it once in chat.

**My preset's writing rules have no effect.** A story sends its own prompt instead of your preset's. Put your rules in the story's **Narration Style** (Editor → **Narration**), or in Story Hub → **Advanced** for one chat. If the AI ignores a rule, add it to **Output Reminder** in the same place: it is sent last, right before the reply, so it carries more weight. A custom reminder replaces the built-in one, so keep the built-in lines you still want (the box in Story Hub starts with them).

**The prompt doesn't include my character.** Only characters **mentioned recently** (or marked *Always include*) are injected. Check `/storyline debug` → Runtime → *Characters in scene* and the **Relevant Characters** block: the character is either not matched, trimmed to budget, or the card was deleted (the Check tab of the editor flags missing cards).

**I started a session but the chat has no greeting.** You picked **Blank start**, or the story has no openings — write the first move yourself. Cancel on the Start screen creates nothing.

**A warning says the AI wrote a tool call as story text.** The model typed a call like `state_update({...}) => OK` into its reply instead of using the tool interface. Nothing ran, so nothing was updated — swipe to regenerate. Such lines are also removed from the history sent to the AI, so they do not teach the pattern.

**Swipes/regenerate behave oddly with dice.** Dice results come from Dice Weaver's own tool/cards; Storyline strips markers from history on each rebuild. If you see stale markers, reload (F5).

**My per-chat override was "lost".** Overrides collapse back to *follow storyline* when saved empty or identical to the storyline's current text — that's the propagation feature, not a bug.

**Cast sheets in Character State are empty for a new session.** Sheets seed from the cards' starting state on session start / chat open / editor save. If a card has no starting state, it is reported — never invented. Use Hub 🌱 or `/storyline seedcast` to seed manually.

**World Time shows a bootstrap note.** The clock is uninitialized; the AI sets it on the first reply that lets time pass.

**The clock or the stats do not move.** The AI has to report every change, and it can forget. Many models leave the clock alone when a reply covers only a minute or two; that is normal. If longer scenes or wounds are missed too: let the model think (*Reasoning Effort* medium), turn on *Enable function calling* (both in AI Response Configuration), update Character State, then try a stronger model. [MODELS.md](MODELS.md) has the numbers. You can always correct a value on the sheet or the clock by hand.

**Which model should I use?** See [MODELS.md](MODELS.md): the models this extension was tested with, their settings and how they did.

**The story reached the moment but no card appeared.** The AI did not report it. Hub → **Journey** → **⋯ → The story already got here**. If there are no milestone cards at all, check the *Show milestone cards in chat* switch in the same place.

**The AI gave a secret away early.** It read it somewhere: look for it in World & Plot, Story Rules, Key Facts, the opening, a character card, a linked lorebook, or in the wording of *Reached when* and the clues. `/storyline debug` shows exactly what was sent.

**A stat milestone never opens.** `/storyline debug` → **Milestones and endings** → **Show spoilers** shows the value it reads, or why it cannot read one (no sheet, no stat with that name, not a number).

**A Hub section is missing.** Journey only appears when the storyline has milestones or endings; Add-ons only appear when the storyline has add-ons; Story NPCs only when the name generator is used or NPCs exist.

**My new banner doesn't show in old chats.** Save the storyline after changing the banner — the story avatar is updated on save; reload (F5) if your browser still shows the cached image.
