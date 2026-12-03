// Play core: pure game logic for the quiz page (spaced repetition, kana input,
// streak + freezes, levels, cloze builder, distractors).
//
// A classic script (not a module) so it loads with a plain <script src> and is
// covered by the service worker's ?v= cache-busting like vocab-packs.js.
// No DOM access here — test/play-core.test.js runs it in a Node vm.
(function (root) {
  'use strict';

  const HOUR = 3600 * 1000;
  const DAY = 24 * HOUR;

  // ── Spaced repetition ────────────────────────────────────────────
  // Stage 0 = never answered. Each correct answer moves a word up one stage;
  // the interval is how long until it is due again. WaniKani-style: short
  // early steps so a new word comes back the same day, long late steps.
  const INTERVALS = [0, 4 * HOUR, 8 * HOUR, DAY, 2 * DAY, 4 * DAY, 7 * DAY, 14 * DAY, 30 * DAY, 120 * DAY];
  const MAX_STAGE = INTERVALS.length - 1;

  // Growth names for the garden. Index = stage.
  const GROWTH = [
    { key: 'seed',   jp: '種',   en: 'Seed',    icon: '🌰' },
    { key: 'sprout', jp: '芽',   en: 'Sprout',  icon: '🌱' },
    { key: 'sprout', jp: '芽',   en: 'Sprout',  icon: '🌱' },
    { key: 'leaf',   jp: '若葉', en: 'Leaf',    icon: '🌿' },
    { key: 'leaf',   jp: '若葉', en: 'Leaf',    icon: '🌿' },
    { key: 'bud',    jp: '蕾',   en: 'Bud',     icon: '🌷' },
    { key: 'bud',    jp: '蕾',   en: 'Bud',     icon: '🌷' },
    { key: 'bloom',  jp: '花',   en: 'Bloom',   icon: '🌸' },
    { key: 'bloom',  jp: '花',   en: 'Bloom',   icon: '🌸' },
    { key: 'master', jp: '桜',   en: 'Mastered', icon: '💮' },
  ];
  const GROWTH_ORDER = ['seed', 'sprout', 'leaf', 'bud', 'bloom', 'master'];

  function growth(stage) {
    const s = Math.max(0, Math.min(MAX_STAGE, stage | 0));
    return GROWTH[s];
  }

  // Apply one answer to a card's SRS state. Returns a new object.
  function review(card, correct, now) {
    const c = Object.assign({ s: 0, ok: 0, miss: 0 }, card || {});
    if (correct) {
      c.s = Math.min(MAX_STAGE, c.s + 1);
      c.ok += 1;
    } else {
      // Drop harder from high stages, but never back to "never seen".
      const drop = c.s >= 5 ? 2 : 1;
      c.s = Math.max(1, c.s - drop);
      c.miss += 1;
    }
    c.last = now;
    c.due = now + INTERVALS[c.s];
    return c;
  }

  function isDue(card, now) {
    return !!(card && card.s > 0 && (card.due || 0) <= now);
  }

  // A leech is a word that keeps slipping: shown as a boss in sessions.
  function isLeech(card) {
    return !!(card && card.miss >= 3 && card.miss >= card.ok);
  }

  // ── Kana helpers ─────────────────────────────────────────────────
  const KANJI_RE = /[㐀-䶿一-鿿豈-﫿々〆]/;
  function hasKanji(s) { return KANJI_RE.test(String(s || '')); }

  function toHiragana(s) {
    return String(s || '').replace(/[ァ-ヶ]/g, ch =>
      String.fromCharCode(ch.charCodeAt(0) - 0x60));
  }

  function isKana(s) {
    return /^[ぁ-ゖァ-ヺー・\s]+$/.test(String(s || ''));
  }

  // Romaji → hiragana, IME style. Kana already in the string passes through.
  // With final=false (live typing), a trailing incomplete chunk such as "k",
  // "ky" or a lone "n" is left as romaji so the next keystroke can finish it.
  const ROMAJI = {
    a:'あ', i:'い', u:'う', e:'え', o:'お',
    ka:'か', ki:'き', ku:'く', ke:'け', ko:'こ',
    ga:'が', gi:'ぎ', gu:'ぐ', ge:'げ', go:'ご',
    sa:'さ', shi:'し', si:'し', su:'す', se:'せ', so:'そ',
    za:'ざ', ji:'じ', zi:'じ', zu:'ず', ze:'ぜ', zo:'ぞ',
    ta:'た', chi:'ち', ti:'ち', tsu:'つ', tu:'つ', te:'て', to:'と',
    da:'だ', di:'ぢ', du:'づ', de:'で', do:'ど',
    na:'な', ni:'に', nu:'ぬ', ne:'ね', no:'の',
    ha:'は', hi:'ひ', fu:'ふ', hu:'ふ', he:'へ', ho:'ほ',
    ba:'ば', bi:'び', bu:'ぶ', be:'べ', bo:'ぼ',
    pa:'ぱ', pi:'ぴ', pu:'ぷ', pe:'ぺ', po:'ぽ',
    ma:'ま', mi:'み', mu:'む', me:'め', mo:'も',
    ya:'や', yu:'ゆ', yo:'よ',
    ra:'ら', ri:'り', ru:'る', re:'れ', ro:'ろ',
    la:'ら', li:'り', lu:'る', le:'れ', lo:'ろ',
    wa:'わ', wi:'うぃ', we:'うぇ', wo:'を',
    kya:'きゃ', kyu:'きゅ', kyo:'きょ', gya:'ぎゃ', gyu:'ぎゅ', gyo:'ぎょ',
    sha:'しゃ', shu:'しゅ', sho:'しょ', she:'しぇ', sya:'しゃ', syu:'しゅ', syo:'しょ',
    ja:'じゃ', ju:'じゅ', jo:'じょ', je:'じぇ', jya:'じゃ', jyu:'じゅ', jyo:'じょ',
    zya:'じゃ', zyu:'じゅ', zyo:'じょ',
    cha:'ちゃ', chu:'ちゅ', cho:'ちょ', che:'ちぇ', tya:'ちゃ', tyu:'ちゅ', tyo:'ちょ',
    cya:'ちゃ', cyu:'ちゅ', cyo:'ちょ',
    dya:'ぢゃ', dyu:'ぢゅ', dyo:'ぢょ',
    nya:'にゃ', nyu:'にゅ', nyo:'にょ',
    hya:'ひゃ', hyu:'ひゅ', hyo:'ひょ',
    bya:'びゃ', byu:'びゅ', byo:'びょ',
    pya:'ぴゃ', pyu:'ぴゅ', pyo:'ぴょ',
    mya:'みゃ', myu:'みゅ', myo:'みょ',
    rya:'りゃ', ryu:'りゅ', ryo:'りょ',
    fa:'ふぁ', fi:'ふぃ', fe:'ふぇ', fo:'ふぉ',
    va:'ゔぁ', vi:'ゔぃ', vu:'ゔ', ve:'ゔぇ', vo:'ゔぉ',
    xa:'ぁ', xi:'ぃ', xu:'ぅ', xe:'ぇ', xo:'ぉ',
    xya:'ゃ', xyu:'ゅ', xyo:'ょ', xtu:'っ', xtsu:'っ', ltu:'っ', ltsu:'っ',
    lya:'ゃ', lyu:'ゅ', lyo:'ょ',
    nn:'ん', "n'":'ん',
    '-':'ー',
  };
  const VOWELS = 'aiueo';

  function romajiToKana(input, final) {
    const s = String(input || '').toLowerCase();
    let out = '';
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (!/[a-z'\-]/.test(ch)) { out += ch; i++; continue; }

      // Doubled consonant → small っ (but "nn" is ん)
      if (i + 1 < s.length && ch === s[i + 1] && /[bcdfghjkmpqrstvwxyz]/.test(ch)) {
        out += 'っ'; i++; continue;
      }
      // "tch" (matcha) → っち
      if (ch === 't' && s.slice(i, i + 3) === 'tch') { out += 'っ'; i++; continue; }

      // "nn": ん. If a vowel or y follows (konnichiha), the second n starts
      // the next syllable; otherwise both n's are the one ん.
      if (ch === 'n' && s[i + 1] === 'n') {
        const after = s[i + 2];
        out += 'ん';
        i += (after && (VOWELS.includes(after) || after === 'y')) ? 1 : 2;
        continue;
      }
      // n before a consonant (not y) → ん
      if (ch === 'n' && i + 1 < s.length) {
        const nx = s[i + 1];
        if (!VOWELS.includes(nx) && nx !== 'y' && nx !== 'n' && nx !== "'") {
          out += 'ん'; i++; continue;
        }
      }

      let matched = false;
      for (let len = 4; len >= 1; len--) {
        const chunk = s.slice(i, i + len);
        if (chunk.length === len && Object.prototype.hasOwnProperty.call(ROMAJI, chunk)) {
          out += ROMAJI[chunk]; i += len; matched = true; break;
        }
      }
      if (matched) continue;

      // Unmatched: a trailing incomplete chunk stays raw while typing.
      const rest = s.slice(i);
      if (!final && /^[a-z]{1,3}$/.test(rest)) { out += rest; break; }
      if (final && rest === 'n') { out += 'ん'; break; }
      out += ch; i++;
    }
    return out;
  }

  function normalizeAnswer(s) {
    return toHiragana(romajiToKana(String(s || '').normalize('NFKC').replace(/\s+/g, ''), true));
  }

  // Is a typed answer the word's reading? Also accepts the word itself
  // (typed with a Japanese keyboard's kanji conversion).
  function checkReading(typed, word) {
    const t = normalizeAnswer(typed);
    if (!t) return false;
    if (t === toHiragana(String(word.r || '').replace(/\s+/g, ''))) return true;
    return String(typed || '').trim() === String(word.w || '').trim();
  }

  // ── Furigana markup  [漢字|かんじ] ───────────────────────────────
  // Split into units: {t: text, r: reading|null}. Plain characters are one unit each.
  function parseRuby(text) {
    const units = [];
    const re = /\[([^\[\]|]+)\|([^\[\]|]+)\]/g;
    let last = 0, m;
    const s = String(text || '');
    while ((m = re.exec(s)) !== null) {
      for (const ch of s.slice(last, m.index)) units.push({ t: ch, r: null });
      units.push({ t: m[1], r: m[2] });
      last = re.lastIndex;
    }
    for (const ch of s.slice(last)) units.push({ t: ch, r: null });
    return units;
  }

  function unitsToMarkup(units) {
    return units.map(u => u.r ? `[${u.t}|${u.r}]` : u.t).join('');
  }

  function stripRuby(text) {
    return String(text || '').replace(/\[([^\[\]|]+)\|[^\[\]|]+\]/g, '$1');
  }

  // Find `word` (surface form) in an example and split around it. Returns
  // {before, after} as markup, or null if the word isn't there or a ruby
  // group would have to be split to blank it out.
  //
  // If the exact word isn't there (a conjugated verb or adjective: 負けた for
  // 負ける), fall back to its stem: the word minus its final kana, as long as
  // the stem still has kanji. The conjugated ending stays visible after the
  // blank, and `partial` is set so the UI can say "in some form".
  function buildCloze(text, word) {
    const exact = clozeAt(text, word);
    if (exact) return exact;
    const w = String(word || '');
    if (w.length >= 2 && /[ぁ-ゖ]$/.test(w)) {
      const stem = w.slice(0, -1);
      if (hasKanji(stem)) {
        const c = clozeAt(text, stem);
        if (c) { c.partial = true; return c; }
      }
    }
    return null;
  }

  function clozeAt(text, word) {
    const w = String(word || '');
    if (!w) return null;
    const units = parseRuby(text);
    const plain = units.map(u => u.t).join('');
    const at = plain.indexOf(w);
    if (at < 0) return null;
    const end = at + w.length;
    let pos = 0, startU = -1, endU = -1;
    for (let k = 0; k < units.length; k++) {
      if (pos === at) startU = k;
      pos += units[k].t.length;
      if (pos === end) { endU = k + 1; break; }
      if (pos > end) return null;
    }
    if (startU < 0 || endU < 0) return null;
    return {
      before: unitsToMarkup(units.slice(0, startU)),
      after: unitsToMarkup(units.slice(endU)),
    };
  }

  // ── Distractors ──────────────────────────────────────────────────
  function shuffle(arr, rnd) {
    const r = rnd || Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Pick n other words that can't be confused with the answer on the field
  // being shown: different w, different reading (奇跡/軌跡 both read きせき),
  // different meaning. Prefers the same part of speech.
  function pickDistractors(pool, answer, n, field, rnd) {
    const shown = new Set([String(answer[field] || '')]);
    const seenR = new Set([toHiragana(answer.r || '')]);
    const ok = w => w && w.id !== answer.id && w.w !== answer.w &&
      !seenR.has(toHiragana(w.r || '')) && !shown.has(String(w[field] || ''));
    const pos = String(answer.pos || '').split(/[ .(/]/)[0];
    const same = shuffle(pool.filter(w => ok(w) && String(w.pos || '').startsWith(pos)), rnd);
    const rest = shuffle(pool.filter(w => ok(w)), rnd);
    const out = [];
    for (const w of same.concat(rest)) {
      if (out.length >= n) break;
      if (!ok(w)) continue;
      out.push(w);
      shown.add(String(w[field] || ''));
      seenR.add(toHiragana(w.r || ''));
    }
    return out;
  }

  function shortMeaning(m) {
    // Drop asides first (they can contain ; or ,), then keep the first clause.
    let s = String(m || '').replace(/\s*\([^)]*\)\s*/g, ' ');
    s = s.split(/[;；]|\.\s/)[0].replace(/\s+/g, ' ').trim();
    const parts = s.split(/,\s*/);
    let out = parts[0];
    if (parts[1] && (out + ', ' + parts[1]).length <= 26) out += ', ' + parts[1];
    return out.length > 30 ? out.slice(0, 29) + '…' : out;
  }

  // ── Dates, streak, freezes ───────────────────────────────────────
  function dayStr(d) {
    const x = d instanceof Date ? d : new Date(d);
    const y = x.getFullYear(), m = x.getMonth() + 1, dd = x.getDate();
    return `${y}-${m < 10 ? '0' : ''}${m}-${dd < 10 ? '0' : ''}${dd}`;
  }

  function daysBetween(a, b) {
    const pa = String(a).split('-').map(Number), pb = String(b).split('-').map(Number);
    const ta = Date.UTC(pa[0], pa[1] - 1, pa[2]), tb = Date.UTC(pb[0], pb[1] - 1, pb[2]);
    return Math.round((tb - ta) / DAY);
  }

  // Record a day of practice. A missed day is forgiven if a streak freeze
  // (🧊) is available; one freeze covers one missed day. A freeze is earned
  // every 7 days of streak, holding at most 2.
  function streakAfterPractice(prev, today, freezes) {
    const p = prev || {};
    const cur = parseInt(p.current || 0, 10);
    const best = parseInt(p.best || 0, 10);
    let fz = Math.max(0, freezes | 0);
    if (p.date === today) {
      return { current: cur, best: Math.max(best, cur), date: today, freezes: fz, increased: false, usedFreezes: 0, earnedFreeze: false };
    }
    let next = 1, used = 0;
    if (p.date) {
      const gap = daysBetween(p.date, today);
      if (gap === 1) next = cur + 1;
      else if (gap > 1 && cur > 0 && fz >= gap - 1) { used = gap - 1; fz -= used; next = cur + 1; }
      else if (gap < 1) next = Math.max(1, cur); // clock went backwards; don't punish
    }
    let earned = false;
    if (next > 0 && next % 7 === 0 && fz < 2) { fz += 1; earned = true; }
    return { current: next, best: Math.max(best, next), date: today, freezes: fz, increased: next > cur, usedFreezes: used, earnedFreeze: earned };
  }

  // ── Levels (dojo belts) ──────────────────────────────────────────
  // Level n → n+1 costs 100·n XP. Belt every two levels, then dan grades.
  const BELTS = [
    { jp: '白帯', en: 'White belt',  color: '#e8e2d9' },
    { jp: '黄帯', en: 'Yellow belt', color: '#e3c55a' },
    { jp: '橙帯', en: 'Orange belt', color: '#e0904a' },
    { jp: '緑帯', en: 'Green belt',  color: '#7fae6a' },
    { jp: '青帯', en: 'Blue belt',   color: '#5f8fc7' },
    { jp: '紫帯', en: 'Purple belt', color: '#9a74c4' },
    { jp: '茶帯', en: 'Brown belt',  color: '#9b6a45' },
  ];
  const DAN = ['初段', '二段', '三段', '四段', '五段', '六段', '七段', '八段', '九段', '十段'];

  function levelInfo(xp) {
    let x = Math.max(0, xp | 0), level = 1, need = 100;
    while (x >= need) { x -= need; level++; need = 100 * level; }
    let belt;
    const bi = Math.floor((level - 1) / 2);
    if (bi < BELTS.length) belt = BELTS[bi];
    else {
      const d = Math.min(DAN.length - 1, Math.floor((level - 1 - BELTS.length * 2) / 3));
      belt = { jp: '黒帯 ' + DAN[d], en: 'Black belt · ' + (d + 1) + ' dan', color: '#2a2520' };
    }
    return { level, into: x, need, pct: Math.round((x / need) * 100), belt };
  }

  // XP for one answer.
  function xpFor(kind, combo, retry) {
    if (retry) return 4;
    const base = kind === 'type' ? 15 : 10;
    return base + Math.min(Math.max(0, combo - 1), 10);
  }

  // Merge the streak from two devices. The newer one leads, and if the other
  // device's last day touches its run (same day, or the day right before it
  // started) the two runs are one: a fresh phone that played today plus a
  // laptop that played yesterday is yesterday's streak + 1, not 1.
  function mergeStreak(a, b) {
    a = a || {}; b = b || {};
    if (!a.date && !b.date) return null;
    const num = v => parseInt(v || 0, 10) || 0;
    let p, o = null;
    if (!a.date) p = b;
    else if (!b.date) p = a;
    else if (a.date >= b.date) { p = a; o = b; }
    else { p = b; o = a; }
    let current = num(p.current);
    if (o) {
      const gap = daysBetween(o.date, p.date);
      if (gap <= current) current = Math.max(current, gap + num(o.current));
    }
    return { current, date: p.date,
             best: Math.max(num(a.best), num(b.best), num(a.current), num(b.current), current) };
  }

  // What the iPhone app should schedule: a nudge at the chosen time on each of
  // the next `days` days (none today once practised), and on a day with a
  // streak at stake a late "it ends at midnight" saver. Badges count the
  // reviews that will be due by then. Pure, so the copy is tested here and the
  // Swift side only schedules what it is given.
  // o: { now, on, time 'HH:MM', practicedToday, streak, freezes, dueTimes [ms],
  //      newToday (today's planned new words), seedsLeft (unplanted words),
  //      quest {title, daysLeft} | null, days = 7 }
  function reminderPlan(o) {
    if (!o || !o.on) return [];
    const now = o.now;
    const m = /^(\d{1,2}):(\d{2})$/.exec(o.time || '');
    const hh = m ? Math.min(23, +m[1]) : 20, mm = m ? Math.min(59, +m[2]) : 0;
    const due = o.dueTimes || [];
    const dueBy = t => due.filter(x => x <= t).length;
    const streak = o.streak | 0, fresh = o.newToday | 0;
    const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
    const base = new Date(now);
    const dayAt = (d, h, mi) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + d, h, mi, 0, 0).getTime();
    const out = [];
    for (let d = 0; d < (o.days || 7); d++) {
      const at = dayAt(d, hh, mm);
      if (at <= now || (d === 0 && o.practicedToday)) continue;
      const n = dueBy(at);
      const title = d === 0 && streak > 0 ? `🔥 ${streak}-day streak · 今日の稽古`
        : d === 1 && o.practicedToday && streak > 0 ? `🔥 Day ${streak + 1} · 今日の稽古`
        : '今日の稽古 · Daily session';
      const parts = [];
      if (n) parts.push(plural(n, 'review') + ' due');
      if (d === 0 && fresh) parts.push(plural(fresh, 'new word'));
      else if (d > 0 && o.seedsLeft > 0) parts.push('new words to plant');
      const said = parts.join(' + ');
      let body = said ? said[0].toUpperCase() + said.slice(1) + '.'
        : 'All caught up 🌸 A bonus round keeps it fresh.';
      if (d === 0 && (n || fresh)) body += ` About ${Math.max(1, Math.round((n * 8 + fresh * 25) / 60))} min.`;
      if (o.quest && o.quest.daysLeft != null) {
        const left = o.quest.daysLeft - d;
        if (left > 0) body += ` ${o.quest.title}: ${plural(left, 'day')} to go.`;
        else if (left === 0) body += ` ${o.quest.title}: target day!`;
      }
      out.push({ id: 'daily-' + dayStr(new Date(at)), at, title, body, badge: n });
    }
    if (!o.practicedToday && streak >= 2) {
      const saverAt = dayAt(0, 22, 30);
      if (saverAt > now && saverAt - dayAt(0, hh, mm) >= HOUR) {
        out.push({ id: 'saver-' + dayStr(base), at: saverAt,
          title: o.freezes > 0 ? '🧊 Skip today and it costs a streak freeze'
                               : `🔥 Your ${streak}-day streak ends at midnight`,
          body: `One quick round keeps all ${streak} days.`, badge: dueBy(saverAt) });
      }
    }
    return out.sort((x, y) => x.at - y.at);
  }


  // "Can't listen now" (quiet mode) for trains, cafes and offices.
  // Duolingo skips listening for one lesson; Keiko keeps it off for an hour
  // from the last tap, which covers a commute of several short sessions, and
  // then lets sound come back on its own. A session that started quiet stays
  // quiet to its end (sound never pops back mid-lesson); the page enforces that.
  const QUIET_MS = HOUR;
  function quietStart(now) { return now + QUIET_MS; }
  function quietOn(until, now) { return typeof until === 'number' && until > now; }
  // Whole minutes left, rounded up, for "back in 12 min"; 0 when off.
  function quietMinutesLeft(until, now) {
    return quietOn(until, now) ? Math.ceil((until - now) / 60000) : 0;
  }
  // Swap listening questions for reading-free ones: listen → meaning.
  function quietQType(qtype, quiet) { return quiet && qtype === 'listen' ? 'meaning' : qtype; }

  root.PlayCore = {
    HOUR, DAY, INTERVALS, MAX_STAGE, GROWTH, GROWTH_ORDER,
    growth, review, isDue, isLeech,
    hasKanji, toHiragana, isKana, romajiToKana, normalizeAnswer, checkReading,
    parseRuby, unitsToMarkup, stripRuby, buildCloze,
    shuffle, pickDistractors, shortMeaning,
    dayStr, daysBetween, streakAfterPractice, mergeStreak,
    levelInfo, xpFor, reminderPlan,
    QUIET_MS, quietStart, quietOn, quietMinutesLeft, quietQType,
  };
})(typeof window !== 'undefined' ? window : globalThis);
