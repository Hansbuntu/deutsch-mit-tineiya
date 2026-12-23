# Deutsch mit Tineiya

A personal German-learning web app for Tineiya, starting with A1 foundations and working toward A2. It is
not a Duolingo replacement — it covers what Duolingo doesn't: sentence
structure, conjugation patterns, and content built from her own study
material (a handwritten notebook of separable verbs and the four German
scripts she has posted on TikTok).

- **Live:** https://hansbuntu.github.io/deutsch-mit-tineiya/
- **Repo:** https://github.com/Hansbuntu/deutsch-mit-tineiya

It is a static site — no backend, no database, no API keys. Progress lives in
the browser's `localStorage`; content lives in `src/data/*.ts`; pronunciation
audio is pre-generated MP3 files served alongside the app. It is free to host
and deploys to GitHub Pages on every push to `main`.

## What's in it

| Screen | Route | What it does |
|---|---|---|
| Home | `/` | See the goal of your next lesson and choose 5, 15 or 30 minutes. Use the path for course lessons, the map for individual topics, and Your library for scripts and flashcards. |
| Guided lesson | `/learn` | Resume from the last completed step. All lengths are approximate. A short session includes one path exercise. Longer sessions include conversations and more path work. |
| Learning map | `/learn/map` | 13 topics and a skills check per level. Change an example, identify the meaning and build a reply. Type a reply independently in two later scheduled reviews for Confident. |
| Flashcards | `/thema/verben`, `/thema/meine-verben`, `/thema/daily-*` | Choose from seven decks of practical German. Study five cards at a time or try the quiz from memory. |
| Mistake notebook | `/learn/mistakes` | Rebuild missed sentences, replay listening prompts and retry choices. A first-try correction on a later review day clears the entry. |
| Weekly challenge | `/learn/weekly` | From Review, listen to or read a fresh message, check its meaning and reply in German. Each level has 13 situations. The next one opens on Monday. |
| Flashcard session | `/thema/:topicId` | Image-first cards (noun article badge, separable-verb prefix highlighted in the example sentence, DE + EN example, sound button). Verbs, nouns, and the core sentences with a grammar drill also get a multiple-choice drill built from the card just shown; other cards show the card alone. |
| Full passage | `/thema/:topicId/passage` | Read any TikTok script with optional word help or practise it as dictation. |
| Guided reading | `/practice/read` | Four short A1 and A2 stories with comprehension questions. Tap a word in a story or script for its dictionary form, meaning, grammar and audio. New scripts use saved vocabulary and dictionary matches where available. |
| Dictation | `/practice/dictation` | Listen at normal or slow speed, then type up to five sentences per round. Each level begins with 15 dedicated listening prompts before switching to course material. You can also choose a script. Compare missed and extra words and retry. |
| Think in German | `/practice/think` | Four illustrated situations per round. Pick the German reply, then say or write your own answer to a follow-up and compare with an example. Only the choices are scored. |
| Speaking practice | `/thema/:topicId/sprechen` | Shows an English prompt; tap the mic, say the German sentence, tap **Done**, and it's checked against the target. |
| Review | `/wiederholen` | Review cards in Flip or Type mode, revisit mistakes and practise due topics and sentence patterns. The tab shows the combined count. See [Review](#review). |
| Practice generator | `/generieren` | Random full-sentence practice filtered by level and source, in Flip, Type or Listen mode. The Dictation screen also links directly to `#/generieren?mode=listen`. |
| A1 path | `/a1` | Eight short beginner lessons with German audio, phrases to say aloud and guided exercises. A checkpoint unlocks A2. |
| Sentence patterns | `/patterns` | Compare examples from each A1 and A2 lesson, recall vocabulary, apply the rule and build a reply. |
| Everyday practice | `/a1/practice/listen` | Listen to six new messages in two German voices, build sentences, practise short conversations, write short messages, read everyday notices, and retell a story in the Perfekt. |
| Skills check | `/a1/skills-check`, `/a2/skills-check` | Two alternating scenarios per level. Listening, reading, grammar and vocabulary have answer keys. Writing and speaking use models and self-checks. |
| German essentials | `/a1/essentials` | Tap to hear numbers, letters, days, months, dates, and times. Practise saying times and years, spelling names and streets, and writing the prices or contact numbers you hear. |
| A2 path | `/a2` | Guided listening, reading, speaking and writing in everyday situations and TikTok follow-ups. |
| Grammar Lab | `/grammatik` | Change sentences seven ways across four situations and try the same rule on a new example. Hear and practise all six present-tense forms of 27 verbs. Explore articles, question forms, cases, modals, negation and connectors. |
| Script editor | `/skript/neu`, `/skript/:topicId` | Add a new TikTok script in the app — paste the German, type the English for each sentence, optionally list words to learn — and it becomes a topic with cards, drills, the passage, speaking and listening practice. Opened from the **Add a script** tile under Your TikTok scripts; every TikTok script's topic page — the four built-in ones included — has an **Edit script** button. See [Your own scripts](#your-own-scripts). |
| Word list | `/woerter` | Every word in the app (about 1,100, deduplicated) — search German or English, filter by der/die/das, verbs or other, sort by frequency or A–Z, tap for the example sentence, play the audio. |
| Progress | `/fortschritt` | Cards seen, practised, and recalled in a later review, plus vocabulary and grammar review dates, backups, and offline audio. |

The **A1 path** starts with greetings and introductions, then covers numbers and time, daily routines, shopping, directions, home and family, and short messages. Its original lessons follow the everyday-situation approach in [DW’s Nicos Weg workbook](https://static.dw.com/downloads/59908342/nicos-weg-a1-b1-arbeitsbuch.pdf#page=4). Lesson progress and partially completed checkpoints are saved locally and included in backups. Finish all eight lessons, then get at least 9 of 12 correct and at least 2 of 4 in each of listening, reading and short written answers. Missed answers link back to the relevant lessons and retakes alternate between two sets of questions. The checkpoint tracks progress within the app and leaves speaking ungraded. Previously saved A2 work remains available after unlocking.

**Sentence patterns** links each of the eight A1 and nine A2 lessons to a short optional exercise. Compare two annotated examples with audio, recall three words or expressions, choose a form and reply with tiles or a keyboard. Replies are checked against authored models, including some alternatives. Other valid phrasings may need the model or tiles. The first review is due tomorrow with a different situation. Unaided typed reviews extend the interval to 3, 7, 14 and then 30 days. A hint, a missed answer or word tiles during review brings the pattern back tomorrow. Completed rounds are included in progress backups. The A1 checkpoint and card counts are independent of pattern practice.

**Everyday practice** is available alongside the A1 lessons. Fresh listening hides transcripts until the first answer. Sentence building moves from word order to saying a changed example aloud. Conversation replies can be tapped or spoken with the browser’s mic when available. The bundled clips use [Piper’s Thorsten voice](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/thorsten/medium/MODEL_CARD) and [Piper’s Kerstin voice](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/kerstin/low/MODEL_CARD).

The **skills check** asks for a short written phrase and a spoken phrase before the longer self-checks. Short phrases are compared with accepted answers. Other phrasing can be valid. Speech checks the transcript only. Practising without the mic counts as a self-check. The app reports consistency once all six skills are clear on two different scenarios on different days. The A1 checkpoint remains the route to unlocking A2.

The check saves completed sections, multiple-choice selections, phrase results and the last comparison locally and in progress backups. Free writing and speech transcripts from the check stay on screen only. The next guided lesson at that level uses one existing step for a skill that needs practice. A missed short phrase can also return in the notebook.

**Sentence practice** starts with word tiles and moves to independent replies. A first-word hint is available early on. Using help during a recall leaves it due for another try. Eight conversations each have two alternating follow-up questions. The weekly challenge draws from separate messages and favours familiar topics and skills that need practice. It saves the current step and whether you used help.

**Home → Your library → Flashcards** offers the first 100 verbs in the app’s frequency list and 35 more for daily routines, art and making videos. Five more decks cover everyday phrases, nouns and articles, descriptions, time and place, and connecting words. Cards shared with other topics keep their original IDs and review history. The next round prioritises unseen cards and excludes the previous five.

In **Words**, search for *fährst* or *gefahren* to find *fahren*. The Present / Past switch on verb cards and word entries changes the example, audio and forms. The flashcard quiz follows the selected tense and shares the word’s existing review history. Past uses the conversational Perfekt, including modal pairs like *ich habe arbeiten müssen*. For *möchten*, the card shows *ich wollte* to express a past wish. Verb forms and examples live in `src/data/verbDeck.ts` and `src/data/verbPast.ts`. The daily selections are in `src/data/everyday.ts`.

**Guided lessons** use browser progress to mix due recalls, recently missed questions and new topics. The learning map reflects performance on the new exercises. Existing path progress stays separate. The notebook stores up to 80 recent corrections locally, including short typed answers to model-based exercises. Backups include this history. A correction seen with help returns tomorrow. The time options change the amount of practice without imposing a countdown.

The **A2 path** covers making plans, booking an appointment, asking for directions and exchanging a purchase. There are also four authored follow-ups for the original TikTok scripts. Open any skill directly or continue through the remaining skills. **Making plans → Speak** is a two-turn conversation with a saved checkpoint after the first turn. **New audio** and **New text** open tasks you haven’t viewed yet. Each completed skill is saved in the browser and included in progress backups. Open responses use a checklist and a model answer. Today’s Pick can suggest the alternate planning lesson after three days. The guided listening clips are bundled MP3s generated with [Piper’s German Thorsten voice](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/thorsten/medium/MODEL_CARD).

There is deliberately no streak mechanic — the app is meant to be dipped into
casually, not a daily obligation.

### Keyboard shortcuts

| Where | Keys |
|---|---|
| Flashcard session | `←` / `→` previous / next card · `1`–`3` answer the drill · `Enter` try again after a miss |
| Speaking practice | `Space` or `Enter` = Done while listening · `Enter` try again after a miss |
| Review | `Space` or `Enter` reveal · `1` didn't know it · `2` knew it · `N` or `→` next card (Type mode) |
| Practice generator | `Space` or `Enter` reveal (Flip mode) · `Enter` try again after a miss (Type and Listen modes) · `N` or `→` next sentence |

Shortcuts are ignored while typing in a field, and the on-screen key hints are
hidden on touch devices.

### Drills

Multiple choice, never typing. Eight kinds:

- **conjugation** — fill in the conjugated verb form (regular and stem-changing:
  fangen → fängst/fängt, fahren → fährst/fährt, nehmen → nimmst/nimmt)
- **separable-position** — fill in the separated prefix at the end of the sentence
- **article** — der / die / das
- **word-order** — pick the correctly ordered sentence (verb-second, dative
  after prepositions, `weil` clauses, indirect questions)
- **meaning** — "What does „schon“ mean?" for words with no grammar to drill
  (adverbs, adjectives, pronouns…), with wrong options drawn from words of the
  same kind — so the Top 1000 list can be learned in a session
- **auxiliary** — Perfekt: "Ich ___ nach Berlin gefahren." haben or sein?
- **participle** — Perfekt: "Ich habe Wasser ___." with a hand-picked trap form
  (getrunken / getrinkt / trinken)
- **missing-word** — "Fill the gap": a sentence with its longest word blanked,
  the wrong options taken from other sentences in the same topic. Used for any
  sentence card that has no other drill — the A1 sentences and every sentence
  of a script added in the app

Drills hide what they ask for. Separable-prefix questions hide the German
headword, audio, and example and give an English cue. **Study this card** shows
the full card. An attempt after using it is saved as practice without a grade.

Opening a card counts as **seen**. Submitting an answer counts as **practised**.
A first-try success in Review on a later day counts as **recalled**. The word
ring shows recalled words in gold and practised words as a lighter band.
Older progress keeps its practice history.

**Correcting mistakes.** After a wrong answer — in a drill, speaking practice,
or the generator's Type mode — the correction is shown with a **Try again**
button that goes back to the question with the answer hidden (drill options
reshuffled) until it's answered correctly. Only the first attempt counts
toward scoring. A successful retry in Review schedules another try for tomorrow.

## Content

The library contains 1,314 distinct cards across 23 topics.

| Group | Topics | Cards |
|---|---|---|
| Flashcards | Two verb decks and five everyday decks | 235 cards, including 201 shared with other topics |
| From your notebook | Separable Verbs | 15 |
| Your TikTok scripts | Mein Tag, Mein Zuhause, Über mich, Mein Leben | 63 vocabulary cards + 20 sentences (5 per script) |
| Grammar & vocabulary | Nouns & Articles, Everyday & Time, At the Café, Numbers, Past Tense (Perfekt), Top 1000 Words | 50 curated + 32 Perfekt sentences + 1,000 frequency-list words |
| Common A1 sentences | Greetings & Introductions, Time & Daily Life, Asking Questions, Shopping & Ordering, Directions | 100 sentences (20 each) |

1,294 of the 1,314 cards carry a full sentence, which is the pool the
practice generator draws from (464 at A1, 830 at A2 — see
[Practice generator](#practice-generator)).

## Stack

Vite + React + TypeScript, `react-router-dom` with `HashRouter` (so routing
works on static hosts with no server-side rewrites). No UI library — the design
system is hand-written CSS in `src/index.css`.

## Design

The identity comes from `reference/design-reference.html` — warm parchment,
ink-navy text, sage green as the structural accent, mustard gold as the single
highlight — refined into a fuller system:

- **Tokens** at the top of `index.css`: layered surfaces (`--bg`,
  `--surface`, `--surface-raised`), a three-step ink scale, hairline borders,
  warm-tinted shadows, and a radius scale. Components use only tokens, so a
  theme is just a token swap.
- **Light and dark themes.** A toggle in the header sets `data-theme` on
  `<html>` and saves the choice; the first visit follows the OS setting. A
  small inline script in `index.html` applies it before first paint, so there
  is no flash. Logic lives in `lib/theme.ts`.
- **Type:** Fraunces for German words, headings and reading text (variable
  weight and optical size), IBM Plex Sans for the interface, IBM Plex Mono for
  labels, counters and the generator console.
- **Articles are colour-coded** as a memory aid — *der* ink-blue, *die*
  terracotta, *das* sage — in both themes.
- **Layout:** a sticky frosted header on desktop; on phones the nav moves to a
  bottom tab bar. Topic grids size themselves to their topic count (four
  across, or three-over-two for five) so rows are always full.
- **Motion** is limited to short entrance fades and hover lifts, and switches
  off under `prefers-reduced-motion`.
- **Tab backdrop:** brand-coloured waves behind the top of every tab — Home's hero, and a band behind the header on Review, Generate, Words and Progress (topic, speaking and passage pages stay plain) — (`components/HeroBackdrop.tsx`,
  adapted from React Bits' GradientWaves — WebGL2 via `ogl`, MIT + Commons Clause). Sage and gold
  per theme, switching live with the theme toggle. Readability is guaranteed, not eyeballed: the
  waves' strength is capped (60%) and any text on the waves sits on a soft 60% page-colour wash (`.on-waves`, which also deepens the lightest grey and, in light mode, the red), so every text
  colour there clears WCAG AA even over the darkest wave colour (worked out per theme). Lower detail
  and pixel ratio on phones; pauses off-screen and in hidden tabs; a still frame with reduced
  motion; a static gradient where WebGL2 isn't available. The shader loads as its own chunk after
  Home renders.
- **App icon:** `public/favicon.svg` (monogram with a gold dot), plus
  `public/manifest.webmanifest` so the site can be added to a phone's home
  screen.

## Running locally

```bash
npm install
npm run dev
```

| Script | Does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) then build static files to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | oxlint |
| `npm run generate-audio` | Generate any missing pronunciation clips (needs internet; see [Pronunciation](#pronunciation)) |
| `npm run generate-icons` | Rebuild the app icons in `public/icons/` from `public/favicon.svg` (see [Installing the app](#installing-the-app-pwa)) |

`vite.config.ts` sets `base: './'` so the build works from any subpath (a
GitHub Pages project page, a Vercel/Netlify root, or straight from disk). It
also generates the offline service worker — which only runs in production
builds, so test offline behaviour with `npm run build && npm run preview`, not
the dev server.

## Deploying

Live on GitHub Pages. `.github/workflows/deploy-pages.yml` builds and deploys
on every push to `main` (Pages source is set to "GitHub Actions"). Any static
host also works: import the repo, framework preset "Vite", build command
`npm run build`, output directory `dist`, no environment variables.

## Project structure

```
src/
  App.tsx, main.tsx        routes + providers
  index.css                the whole design system (one global stylesheet)
  data/                    all content and the data model (see below)
  lib/
    progress.tsx           localStorage-backed progress context
    drills.ts              builds multiple-choice drills from cards
    repeats.ts             "you've seen this before" across TikTok topics
    speech.ts              plays pre-generated audio, falls back to speechSynthesis
    voice.ts               SpeechRecognition sessions (tap Done to finish) + transcript normalization
    numbers.ts             spells digits out as words ("7:00" → "sieben Uhr") for answer checking
    practice.ts            sentenceOf(), word-level diff, answer checking
    speaking.ts            which sentences each topic's speaking practice uses
    review.ts              what a review asks for each card, round size
    offline.ts             registers the service worker, "Save all audio", update prompt
    install.ts             install-the-app prompt (PWA) and iOS detection
    level.ts               derives an A1/A2 level for a card
    theme.ts               light/dark theme switch
    lastTopic.ts           remembers the last topic for "Continue"
    keys.ts                shared keyboard-shortcut guard
    text.ts                shared helpers (shuffle, audio filename hash, ...)
  components/              Header (+ phone bottom nav), Flashcard, DrillPanel,
                           SentenceFlipCard, TypeCheckCard, SoundButton, ProgressRing,
                           Seg (segmented control), OfflineAudio, InstallApp,
                           UpdatePrompt, Icon (UI icons),
                           SceneIcon (card illustrations)
  pages/                   Home, Session, Passage, SpeakSession, Review, Generator,
                           Words, Progress, ScriptEditor (all but Home load on first visit)
  service-worker.js        offline support — a template vite.config.ts builds into dist/sw.js
public/audio/              2,276 pre-generated MP3 pronunciation clips (~33 MB)
scripts/generate-audio.mjs builds those clips
scripts/generate-icons.mjs builds the app icons in public/icons/
reference/                 original build brief + design reference (archived)
.github/workflows/         GitHub Pages deploy
```

## Data model (`src/data/`)

- `types.ts` — the shapes. `Card` is a discriminated union
  (`NounCard | VerbCard | VocabCard | SentenceCard`) so new card types can be
  added without touching existing ones. `Drill`, `Topic`, `Passage`, and the
  `CefrLevel` type live here too.
- `verbs.ts` — the 15 separable verbs from Tineiya's notebook, each with a full
  present-tense conjugation (feeds the conjugation and separable-position
  drills).
- `nouns.ts` — curated cards for Nouns & Articles, Everyday & Time, At the Café,
  and Numbers.
- `frequencyWords.ts` — 1,000 A1/A2 everyday words ranked by frequency, minus
  anything already in the curated topics, each with a hand-written example
  sentence. Stored as one compact row per word
  (`[id, rank, word, article, translation, part of speech, icon, example DE,
  example EN, plural?]`) and expanded into cards at load — as full objects the
  list was almost half the app's download. Ids and ranks must stay stable
  (progress is keyed by id; rank ≤ 250 means A1). The progress screen measures
  against a target of 1000 (`FREQUENCY_LIST_TARGET` in `cards.ts`).
- `passages.ts` — the four TikTok scripts, verbatim, for the passage view.
- `tiktokVocab.ts` — vocabulary extracted from those scripts, one topic per
  script, plus two extra separable verbs (`nachdenken`, `rausgehen`). Words that
  recur across scripts (malen, Musik hören, Ideen, Zimmer, Kunst, Deutsch
  lernen, Freizeit, YouTube-Videos schauen, …) are deliberately kept as their
  own card in each topic; `lib/repeats.ts` flags the later ones as "you've seen
  this before" rather than deduplicating them.
- `passageSentences.ts` — two more lines per script, chosen for grammar and
  everyday phrasing worth saying aloud, so each script has five sentences
  (with its three core sentences) for the session and speaking practice. The
  German is word-for-word from `passages.ts`; ids carry the line's position.
- `coreSentences.ts` — 2–3 whole sentences per script worth memorizing,
  mixed into that topic's session.
- `grammarDrills.ts` — hand-authored `word-order` drills for the grammar each
  script demonstrates, keyed by the core-sentence card they attach to and
  looked up before the generic drill logic in `lib/drills.ts`.
- `a1Sentences.ts` — 100 generic A1 sentences in five categories, independent
  of the personal TikTok content.
- `topics.ts` — the topic list, grouped into the four home-screen sections.
- `cards.ts` — assembles everything into `allCards` and exposes lookups.

### Extending it

- **New topic:** add it to `topics.ts` (with a `group`), then add cards that
  reference its id anywhere in `data/`.
- **New card type:** add a variant to the `Card` union, teach `Flashcard.tsx` to
  render it, and optionally `drills.ts` to quiz it.
- **New drill kind:** add to `DrillKind`, then either write a generator in
  `lib/drills.ts` (mechanical, derived from card data) or hand-author entries
  in `grammarDrills.ts` (bespoke, keyed by card id).
- **More words:** append a row to `frequencyWords.ts` with a new unique id and
  the next rank, and check the word against the curated files for duplicates.
  Anything with an example sentence automatically joins the generator's pool
  and the word list.
- **New TikTok script:** the quickest way is in the app (Home → Add a script —
  see [Your own scripts](#your-own-scripts)). To build one in permanently, with
  pictures and studio audio: add the text to `passages.ts`, extracted cards to
  `tiktokVocab.ts`, 2–3 `SentenceCard`s to `coreSentences.ts`, and its topic id
  to `TRACKED_TOPIC_ORDER` in `lib/repeats.ts` (in posting order).
- **After adding any cards:** run `npm run generate-audio` so their
  pronunciation is pre-generated.
- **Real photos instead of icons:** `CardImage` already has a
  `{ kind: 'photo', src, alt }` variant — swap a card's `image`, no schema
  change.
- **Speaking practice for a new topic:** add `SentenceCard`s to it; the
  "Practice speaking →" link appears automatically.

## Your own scripts

New TikTok scripts can be added without touching the code: **Home → Your
TikTok scripts → Add a script** (`/skript/neu`).

- **What you enter:** a title, a picture, the German script (blank line between
  paragraphs; sentences split after . ! ?), the English for each sentence, and
  optionally words to learn (with der/die/das for nouns).
- **What it becomes:** a topic in Your TikTok scripts with a sentence card for
  every sentence that has English (each with a "Fill the gap" drill), a card for
  each listed word (nouns get der/die/das, other words "What does it mean?"),
  the full passage, speaking practice (the first five sentences), and entries in
  the practice generator and word list. It also joins the "you've seen this
  before" tracking across TikTok topics.
- **Editing:** the topic page has **Edit script**. Sentences you didn't change
  keep their progress — card ids come from a hash of the sentence text — so
  only an edited sentence starts fresh. Delete asks to confirm first.
- **The four built-in scripts** can be edited the same way. The edit is saved
  under the script's own topic id and applied on top of the original: its word
  cards, pictures, studio audio and grammar drills stay; the title, picture and
  passage change; a sentence taken out of the script loses its card, and a new
  or reworded sentence with English gets one. Instead of Delete there's
  **Restore original**, which drops the edit.
- **Where it's stored:** `localStorage` (`deutsch-mit-tineiya:my-scripts`), on
  this device only, and included in the progress backup — the backup is how it
  moves to another phone. A new script's unsaved draft is kept too, so leaving
  the page halfway doesn't lose it.
- **Pronunciation:** there are no pre-generated clips for these, so sound
  buttons use the device's own German voice (`speechSynthesis`). To get the
  studio voice, build the script in permanently (see [Extending it](#extending-it)).
- **How it works:** `data/userScripts.ts` turns each saved script into a topic,
  a passage and cards (or, for a built-in script, applies the edit to it);
  `data/installUserScripts.ts` adds them to the content
  lists before anything else loads (it's the first import in `main.tsx`).
  Saving reloads the app so every screen picks the change up.

## Progress tracking

`lib/progress.tsx` is a small React context over `localStorage` (key
`deutsch-mit-tineiya:progress:v1`). Small extra keys hold the theme choice
(`deutsch-mit-tineiya:theme`), the last topic opened
(`deutsch-mit-tineiya:last-topic`) and the Review mode
(`deutsch-mit-tineiya:review-mode`). It records cards seen, correct answers,
each card's review schedule (below), and the dates the app was opened
(`daysActive`, shown quietly — never as a streak). Nothing leaves the device.

**Backup** (`lib/backup.ts`, Progress page): because everything lives in this
browser, the Progress page can **download** a JSON backup or **copy a code**
(gzip + base64, prefixed `DMT1:` — a few KB, easy to paste into a note), and
**restore** from either on any device. A backup holds the progress plus the
small preferences (theme, last topic, review mode, Today's-pick history).
Restoring shows what's in the backup, asks before replacing this device's
progress, then reloads.

**Small helpers on the Progress page:** "cards practised this week"; a "How
this app works" explainer (the same one Home shows once to a first-time
visitor until "Got it", `deutsch-mit-tineiya:welcome-done`). In Review's Flip
mode the last grade can be taken back (**Undo** or `U`): the card's record and
the round go back exactly as they were.

**Topic progress** (`topicProgress()`) tracks cards seen, practised, and
recalled in Review. Reopening a topic starts with unseen cards, then
seen cards without an attempt, then practised cards.

## Today's pick

Home's secondary suggestion (`lib/recommend.ts`, `components/TodaysPick.tsx`) recommends one
thing to do, so opening the app isn't always "continue where you left off" —
that stays one tap away beside it. Every candidate is scored from the
learner's own data, and each carries a "why" in plain words:

| Candidate | When | Score |
|---|---|---|
| Fix a weak spot | a topic with 2+ cards answered wrong last time (most first) | 75 + 4 per miss |
| Review what you practised | cards with prior attempts are due | 145 |
| Continue a topic | at least half practised and some cards still unseen | 60–85 |
| A skill left untouched | speaking, listening, writing or reading never tried (64), or not for 3+ days (50 + 2/day) | 50–78 |
| Something new | the next three topics never opened, in course order | 58 / 54 / 50 (70… for a brand-new learner) |
| Practise a topic | all cards seen and fewer than 60% attempted | 52 |
| Learn new words | Top 1000 list not complete | 46 |

Today’s Pick skips the lesson already linked under Continue. Recently shown suggestions
usually rank lower in a new browser session, and a small per-day nudge breaks ties.
The pick stays steady during a visit while it remains relevant. Grammar reviews
take precedence when they come due.
History lives in `deutsch-mit-tineiya:pick-history` (localStorage) and the
visit's pick in sessionStorage.

To know which skills were used when, the progress store now records practice
by kind (`activity` — flashcards, speaking, listening, writing, reading,
review) with a count and the last date: the topic page logs flashcards,
speaking practice logs speaking, the generator logs writing (Type) or
listening (Listen), opening a passage logs reading, and Review logs review.

## Past tense (Perfekt)

`data/perfekt.ts` — 32 A2 sentences: the common haben verbs, the sein verbs of
movement and change (gehen, fahren, fliegen, bleiben, aufstehen, umziehen…),
and Tineiya's "Mein Tag" script retold as yesterday ("Gestern bin ich um
sieben Uhr aufgestanden…"). They're `SentenceCard`s with a `perfekt` field
(the helper verb as used, the other helper in the same person, the
participle, a tempting wrong participle, the infinitive), which drives two
drills — haben or sein? and which participle? — alternating per card. The
card hides the German until answered; the topic page explains the rule; the
cards also feed speaking practice, the generator and Review. Cards can now
carry an explicit `level` (these are A2).

## Review

`/wiederholen` (`pages/Review.tsx`, schedule in `lib/progress.tsx`). A light
Leitner system — no streaks, no daily quota:

- Seeing a card for the first time schedules its first review for **tomorrow**.
- A first-try correct answer anywhere (drill, speaking, generator, review)
  moves it up a box: next review in 1, 3, 7, 14, 30, then 60 days.
- A miss sends it back to box 0, **due again today**.
- The queue puts missed cards first, then the longest overdue. A round is up to
  20 cards; a card missed in the round comes back once more at the end of it,
  and getting it right then schedules it for tomorrow.
- **Flip** mode: English cue → recall → reveal → "Didn't know it" / "Knew it".
  **Type** mode: type or speak the German, with the same checking and Try again
  loop as the generator. Words are asked as words (nouns with their article —
  "der Tisch", not "Tisch"); sentences as sentences.
- The schedule fields on each card record are optional, so progress saved
  before Review existed still loads.

## Offline

`src/service-worker.js`, built into `dist/sw.js` by a small plugin in
`vite.config.ts` that bakes in this build's file list and a version hash.
Registered from `lib/offline.ts`, production builds only.

- Once visited, every screen opens with no connection. The active version
  serves its saved page, code, and styles together. Google Fonts are cached too.
- Audio clips are saved the first time they play. **Progress → Save all audio**
  downloads all of them (~33 MB) in one go, e.g. before a train ride. Clips
  live in their own cache that survives app updates (their names are content
  hashes, so they never go stale). Range requests are answered from the cache,
  which Safari needs for audio.
- Cache lookups ignore `Vary` — the preview server sends `Vary: Origin`, and
  without that the browser's module requests never matched the saved copies.
- **Updates:** the app checks when it opens, comes back to the front, or
  reconnects. Tap **Update now** when a new version is ready. The app reloads
  on the same screen and keeps progress, scripts, and offline audio. Tap
  **Later** to dismiss the prompt, or use **Progress → App updates** to check
  or apply it manually. A downloaded update can also take effect after all
  open copies of the app close.

## Installing the app (PWA)

The site installs as an app — its own home-screen icon, full screen, offline.

- **Manifest** (`public/manifest.webmanifest`): standalone display, the brand
  colours, PNG icons (192, 512, and a maskable 512 so Android can crop it to
  its own shape), and shortcuts — long-press the icon for Review, Listening
  practice or Add a TikTok script.
- **Icons** (`public/icons/`): rendered from `favicon.svg` by
  `npm run generate-icons` (`scripts/generate-icons.mjs`, using resvg). The
  full-bleed versions — maskable and the 180px `apple-touch-icon.png` — keep
  the mark inside the safe zone. They're precached with the rest of the app.
- **Install button** (`components/InstallApp.tsx`, `lib/install.ts`): Chrome,
  Edge and Android fire `beforeinstallprompt`; the app keeps it and offers an
  **Install** button. iPhone/iPad can only install from Safari's Share → Add to
  Home Screen, and Safari on a Mac from File → Add to Dock, so those get the
  steps instead. It's a card on the Progress page, and a hint on Home (not on
  the very first visit) that can be dismissed for good. Both disappear once
  the app is running installed.

## Pronunciation

Every sound button plays a **pre-generated MP3** from `public/audio/`, made
once with a neural German voice (Microsoft's free "Read aloud" engine via
`npm run generate-audio` — no API key, no account). That's what keeps
pronunciation identical for every visitor: it doesn't depend on which voices
happen to be installed on their device.

- **What's covered:** every card's headword/infinitive/sentence *and* its full
  example sentence (the generator plays those) — 2,276 clips, about 33 MB.
  They can all be saved for offline use (see [Offline](#offline)).
- **Lookup:** `audioKeyForText()` in `lib/text.ts` hashes the spoken text
  (FNV-1a, pure JS) to a filename, `public/audio/<hash>.mp3`. The same function
  runs in the generation script and in the app, so there's no manifest to keep
  in sync.
- **Regenerating:** the script skips clips that already exist and only fetches
  what's missing, so re-running after adding cards is quick.
- **Fallback:** if a clip is missing, the sound button falls back to the
  browser's built-in `speechSynthesis` — lower quality and dependent on the
  visitor's own German voice, but never silent.
- **Changing the voice:** edit `VOICE` in `scripts/generate-audio.mjs` (any
  `de-DE-*Neural` voice), delete `public/audio/`, and re-run.

## Speaking practice (`SpeakSession.tsx`, `lib/voice.ts`)

A "say this in German" mode on every topic that has sentences
(`lib/speaking.ts`):

- **Sentence topics** use their sentences — a TikTok script's five key
  sentences in script order; an A1 topic's 20, shuffled.
- **Word topics** (Separable Verbs, Nouns & Articles, Everyday & Time, At the
  Café, Top 1000 Words) use the cards' example sentences, words without a later review
  first, in rounds of 20 ("Next round" deals another). A right answer counts
  for the word the sentence belongs to.
- Numbers has no speaking — its cards are bare number words.

- The browser's built-in `SpeechRecognition` transcribes what's said (free, no
  backend), and the transcript is compared to the model after normalizing
  clocks, digits, punctuation, and capitalization. Feedback refers to the
  transcript and lets you listen again and retry.
- **Tap Done to finish.** The mic stays open (continuous recognition) until the
  learner taps Done — or Cancel, skips, leaves the page, or 30 seconds pass —
  and is released straight away, so it isn't picking up the room in between.
  Words appear live while speaking. Android's recognizer sometimes repeats
  earlier chunks cumulatively; those are merged into one transcript.
- **Numbers.** Recognizers write "sieben Uhr" as "7:00" and "dreiundzwanzig" as
  "23". `lib/numbers.ts` spells digits and clock times out as words (German or
  English) on both sides before comparing, and in the transcript shown.
- **Support:** solid in Chrome and Edge, missing in Firefox, patchy in Safari.
  Unsupported browsers get a "reveal the sentence" self-check instead of a dead
  end. Needs HTTPS or localhost (GitHub Pages and `npm run dev` both qualify).
- Real pronunciation *scoring* would need a paid API (e.g. Azure Pronunciation
  Assessment) — out of scope for a free static site.

## Practice generator

`/generieren`, inspired by terminal-lingo.com. It shows **one full sentence at
a time**, text only (no image), drawn from the same card pool as everything
else — no separate dataset.

- **Pool:** only cards that have a real sentence — a `SentenceCard`, or any
  card with a hand-written `example` (`sentenceOf()` in `lib/practice.ts`).
  Bare words never appear. That's 1,294 cards today.
- **Level (All / A1 / A2):** derived, not stored — `cardLevel()` in
  `lib/level.ts` uses `frequencyRank` for the frequency list (rank ≤250 → A1,
  otherwise A2) and treats all other content as A1. This is an approximation,
  not a formal CEFR audit.
- **Source:** All, or one of the four topic groups. "Your TikTok scripts"
  generates sentences from Tineiya's own texts.
- **Direction:** English → German or German → English.
- **Mode:**
  - *Flip* shows only the prompt. **Think it through, then reveal** shows the answer so
    you can check yourself. The sound button only appears once the German text
    is on screen, so audio can't give away an unrevealed answer.
  - *Type* takes a typed or spoken answer (same mic as speaking practice) and
    gives an overall verdict with a 90% text similarity threshold and a
    word-by-word comparison.
  - *Listen* is dictation: the German sentence plays (it isn't shown) and you
    type or say what you heard. It uses the same check as Type mode and shows
    the English meaning afterwards. **Play again** and
    **Slower** (70% speed, same pitch) replay it; Try again replays it too.
    Direction doesn't apply.
- **Generate** picks the next random card; changing level or source also draws
  a fresh one. Changing direction or mode re-presents the current card.
- Flip records exposure. Type and Listen record practice attempts.
- Styling is intentionally a little different from the rest of the app (dark
  terminal-style control bar, monospace type, `// LABEL` tags) but stays inside
  the ink/sage/gold palette.

## Known gaps

- Level tagging is a heuristic; there is no B1+ content (the `CefrLevel` type
  allows it).
- Number checking doesn't cover dates written as ordinals ("3. Mai"), decimal
  prices ("3,50") or years said the old way ("neunzehnhundertneunzig").
- Bulk vocabulary shares category icons (star, clock, house, …) rather than
  having a picture per word.
- No pronunciation scoring, and speech recognition is Chrome/Edge only.

## Reference

`reference/` archives the original build brief and the design reference HTML.
The brief there predates the Tineiya-specific TikTok and A1-sentence sections;
this README describes the app as it currently stands.
