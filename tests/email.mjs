// Checks the daily email builder. Run: node tests/email.mjs
import assert from 'node:assert/strict';
import { buildEmail, dayNumber, esc } from '../scripts/daily-email.mjs';
import { COURSES } from '../js/courses.js';
import { blocksFor } from '../js/data/plan.js';

const base = { level: 'A1-B1', start: '2026-12-15', hours: 3, site: 'https://example.org/sprechzug/' };
const at = date => buildEmail({ ...base, date });

// Calendar
assert.equal(dayNumber('2026-12-15', '2026-12-15'), 1);
assert.equal(dayNumber('2026-12-15', '2027-01-13'), 30, 'crosses the year end');
assert.equal(dayNumber('2026-03-28', '2026-03-30'), 3, 'DST change does not shift the day');
assert.equal(at('2026-12-14'), null, 'nothing before the start');
assert.equal(at('2027-01-15'), null, 'nothing after the finished email');
assert.throws(() => dayNumber('2026-12-15', '15.12.2026'), /YYYY-MM-DD/);
assert.throws(() => dayNumber('2026-12-15', '2026-02-30'), /YYYY-MM-DD/);

// Day 1
const d1 = at('2026-12-15');
assert.equal(d1.day, 1);
assert.match(d1.subject, /^Sprechzug · Tag 1\/30 · Satzbau/);
assert.ok(d1.html.includes('https://example.org/sprechzug/?level=A1-B1#/day/1'));
assert.ok(d1.text.includes('https://example.org/sprechzug/?level=A1-B1#/day/1'));
assert.ok(d1.html.includes('?level=A1-B1#/plan'), 'behind? link to Fahrplan');

// Day 9 matches what the app shows: same blocks, same total minutes
const C = COURSES['A1-B1'];
const d9 = at('2026-12-23');
const blocks = blocksFor(C.dayByNumber(9), 3, C);
for (const b of blocks) assert.ok(d9.text.includes(b.title), `block ${b.title} listed`);
const total = blocks.reduce((a, b) => a + b.min, 0);
assert.ok(d9.text.includes(`${total} min`), 'total minutes');
assert.ok(d9.html.includes('#/day/9'));

// Every day of the plan builds, with no undefined/NaN in it
for (let n = 1; n <= C.days.length; n++) {
  const m = buildEmail({ ...base, date: new Date(Date.UTC(2026, 11, 14 + n)).toISOString().slice(0, 10) });
  assert.equal(m.day, n);
  assert.doesNotMatch(m.text + m.html + m.subject, /undefined|NaN/, `day ${n}`);
}

// Day 30 and the finished email
assert.match(at('2027-01-13').subject, /Tag 30\/30/);
const done = at('2027-01-14');
assert.equal(done.day, 31);
assert.match(done.subject, /geschafft/i);

// Hours setting changes the minutes
const short = buildEmail({ ...base, hours: 2, date: '2026-12-23' });
const total2 = blocksFor(C.dayByNumber(9), 2, C).reduce((a, b) => a + b.min, 0);
assert.ok(short.text.includes(`${total2} min`));

// HTML escaping
assert.equal(esc('a < b & "c"'), 'a &lt; b &amp; &quot;c&quot;');

console.log('email checks passed');
