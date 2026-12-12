// One course per level. Views ask course() for the active one instead of importing B2 data directly.
import { level } from './store.js';
import { GRAMMAR, grammarById } from './data/grammar.js';
import { TOPICS, topicById, FOLLOW_UPS } from './data/topics.js';
import { STORIES } from './data/stories.js';
import { DIALOGUES } from './data/dialogues.js';
import { B2_DAYS, A1B1_DAYS, A1B1_CORE, revisionDays, finishDays } from './data/plan.js';
import { B2_TARGETS, TASK_CATEGORIES } from './analyze.js';
import A1 from './data/a1.js';
import A2 from './data/a2.js';
import B1 from './data/b1.js';
import { WHY } from './data/why.js';

const byNumber = days => n => days.find(d => d.n === n);

/** Copy each "Warum?" note onto its drill (notes are kept in drill order per unit). */
function attachWhy(grammar) {
  for (const unit of grammar) unit.drills.forEach((d, i) => { d.why = WHY[unit.id]?.[i]; });
}
attachWhy(GRAMMAR);

/** Give lower-level content its stable ids (B2 files do this themselves). */
function prepare(data) {
  for (const unit of data.grammar) unit.drills.forEach((d, i) => { d.id = `${unit.id}-${i + 1}`; });
  attachWhy(data.grammar);
  for (const t of data.topics) t.chunks.forEach((ch, i) => { ch.id = `${t.id}-c${i + 1}`; });
  for (const [tid, s] of Object.entries(data.stories)) {
    s.topic = tid;
    for (const word of s.words) word.id = `v-${tid}-${word.key}`;
  }
  for (const [tid, d] of Object.entries(data.dialogues)) d.topic = tid;
  return {
    grammar: data.grammar, grammarById: Object.fromEntries(data.grammar.map(g => [g.id, g])),
    topics: data.topics, topicById: Object.fromEntries(data.topics.map(t => [t.id, t])),
    stories: data.stories, dialogues: data.dialogues, followUps: data.followUps,
  };
}

function revisionCourse(id, data, extra) {
  const c = { id, ...prepare(data), ...extra };
  c.days = finishDays(revisionDays(c.grammar.map(g => g.id), c.topics.map(t => t.id)), c.grammarById, n => (n <= 5 ? 1 : 2));
  c.dayByNumber = byNumber(c.days);
  return c;
}

const b2days = finishDays(B2_DAYS, grammarById, n => Math.min(Math.ceil(n / 7), 4));

export const COURSES = {
  A1: revisionCourse('A1', A1, {
    name: 'A1', blurb: 'Revise the basics: introduce yourself, ask simple questions, everyday requests.',
    weeks: { 1: 'Teil 1 · Ich, Essen, Einkaufen, Wohnung', 2: 'Teil 2 · Alltag, Stadt, Probeprüfung' },
    exam: {
      name: 'Goethe-Zertifikat A1: Start Deutsch 1',
      intro: 'Speaking practice in the Start Deutsch 1 format. Teil 1: introduce yourself in about a minute. Teil 2 and 3: answer questions and react to requests in full sentences.',
      order: ['vortrag', 'diskussion'],
      vortrag: { short: 'Sich vorstellen', label: 'Start Deutsch 1 · Teil 1: Sich vorstellen (about 1 minute)', prepSec: 60, speakSec: 60, help: 'Use the keywords. Speak in short, complete sentences.' },
      diskussion: { short: 'Fragen und Bitten', label: 'Start Deutsch 1 · Teil 2 und 3: Fragen und Bitten', help: 'Your partner asks you questions and makes requests. Answer each one in a full sentence. Then ask a question back.', prompt: 'Answer in a full sentence.', last: 'Answer, then ask your partner a question.' },
      mock: { title: 'Probeprüfung Sprechen (Start Deutsch 1 format)', desc: 'Start Deutsch 1 format: introduce yourself, then answer questions and requests.' },
    },
    targets: { level: 'A1', words: { vortrag: 40, diskussion: 30, talk: 25 }, wpm: 45, wpmNote: 'A1 speakers manage about 50–70', connectors: 1, basic: true, cats: { vortrag: ['self'], diskussion: ['answer', 'ask'], talk: ['likes'] } },
  }),
  A2: revisionCourse('A2', A2, {
    name: 'A2', blurb: 'Revise everyday German: talk about your life, make plans, explain why.',
    weeks: { 1: 'Teil 1 · Arbeit, Wohnen, Einkaufen, Gesundheit', 2: 'Teil 2 · Freizeit, Reisen, Probeprüfung' },
    exam: {
      name: 'Goethe-Zertifikat A2',
      intro: 'Speaking practice in the Goethe A2 format. Teil 2: talk about your life using a card with four questions. Teil 3: plan something together with a partner.',
      order: ['vortrag', 'diskussion'],
      vortrag: { short: 'Über sich sprechen', label: 'Goethe A2 · Teil 2: Über sich sprechen (about 1–2 minutes)', prepSec: 90, speakSec: 90, help: 'Answer all four questions on the card. Give a reason with weil or deshalb.' },
      diskussion: { short: 'Gemeinsam planen', label: 'Goethe A2 · Teil 3: Gemeinsam etwas planen', help: 'You and your partner plan something. React to each suggestion: agree, say why something doesn’t work, or suggest another time or idea.', prompt: 'React and make a suggestion.', last: 'Agree on a plan and say goodbye.' },
      mock: { title: 'Probeprüfung Sprechen (Goethe A2 format)', desc: 'Goethe A2 format: talk about your life, then plan something together.' },
    },
    targets: { level: 'A2', words: { vortrag: 80, diskussion: 60, talk: 50 }, wpm: 60, wpmNote: 'A2 speakers manage about 70–90', connectors: 3, basic: true, cats: { vortrag: ['likes', 'structure', 'example'], diskussion: ['plan', 'agree'], talk: ['likes', 'example'] } },
  }),
  B1: revisionCourse('B1', B1, {
    name: 'B1', blurb: 'Revise B1: plan together, give a presentation, argue with reasons.',
    weeks: { 1: 'Teil 1 · Arbeit, Wohnen, Gesundheit, Lernen', 2: 'Teil 2 · Medien, Umwelt, Probeprüfung' },
    exam: {
      name: 'Goethe-Zertifikat B1',
      intro: 'Speaking practice in the Goethe B1 format. Teil 1: plan something together with a partner. Teil 2: a presentation of about 3 minutes, then a question.',
      order: ['diskussion', 'vortrag'],
      vortrag: { short: 'Präsentation', label: 'Goethe B1 · Teil 2: Präsentation (about 3 minutes)', prepSec: 120, speakSec: 180, help: 'Five parts: introduce the topic, your experience, the situation in your home country, pros and cons with your opinion, conclusion.' },
      diskussion: { short: 'Gemeinsam planen', label: 'Goethe B1 · Teil 1: Gemeinsam etwas planen (about 3 minutes)', help: 'You and your partner plan something together. React to each suggestion, give reasons, and make your own suggestions.', prompt: 'React, give a reason, and make a suggestion.', last: 'Sum up what you agreed.' },
      mock: { title: 'Probeprüfung Sprechen (Goethe B1 format)', desc: 'Goethe B1 format: plan something together, then give a presentation.' },
    },
    targets: { level: 'B1', words: { vortrag: 180, diskussion: 120, talk: 80 }, wpm: 75, wpmNote: 'B1 speakers manage about 80–110', connectors: 4, basic: true, k2: true, cats: { vortrag: TASK_CATEGORIES.vortrag, diskussion: ['plan', 'agree', 'disagree', 'compromise'], talk: TASK_CATEGORIES.talk } },
  }),
  B2: {
    id: 'B2', name: 'B2', blurb: '30 days from B1.1 to B2 speaking.',
    grammar: GRAMMAR, grammarById, topics: TOPICS, topicById, stories: STORIES, dialogues: DIALOGUES, followUps: FOLLOW_UPS,
    days: b2days, dayByNumber: byNumber(b2days),
    weeks: { 1: 'Woche 1 · Refresh B1 and speak with confidence', 2: 'Woche 2 · Into B1+: passive, connectors, telling stories', 3: 'Woche 3 · B2 structures: nominal style, indirect speech', 4: 'Woche 4 · Consolidate and take mock exams' },
    exam: {
      name: 'Goethe-Zertifikat B2',
      intro: 'Speaking practice in the Goethe-Zertifikat B2 format. Teil 1: a presentation of about 4 minutes, then questions. Teil 2: a discussion of about 5 minutes with a partner. The telc B2 exam has a similar presentation and discussion, plus a part where you plan something together; the role-plays practise that.',
      order: ['vortrag', 'diskussion'],
      vortrag: { short: 'Vortrag', label: 'Goethe B2 · Sprechen Teil 1: Vortrag (about 4 minutes)', prepSec: 180, speakSec: 240, help: 'Start with an introduction and end with a conclusion. Cover all four points.' },
      diskussion: { short: 'Diskussion', label: 'Goethe B2 · Sprechen Teil 2: Diskussion (about 5 minutes)', help: 'Your partner gives an opinion four times. React each time: agree or disagree, give a reason and an example. At the end, suggest a compromise.', prompt: 'Respond: agree or disagree, and give a reason.', last: 'Respond and suggest a compromise.' },
      mock: { title: 'Probeprüfung Sprechen (Goethe-Zertifikat B2 format)', desc: 'Goethe B2 format: prepare, give a talk, answer questions, then discuss.' },
    },
    targets: B2_TARGETS,
  },
};

// A1–B1 in 30 days: the same unit, topic, story and dialogue objects as A1, A2 and B1,
// so review items are shared between this track and the single levels.
{
  const parts = [COURSES.A1, COURSES.A2, COURSES.B1];
  const all = key => parts.flatMap(c => c[key]);
  const merge = key => Object.assign({}, ...parts.map(c => c[key]));
  const grammar = all('grammar'), topics = all('topics');
  const c = {
    id: 'A1-B1', name: 'A1–B1', blurb: 'The 20% you use most (10 core grammar units) comes back three times; every other unit gets one day.',
    grammar, grammarById: merge('grammarById'), topics, topicById: merge('topicById'),
    stories: merge('stories'), dialogues: merge('dialogues'), followUps: [...COURSES.B1.followUps, ...COURSES.A2.followUps],
    core: A1B1_CORE, shared: true,
    weeks: { 1: 'Woche 1 · Kern A1: Satzbau, Akkusativ, Modalverben, Perfekt', 2: 'Woche 2 · Kern A2–B1: Dativ, weil/dass, höflich, Konjunktiv II, Relativsätze', 3: 'Woche 3 · Die anderen Themen, Teil 1', 4: 'Woche 4 · Die anderen Themen, Teil 2 und Probeprüfung' },
    exam: COURSES.B1.exam,
    targets: { ...COURSES.B1.targets, level: 'A1–B1' },
  };
  c.days = finishDays(A1B1_DAYS, c.grammarById, n => Math.min(Math.ceil(n / 7), 4));
  c.dayByNumber = byNumber(c.days);
  COURSES['A1-B1'] = c;
}

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'A1-B1'];
export const course = () => COURSES[level()] || COURSES.B2;
