// Exam core: pure logic for the exam-prep corner of Play (mock tests, the
// mistake notebook, role-play speech matching, the coach prompt).
//
// A classic script like play-core.js: no DOM, so test/exam-core.test.js can
// run it in a Node vm.
(function (root) {
  'use strict';

  // ── Mock tests ───────────────────────────────────────────────────
  // JLPT-style sections. Listening is skipped (moved to vocabulary) when the
  // learner can't listen right now.
  const SKILLS = [
    { key: 'vocab',     en: 'Vocabulary', jp: '文字・語彙' },
    { key: 'grammar',   en: 'Grammar',    jp: '文法' },
    { key: 'reading',   en: 'Reading',    jp: '読解' },
    { key: 'listening', en: 'Listening',  jp: '聴解' },
    { key: 'replies',   en: 'Replies',    jp: '応答' },
  ];
  const MOCKS = {
    mini: { key: 'mini', en: 'Mini mock', jp: 'ミニ模試', minutes: 8,
            mix: { vocab: 4, grammar: 3, reading: 2, listening: 1, replies: 2 } },
    full: { key: 'full', en: 'Full mock', jp: '模擬試験', minutes: 30,
            mix: { vocab: 12, grammar: 8, reading: 6, listening: 6, replies: 8 } },
  };
  const PASS_PCT = 60;

  // How many of each skill to ask, given how many items each skill has
  // available. Any shortfall (and all of listening when quiet) goes to
  // vocabulary, then to whatever still has room.
  function mockPlan(kind, avail, quiet) {
    const spec = MOCKS[kind] || MOCKS.mini;
    const plan = {};
    let spare = 0;
    for (const s of SKILLS) {
      const want = (quiet && s.key === 'listening') ? 0 : spec.mix[s.key] || 0;
      if (quiet && s.key === 'listening') spare += spec.mix[s.key] || 0;
      const have = Math.max(0, avail[s.key] || 0);
      plan[s.key] = Math.min(want, have);
      spare += want - plan[s.key];
    }
    const order = ['vocab', 'grammar', 'replies', 'reading', 'listening'];
    for (const k of order) {
      if (!spare) break;
      if (quiet && k === 'listening') continue;
      const room = Math.max(0, (avail[k] || 0) - plan[k]);
      const add = Math.min(room, spare);
      plan[k] += add; spare -= add;
    }
    return plan;
  }

  // answers: [{ skill, topic, ok }] (unanswered counts as not ok).
  function scoreMock(answers) {
    const bySkill = {}, byTopic = {};
    let ok = 0;
    for (const a of answers) {
      if (a.ok) ok++;
      const s = bySkill[a.skill] || (bySkill[a.skill] = { ok: 0, n: 0 });
      s.n++; if (a.ok) s.ok++;
      const t = byTopic[a.topic] || (byTopic[a.topic] = { ok: 0, n: 0 });
      t.n++; if (a.ok) t.ok++;
    }
    const n = answers.length;
    const pct = n ? Math.round((ok / n) * 100) : 0;
    const pctOf = x => Math.round((x.ok / x.n) * 100);
    const topics = Object.entries(byTopic)
      .map(([topic, x]) => ({ topic, ok: x.ok, n: x.n, pct: pctOf(x) }))
      .sort((a, b) => a.pct - b.pct || b.n - a.n || a.topic.localeCompare(b.topic));
    const skills = SKILLS.filter(s => bySkill[s.key])
      .map(s => ({ key: s.key, en: s.en, jp: s.jp, ok: bySkill[s.key].ok, n: bySkill[s.key].n, pct: pctOf(bySkill[s.key]) }));
    const weakest = skills.slice().sort((a, b) => a.pct - b.pct)[0] || null;
    return { ok, n, pct, pass: pct >= PASS_PCT, skills, topics, weakest: weakest && weakest.pct < 100 ? weakest : null };
  }

  // mm:ss for the countdown.
  function clock(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  // ── Mistake notebook ─────────────────────────────────────────────
  // Every miss lands here. Two right in a row (first tries only) takes it
  // out; a miss sets the run back to zero. key is 'w:<wordId>', 'g:<trapId>',
  // 's:<sceneId>' or 'r:<roleplayId>:<line>'.
  const CLEAR_AFTER = 2;

  function notebookMiss(nb, key, now) {
    const e = nb[key];
    if (e) { e.run = 0; e.misses = (e.misses || 0) + 1; e.last = now; }
    else nb[key] = { run: 0, misses: 1, added: now, last: now };
    return nb[key];
  }
  // Returns true when the item has just been cleared out of the notebook.
  function notebookHit(nb, key) {
    const e = nb[key];
    if (!e) return false;
    e.run = (e.run || 0) + 1;
    if (e.run >= CLEAR_AFTER) { delete nb[key]; return true; }
    return false;
  }
  // Oldest-missed first, items with more misses first among equals.
  function notebookOrder(nb) {
    return Object.keys(nb).sort((a, b) =>
      (nb[b].misses || 0) - (nb[a].misses || 0) || (nb[a].last || 0) - (nb[b].last || 0));
  }

  // ── Role-play speech check ───────────────────────────────────────
  // What the recogniser heard vs. the hidden line. Compares character
  // bigrams (Dice) against both the written line and its kana reading,
  // since a recogniser may write the same words in kanji or in kana.
  const PUNCT = /[\s、。，,.！!？?…・「」『』（）()〜~ー－\-]/g;
  function rubyBase(t) { return String(t || '').replace(/\[([^\[\]|]+)\|[^\[\]|]+\]/g, '$1'); }
  function rubyKana(t) { return String(t || '').replace(/\[[^\[\]|]+\|([^\[\]|]+)\]/g, '$1'); }
  function kataToHira(s) { return s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)); }
  function squash(s) { return kataToHira(String(s || '').replace(PUNCT, '')); }
  function bigrams(s) {
    const out = new Map();
    if (s.length < 2) { if (s) out.set(s, 1); return out; }
    for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); out.set(g, (out.get(g) || 0) + 1); }
    return out;
  }
  function dice(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const A = bigrams(a), B = bigrams(b);
    let both = 0, na = 0, nb = 0;
    for (const v of A.values()) na += v;
    for (const v of B.values()) nb += v;
    for (const [g, v] of A) both += Math.min(v, B.get(g) || 0);
    return (2 * both) / (na + nb);
  }
  function speechScore(heard, line) {
    const h = squash(heard);
    return Math.max(dice(h, squash(rubyBase(line))), dice(h, squash(rubyKana(line))));
  }
  const SPEECH_OK = 0.6;

  // ── Coach ────────────────────────────────────────────────────────
  // The "Ask the coach why" request. item describes what was asked; the
  // page builds it (see coachItem in japanese-quiz.html).
  const COACH_SYSTEM = [
    'You are Keiko, a warm, precise Japanese coach for an English-speaking adult who wants to live day to day in Japan.',
    'They just answered a practice question. Explain in plain English, in at most 120 words:',
    'why the right answer is right, and, if they chose something else, exactly why their choice does not work here.',
    'Give the rule or nuance a native speaker would feel, and one short extra example in Japanese with its kana reading in brackets and an English gloss.',
    'Write Japanese in Japanese script. No romaji. No headings. Do not restate the question.',
  ].join(' ');

  function coachPrompt(item) {
    const lines = [];
    if (item.kind) lines.push(`Question type: ${item.kind}`);
    if (item.setting) lines.push(`Scene: ${item.setting}`);
    if (item.prompt) lines.push(`Question: ${rubyBase(item.prompt)}`);
    if (item.promptEn) lines.push(`(In English: ${item.promptEn})`);
    if (item.options && item.options.length) lines.push(`Options: ${item.options.map(o => rubyBase(o)).join(' / ')}`);
    lines.push(`Correct answer: ${rubyBase(item.correct)}`);
    if (item.chosen != null && item.chosen !== '') {
      const same = rubyBase(item.chosen) === rubyBase(item.correct);
      lines.push(same ? 'They chose the correct answer.' : `They chose: ${rubyBase(item.chosen)}`);
    } else if (item.unanswered) {
      lines.push('They did not answer in time.');
    }
    if (item.heard) lines.push(`What the speech recogniser heard them say: ${item.heard}`);
    if (item.note) lines.push(`App's one-line rule: ${item.note}`);
    if (item.followUp) lines.push(`Their follow-up question: ${item.followUp}`);
    return { system: COACH_SYSTEM, user: lines.join('\n') };
  }

  root.ExamCore = {
    SKILLS, MOCKS, PASS_PCT, mockPlan, scoreMock, clock,
    CLEAR_AFTER, notebookMiss, notebookHit, notebookOrder,
    rubyBase, rubyKana, speechScore, SPEECH_OK,
    COACH_SYSTEM, coachPrompt,
  };
})(typeof window !== 'undefined' ? window : globalThis);
