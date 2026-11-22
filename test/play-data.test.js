import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScripts } from './load-script.js';

const ctx = loadScripts('play-core.js', 'vocab-packs.js', 'grammar-traps.js');
const { VOCAB_PACKS, applyVocabPacks, GRAMMAR_TRAPS, KOTOWAZA, PlayCore: P } = ctx;

const HIRAGANA = /^[ぁ-ゖー]+$/;
const RUBY = /\[([^\[\]|]+)\|([^\[\]|]+)\]/g;
const allWords = VOCAB_PACKS.flatMap(p => p.words.map(w => ({ ...w, pack: p.id })));

function checkMarkup(text, where) {
  // Brackets must only appear as complete [kanji|kana] groups.
  const rest = text.replace(RUBY, '');
  assert.ok(!/[\[\]|]/.test(rest), `stray bracket or pipe in ${where}: ${text}`);
  for (const m of text.matchAll(RUBY)) {
    assert.ok(P.hasKanji(m[1]), `ruby base has no kanji in ${where}: ${m[0]}`);
    assert.match(m[2], HIRAGANA, `ruby reading not hiragana in ${where}: ${m[0]}`);
  }
  // Every kanji should carry furigana.
  assert.ok(!P.hasKanji(rest), `kanji without furigana in ${where}: ${text}`);
  assert.ok(!/[a-zA-Z]/.test(P.stripRuby(text)), `romaji in ${where}: ${text}`);
}

test('pack words are complete and well formed', () => {
  const ids = new Set();
  const written = new Set();
  for (const w of allWords) {
    assert.ok(w.id && w.w && w.r && w.m && w.pos, `missing field on ${w.id}`);
    assert.ok(!ids.has(w.id), `duplicate id ${w.id}`);
    assert.ok(!written.has(w.w), `duplicate word ${w.w}`);
    ids.add(w.id); written.add(w.w);
    assert.match(w.r, HIRAGANA, `reading of ${w.w} must be hiragana`);
    assert.equal(w.ex.length, 2, `${w.w} needs two examples`);
    for (const e of w.ex) {
      assert.ok(e.jp && e.en, `${w.w} example missing jp/en`);
      checkMarkup(e.jp, w.w);
    }
  }
  assert.ok(allWords.length >= 90, `only ${allWords.length} words`);
});

test('kana-only pack words are marked so kanji drills can skip them', () => {
  const kanaOnly = allWords.filter(w => !P.hasKanji(w.w)).map(w => w.w);
  for (const w of kanaOnly) assert.equal(allWords.find(x => x.w === w).r, w, `${w} is kana-only but r differs`);
});

test('pack timestamps are fixed and in the past', () => {
  for (const p of VOCAB_PACKS) {
    assert.ok(Number.isFinite(p.createdAt));
    assert.ok(p.createdAt < Date.UTC(2026, 10, 23), `${p.id} must not be dated in the future`);
    assert.ok(p.source && p.title);
  }
});

test('applyVocabPacks adds to an existing deck, respects tombstones and duplicates, and is idempotent', () => {
  const deck = {
    version: 3,
    words: [
      { id: 'w_1', w: '発音', r: 'はつおん', m: 'pronunciation', createdAt: 1, updatedAt: 1 },
      { id: 'w_2', w: '不器用', r: 'ぶきよう', m: 'clumsy', createdAt: 2, updatedAt: 2 },
    ],
    tombstones: [{ id: 'pk_tenki_01', updatedAt: Date.now() }],
    settings: { streak: { current: 3, best: 5, date: '2026-11-21' } },
  };
  const added = applyVocabPacks(deck);
  assert.equal(added, allWords.length - 2, 'all but the tombstoned word and the duplicate 不器用');
  assert.ok(!deck.words.some(w => w.id === 'pk_tenki_01'), 'deleted word stays deleted');
  assert.equal(deck.words.filter(w => w.w === '不器用').length, 1);
  assert.ok(deck.words.some(w => w.id === 'w_1'), 'existing words kept');
  assert.deepEqual(deck.settings.streak, { current: 3, best: 5, date: '2026-11-21' });
  assert.equal(applyVocabPacks(deck), 0, 'second run adds nothing');
  const pw = deck.words.find(w => w.id === 'pk_haruka_09');
  assert.equal(pw.source, 'YOASOBI「ハルカ」');
  assert.equal(pw.updatedAt, pw.createdAt);
  // newest first, packs in their own order
  const t = deck.words.filter(w => w.pack === 'haruka').map(w => w.id);
  assert.equal(t[0], 'pk_haruka_01');
  assert.equal(applyVocabPacks(null), 0);
});

test('cloze works for most pack examples', () => {
  let ok = 0;
  for (const w of allWords) if (w.ex.some(e => P.buildCloze(e.jp, w.w))) ok++;
  assert.ok(ok / allWords.length > 0.75, `only ${ok}/${allWords.length} words have a cloze sentence`);
});

test('grammar traps are well formed', () => {
  const ids = new Set();
  for (const g of GRAMMAR_TRAPS) {
    assert.ok(!ids.has(g.id), `duplicate ${g.id}`); ids.add(g.id);
    assert.equal((g.q.match(/＿+/g) || []).length, 1, `${g.id} needs exactly one ＿ blank`);
    checkMarkup(g.q.replace(/＿+/, ''), g.id);
    assert.ok(g.ok && g.why && g.en && g.tag, `${g.id} missing fields`);
    assert.equal(g.no.length, 3, `${g.id} needs three wrong options`);
    const all = [g.ok, ...g.no];
    assert.equal(new Set(all).size, 4, `${g.id} has duplicate options`);
  }
  assert.ok(GRAMMAR_TRAPS.length >= 40);
});

test('kotowaza have readings', () => {
  for (const k of KOTOWAZA) {
    assert.ok(k.w && k.m);
    assert.match(k.r, HIRAGANA, k.w);
  }
});
