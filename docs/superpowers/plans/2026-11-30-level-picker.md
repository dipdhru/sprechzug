# Level Picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add A1, A2 and B1 revision tracks (10 days each) next to the existing B2 track, selectable from the sidebar.

**Architecture:** One "course" object per level in `js/courses.js`. Views read the active course instead of importing B2 data. Progress is stored per level. Exam labels, timings and speech-analysis targets come from the course.

**Tech Stack:** Vanilla ES modules, no build. Node is used only for the check script.

**Spec:** docs/superpowers/specs/2026-11-30-level-picker-design.md

## Global Constraints
- The B2 data files stay unchanged in content. Existing localStorage (`sprechzug.v1`) must migrate without losing B2 days, dialogue bests or story state.
- Lower-level ids are prefixed: grammar `a1g01` (drills `a1g01-1`), topics `a1_familie` (chunks `a1_familie-c1`, words `v-a1_familie-key`). All ids are `\w`-only, so the routes keep matching.
- Lower-level tracks have 10 days: L1–4, R5, L6–9, M10.
- Sentence-case English UI copy, German content with `lang="de"`.

## Review Focus
- An old backup imported after the update (no `byLevel`) → it migrates to B2 just like localStorage does.
- Switching level while on a deep route (`#/day/14/grammar` at A1, which has 10 days) → it goes to Heute, never "not found".
- Review badge and Wiederholen with due items from another level → those items are hidden, not shown as broken cards.
- A story word whose `{surface|key}` has no matching `words` entry → caught by the check script.
- Typed answers (secs = 0) at A1 → no pace check, same as B2.

---

### Task 1: Course registry + per-level store
**Files:** Create `js/courses.js`. Modify `js/store.js`, `js/data/plan.js`.
**Interfaces (produces):**
- `COURSES: {A1,A2,B1,B2}` and `course(): Course`. Each Course has `{id, name, blurb, grammar, grammarById, topics, topicById, stories, dialogues, days, dayByNumber, weeks:{[n]:title}, exam:{teil1:{label,kind,prepSec,speakSec}, teil2:{label,kind}, mock:{title,desc}}, followUps, targets}`.
- `store.level()`, `store.setLevel(id)`.
- `dayProgress`, `markBlock`, `currentDay(total)`, `dialogBest`, `saveDialogScore`, `storyState` and `updateStory` all scope to `byLevel[level]`.
- `makeDays(spec, grammarById)` and `blocksFor(day, hours, course)` in plan.js.
- [ ] Check script `tests/check.mjs`: every course has unique ids, `blocksFor` totals 160–175 min at 3 h for every day, and migration of a `{days:{1:{done:true}}}` state puts it under `byLevel.B2`.
- [ ] Implement, then run `node tests/check.mjs` → "all checks passed".

### Task 2: Level-aware views, runners, analysis
**Files:** Modify `js/app.js`, `js/runners.js`, `js/analyze.js`, `js/dialog.js`, `js/story.js`, `index.html`, `css/app.css`.
- `analyzeSpeech(text, secs, kind, targets)`. `targets = {words:{vortrag,diskussion,talk}, wpm, connectors, b2:boolean, k2:boolean, passive:boolean, label}`.
- Runner cue labels come from `course().exam`.
- Sidebar has a segmented picker. `#brandLevel` shows the level. Switching sets `location.hash = '#/today'` and re-routes.
- [ ] Verify in the browser: switching to each level renders Heute, Fahrplan, Üben, Wörter and Prüfung with no console errors.

### Task 3–5: Content A1, A2, B1
**Files:** Create `js/data/a1.js`, `js/data/a2.js`, `js/data/b1.js`. Each exports `{grammar, topics, stories, dialogues}` per the spec's content counts.
- [ ] `node tests/check.mjs` passes (markup, ids, counts).

### Task 6: Verify, README, commit, push
- [ ] Browser checks on desktop and at 375 px. README gets a "Levels" section. Commit and push.
