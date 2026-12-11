# "Warum?" Button Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After a grammar exercise that isn't fully correct, show a written note on why the answer is right, and offer to ask Claude or ChatGPT about it.

**Architecture:** The notes live in one data file keyed by grammar unit id, one note per drill in drill order. `courses.js` copies each note onto its drill as `why`, so the existing item copies (`ITEMS`) carry it into every runner. `drillRunner` adds the two buttons to its feedback.

**Tech Stack:** Vanilla JS ES modules, no build step; Node for `tests/check.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-11-why-button-design.md`

## Global Constraints
- No API keys and no network calls from the app. "Ask an AI" only opens a link the learner clicks.
- Notes are in English, quote the German, are 1–2 sentences, and are at most 220 characters.
- Every one of the 344 grammar drills (A1/A2/B1: 64 each, B2: 152) has a note.

## Review Focus
- A drill whose answer the learner gets fully right: no buttons appear (nothing to explain).
- Items without a note (word and phrase reviews): "Warum?" is hidden, but "Ask an AI" still works.
- The learner presses "Show answer" before speaking: both buttons appear with "(nothing said)" in the AI question.
- The AI site ignores the `?q=` prefill: the question was already copied to the clipboard, and the app says so.
- Notes get out of step with drills if drills are reordered: the check compares note counts per unit.

---

### Task 1: Notes data and the check

**Files:**
- Create: `js/data/why.js`: `export const WHY = { [unitId]: string[] }`, one entry per grammar unit at every level
- Modify: `js/courses.js`: `attachWhy(grammar)` sets `drill.why = WHY[unit.id][i]` for B2 and the lower levels
- Modify: `tests/check.mjs`

- [ ] Add the check first: every unit in every course has `WHY[unit.id].length === unit.drills.length`, every drill has a non-empty `why` of at most 220 characters, and there are no `WHY` keys without a unit. Run `node tests/check.mjs`; expect FAIL (no notes yet).
- [ ] Write the notes, level by level, then attach them in `courses.js`.
- [ ] Run `node tests/check.mjs`; expect "all checks passed".

### Task 2: Buttons in the drill feedback

**Files:**
- Modify: `js/runners.js` (`drillRunner` result and the "Show answer" reveal), `css/app.css`

- [ ] `whyTools(it, said)` returns a row with a "Warum?" toggle (only if `it.why`) that shows the note inline, plus an "Ask an AI" toggle with two links: Claude (`https://claude.ai/new?q=`) and ChatGPT (`https://chatgpt.com/?q=`). Both open in a new tab with `rel="noopener"`. Clicking either copies the question to the clipboard (in try/catch) and shows "Question copied".
- [ ] Question text: task (cue), what I said (or "(nothing said)"), the correct answer(s), the app's note, and "Why is my version wrong? Explain briefly for a {level} learner."
- [ ] Shown when the grade is not 'correct', and after "Show answer".
- [ ] Browser check at A1 and B2: a wrong answer shows the note and the links; a correct one shows neither; no console errors. Commit.
