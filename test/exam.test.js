import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScripts } from './load-script.js';

const ctx = loadScripts('play-core.js', 'exam-core.js', 'scenes.js');
const { ExamCore: E, SCENES, ROLEPLAYS, PlayCore: P } = ctx;

const HIRAGANA = /^[ぁ-ゖー]+$/;
const RUBY = /\[([^\[\]|]+)\|([^\[\]|]+)\]/g;
function checkMarkup(text, where) {
  const rest = text.replace(RUBY, '');
  assert.ok(!/[\[\]|]/.test(rest), `stray bracket or pipe in ${where}: ${text}`);
  for (const m of text.matchAll(RUBY)) {
    assert.ok(P.hasKanji(m[1]), `ruby base has no kanji in ${where}: ${m[0]}`);
    assert.match(m[2], HIRAGANA, `ruby reading not hiragana in ${where}: ${m[0]}`);
  }
  assert.ok(!P.hasKanji(rest), `kanji without furigana in ${where}: ${text}`);
  assert.ok(!/[a-zA-Z0-9]/.test(P.stripRuby(text)), `romaji or digits in ${where}: ${text}`);
}

test('scenes are complete, unique and well formed', () => {
  const ids = new Set();
  for (const s of SCENES) {
    assert.ok(s.id && s.topic && s.setting && s.them && s.themEn && s.why, `missing field on ${s.id}`);
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`); ids.add(s.id);
    checkMarkup(s.them, s.id);
    assert.ok(s.ok.jp && s.ok.en, `${s.id} ok needs jp+en`);
    checkMarkup(s.ok.jp, s.id);
    assert.equal(s.no.length, 2, `${s.id} needs two wrong replies`);
    for (const n of s.no) {
      assert.ok(n.jp && n.en, `${s.id} wrong reply needs jp+en`);
      checkMarkup(n.jp, s.id);
      assert.notEqual(P.stripRuby(n.jp), P.stripRuby(s.ok.jp), `${s.id} wrong reply equals right one`);
    }
  }
  assert.ok(SCENES.length >= 30);
  const topics = new Set(SCENES.map(s => s.topic));
  assert.ok(topics.size >= 8, 'scenes should cover daily-life topics');
});

test('role-plays alternate speakers and give the learner lines to say', () => {
  const ids = new Set();
  for (const r of ROLEPLAYS) {
    assert.ok(r.id && r.title && r.setting && r.topic, `missing field on ${r.id}`);
    assert.ok(!ids.has(r.id)); ids.add(r.id);
    assert.ok(r.lines.length >= 6, `${r.id} too short`);
    assert.ok(r.lines.filter(l => l.who === 'you').length >= 3, `${r.id} needs learner lines`);
    r.lines.forEach((l, i) => {
      assert.ok(l.who === 'you' || l.who === 'them', `${r.id}:${i} who`);
      assert.ok(l.jp && l.en, `${r.id}:${i} needs jp+en`);
      checkMarkup(l.jp, `${r.id}:${i}`);
      if (i) assert.notEqual(l.who, r.lines[i - 1].who, `${r.id}:${i} same speaker twice`);
    });
  }
});

test('mock plan follows the mix and refills shortfalls', () => {
  const lots = { vocab: 99, grammar: 99, reading: 99, listening: 99, replies: 99 };
  const sum = p => Object.values(p).reduce((a, b) => a + b, 0);
  assert.deepEqual({ ...E.mockPlan('mini', lots, false) }, { vocab: 4, grammar: 3, reading: 2, listening: 1, replies: 2 });
  assert.equal(sum(E.mockPlan('full', lots, false)), 40);
  const quiet = E.mockPlan('full', lots, true);
  assert.equal(quiet.listening, 0);
  assert.equal(sum(quiet), 40);
  const few = E.mockPlan('full', { vocab: 99, grammar: 3, reading: 0, listening: 99, replies: 99 }, false);
  assert.equal(few.grammar, 3); assert.equal(few.reading, 0);
  assert.equal(sum(few), 40);
});

test('mock score breaks down by skill and topic, weakest first', () => {
  const r = E.scoreMock([
    { skill: 'vocab', topic: 'A', ok: true }, { skill: 'vocab', topic: 'A', ok: true },
    { skill: 'grammar', topic: 'B', ok: false }, { skill: 'grammar', topic: 'A', ok: true },
    { skill: 'replies', topic: 'C', ok: false },
  ]);
  assert.equal(r.ok, 3); assert.equal(r.n, 5); assert.equal(r.pct, 60); assert.equal(r.pass, true);
  assert.deepEqual([...r.skills.map(s => s.key)], ['vocab', 'grammar', 'replies']);
  assert.equal(r.weakest.key, 'replies');
  assert.equal(r.topics[0].pct, 0);
  assert.equal(r.topics.at(-1).topic, 'A');
  assert.equal(E.clock(61000), '1:01');
  assert.equal(E.clock(-5), '0:00');
});

test('mistake notebook: every miss goes in, two right in a row takes it out', () => {
  const nb = {};
  E.notebookMiss(nb, 'w:1', 100);
  assert.equal(E.notebookHit(nb, 'w:1'), false);
  E.notebookMiss(nb, 'w:1', 200);           // a miss resets the run
  assert.equal(nb['w:1'].misses, 2);
  assert.equal(E.notebookHit(nb, 'w:1'), false);
  assert.equal(E.notebookHit(nb, 'w:1'), true);
  assert.ok(!('w:1' in nb));
  assert.equal(E.notebookHit(nb, 'w:2'), false); // not in the notebook: nothing happens
  E.notebookMiss(nb, 'a', 5); E.notebookMiss(nb, 'b', 1); E.notebookMiss(nb, 'b', 9);
  assert.deepEqual([...E.notebookOrder(nb)], ['b', 'a']);
});

test('speech check accepts the line in kanji or kana and rejects other lines', () => {
  const line = 'はい、お[願|ねが]いします。';
  assert.ok(E.speechScore('はいお願いします', line) >= E.SPEECH_OK);
  assert.ok(E.speechScore('はい おねがいします', line) >= E.SPEECH_OK);
  assert.ok(E.speechScore('いいえ大丈夫です', line) < E.SPEECH_OK);
  assert.equal(E.speechScore('', line), 0);
});

test('coach prompt carries the question, the answer and their choice', () => {
  const p = E.coachPrompt({ kind: 'reply', setting: 'At a konbini', prompt: '[温|あたた]めますか。',
    options: ['はい、お[願|ねが]いします。', 'いただきます。'], correct: 'はい、お[願|ねが]いします。', chosen: 'いただきます。' });
  assert.match(p.user, /温めますか/);
  assert.match(p.user, /Correct answer: はい、お願いします。/);
  assert.match(p.user, /They chose: いただきます。/);
  assert.ok(!p.user.includes('['));
  assert.match(E.coachPrompt({ correct: 'x', chosen: 'x' }).user, /chose the correct answer/);
});

test('the Play page loads the exam scripts with a cache-busting version', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../japanese-quiz.html', import.meta.url), 'utf8');
  for (const f of ['exam-core.js', 'scenes.js']) assert.match(html, new RegExp(`<script src="\\./${f.replace('.', '\\.')}\\?v=\\d+[a-z]?"></script>`));
  const sw = readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.match(sw, /jp-vocab-v7/);
});
