// Builds the daily study email from the same plan the app uses.
// CLI: node scripts/daily-email.mjs [--date YYYY-MM-DD] [--out email.json]
// Settings live in scripts/daily-email.json. GitHub Actions sends the result (.github/workflows/daily-email.yml).
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COURSES } from '../js/courses.js';
import { blocksFor } from '../js/data/plan.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function utcDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  const t = m && Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (!m || new Date(t).toISOString().slice(0, 10) !== s) throw new Error(`Date must be a real YYYY-MM-DD date, got "${s}"`);
  return t / 86400000;
}

// Day 1 is the start date itself. Whole calendar days, so summer time never shifts it.
export const dayNumber = (start, date) => utcDay(date) - utcDay(start) + 1;

const pad = s => s.replace(/\/?$/, '/');
const linkTo = (site, level, hash) => `${pad(site)}?level=${encodeURIComponent(level)}#/${hash}`;

export function buildEmail({ level = 'A1-B1', start, date, hours = 3, site }) {
  const C = COURSES[level];
  if (!C) throw new Error(`Unknown level "${level}"`);
  const total = C.days.length;
  const n = dayNumber(start, date);
  if (n < 1 || n > total + 1) return null;
  const plan = linkTo(site, level, 'plan');

  if (n === total + 1) {
    const subject = `Sprechzug · Geschafft! ${total} Tage ${C.name}`;
    const lines = [
      `You reached the end of the ${total}-day ${C.name} plan. Herzlichen Glückwunsch!`,
      'Open Fahrplan to finish any day you skipped, or keep Wiederholen going a few minutes a day so it stays.',
      'This is the last email. To get them again, set a new start date in scripts/daily-email.json.',
    ];
    return {
      day: n, subject,
      text: `${lines.join('\n\n')}\n\nFahrplan: ${plan}\n`,
      html: page(subject, lines.map(l => `<p>${esc(l)}</p>`).join('') + button(plan, 'Fahrplan öffnen')),
    };
  }

  const day = C.dayByNumber(n);
  const blocks = blocksFor(day, hours, C);
  const mins = blocks.reduce((a, b) => a + b.min, 0);
  // Mock-exam and mistake days have no grammar list of their own.
  const grammar = day.grammar?.map(id => C.grammarById[id].title.split(':')[0]).join(' · ')
    ?? (day.kind === 'mock' ? 'Probeprüfung im B1-Format' : 'Alle Themen, deine Fehler zuerst');
  const topics = day.topics.map(id => C.topicById[id].title).join(', ');
  const open = linkTo(site, level, `day/${n}`);
  const week = C.weeks?.[day.week] ?? '';
  const subject = `Sprechzug · Tag ${n}/${total} · ${day.title}`;
  const hoursText = `${mins} min (about ${Math.round(mins / 6) / 10} h)`;
  const behind = `Behind? No problem. Open Fahrplan and do the next unfinished day: ${plan}`;

  const text = [
    `Guten Morgen! Heute ist Tag ${n} von ${total}.`,
    week,
    `${day.title}\nGrammatik: ${grammar}\nThema: ${topics}`,
    `Today's blocks, ${hoursText}:\n${blocks.map(b => `- ${b.title} (${b.min} min): ${b.desc}`).join('\n')}`,
    `Open today: ${open}`,
    behind,
    'To stop these emails, turn off the "Daily email" workflow in the GitHub repo (Actions tab).',
  ].filter(Boolean).join('\n\n') + '\n';

  const rows = blocks.map(b => `<tr><td style="padding:6px 10px 6px 0;vertical-align:top;white-space:nowrap;color:#555">${b.min} min</td><td style="padding:6px 0"><b>${esc(b.title)}</b><br><span style="color:#555" lang="de">${esc(b.desc)}</span></td></tr>`).join('');
  const html = page(subject,
    `<p style="margin:0 0 4px;color:#555">Tag ${n} von ${total}${week ? ` · ${esc(week)}` : ''}</p>` +
    `<h1 style="font-size:22px;margin:0 0 8px" lang="de">${esc(day.title)}</h1>` +
    `<p style="margin:0 0 16px"><b>Grammatik:</b> <span lang="de">${esc(grammar)}</span><br><b>Thema:</b> <span lang="de">${esc(topics)}</span></p>` +
    button(open, `Tag ${n} öffnen`) +
    `<p style="margin:20px 0 6px"><b>Today's blocks</b>, ${esc(hoursText)}</p>` +
    `<table style="border-collapse:collapse;font-size:14px">${rows}</table>` +
    `<p style="margin:20px 0 0">Behind? No problem. Open <a href="${esc(plan)}">Fahrplan</a> and do the next unfinished day.</p>` +
    `<p style="margin:24px 0 0;font-size:12px;color:#777">To stop these emails, turn off the “Daily email” workflow in the GitHub repo (Actions tab).</p>`);
  return { day: n, subject, text, html };
}

const button = (href, label) => `<p style="margin:0"><a href="${esc(href)}" style="display:inline-block;background:#1f3a5f;color:#fff;text-decoration:none;padding:10px 18px;border-radius:6px;font-weight:bold">${esc(label)}</a></p>`;
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="margin:0;padding:24px;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#222;line-height:1.45"><div style="max-width:560px">${body}</div></body></html>`;

// Today's date in Germany, where the learner is.
const berlinToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());

function main(argv) {
  const arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const cfg = JSON.parse(readFileSync(new URL('./daily-email.json', import.meta.url), 'utf8'));
  const date = arg('--date') || process.env.EMAIL_DATE || berlinToday();
  const out = arg('--out');
  const mail = buildEmail({ ...cfg, date });
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `send=${mail ? 'true' : 'false'}\n`);
  if (!mail) { console.log(`${date}: no email (start ${cfg.start})`); return; }
  if (out) writeFileSync(out, JSON.stringify(mail));
  console.log(`${date}: ${mail.subject}`);
  if (!out) console.log(`\n${mail.text}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(1); }
}
