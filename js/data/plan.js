// Routes through a course: the 30-day B2 track and the 10-day revision tracks.
// Each day is made of timed speaking blocks. blocksFor() takes the course it belongs to.

const L = (n, g, t) => ({ n, kind: 'learn', grammar: [g], topics: [t] });
const R = (n, g, t, title) => ({ n, kind: 'review', grammar: g, topics: t, title });

export const B2_DAYS = [
  L(1, 'g01', 'arbeit'), L(2, 'g02', 'reisen'), L(3, 'g03', 'wohnen'), L(4, 'g04', 'konsum'),
  L(5, 'g05', 'freizeit'), L(6, 'g06', 'gesundheit'),
  R(7, ['g01', 'g02', 'g03', 'g04', 'g05', 'g06'], ['arbeit', 'reisen', 'wohnen', 'konsum', 'freizeit', 'gesundheit'], 'Rückblick Woche 1'),
  L(8, 'g07', 'umwelt'), L(9, 'g08', 'bildung'), L(10, 'g09', 'ernaehrung'), L(11, 'g10', 'medien'),
  L(12, 'g11', 'gesellschaft'), L(13, 'g12', 'technik'),
  R(14, ['g07', 'g08', 'g09', 'g10', 'g11', 'g12'], ['umwelt', 'bildung', 'ernaehrung', 'medien', 'gesellschaft', 'technik'], 'Rückblick Woche 2'),
  L(15, 'g13', 'arbeit'), L(16, 'g14', 'umwelt'), L(17, 'g15', 'gesundheit'), L(18, 'g16', 'medien'),
  L(19, 'g17', 'bildung'), L(20, 'g18', 'technik'),
  R(21, ['g13', 'g14', 'g15', 'g16', 'g17', 'g18'], ['arbeit', 'umwelt', 'gesundheit', 'medien', 'bildung', 'technik'], 'Rückblick Woche 3'),
  L(22, 'g19', 'gesellschaft'),
  R(23, ['g07', 'g13'], ['wohnen'], 'Passiv kompakt'),
  R(24, ['g14', 'g15'], ['konsum'], 'Nominalstil'),
  R(25, ['g06', 'g12'], ['reisen'], 'Konjunktiv II kompakt'),
  R(26, ['g16', 'g18'], ['freizeit'], 'Berichten und vermuten'),
  R(27, ['g10', 'g17'], ['ernaehrung'], 'Argumentieren mit Konnektoren'),
  { n: 28, kind: 'mock', topics: ['bildung', 'wohnen'], title: 'Probeprüfung 1' },
  { n: 29, kind: 'weak', topics: ['gesellschaft', 'technik'], title: 'Schwachstellen trainieren' },
  { n: 30, kind: 'mock', topics: ['umwelt', 'arbeit'], title: 'Probeprüfung 2' },
];

/** 10-day revision track: learn 1–4, review 5, learn 6–9, mock 10. g: 8 grammar ids, t: 6 topic ids. */
// A1–B1 in 30 days (80/20): 10 core units are learned, reviewed after a week, then again two weeks later.
// The other 14 units get one day each. Everyday and work topics come first; six of them come twice.
export const A1B1_CORE = ['a1g03', 'a1g04', 'a1g05', 'a1g06', 'a1g07', 'a2g01', 'a2g04', 'a2g08', 'b1g03', 'b1g01'];
const C5a = A1B1_CORE.slice(0, 5), C5b = A1B1_CORE.slice(5);
export const A1B1_DAYS = [
  L(1, 'a1g03', 'a1_alltag'), L(2, 'a1g04', 'a1_einkaufen'), L(3, 'a1g05', 'a2_alltag'), L(4, 'a1g06', 'a1_wohnen'),
  L(5, 'a1g07', 'b1_arbeit'), L(6, 'a1g01', 'a1_ich'),
  R(7, C5a, ['a1_alltag', 'a1_einkaufen', 'a2_alltag', 'a1_wohnen', 'b1_arbeit'], 'Kern 1–5 wiederholen'),
  L(8, 'a2g01', 'a1_stadt'), L(9, 'a2g04', 'a2_gesundheit'), L(10, 'a2g08', 'a1_essen'), L(11, 'b1g03', 'b1_wohnen'),
  L(12, 'b1g01', 'b1_arbeit'), L(13, 'a1g02', 'a2_einkaufen'),
  R(14, C5b, ['a1_stadt', 'a2_gesundheit', 'a1_essen', 'b1_wohnen', 'b1_arbeit'], 'Kern 6–10 wiederholen'),
  L(15, 'a1g08', 'b1_gesundheit'), L(16, 'a2g02', 'a2_wohnen'), L(17, 'a2g03', 'a2_reisen'), L(18, 'a2g05', 'a1_einkaufen'),
  L(19, 'a2g06', 'a2_freizeit'), L(20, 'a2g07', 'a2_alltag'),
  R(21, C5a, ['b1_gesundheit', 'a2_wohnen', 'a2_reisen', 'a1_einkaufen', 'a2_freizeit', 'a2_alltag'], 'Kern 1–5: dritte Runde'),
  L(22, 'b1g02', 'b1_umwelt'), L(23, 'b1g04', 'b1_bildung'), L(24, 'b1g05', 'a1_alltag'), L(25, 'b1g06', 'b1_medien'),
  L(26, 'b1g07', 'a2_gesundheit'), L(27, 'b1g08', 'a1_stadt'),
  R(28, C5b, ['b1_umwelt', 'b1_bildung', 'a1_alltag', 'b1_medien', 'a2_gesundheit', 'a1_stadt'], 'Kern 6–10: dritte Runde'),
  { n: 29, kind: 'mock', topics: ['b1_arbeit', 'a2_alltag'], title: 'Probeprüfung' },
  { n: 30, kind: 'weak', topics: ['a1_stadt', 'a2_gesundheit'], title: 'Fehler und Grammatik komplett' },
];

export function revisionDays(g, t) {
  return [
    L(1, g[0], t[0]), L(2, g[1], t[1]), L(3, g[2], t[2]), L(4, g[3], t[3]),
    R(5, g.slice(0, 4), t.slice(0, 4), 'Rückblick Teil 1'),
    L(6, g[4], t[4]), L(7, g[5], t[5]), L(8, g[6], t[0]), L(9, g[7], t[1]),
    { n: 10, kind: 'mock', topics: [t[2], t[3]], title: 'Probeprüfung' },
  ];
}

/** Fill in titles and week numbers. weekOf(n) groups days into the Fahrplan sections. */
export function finishDays(days, grammarById, weekOf) {
  for (const d of days) {
    if (!d.title) d.title = grammarById[d.grammar[0]].title;
    d.week = weekOf(d.n);
  }
  return days;
}

// Deterministic shuffle so a day always shows the same mix.
function seeded(seed) {
  let a = seed * 9301 + 49297;
  return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
}
function pick(list, count, seed) {
  const rnd = seeded(seed);
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

const scale = (min, hours) => Math.max(5, Math.round((min * hours) / 3 / 5) * 5);

/** Blocks for a day. Each block: { id, type, title, desc, min, ...payload } */
export function blocksFor(day, hours, C) {
  const { grammarById, topicById, stories: STORIES, dialogues: DIALOGUES, grammar: GRAMMAR, topics: TOPICS, exam } = C;
  const examTitle = type => `Prüfung: ${exam[type].short}`;
  const examDesc = (type, t) => (type === 'vortrag' ? t.vortrag.title : t.diskussion.question);
  const B = [];
  const add = (id, type, title, desc, min, extra = {}) => B.push({ id, type, title, desc, min: scale(min, hours), ...extra });
  const topic = topicById[day.topics[0]];

  if (day.kind === 'learn') {
    const g = grammarById[day.grammar[0]];
    const examType = day.n % 2 ? 'vortrag' : 'diskussion';
    add('review', 'review', 'Wiederholen', 'Speak the phrases and sentences that are due today.', 15);
    add('shadow', 'shadow', 'Shadowing', 'Listen and repeat at full speed to train pronunciation and rhythm.', 10, { sentences: topic.shadow });
    add('grammar', 'grammar', 'Grammatik sprechen', g.title, 30, { units: [g.id], drills: g.drills });
    add('story', 'story', 'Geschichte: Hören & Lesen', `„${STORIES[topic.id].title}“: ${STORIES[topic.id].words.length} new words in context`, 25, { topic: topic.id });
    add('dialog', 'dialog', 'Dialog sprechen', `„${DIALOGUES[topic.id].title}“: rehearse both roles`, 20, { topic: topic.id });
    add('chunks', 'chunks', 'Redewendungen', `${topic.title}: ${topic.chunks.length} phrases to make your own`, 10, { topic: topic.id });
    add('roleplay', 'roleplay', 'Rollenspiel', topic.roleplay.title, 20, { topic: topic.id });
    add('exam', examType, examTitle(examType), examDesc(examType, topic), 30, { topic: topic.id });
    add('talk', 'talk', 'Freies Sprechen', 'Talk for two minutes about each question.', 10, { questions: topic.talk });
  } else if (day.kind === 'review') {
    const drills = day.grammar.flatMap((gid, i) => pick(grammarById[gid].drills, day.grammar.length > 2 ? 3 : 6, day.n * 10 + i));
    const shadow = day.topics.flatMap((tid, i) => pick(topicById[tid].shadow, day.topics.length > 1 ? 1 : 6, day.n + i));
    const rpTopic = topicById[pick(day.topics, 1, day.n)[0]];
    const vTopic = topicById[pick(day.topics, 1, day.n + 3)[0]];
    const questions = day.topics.flatMap((tid, i) => pick(topicById[tid].talk, day.topics.length > 1 ? 1 : 4, day.n + i));
    add('review', 'review', 'Wiederholen', 'Everything that is due, plus your recent mistakes.', 20);
    add('grammar', 'grammar', 'Grammatik-Mix', day.grammar.map(id => grammarById[id].title.split(':')[0]).join(' · '), 30, { units: day.grammar, drills });
    add('story', 'story', 'Geschichte: noch einmal', `„${STORIES[rpTopic.id].title}“: listen again, then retell it better`, 20, { topic: rpTopic.id });
    add('shadow', 'shadow', 'Shadowing-Mix', 'Sentences from this week’s topics.', 15, { sentences: shadow });
    add('roleplay', 'roleplay', 'Rollenspiel', rpTopic.roleplay.title, 30, { topic: rpTopic.id });
    const rType = day.n % 2 ? 'vortrag' : 'diskussion';
    add('exam', rType, examTitle(rType), examDesc(rType, vTopic), 30, { topic: vTopic.id });
    add('talk', 'talk', 'Freies Sprechen', 'Mixed questions from this stretch.', 20, { questions });
  } else if (day.kind === 'mock') {
    add('review', 'review', 'Wiederholen', 'A warm-up with your due items.', 20);
    add('mock', 'mock', 'Probeprüfung Sprechen', exam.mock.desc, 60, { topics: day.topics });
    add('roleplay', 'roleplay', 'Rollenspiel', topicById[day.topics[1]].roleplay.title, 30, { topic: day.topics[1] });
    add('talk', 'talk', 'Freies Sprechen', 'Cool down: talk freely.', 20, { questions: topicById[day.topics[1]].talk });
    add('grammar', 'grammar', 'Grammatik-Blitz', 'One drill from every unit.', 30, { units: GRAMMAR.map(g => g.id), drills: GRAMMAR.map((g, i) => pick(g.drills, 1, day.n + i)[0]) });
  } else if (day.kind === 'weak') {
    add('review', 'review', 'Fehler wiederholen', 'All of your due items and past mistakes.', 40);
    add('grammar', 'grammar', `Grammatik ${C.name} komplett`, 'Two drills from every unit.', 45, { units: GRAMMAR.map(g => g.id), drills: GRAMMAR.flatMap((g, i) => pick(g.drills, 2, day.n * 3 + i)) });
    add('roleplay', 'roleplay', 'Rollenspiel', topicById[day.topics[0]].roleplay.title, 30, { topic: day.topics[0] });
    add('exam', 'diskussion', examTitle('diskussion'), topicById[day.topics[1]].diskussion.question, 30, { topic: day.topics[1] });
    add('talk', 'talk', 'Freies Sprechen', 'Questions from several topics.', 20, { questions: TOPICS.map((t, i) => pick(t.talk, 1, i)[0]).slice(0, 6) });
  }
  return B;
}
