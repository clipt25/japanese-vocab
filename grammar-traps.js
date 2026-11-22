// Grammar traps: fill-in-the-blank drills built around recurring slips
// (い-adjective forms, だと思います, てくれる/てもらう particles, ばかり vs だけ,
// そう, potential forms, ～きれない, transitive pairs).
//
// Each item: q has one ＿＿ blank (furigana syntax [漢字|かんじ] allowed),
// ok is the right answer, no are wrong answers that look plausible, why is
// the one-line rule shown after answering. Wrong answers must be clearly
// wrong in context; test/play-data.test.js checks the shape.
(function (root) {
  'use strict';

  const GRAMMAR_TRAPS = [
    // ── い-adjectives ──
    { id: 'gt_iadj_1', tag: 'い-adj', q: 'この[部屋|へや]はそんなに＿＿。', en: "This room isn't that big.",
      ok: '広くない', no: ['広いじゃない', '広くじゃない', '広いない'],
      why: 'い-adj negative: drop い, add くない. Never いじゃない.' },
    { id: 'gt_iadj_2', tag: 'い-adj', q: '[昨日|きのう]のパーティーは[本当|ほんとう]に＿＿。', en: 'Yesterday\'s party was really fun.',
      ok: '楽しかった', no: ['楽しいでした', '楽しいだった', '楽しかったでした'],
      why: 'い-adj past: drop い, add かった. 楽しいでした is a classic mistake.' },
    { id: 'gt_iadj_3', tag: 'い-adj', q: '＿＿ても、[大丈夫|だいじょうぶ]だよ。', en: "It's fine even if you're not young.",
      ok: '若くなく', no: ['若いじゃなく', '若じゃなく', '若いなく'],
      why: 'い-adj + even if not: 若い → 若くなくても.' },
    { id: 'gt_iadj_4', tag: 'い-adj', q: '[完璧|かんぺき]＿＿いい。', en: "It's fine even if it isn't perfect.",
      ok: 'じゃなくても', no: ['くなくても', 'なくても', 'ないでも'],
      why: 'な-adj and nouns take じゃなくても. Only い-adj take くなくても.' },
    { id: 'gt_iadj_5', tag: 'い-adj', q: '＿＿、いいよ。', en: "It's fine even if it's not fast.",
      ok: '速くなくても', no: ['速いじゃなくても', '速じゃなくても', '速くないでも'],
      why: '速い is an い-adj: 速くなくても.' },
    { id: 'gt_iadj_6', tag: 'い-adj', q: '＿＿ラーメンだね！', en: 'That ramen looks delicious!',
      ok: 'おいしそうな', no: ['おいしいそうな', 'おいしそうの', 'おいしいそうの'],
      why: 'Looks ~: drop い, add そう. Before a noun, そう acts like a な-adj: おいしそうな.' },
    { id: 'gt_iadj_7', tag: 'い-adj', q: 'この[映画|えいが]、＿＿。', en: 'This movie looks good.',
      ok: 'よさそう', no: ['いいそう', 'よそう', 'いさそう'],
      why: 'いい is irregular: いい → よさそう (and ない → なさそう).' },
    { id: 'gt_iadj_8', tag: 'い-adj', q: '[先週|せんしゅう]は[本当|ほんとう]に＿＿。', en: 'Last week was really tough.',
      ok: 'つらかった', no: ['つらいでした', 'つらいだった', 'つらくでした'],
      why: 'つらい → つらかった. い-adj past never uses でした after い.' },
    { id: 'gt_iadj_9', tag: 'い-adj', q: '＿＿こともあるけど、[頑張|がんば]ろう。', en: "There are hard things too, but let's keep going.",
      ok: 'つらい', no: ['つらいな', 'つらいの', 'つらく'],
      why: 'い-adj go straight before a noun: つらいこと. No な.' },
    { id: 'gt_iadj_10', tag: 'な-adj', q: '＿＿ことになった。', en: 'Things got serious.',
      ok: '大変な', no: ['大変', '大変の', '大変い'],
      why: 'な-adj need な before a noun: 大変なこと.' },
    { id: 'gt_iadj_11', tag: 'な-adj', q: '＿＿[部屋|へや]で[勉強|べんきょう]したい。', en: 'I want to study in a quiet room.',
      ok: '静かな', no: ['静かの', '静かい', '静か'],
      why: '静か is a な-adj: 静かな部屋.' },

    // ── だと思います ──
    { id: 'gt_omou_1', tag: 'と思う', q: '[明日|あした]は[雨|あめ]＿＿[思|おも]います。', en: 'I think it will rain tomorrow.',
      ok: 'だと', no: ['と', 'のと', 'なと'],
      why: 'Noun + だと思う: 雨だと思います.' },
    { id: 'gt_omou_2', tag: 'と思う', q: 'この[本|ほん]は[面白|おもしろ]い＿＿[思|おも]います。', en: 'I think this book is interesting.',
      ok: 'と', no: ['だと', 'なと', 'のと'],
      why: 'い-adj + と思う, with no だ: 面白いと思います.' },
    { id: 'gt_omou_3', tag: 'と思う', q: '[彼|かれ]は[元気|げんき]＿＿[思|おも]います。', en: 'I think he is well.',
      ok: 'だと', no: ['と', 'なと', 'いと'],
      why: 'な-adj + だと思う: 元気だと思います.' },
    { id: 'gt_omou_4', tag: 'と思う', q: '[彼|かれ]はもう[帰|かえ]った＿＿[思|おも]います。', en: 'I think he already went home.',
      ok: 'と', no: ['だと', 'のと', 'なと'],
      why: 'Verb (plain form) + と思う: 帰ったと思います.' },

    // ── んだ ──
    { id: 'gt_nda_1', tag: 'んだ', q: '[本当|ほんとう]に[幸|しあわ]せ＿＿。', en: "I'm truly happy, you know.",
      ok: 'なんだ', no: ['んだ', 'のんだ', 'だんだ'],
      why: 'な-adj and nouns need な before んだ: 幸せなんだ.' },
    { id: 'gt_nda_2', tag: 'んだ', q: '[今日|きょう]はちょっと[眠|ねむ]い＿＿。', en: "I'm a bit sleepy today, that's all.",
      ok: 'んだ', no: ['なんだ', 'だんだ', 'のんだ'],
      why: 'い-adj go straight to んだ: 眠いんだ. No な.' },
    { id: 'gt_nda_3', tag: 'んだ', q: '[彼|かれ]はまだ[学生|がくせい]＿＿。', en: "He's still a student, you see.",
      ok: 'なんだ', no: ['んだ', 'だんだ', 'のだんだ'],
      why: 'Noun + なんだ: 学生なんだ.' },

    // ── てくれる / てもらう ──
    { id: 'gt_give_1', tag: 'てくれる', q: '[友達|ともだち]＿[駅|えき]まで[送|おく]ってくれた。', en: 'My friend kindly took me to the station.',
      ok: 'が', no: ['に', 'を', 'で'],
      why: 'てくれる: the giver is the subject, marked with が.' },
    { id: 'gt_give_2', tag: 'てもらう', q: '[友達|ともだち]＿[駅|えき]まで[送|おく]ってもらった。', en: 'I had my friend take me to the station.',
      ok: 'に', no: ['が', 'を', 'で'],
      why: 'てもらう: the receiver is the subject; the giver takes に.' },
    { id: 'gt_give_3', tag: 'てもらう', q: '[母|はは]＿お[弁当|べんとう]を[作|つく]ってもらった。', en: 'My mom made me a lunch box.',
      ok: 'に', no: ['が', 'を', 'で'],
      why: 'Giver + に + てもらう: 母に作ってもらった.' },
    { id: 'gt_give_4', tag: 'てくれる', q: '[先生|せんせい]が[宿題|しゅくだい]を[手伝|てつだ]って＿＿。', en: 'The teacher helped me with my homework.',
      ok: 'くれた', no: ['もらった', 'あげた', 'やった'],
      why: 'With 先生が (giver as subject) helping me, use てくれた.' },
    { id: 'gt_give_5', tag: 'てもらう', q: '[私|わたし]は[先生|せんせい]＿[日本語|にほんご]を[教|おし]えてもらった。', en: 'I was taught Japanese by my teacher.',
      ok: 'に', no: ['が', 'を', 'で'],
      why: '私は + giver に + てもらった.' },

    // ── ばかり / だけ ──
    { id: 'gt_bakari_1', tag: 'ばかり', q: '[最近|さいきん]、[雨|あめ]＿＿で[嫌|いや]になる。', en: "It's been nothing but rain lately. I'm sick of it.",
      ok: 'ばかり', no: ['だけ', 'しか', 'ほど'],
      why: 'ばかり = nothing but, all the time (a complaint). Like "melulu".' },
    { id: 'gt_bakari_2', tag: 'だけ', q: 'お[水|みず]＿＿ください。', en: 'Just water, please.',
      ok: 'だけ', no: ['ばかり', 'しか', 'ほど'],
      why: 'だけ = only, a neutral limit. Like "cuma".' },
    { id: 'gt_bakari_3', tag: 'だけ', q: '[一回|いっかい]＿＿やってみよう。', en: "Let's try it just once.",
      ok: 'だけ', no: ['ばかり', 'しか', 'まで'],
      why: 'A small amount is always だけ: 一回だけ. One time can\'t be "melulu".' },
    { id: 'gt_bakari_4', tag: 'ばかり', q: 'さっき[起|お]きた＿＿です。', en: 'I just woke up a moment ago.',
      ok: 'ばかり', no: ['しか', 'ほど', 'より'],
      why: 'た-form + ばかり = just did ("baru aja").' },
    { id: 'gt_bakari_5', tag: 'ばかり', q: '[文句|もんく]を[言|い]って＿＿いないで！', en: 'Stop complaining all the time!',
      ok: 'ばかり', no: ['だけ', 'しか', 'まで'],
      why: 'て-form + ばかりいる = doing nothing but ~.' },

    // ── そう ──
    { id: 'gt_sou_1', tag: 'そう', q: '[空|そら]が[暗|くら]い。[雨|あめ]が＿＿だ。', en: 'The sky is dark. It looks like it will rain.',
      ok: '降りそう', no: ['降るそう', '降ったそう', '降りよう'],
      why: 'Verb stem + そう = looks like. 降るそう means "I heard it will rain".' },
    { id: 'gt_sou_2', tag: 'そう', q: '[天気予報|てんきよほう]によると、[明日|あした]は[雨|あめ]が＿＿だ。', en: 'According to the forecast, it will rain tomorrow.',
      ok: '降るそう', no: ['降りそう', '降りたそう', '降ってそう'],
      why: 'Hearsay: plain form + そうだ ("I heard that ~").' },

    // ── 見える / 見られる ──
    { id: 'gt_mieru_1', tag: '見える', q: '[霧|きり]で[山|やま]が＿＿。', en: "I can't see the mountain because of the fog.",
      ok: '見えない', no: ['見られない', '見せない', '見させない'],
      why: '見える = visible (about the thing). Fog hides it, so 見えない.' },
    { id: 'gt_mieru_2', tag: '見える', q: '[忙|いそが]しくて、ドラマが＿＿。', en: "I'm so busy I can't watch dramas.",
      ok: '見られない', no: ['見えない', '見せない', '見させない'],
      why: '見られる = able to watch (about you: time, chance).' },
    { id: 'gt_mieru_3', tag: '見える', q: '[声|こえ]が[小|ちい]さくて＿＿。', en: "Your voice is too quiet; I can't hear it.",
      ok: '聞こえない', no: ['聞けない', '聞かせない', '聞かれない'],
      why: '聞こえる = audible. Too quiet, so 聞こえない.' },

    // ── potential ──
    { id: 'gt_pot_1', tag: 'potential', q: '[今日|きょう]は[早|はや]く[家|いえ]に＿＿。', en: 'I can go home early today.',
      ok: '帰れる', no: ['帰られる', '帰れれる', '帰える'],
      why: '帰る looks like a る-verb but is godan: 帰る → 帰れる.' },
    { id: 'gt_pot_2', tag: 'potential', q: 'ずっとここに＿＿？', en: 'Can I stay here forever?',
      ok: 'いられる', no: ['いれれる', 'いえる', 'いらる'],
      why: 'いる is a る-verb: いられる (casually いれる).' },
    { id: 'gt_pot_3', tag: 'potential', q: 'この[漢字|かんじ]、＿＿？', en: 'Can you read this kanji?',
      ok: '読める', no: ['読められる', '読まれる', '読めれる'],
      why: 'Godan potential: う-sound → え-sound + る. 読む → 読める.' },

    // ── question word + も / でも ──
    { id: 'gt_mo_1', tag: '～も', q: '[誰|だれ]＿＿[来|こ]なかった。', en: 'Nobody came.',
      ok: 'も', no: ['でも', 'を', 'に'],
      why: 'Question word + も + negative = no-: 誰も来なかった.' },
    { id: 'gt_mo_2', tag: '～でも', q: '[何|なん]＿＿[食|た]べます！', en: "I'll eat anything!",
      ok: 'でも', no: ['も', 'が', 'に'],
      why: 'Question word + でも = any-: 何でも, いつでも, どこでも.' },
    { id: 'gt_mo_3', tag: '～も', q: '[休|やす]みの[日|ひ]はどこ＿＿[行|い]かない。', en: "On days off I don't go anywhere.",
      ok: 'にも', no: ['でも', 'が', 'を'],
      why: 'Particle goes before も: どこにも + negative = nowhere.' },

    // ── ～きる / きれない ──
    { id: 'gt_kiru_1', tag: '～きれない', q: '[量|りょう]が[多|おお]くて＿＿。', en: "It's too much; I can't finish eating it.",
      ok: '食べきれない', no: ['食べないきれ', '食べきりない', '食べれきない'],
      why: 'Stem + きれない = can\'t finish ~: 食べきれない.' },
    { id: 'gt_kiru_2', tag: '～きれない', q: 'コンサートが＿＿！', en: "I can't wait for the concert!",
      ok: '待ちきれない', no: ['待つきれない', '待ってきれない', '待ちきれる'],
      why: '待つ → stem 待ち + きれない.' },
    { id: 'gt_kiru_3', tag: '～きる', q: 'お[金|かね]を[全部|ぜんぶ]＿＿。', en: 'I used up all my money.',
      ok: '使いきった', no: ['使うきった', '使ってきった', '使いきるた'],
      why: 'Stem + きる = do completely: 使いきった.' },

    // ── particles ──
    { id: 'gt_part_1', tag: 'particles', q: '[頭|あたま]＿[痛|いた]い。', en: 'My head hurts.',
      ok: 'が', no: ['を', 'に', 'で'],
      why: 'Body part + が + 痛い.' },
    { id: 'gt_part_2', tag: 'particles', q: '[日本語|にほんご]＿[上手|じょうず]ですね。', en: 'Your Japanese is good.',
      ok: 'が', no: ['を', 'に', 'で'],
      why: '上手, 下手, 好き, 得意 mark their topic with が.' },
    { id: 'gt_part_3', tag: 'particles', q: '[駅|えき]＿[友達|ともだち]に[会|あ]った。', en: 'I met a friend at the station.',
      ok: 'で', no: ['に', 'を', 'へ'],
      why: 'Where an action happens: で.' },
    { id: 'gt_part_4', tag: 'particles', q: 'バス＿[乗|の]る。', en: 'I get on the bus.',
      ok: 'に', no: ['を', 'で', 'が'],
      why: '乗る takes に: バスに乗る.' },
    { id: 'gt_part_5', tag: 'particles', q: '[春|はる]になる＿[桜|さくら]が[咲|さ]く。', en: 'When spring comes, the cherry blossoms bloom.',
      ok: 'と', no: ['を', 'が', 'に'],
      why: '～と = whenever X, Y naturally happens.' },

    // ── transitive / intransitive ──
    { id: 'gt_trans_1', tag: '自他', q: '[風|かぜ]が[帽子|ぼうし]を＿＿。', en: 'The wind blew my hat away.',
      ok: '飛ばした', no: ['飛んだ', '飛びた', '飛ばれた'],
      why: 'With を (making it fly) use 飛ばす. 飛ぶ has no object.' },
    { id: 'gt_trans_2', tag: '自他', q: '[鳥|とり]が[空|そら]を＿＿いる。', en: 'A bird is flying across the sky.',
      ok: '飛んで', no: ['飛ばして', '飛びて', '飛べて'],
      why: 'The bird flies itself: 飛ぶ → 飛んでいる.' },
    { id: 'gt_trans_3', tag: '自他', q: 'カメラをこちらに＿＿ください。', en: 'Please point the camera this way.',
      ok: '向けて', no: ['向いて', '向きて', '向かって'],
      why: '向ける = turn something (object). 向く = turn yourself.' },

    // ── こと / もの ──
    { id: 'gt_koto_1', tag: 'こと/もの', q: '[昨日|きのう]、[面白|おもしろ]い＿＿があった。', en: 'Something interesting happened yesterday.',
      ok: 'こと', no: ['もの', 'ところ', 'ため'],
      why: 'こと = an event or experience. もの = a physical thing.' },
    { id: 'gt_koto_2', tag: 'こと/もの', q: '[何|なに]か[甘|あま]い＿＿が[食|た]べたい。', en: 'I want to eat something sweet.',
      ok: 'もの', no: ['こと', 'ところ', 'ため'],
      why: 'Something you can eat is a thing: もの.' },
  ];

  // Proverbs: the reward card inside the daily chest.
  const KOTOWAZA = [
    { w: '七転び八起き', r: 'ななころびやおき', m: 'Fall seven times, get up eight.' },
    { w: '継続は力なり', r: 'けいぞくはちからなり', m: 'Persistence is power.' },
    { w: '塵も積もれば山となる', r: 'ちりもつもればやまとなる', m: 'Even dust, piled up, becomes a mountain.' },
    { w: '石の上にも三年', r: 'いしのうえにもさんねん', m: 'Three years on a cold stone (and it warms). Perseverance wins.' },
    { w: '千里の道も一歩から', r: 'せんりのみちもいっぽから', m: 'A journey of a thousand miles starts with one step.' },
    { w: '習うより慣れよ', r: 'ならうよりなれよ', m: 'Getting used to it beats studying it. Practice makes perfect.' },
    { w: '好きこそ物の上手なれ', r: 'すきこそもののじょうずなれ', m: 'You get good at what you love.' },
    { w: '失敗は成功のもと', r: 'しっぱいはせいこうのもと', m: 'Failure is the seed of success.' },
    { w: '雨降って地固まる', r: 'あめふってじかたまる', m: 'After the rain, the ground hardens.' },
    { w: '急がば回れ', r: 'いそがばまわれ', m: 'If you are in a hurry, take the long way round.' },
    { w: '猿も木から落ちる', r: 'さるもきからおちる', m: 'Even monkeys fall from trees.' },
    { w: '一期一会', r: 'いちごいちえ', m: 'One time, one meeting. Treasure every encounter.' },
    { w: '十人十色', r: 'じゅうにんといろ', m: 'Ten people, ten colors. To each their own.' },
    { w: '笑う門には福来る', r: 'わらうかどにはふくきたる', m: 'Good fortune comes to a home that laughs.' },
    { w: '明日は明日の風が吹く', r: 'あしたはあしたのかぜがふく', m: "Tomorrow's wind will blow tomorrow." },
    { w: '花より団子', r: 'はなよりだんご', m: 'Dumplings over flowers. Substance over show.' },
    { w: '案ずるより産むが易し', r: 'あんずるよりうむがやすし', m: 'Doing it is easier than worrying about it.' },
    { w: '能ある鷹は爪を隠す', r: 'のうあるたかはつめをかくす', m: 'The skilled hawk hides its talons.' },
    { w: '三日坊主', r: 'みっかぼうず', m: 'A three-day monk: someone who quits after three days. Not you!' },
    { w: '早起きは三文の徳', r: 'はやおきはさんもんのとく', m: 'Getting up early earns you a little extra.' },
  ];

  root.GRAMMAR_TRAPS = GRAMMAR_TRAPS;
  root.KOTOWAZA = KOTOWAZA;
})(typeof window !== 'undefined' ? window : globalThis);
