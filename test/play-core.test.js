import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScripts } from './load-script.js';

const { PlayCore: P } = loadScripts('play-core.js');

test('romaji converts to hiragana', () => {
  const cases = {
    hareWataru: ['harewataru', 'はれわたる'],
    kanji: ['kanji', 'かんじ'],
    konnichiha: ['konnichiha', 'こんにちは'],
    onna: ['onna', 'おんな'],
    onnna: ['onnna', 'おんな'],
    kitte: ['kitte', 'きって'],
    matcha: ['matcha', 'まっちゃ'],
    shinkansen: ['shinkansen', 'しんかんせん'],
    kyuukyuusha: ['kyuukyuusha', 'きゅうきゅうしゃ'],
    sanin: ["san'in", 'さんいん'],
    tsukamu: ['tsukamu', 'つかむ'],
    fuan: ['fuan', 'ふあん'],
    raamen: ['ra-men', 'らーめん'],
    zenbu: ['zenbu', 'ぜんぶ'],
    kaeru: ['KAERU', 'かえる'],
    trailingN: ['kan', 'かん'],
    kanaPassesThrough: ['はれwataru', 'はれわたる'],
  };
  for (const [name, [input, want]] of Object.entries(cases)) {
    assert.equal(P.romajiToKana(input, true), want, name);
  }
});

test('live typing leaves an unfinished chunk as romaji', () => {
  assert.equal(P.romajiToKana('ka', false), 'か');
  assert.equal(P.romajiToKana('k', false), 'k');
  assert.equal(P.romajiToKana('kan', false), 'かn');
  assert.equal(P.romajiToKana('ky', false), 'ky');
});

test('checkReading accepts romaji, hiragana, katakana and the word itself', () => {
  const w = { w: '晴れ渡る', r: 'はれわたる' };
  assert.ok(P.checkReading('harewataru', w));
  assert.ok(P.checkReading('はれわたる', w));
  assert.ok(P.checkReading('ハレワタル', w));
  assert.ok(P.checkReading(' hare wataru ', w));
  assert.ok(P.checkReading('晴れ渡る', w));
  assert.ok(!P.checkReading('harewatar', w));
  assert.ok(!P.checkReading('', w));
});

test('hasKanji tells kanji words from kana-only words', () => {
  assert.ok(P.hasKanji('不器用'));
  assert.ok(P.hasKanji('日々'));
  assert.ok(P.hasKanji('ため息'));
  assert.ok(!P.hasKanji('ほら'));
  assert.ok(!P.hasKanji('キセキ'));
});

test('SRS: correct answers climb, misses drop but never to unseen', () => {
  const now = 1_000_000;
  let c = P.review(null, true, now);
  assert.equal(c.s, 1);
  assert.equal(c.due, now + P.INTERVALS[1]);
  for (let i = 0; i < 20; i++) c = P.review(c, true, now);
  assert.equal(c.s, P.MAX_STAGE);
  c = P.review(c, false, now);
  assert.equal(c.s, P.MAX_STAGE - 2);
  let low = P.review({ s: 1, ok: 1, miss: 0 }, false, now);
  assert.equal(low.s, 1);
  low = P.review({ s: 3, ok: 3, miss: 0 }, false, now);
  assert.equal(low.s, 2);
  assert.ok(P.isDue({ s: 2, due: now - 1 }, now));
  assert.ok(!P.isDue({ s: 0, due: 0 }, now), 'unseen words are new, not due');
  assert.ok(P.isLeech({ ok: 1, miss: 3 }));
  assert.ok(!P.isLeech({ ok: 5, miss: 3 }));
});

test('cloze blanks the word without splitting a furigana group', () => {
  const c = P.buildCloze('[晴|は]れ[渡|わた]る[空|そら]の[下|した]で[散歩|さんぽ]した。', '晴れ渡る');
  assert.deepEqual({ ...c }, { before: '', after: '[空|そら]の[下|した]で[散歩|さんぽ]した。' });
  const k = P.buildCloze('[久|ひさ]しぶりに[青空|あおぞら]が[見|み]えた。', '青空');
  assert.equal(k.before, '[久|ひさ]しぶりに');
  assert.equal(k.after, 'が[見|み]えた。');
  // 空 alone would split the 青空 group
  assert.equal(P.buildCloze('[青空|あおぞら]が[見|み]えた。', '空'), null);
  assert.equal(P.buildCloze('[今日|きょう]は[晴|は]れ。', '雨'), null);
  assert.equal(P.buildCloze('ほら、[見|み]て！', 'ほら').after, '、[見|み]て！');
});

test('distractors never share the reading or the shown field', () => {
  const pool = [
    { id: 'a', w: '奇跡', r: 'きせき', m: 'miracle', pos: 'n.' },
    { id: 'b', w: '軌跡', r: 'きせき', m: 'path', pos: 'n.' },
    { id: 'c', w: '景色', r: 'けしき', m: 'scenery', pos: 'n.' },
    { id: 'd', w: '未来', r: 'みらい', m: 'future', pos: 'n.' },
    { id: 'e', w: '泥', r: 'どろ', m: 'mud', pos: 'n.' },
    { id: 'f', w: '霞', r: 'かすみ', m: 'scenery', pos: 'n.' },
  ];
  for (let i = 0; i < 50; i++) {
    const d = P.pickDistractors(pool, pool[0], 3, 'm');
    assert.equal(d.length, 3);
    assert.ok(!d.some(x => x.r === 'きせき'), '軌跡 sounds the same as 奇跡');
    const ms = d.map(x => x.m);
    assert.equal(new Set(ms).size, ms.length, 'no two options with the same meaning');
  }
});

test('streak: consecutive days grow, a freeze covers one missed day', () => {
  let s = P.streakAfterPractice(null, '2026-11-22', 0);
  assert.equal(s.current, 1);
  s = P.streakAfterPractice(s, '2026-11-23', s.freezes);
  assert.equal(s.current, 2);
  const same = P.streakAfterPractice(s, '2026-11-23', s.freezes);
  assert.equal(same.current, 2);
  assert.equal(same.increased, false);
  // Missed 24th, no freeze → reset
  assert.equal(P.streakAfterPractice(s, '2026-11-25', 0).current, 1);
  // Missed 24th with a freeze → kept, freeze spent
  const saved = P.streakAfterPractice(s, '2026-11-25', 1);
  assert.equal(saved.current, 3);
  assert.equal(saved.freezes, 0);
  assert.equal(saved.usedFreezes, 1);
  // Missed two days with one freeze → reset, freeze kept
  const lost = P.streakAfterPractice(s, '2026-11-26', 1);
  assert.equal(lost.current, 1);
  assert.equal(lost.freezes, 1);
  // Day 7 earns a freeze (max 2)
  const wk = P.streakAfterPractice({ current: 6, best: 6, date: '2026-11-22' }, '2026-11-23', 0);
  assert.equal(wk.current, 7);
  assert.equal(wk.freezes, 1);
  assert.ok(wk.earnedFreeze);
  assert.equal(P.streakAfterPractice({ current: 13, best: 13, date: '2026-11-22' }, '2026-11-23', 2).freezes, 2);
});

test('levels: 100·n XP per level, belts then dan', () => {
  assert.equal(P.levelInfo(0).level, 1);
  assert.equal(P.levelInfo(99).level, 1);
  assert.equal(P.levelInfo(100).level, 2);
  assert.equal(P.levelInfo(300).level, 3);
  assert.equal(P.levelInfo(250).into, 150);
  assert.equal(P.levelInfo(0).belt.jp, '白帯');
  assert.equal(P.levelInfo(300).belt.jp, '黄帯');
  assert.match(P.levelInfo(200000).belt.jp, /^黒帯/);
});

test('dates', () => {
  assert.equal(P.daysBetween('2026-11-30', '2026-12-01'), 1);
  assert.equal(P.daysBetween('2026-12-31', '2027-01-01'), 1);
  assert.equal(P.dayStr(new Date(2026, 10, 5)), '2026-11-05');
});

test('shortMeaning trims for match tiles', () => {
  assert.equal(P.shortMeaning('blue sky'), 'blue sky');
  assert.equal(P.shortMeaning('a sigh (ため息をつく = to sigh)'), 'a sigh');
  assert.ok(P.shortMeaning('to bathe in, be showered with (water, light, praise)').length <= 30);
  assert.equal(P.shortMeaning('to blow away (transitive; 飛ぶ = to fly)'), 'to blow away');
  assert.equal(P.shortMeaning('(not) yet, still. Literary spelling of まだ (also read いまだ)'), 'yet, still');
  assert.equal(P.shortMeaning('heartfelt feelings, longing (for someone)'), 'heartfelt feelings');
});
