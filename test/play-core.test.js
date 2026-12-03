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

test('mergeStreak joins runs from two devices instead of keeping only the newest', () => {
  // A fresh device played today (1), the other device played yesterday (5 days).
  const m = P.mergeStreak({ current: 1, best: 1, date: '2026-11-23' }, { current: 5, best: 9, date: '2026-11-22' });
  assert.deepEqual({ ...m }, { current: 6, date: '2026-11-23', best: 9 });
  // Same day on both: the longer run wins, either order.
  assert.equal(P.mergeStreak({ current: 1, date: '2026-11-23' }, { current: 6, date: '2026-11-23' }).current, 6);
  assert.equal(P.mergeStreak({ current: 6, date: '2026-11-23' }, { current: 1, date: '2026-11-23' }).current, 6);
  // A stale copy of the same run is not double counted.
  assert.equal(P.mergeStreak({ current: 7, date: '2026-11-23' }, { current: 6, date: '2026-11-22' }).current, 7);
  // Overlapping runs: 12..21 and 21..23 make 12..23.
  assert.equal(P.mergeStreak({ current: 3, date: '2026-11-23' }, { current: 10, date: '2026-11-21' }).current, 12);
  // A gap of a missed day breaks it.
  const gap = P.mergeStreak({ current: 1, date: '2026-11-23' }, { current: 5, date: '2026-11-20' });
  assert.equal(gap.current, 1);
  assert.equal(gap.best, 5);
  assert.equal(P.mergeStreak({}, null), null);
  assert.equal(P.mergeStreak(null, { current: 2, date: '2026-11-23' }).current, 2);
  const a = { current: 2, best: 4, date: '2026-11-22' }, b = { current: 3, best: 3, date: '2026-11-23' };
  assert.deepEqual({ ...P.mergeStreak(a, b) }, { ...P.mergeStreak(b, a) });
});

test('reminderPlan: one nudge a day, skips today once practiced, streak saver late', () => {
  const at = (d, h, m = 0) => new Date(2026, 10, d, h, m).getTime();
  const base = {
    now: at(23, 10), on: true, time: '20:00', practicedToday: false, streak: 5, freezes: 0,
    dueTimes: [at(22, 8), at(23, 1), at(23, 9), at(23, 15), at(23, 16), at(24, 10)],
    newToday: 7, seedsLeft: 80, quest: { title: '天気雨', daysLeft: 6 },
  };
  assert.equal(P.reminderPlan({ ...base, on: false }).length, 0);

  const plan = P.reminderPlan(base);
  assert.equal(plan.length, 8, '7 daily nudges + tonight\'s streak saver');
  const today = plan[0];
  assert.equal(today.id, 'daily-2026-11-23');
  assert.equal(today.at, at(23, 20));
  assert.equal(today.badge, 5);
  assert.match(today.title, /5-day streak/);
  assert.match(today.body, /5 reviews due/);
  assert.match(today.body, /7 new words/);
  assert.match(today.body, /天気雨: 6 days to go/);
  const saver = plan.find(p => p.id.startsWith('saver-'));
  assert.equal(saver.at, at(23, 22, 30));
  assert.match(saver.title, /5-day streak ends at midnight/);
  assert.equal(plan[2].id, 'daily-2026-11-24');
  assert.equal(plan[2].badge, 6);
  assert.match(plan[2].body, /天気雨: 5 days to go/);
  assert.ok(plan.every((p, i) => i === 0 || p.at >= plan[i - 1].at), 'sorted by time');
  assert.ok(plan.every(p => /^[A-Z0-9]/.test(p.body)), 'every body reads as a sentence');
  assert.match(plan[3].body, /^6 reviews due \+ new words to plant\./);
  // Every word planted: later days don't promise new ones; nothing due reads as caught up.
  const planted = P.reminderPlan({ ...base, seedsLeft: 0, dueTimes: [], quest: null });
  assert.ok(planted.slice(1).every(p => !/new words/.test(p.body)));
  assert.match(planted[2].body, /^All caught up/);

  // Practised already: nothing more today, tomorrow cheers the next day.
  const done = P.reminderPlan({ ...base, practicedToday: true });
  assert.equal(done.length, 6);
  assert.equal(done[0].id, 'daily-2026-11-24');
  assert.match(done[0].title, /Day 6/);

  // Past the reminder time: only the saver is left today.
  const late = P.reminderPlan({ ...base, now: at(23, 21), streak: 3 });
  assert.equal(late[0].id, 'saver-2026-11-23');
  // With a freeze in hand the saver says what skipping costs.
  assert.match(P.reminderPlan({ ...base, freezes: 1 }).find(p => p.id.startsWith('saver-')).title, /freeze/);
  // A late reminder time leaves no room for a saver; no streak, no saver.
  assert.ok(!P.reminderPlan({ ...base, time: '22:00' }).some(p => p.id.startsWith('saver-')));
  assert.ok(!P.reminderPlan({ ...base, streak: 1 }).some(p => p.id.startsWith('saver-')));
  // Quest countdown stops after the target day.
  const q = P.reminderPlan({ ...base, quest: { title: '天気雨', daysLeft: 1 } });
  assert.match(q[2].body, /天気雨: target day/);
  assert.ok(!/天気雨/.test(q[3].body));
});

test("can't listen now: quiet for an hour, then sound returns by itself", () => {
  const now = Date.UTC(2026, 11, 4, 12, 0, 0);
  const until = P.quietStart(now);
  assert.equal(until - now, 60 * 60 * 1000);
  assert.equal(P.quietOn(until, now), true);
  assert.equal(P.quietOn(until, now + 59 * 60000), true);
  assert.equal(P.quietOn(until, now + 60 * 60000), false);
  assert.equal(P.quietOn(undefined, now), false);
  assert.equal(P.quietOn(0, now), false);
  assert.equal(P.quietMinutesLeft(until, now), 60);
  assert.equal(P.quietMinutesLeft(until, now + 30 * 60000 + 1), 30);
  assert.equal(P.quietMinutesLeft(until, now + 61 * 60000), 0);
  // tapping again restarts the hour from that moment
  assert.equal(P.quietStart(now + 45 * 60000) - now, 105 * 60000);
});

test("can't listen now: listening questions become meaning questions", () => {
  assert.equal(P.quietQType('listen', true), 'meaning');
  assert.equal(P.quietQType('listen', false), 'listen');
  for (const t of ['meaning', 'reading', 'kanji', 'cloze', 'type']) assert.equal(P.quietQType(t, true), t);
});
