# "Warum?" – explain a mistake (short design)

## Why
The learner wants to know *why* an answer was wrong, not only *that* it was wrong. Knowing the reason is what makes the correction stick. The app stays free, with no API key and no AI built in.

## Goals
- After a grammar exercise that isn't fully correct, one tap shows a short written reason for the correct answer.
- For anything the note doesn't cover, one tap hands the exact case to an AI chat, where the learner can ask follow-up questions.

## Non-goals
- No automatic guessing of *which* mistake was made (speech recognition auto-corrects grammar, so a guess could explain a mistake the learner never made).
- No notes for shadowing, dialogues or phrases. Those are about listening and imitating, not rules.
- No AI calls from inside the app.

## Approaches considered
1. **A written note per exercise** (chosen): exact and offline, but it only explains the expected answer.
2. Automatic pattern spotting: free, but covers maybe 60–70% of mistakes and can be wrong after recognition errors. Rejected.
3. **An "Ask an AI" button** (chosen): unlimited follow-up questions, but it leaves the app.

The learner chose 1 and 3 together.

## Design
- **Data:** every grammar drill gets `why`: one or two sentences in English that quote the German, naming the rule as it applies to *this* sentence (e.g. "hat, not ist: Perfekt uses sein only with verbs of movement or change"). That is 344 drills: A1, A2 and B1 64 each, B2 152.
- **Feedback screen** (`drillRunner`, when the grade is "close" or "wrong", and after "Show answer"):
  - A **"Warum?"** button opens the note inline.
  - An **"Ask an AI"** button opens a small choice: *Claude* or *ChatGPT*. Each opens a new tab with a prefilled question containing the task, what the learner said, the correct answer and the note. The same text is also copied to the clipboard, in case the site ignores the prefill.
- The Wiederholen list uses the same runner, so it gets both buttons too.
- **Privacy:** the question leaves the app only when the learner clicks. It holds only the exercise and their spoken answer.
- **Check:** `tests/check.mjs` fails if any drill lacks `why`, or if a note is longer than about 220 characters.

## Left to the builder
The exact button styling (matches the existing quiet buttons), and the wording of the prefilled AI question.
