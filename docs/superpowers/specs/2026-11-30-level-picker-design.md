# Level picker: A1, A2, B1 revision tracks — design

## Why
The learner is at B1.1 and wants to **revise** A1→B1 before (or alongside) the B2 track.
The lower levels are for revision, not first-time teaching: short tracks that make them *say* what they should already know.

## Goals
- A level picker (A1 · A2 · B1 · B2) at the top of the sidebar. Choosing a level switches the whole app: Heute, Fahrplan, Üben, Wörter, Wiederholen, Prüfung.
- Each lower level is a **10-day revision track** at the same 2–3 h/day:
  - days 1–4 learn
  - day 5 review
  - days 6–9 learn
  - day 10 mock exam
- Same activity types at every level: grammar drills, shadowing, story (comprehensible input), dialogue, phrases, role-play, two exam tasks and free talk.
- Each level's exam tasks follow its real Goethe format:
  - **A1, Start Deutsch 1:** Teil 1 introduce yourself, Teil 2 ask and answer questions, Teil 3 make requests.
  - **A2, Goethe A2:** Teil 2 talk about your life, Teil 3 plan something together.
  - **B1, Goethe B1:** Teil 1 plan together, Teil 2 presentation.
- Speaking feedback adapts to the level: length and pace targets, plus which structures are expected. Konjunktiv II and passive are only expected from B1+; at A2, weil, dass and deshalb are expected.
- Progress (days done, dialogue bests, story state) is kept **per level**. Existing B2 progress stays intact.

## Non-goals
- Teaching from zero. No long explanations, alphabet or pronunciation course.
- New activity types. Only existing runners, made level-aware.
- Cross-device sync.

## Anti-goals
- Breaking or resetting existing B2 progress or review items.
- A1 content that is secretly B1 (long sentences, subordinate clauses everywhere).

## Approaches considered
1. **Compact revision track per level (chosen).** Full content set per level and the level's own exam format. Most content to write, but it's the same app at every level.
2. Grammar-only levels. Rejected: loses the speaking-first feel.
3. One mixed "Grundlagen" track. Rejected: it's not a level picker.

## Design
- **Course objects.** `js/courses.js` exports `COURSES = { A1, A2, B1, B2 }`.
  - Each course has `{ id, name, grammar, topics, stories, dialogues, days, weeks, exam, analysis }`.
  - B2 wraps the existing data files unchanged.
  - New files: `js/data/a1.js`, `a2.js`, `b1.js`. Each holds grammar (8 units), topics (6), stories (6) and dialogues (6) for its level.
  - The views call `course()` (the active level) instead of importing B2 data directly.
- **IDs stay unique across levels.**
  - Lower-level IDs carry a prefix, e.g. topic `a1_familie`, grammar `a1g01`.
  - Review items from all levels share one Leitner store. Wiederholen and the badge show **only the active level's items**.
- **Store.**
  - New setting `level` (default `B2`).
  - `days`, `dialogs` and `stories` live under `state.byLevel[level]`.
  - On first load, the old top-level B2 data moves into `byLevel.B2`.
  - `currentDay()` uses the active course's day count.
- **Plan.** `blocksFor(day, hours, course)` is generic. A lower-level learn day uses the same block list as B2. Its exam block is the level's two tasks, alternating by day. The 10-day plan shows 2 "weeks" (stations 1–5, 6–10).
- **Exam tasks.**
  - Each course defines `exam.teil1` and `exam.teil2`, each with:
    - a label, e.g. "Goethe B1 · Teil 2: Präsentation (about 3 minutes)"
    - a runner kind: `vortrag` uses the monologue runner, `diskussion` uses the partner-turn runner
    - preparation and speaking times
  - The topic data keeps the same shape (`vortrag {title, points}`, `diskussion {question, partner[]}`). Only the labels and timings change with the level.
- **Analysis.** `analyzeSpeech(text, secs, kind, level)` gets per-level targets:
  - word counts
  - pace
  - which checks run (B2 connectors, Konjunktiv II, passive)
  - which Redemittel are suggested
- **UI.**
  - A four-button segmented control above the nav.
  - The brand mark shows the level.
  - Switching level goes to Heute.
  - Fortschritt shows days done as x/10 or x/30 for the active level.

## Content per lower level
- 8 grammar units × 8 drills.
- 6 topics, each with:
  - ~10 phrases
  - 5 shadowing sentences
  - a 4–5 step role-play
  - two exam tasks
  - 4 talk questions
- 6 stories, each with:
  - 3–4 paragraphs
  - 8–10 glossed words
  - 3 questions
- 6 dialogues of 8–10 lines.

Grammar scope:
- **A1:** sein/haben, W-questions, word order (verb second), accusative, modal verbs, separable verbs, Perfekt basics, imperative.
- **A2:** dative, two-way prepositions, Perfekt and Präteritum of sein/haben, weil/dass/wenn, comparison, reflexive verbs, adjective endings, the future tense.
- **B1:** relative clauses, passive (present), Konjunktiv II for advice and wishes, obwohl/trotzdem, infinitive with zu, Präteritum when telling a story, two-part connectors, n-declension and the genitive.

## Left to the builder
Exact topic list per level, the wording of the German content, and visual details of the picker.
