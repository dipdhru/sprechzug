# Sprechzug – German speaking trainer, A1 to B2

A speaking-first web app: 10-day revision tracks for A1, A2 and B1, and a 30-day plan from B1.1 to B2 speaking, at 2–3 hours a day.
No account, no API key, no build step. Your progress is saved in your browser.

**Live:** <https://dipdhru.github.io/sprechzug/> (works on phones; allow the microphone)

To publish changes: `git add -A && git commit -m "…" && git push`. GitHub Pages updates in about a minute.

## Start it

```bash
cd ~/LearnGerman && python3 -m http.server 8765 --bind 127.0.0.1
```

Then open <http://localhost:8765> in **Chrome** (best), Edge or Safari and allow the microphone.

The mic only works on `localhost` or https, so opening `index.html` directly as a file won't work.

## Levels

Pick a level at the top of the sidebar. **A1–B1 · 30 Tage** revises all three levels in one route, aimed at everyday life and work; its mistakes come back in the A1, A2 and B1 review too. Each level has its own Fahrplan, grammar, words, stories, dialogues and exam format, and keeps its own day progress.

| Level | Track | Exam format practised |
|---|---|---|
| A1 | 10-day revision: 8 grammar units, 6 topics | Start Deutsch 1: introduce yourself, questions and requests |
| A2 | 10-day revision: 8 grammar units, 6 topics | Goethe A2: talk about your life, plan something together |
| B1 | 10-day revision: 8 grammar units, 6 topics | Goethe B1: plan together, 3-minute presentation |
| B2 | 30-day route from B1.1 to B2 | Goethe B2: presentation and discussion |
| A1–B1 · 30 Tage | 30-day revision of all 24 A1–B1 units, 80/20: the 10 most-used units come back 3 times | Goethe B1: plan together, 3-minute presentation |

The speaking checklist adapts to the level (A2 looks for *weil/dass/deshalb*; Konjunktiv II from B1; passive and B2 connectors at B2). Wiederholen shows the active level's items only.

Check the content after editing it: `node tests/check.mjs`

## Daily email

A GitHub Actions job (`.github/workflows/daily-email.yml`) emails the day's A1–B1 plan every morning at about 07:00 German time. The email lists the day's blocks and has a button that opens that day in the app. It counts days from a fixed start date, so it doesn't know what you finished. If you fall behind, open Fahrplan and do the next unfinished day.

One-time setup (about 3 minutes):

1. Turn on 2-Step Verification for your Google account, then create an **app password** at <https://myaccount.google.com/apppasswords>. Name it "Sprechzug". Google shows 16 letters; copy them.
2. Save your Gmail address and the app password as repository secrets. Either run these commands (each one asks you to paste the value), or use GitHub → repo → Settings → Secrets and variables → Actions:
   ```bash
   gh secret set GMAIL_USER --repo dipdhru/sprechzug
   gh secret set GMAIL_APP_PASSWORD --repo dipdhru/sprechzug
   ```
   Optional: `MAIL_TO`, to send to a different address.
3. Test it: GitHub → **Actions** → **Daily email** → **Run workflow**. Type a date such as `2026-12-15` in "Pretend today is", or leave it empty for today.

Settings are in `scripts/daily-email.json`: `start` is your Day 1 (`YYYY-MM-DD`), `hours` is 3 or 2, and `level` is the track. Nothing is sent before the start date. After Day 30 you get one "geschafft" email, then the emails stop. To stop them earlier, open **Actions** → **Daily email** → **⋯** → **Disable workflow**.

Preview an email locally: `node scripts/daily-email.mjs --date 2026-12-23`. Check the builder: `node tests/email.mjs`

## What's inside

| Part | What you do |
|---|---|
| **Heute** | Today's plan: 7 timed blocks (≈ 3 h, or ≈ 2 h in Fortschritt → Settings) |
| **Fahrplan** | The 30-day route: 19 grammar units, 12 topics, review days, 2 mock exams |
| Grammatik sprechen | Say the transformed sentence; word-by-word feedback. After a mistake, **Warum?** explains that sentence, and **Ask an AI** opens Claude or ChatGPT with your answer for follow-up questions |
| Shadowing | Hear a sentence, repeat it, get a similarity score |
| Geschichte | 12 short stories (comprehensible input): listen → read with tap-to-gloss → answer questions → retell using the new words |
| Dialog | 12 everyday scripted dialogues in two voices. Play one role in 4 levels: listen → with text → first-letter hints → from English only; swap roles |
| **Wörter** | The words from each level’s stories (169 at B2), with article, plural and review status; practise per topic |
| Redewendungen | 144 useful phrases, learned by ear, then produced from English |
| Rollenspiel | 12 scripted conversations (doctor, job interview, landlord, hotel …) |
| Prüfung | Goethe B2 Sprechen Teil 1 (presentation) and Teil 2 (discussion), timed, with recording |
| Wiederholen | Spaced repetition: your mistakes come back after 1, 2, 4, 8 and 16 days |

## Honest limits

- In Chrome, speech recognition is sent to Google's servers, so it needs internet. Safari can work on-device.
- Recognition tends to "auto-correct" grammar. Use the recording playback in the exam tasks to check your endings.
- The free-speaking feedback is a checklist (length, pace, linking words, Konjunktiv II, passive voice, exam phrases), not a teacher's grade.
- Progress lives in this browser's storage. Use **Fortschritt → Export backup** before clearing data or switching browsers.
