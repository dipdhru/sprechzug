// Content and plan checks: node tests/check.mjs
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } };
const { COURSES } = await import('../js/courses.js');
const { blocksFor } = await import('../js/data/plan.js');
const { parsePara } = await import('../js/data/stories.js');
const { analyzeSpeech } = await import('../js/analyze.js');
const { normalize, keywordMatch } = await import('../js/match.js');
const { WHY } = await import('../js/data/why.js');

const problems = [];
const bad = m => problems.push(m);
const seen = new Map();
const own = (id, where) => { if (seen.has(id)) bad(`duplicate id ${id} (${where} / ${seen.get(id)})`); seen.set(id, where); };

for (const C of Object.values(COURSES)) {
  const L = C.id;
  if (!C.shared) { // a shared track reuses lessons already checked in their own level
  for (const g of C.grammar) {
    own(g.id, L);
    if (WHY[g.id]?.length !== g.drills.length) bad(`${g.id}: ${WHY[g.id]?.length ?? 0} notes for ${g.drills.length} drills`);
    for (const d of g.drills) {
      own(d.id, L);
      if (!d.answers?.length) bad(`${d.id} no answers`);
      if (!d.why?.trim()) bad(`${d.id} has no Warum note`);
      else if (d.why.length > 220) bad(`${d.id} note is ${d.why.length} characters`);
    }
  }
  for (const t of C.topics) {
    own(t.id, L);
    for (const ch of t.chunks) own(ch.id, L);
    for (const k of ['chunks', 'shadow', 'talk']) if (!t[k]?.length) bad(`${t.id}.${k} empty`);
    if (!t.roleplay?.steps?.length) bad(`${t.id} roleplay`);
    if (L !== 'B2') for (const s of t.roleplay.steps) if (!(keywordMatch(s.model, s.expect).score === 1)) bad(`${t.id} roleplay model fails its own check: ${s.model}`);
    if (!t.vortrag?.points?.length || !t.diskussion?.partner?.length) bad(`${t.id} exam tasks`);
    const st = C.stories[t.id], dl = C.dialogues[t.id];
    if (!st) { bad(`${L} story missing for ${t.id}`); continue; }
    if (!dl || dl.lines.length < 8) bad(`${L} dialogue for ${t.id}`);
    const keys = new Set(st.words.map(w => w.key));
    const used = new Set();
    for (const p of st.paras) for (const tok of parsePara(p)) if (tok.key) { used.add(tok.key); if (!keys.has(tok.key)) bad(`${t.id}: {${tok.text}|${tok.key}} has no word`); }
    for (const w of st.words) {
      own(w.id, L);
      if (!used.has(w.key)) bad(`${t.id}: word ${w.key} not in text`);
      const text = ` ${normalize(st.paras.join(' ').replace(/\{([^|}]+)\|[^}]+\}/g, '$1'))} `;
      if (!w.stems.some(s => text.includes(` ${normalize(s)}`))) bad(`${t.id}: no stem of ${w.key} found in the story`);
    }
    for (const q of st.questions) if (!(keywordMatch(q.model, q.expect).score === 1)) bad(`${t.id} question model fails: ${q.model}`);
  }
  }
  for (const d of C.days) {
    for (const h of [2, 3]) {
      const blocks = blocksFor(d, h, C);
      const min = blocks.reduce((a, b) => a + b.min, 0);
      const [lo, hi] = h === 3 ? [155, 175] : [105, 120];
      if (min < lo || min > hi) bad(`${L} day ${d.n} at ${h}h = ${min} min`);
      if (new Set(blocks.map(b => b.id)).size !== blocks.length) bad(`${L} day ${d.n} duplicate block ids`);
    }
  }
  if (!['B2', 'A1-B1'].includes(L) && C.days.length !== 10) bad(`${L} has ${C.days.length} days`);
  const a = analyzeSpeech('Ich heiße Sam und ich komme aus Indien, aber ich wohne in Köln.', 0, 'vortrag', C.targets);
  if (a.checks.some(c => c.label === 'Pace')) bad(`${L} pace checked without time`);
  if (L !== 'B2' && a.checks.some(c => c.label === 'Passive voice')) bad(`${L} expects passive`);
}

// Per-level days: B2 keeps `days`, A1 is separate.
const store = await import('../js/store.js');
store.setLevel('B2'); store.markBlock(1, 'x', 1);
store.setLevel('A1');
if (store.dayProgress(1).done) bad('A1 day 1 shows B2 progress');
store.markBlock(1, 'x', 1);
store.setLevel('B2');
if (!store.dayProgress(1).done || !store.getState().days[1]) bad('B2 progress lost');
store.importJSON(JSON.stringify({ settings: { hours: 3, rate: 1 }, days: { 3: { blocks: {}, done: true } }, srs: {}, stats: { byDate: {} } }));
if (!store.dayProgress(3).done) bad('old backup without level did not load into B2');

const R30 = COURSES['A1-B1'];
if (!R30) bad('A1-B1 track missing');
else {
  if (R30.days.length !== 30) bad(`A1-B1 has ${R30.days.length} days`);
  const daysOf = id => R30.days.filter(d => d.grammar?.includes(id)).length;
  for (const g of R30.grammar) if (!daysOf(g.id)) bad(`A1-B1 never practises ${g.id}`);
  for (const id of R30.core) if (daysOf(id) < 3) bad(`A1-B1 core ${id} only on ${daysOf(id)} days`);
  if (R30.grammar.length !== 24) bad(`A1-B1 has ${R30.grammar.length} units`);
}
const units = new Set(Object.values(COURSES).flatMap(c => c.grammar.map(g => g.id)));
for (const k of Object.keys(WHY)) if (!units.has(k)) bad(`notes for unknown unit ${k}`);
if (problems.length) { console.log(problems.join('\n')); console.log(`\n${problems.length} problems`); process.exit(1); }
console.log(`all checks passed (${seen.size} ids, ${Object.values(COURSES).map(c => `${c.id}: ${c.days.length} days`).join(', ')})`);
