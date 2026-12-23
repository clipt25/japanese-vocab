// Vocabulary packs: curated words merged into the deck on every page load.
//
// Rules that keep this safe across devices and Gist sync:
// - Stable ids. Never Date.now() ids, or each device would mint duplicates.
// - Fixed timestamps in the past. A word the learner deletes leaves a
//   tombstone that is newer than the pack word, so it stays deleted.
// - Skip a pack word if its id is tombstoned, already present, or the deck
//   already has the same written form (w).
// - Example sentences are original. The song packs teach words from the
//   songs; they never quote lyric lines (copyright, and this repo is public).
//
// Furigana syntax inside ex[].jp: [漢字|かんじ]. Bump the ?v= on every
// <script src="vocab-packs.js?v=..."> when this file changes.
(function (root) {
  'use strict';

  const VOCAB_PACKS = [
    {
      id: 'tenkiame',
      title: '天気雨',
      artist: '茉ひる',
      source: '茉ひる「天気雨」',
      createdAt: Date.UTC(2026, 10, 22, 13, 0, 0),
      words: [
        { id: 'pk_tenki_01', w: '天気雨', r: 'てんきあめ', pos: 'n.', m: 'sunshower, rain while the sun is out',
          ex: [
            { jp: '[急|きゅう]に[天気雨|てんきあめ]が[降|ふ]ってきた。', en: 'A sunshower suddenly started.' },
            { jp: '[天気雨|てんきあめ]のあとに[虹|にじ]が[出|で]た。', en: 'A rainbow came out after the sunshower.' } ] },
        { id: 'pk_tenki_02', w: '晴れ渡る', r: 'はれわたる', pos: 'v.', m: '(sky) to clear up completely, to be clear all across',
          ex: [
            { jp: '[今日|きょう]は[空|そら]が[晴|は]れ[渡|わた]っている。', en: 'The sky is perfectly clear today.' },
            { jp: '[晴|は]れ[渡|わた]る[空|そら]の[下|した]で[散歩|さんぽ]した。', en: 'I took a walk under a clear sky.' } ] },
        { id: 'pk_tenki_03', w: '青空', r: 'あおぞら', pos: 'n.', m: 'blue sky',
          ex: [
            { jp: '[久|ひさ]しぶりに[青空|あおぞら]が[見|み]えた。', en: 'I saw a blue sky for the first time in a while.' },
            { jp: '[青空|あおぞら]の[下|した]でお[弁当|べんとう]を[食|た]べよう。', en: "Let's eat our lunch under the blue sky." } ] },
        { id: 'pk_tenki_04', w: '見上げる', r: 'みあげる', pos: 'v.', m: 'to look up at',
          ex: [
            { jp: '[夜空|よぞら]を[見上|みあ]げると、[星|ほし]がきれいだった。', en: 'When I looked up at the night sky, the stars were beautiful.' },
            { jp: '[高|たか]いビルを[見上|みあ]げる。', en: 'I look up at the tall building.' } ] },
        { id: 'pk_tenki_05', w: 'ため息', r: 'ためいき', pos: 'n.', m: 'a sigh (ため息をつく = to sigh)',
          ex: [
            { jp: '[彼|かれ]は[大|おお]きなため[息|いき]をついた。', en: 'He let out a big sigh.' },
            { jp: 'ため[息|いき]ばかりついていないで、[少|すこ]し[休|やす]もう。', en: "Stop sighing all the time. Let's take a little break." } ] },
        { id: 'pk_tenki_06', w: '吹き飛ばす', r: 'ふきとばす', pos: 'v.', m: 'to blow away (transitive; 飛ぶ = to fly)',
          ex: [
            { jp: '[強|つよ]い[風|かぜ]が[帽子|ぼうし]を[吹|ふ]き[飛|と]ばした。', en: 'A strong wind blew my hat away.' },
            { jp: '[笑|わら]って[不安|ふあん]を[吹|ふ]き[飛|と]ばそう。', en: "Let's laugh and blow our worries away." } ] },
        { id: 'pk_tenki_07', w: '負ける', r: 'まける', pos: 'v.', m: 'to lose (a game, to someone)',
          ex: [
            { jp: '[昨日|きのう]の[試合|しあい]で[負|ま]けてしまった。', en: "We lost yesterday's match." },
            { jp: '[寒|さむ]さに[負|ま]けないで[頑張|がんば]ろう。', en: "Let's not let the cold beat us." } ] },
        { id: 'pk_tenki_08', w: '不完全', r: 'ふかんぜん', pos: 'na-adj.', m: 'incomplete, imperfect',
          ex: [
            { jp: 'この[説明|せつめい]はまだ[不完全|ふかんぜん]だ。', en: 'This explanation is still incomplete.' },
            { jp: '[不完全|ふかんぜん]でもいいから、まず[始|はじ]めよう。', en: "It's fine if it's imperfect. Let's just start." } ] },
        { id: 'pk_tenki_09', w: '思い通り', r: 'おもいどおり', pos: 'n.', m: 'as one wishes, as planned',
          ex: [
            { jp: '[人生|じんせい]は[思|おも]い[通|どお]りにいかない。', en: "Life doesn't go the way you want." },
            { jp: '[今日|きょう]の[料理|りょうり]は[思|おも]い[通|どお]りにできた。', en: "Today's cooking turned out just as I planned." } ] },
        { id: 'pk_tenki_10', w: '日々', r: 'ひび', pos: 'n.', m: 'days, daily life',
          ex: [
            { jp: '[忙|いそが]しい[日々|ひび]が[続|つづ]いている。', en: 'The busy days just keep coming.' },
            { jp: '[日本|にほん]での[日々|ひび]は[本当|ほんとう]に[楽|たの]しかった。', en: 'My days in Japan were really fun.' } ] },
        { id: 'pk_tenki_11', w: 'もがく', r: 'もがく', pos: 'v.', m: 'to struggle, to flail',
          ex: [
            { jp: '[溺|おぼ]れそうになって、[必死|ひっし]にもがいた。', en: 'I nearly drowned and struggled desperately.' },
            { jp: '[今|いま]はもがいてもいい。いつか[道|みち]が[見|み]えるから。', en: "It's okay to struggle now. Someday you'll see the way." } ] },
        { id: 'pk_tenki_12', w: '伸ばす', r: 'のばす', pos: 'v.', m: 'to stretch out, reach out; to improve (a skill)',
          ex: [
            { jp: '[手|て]を[伸|の]ばして[棚|たな]の[本|ほん]を[取|と]った。', en: 'I reached out and took a book from the shelf.' },
            { jp: '[日本語|にほんご]の[力|ちから]をもっと[伸|の]ばしたい。', en: 'I want to improve my Japanese more.' } ] },
        { id: 'pk_tenki_13', w: '押し潰す', r: 'おしつぶす', pos: 'v.', m: 'to crush, to squash',
          ex: [
            { jp: '[箱|はこ]を[押|お]し[潰|つぶ]して[捨|す]てた。', en: 'I crushed the box flat and threw it away.' },
            { jp: 'プレッシャーに[押|お]し[潰|つぶ]されそうだ。', en: "I feel like I'm going to be crushed by the pressure." } ] },
        { id: 'pk_tenki_14', w: '春風', r: 'はるかぜ', pos: 'n.', m: 'spring breeze',
          ex: [
            { jp: '[春風|はるかぜ]が[気持|きも]ちいい。', en: 'The spring breeze feels nice.' },
            { jp: '[春風|はるかぜ]に[桜|さくら]の[花|はな]びらが[舞|ま]っている。', en: 'Cherry petals are dancing in the spring breeze.' } ] },
        { id: 'pk_tenki_15', w: '揺れる', r: 'ゆれる', pos: 'v.', m: 'to sway, to shake; (feelings) to waver',
          ex: [
            { jp: '[地震|じしん]で[家|いえ]が[揺|ゆ]れた。', en: 'The house shook in the earthquake.' },
            { jp: '[気持|きも]ちが[揺|ゆ]れている。', en: 'My feelings are wavering.' } ] },
        { id: 'pk_tenki_16', w: '霞', r: 'かすみ', pos: 'n.', m: 'haze, mist (especially in spring)',
          ex: [
            { jp: '[春|はる]の[朝|あさ]、[山|やま]に[霞|かすみ]がかかっていた。', en: 'On a spring morning, haze hung over the mountains.' },
            { jp: '[霞|かすみ]で[遠|とお]くの[景色|けしき]がよく[見|み]えない。', en: "Because of the haze I can't see the distant view well." } ] },
        { id: 'pk_tenki_17', w: '未だ', r: 'まだ', pos: 'adv.', m: '(not) yet, still. Literary spelling of まだ (also read いまだ)',
          ex: [
            { jp: '[答|こた]えは[未|ま]だ[見|み]つからない。', en: "I haven't found the answer yet." },
            { jp: '[彼|かれ]は[未|ま]だ[来|き]ていない。', en: "He hasn't come yet." } ] },
        { id: 'pk_tenki_18', w: '旅路', r: 'たびじ', pos: 'n.', m: 'journey, the road one travels (poetic)',
          ex: [
            { jp: '[長|なが]い[旅路|たびじ]を[終|お]えて[家|いえ]に[帰|かえ]った。', en: 'I came home after a long journey.' },
            { jp: '[人生|じんせい]という[旅路|たびじ]は[続|つづ]く。', en: 'The journey called life goes on.' } ] },
        { id: 'pk_tenki_19', w: '描く', r: 'えがく', pos: 'v.', m: 'to picture, imagine; to depict (also read かく = to draw)',
          ex: [
            { jp: '[将来|しょうらい]の[夢|ゆめ]を[心|こころ]に[描|えが]く。', en: 'I picture my future dream in my mind.' },
            { jp: 'この[小説|しょうせつ]は[家族|かぞく]の[愛|あい]を[描|えが]いている。', en: "This novel depicts a family's love." } ] },
        { id: 'pk_tenki_20', w: '景色', r: 'けしき', pos: 'n.', m: 'scenery, view',
          ex: [
            { jp: '[山|やま]の[上|うえ]からの[景色|けしき]は[最高|さいこう]だった。', en: 'The view from the mountaintop was the best.' },
            { jp: '[窓|まど]から[見|み]える[景色|けしき]が[好|す]きだ。', en: 'I love the view from the window.' } ] },
        { id: 'pk_tenki_21', w: '掴む', r: 'つかむ', pos: 'v.', m: 'to grab, seize (a hand, a chance, a dream)',
          ex: [
            { jp: 'チャンスを[掴|つか]むために[練習|れんしゅう]を[続|つづ]ける。', en: 'I keep practicing to seize the chance.' },
            { jp: '[彼|かれ]は[私|わたし]の[腕|うで]を[掴|つか]んだ。', en: 'He grabbed my arm.' } ] },
        { id: 'pk_tenki_22', w: '色づく', r: 'いろづく', pos: 'v.', m: 'to take on color (leaves, fruit); to come alive',
          ex: [
            { jp: '[秋|あき]になって[木|き]の[葉|は]が[色|いろ]づいてきた。', en: 'Autumn came and the leaves have begun to turn.' },
            { jp: '[君|きみ]に[会|あ]ってから、[毎日|まいにち]が[色|いろ]づいた。', en: 'Since I met you, every day has come alive with color.' } ] },
        { id: 'pk_tenki_23', w: '未来', r: 'みらい', pos: 'n.', m: 'future',
          ex: [
            { jp: '[未来|みらい]のことは[誰|だれ]にもわからない。', en: 'No one knows the future.' },
            { jp: '[明|あか]るい[未来|みらい]を[信|しん]じている。', en: 'I believe in a bright future.' } ] },
        { id: 'pk_tenki_24', w: '不器用', r: 'ぶきよう', pos: 'na-adj.', m: 'clumsy, awkward (with hands or with people)',
          ex: [
            { jp: '[僕|ぼく]は[手先|てさき]が[不器用|ぶきよう]だ。', en: "I'm clumsy with my hands." },
            { jp: '[彼|かれ]は[不器用|ぶきよう]だけど、[優|やさ]しい[人|ひと]だ。', en: "He's awkward, but he's a kind person." } ] },
        { id: 'pk_tenki_25', w: '泥', r: 'どろ', pos: 'n.', m: 'mud',
          ex: [
            { jp: '[雨|あめ]のあと、[靴|くつ]が[泥|どろ]だらけになった。', en: 'After the rain, my shoes got covered in mud.' },
            { jp: '[子供|こども]たちは[泥|どろ]で[遊|あそ]んでいる。', en: 'The kids are playing in the mud.' } ] },
        { id: 'pk_tenki_26', w: '浴びる', r: 'あびる', pos: 'v.', m: 'to bathe in, be showered with (water, light, praise)',
          ex: [
            { jp: '[朝|あさ]シャワーを[浴|あ]びる。', en: 'I take a shower in the morning.' },
            { jp: '[日|ひ]の[光|ひかり]を[浴|あ]びて[元気|げんき]になった。', en: 'Basking in the sunlight, I felt energized.' } ] },
        { id: 'pk_tenki_27', w: '向かい風', r: 'むかいかぜ', pos: 'n.', m: 'headwind; adversity',
          ex: [
            { jp: '[向|む]かい[風|かぜ]の[中|なか]を[自転車|じてんしゃ]で[走|はし]った。', en: 'I rode my bike into a headwind.' },
            { jp: '[向|む]かい[風|かぜ]でも[前|まえ]に[進|すす]もう。', en: "Let's push forward even against the wind." } ] },
        { id: 'pk_tenki_28', w: '追い風', r: 'おいかぜ', pos: 'n.', m: 'tailwind; favorable conditions',
          ex: [
            { jp: '[追|お]い[風|かぜ]のおかげで[速|はや]く[走|はし]れた。', en: 'Thanks to the tailwind, I could run fast.' },
            { jp: '[新|あたら]しい[法律|ほうりつ]が[私|わたし]たちの[追|お]い[風|かぜ]になった。', en: 'The new law became a tailwind for us.' } ] },
        { id: 'pk_tenki_29', w: 'されど', r: 'されど', pos: 'conj.', m: 'and yet, however (literary)',
          ex: [
            { jp: 'たかが[歌|うた]、されど[歌|うた]。', en: "It's just a song. And yet, it's a song." },
            { jp: '[道|みち]は[遠|とお]い。されど[歩|ある]き[続|つづ]ける。', en: 'The road is long. And yet I keep walking.' } ] },
        { id: 'pk_tenki_30', w: 'ほら', r: 'ほら', pos: 'interj.', m: 'look!, see?, here you go (casual)',
          ex: [
            { jp: 'ほら、[見|み]て！[富士山|ふじさん]だよ。', en: "Look! It's Mt. Fuji." },
            { jp: 'ほら、[言|い]ったでしょ。', en: 'See, I told you.' } ] },
        { id: 'pk_tenki_31', w: '飛び出す', r: 'とびだす', pos: 'v.', m: 'to dash out, jump out',
          ex: [
            { jp: '[猫|ねこ]が[急|きゅう]に[道|みち]に[飛|と]び[出|だ]してきた。', en: 'A cat suddenly darted out into the road.' },
            { jp: '[家|いえ]を[飛|と]び[出|だ]して、[新|あたら]しい[生活|せいかつ]を[始|はじ]めた。', en: 'I left home and started a new life.' } ] },
        { id: 'pk_tenki_32', w: '雨模様', r: 'あめもよう', pos: 'n.', m: 'looks like rain, threatening rain',
          ex: [
            { jp: '[朝|あさ]から[空|そら]は[雨模様|あめもよう]だ。', en: 'The sky has looked like rain since morning.' },
            { jp: '[雨模様|あめもよう]なので、[傘|かさ]を[持|も]って[行|い]こう。', en: "It looks like rain, so let's take an umbrella." } ] },
        { id: 'pk_tenki_33', w: 'さんざめく', r: 'さんざめく', pos: 'v.', m: 'to bustle, buzz with noise or sparkle (literary)',
          ex: [
            { jp: '[祭|まつ]りの[夜|よる]、[街|まち]は[人々|ひとびと]の[声|こえ]でさんざめいていた。', en: "On the festival night, the town buzzed with people's voices." },
            { jp: '[星|ほし]がさんざめく[夜空|よぞら]を[見|み]た。', en: 'I saw a night sky sparkling with stars.' } ] },
        { id: 'pk_tenki_34', w: '孤独', r: 'こどく', pos: 'n.', m: 'loneliness, solitude (also na-adj.)',
          ex: [
            { jp: '[一人暮|ひとりぐ]らしで[孤独|こどく]を[感|かん]じることがある。', en: 'Living alone, I sometimes feel lonely.' },
            { jp: '[孤独|こどく]な[夜|よる]に[音楽|おんがく]を[聞|き]く。', en: 'I listen to music on lonely nights.' } ] },
        { id: 'pk_tenki_35', w: '言い訳', r: 'いいわけ', pos: 'n.', m: 'excuse',
          ex: [
            { jp: '[言|い]い[訳|わけ]はもういいよ。', en: 'Enough with the excuses.' },
            { jp: '[遅刻|ちこく]の[言|い]い[訳|わけ]を[考|かんが]えている。', en: "I'm thinking up an excuse for being late." } ] },
        { id: 'pk_tenki_36', w: '情けない', r: 'なさけない', pos: 'i-adj.', m: 'pathetic, shameful, miserable',
          ex: [
            { jp: 'こんなミスをするなんて、[情|なさ]けない。', en: 'Making a mistake like this. How pathetic.' },
            { jp: '[情|なさ]けない[顔|かお]をしないで。', en: "Don't make such a miserable face." } ] },
        { id: 'pk_tenki_37', w: '悔しい', r: 'くやしい', pos: 'i-adj.', m: 'frustrating, galling (when you lose or fall short)',
          ex: [
            { jp: 'あと[一点|いってん]で[負|ま]けて、[本当|ほんとう]に[悔|くや]しい。', en: "We lost by one point. It's really frustrating." },
            { jp: '[悔|くや]しかったら、もっと[練習|れんしゅう]しよう。', en: "If you're frustrated, let's practice more." } ] },
        { id: 'pk_tenki_38', w: '恐れる', r: 'おそれる', pos: 'v.', m: 'to fear, to be afraid of',
          ex: [
            { jp: '[失敗|しっぱい]を[恐|おそ]れないで。', en: "Don't be afraid of failing." },
            { jp: '[彼|かれ]は[何|なに]も[恐|おそ]れていない。', en: "He isn't afraid of anything." } ] },
        { id: 'pk_tenki_39', w: '未完成', r: 'みかんせい', pos: 'n.', m: 'unfinished, incomplete (also na-adj.)',
          ex: [
            { jp: 'この[絵|え]はまだ[未完成|みかんせい]だ。', en: 'This painting is still unfinished.' },
            { jp: '[人|ひと]はみんな[未完成|みかんせい]なんだ。', en: 'Everyone is a work in progress.' } ] },
        { id: 'pk_tenki_40', w: '纏う', r: 'まとう', pos: 'v.', m: 'to wear, to wrap oneself in (clothes, an aura)',
          ex: [
            { jp: '[彼女|かのじょ]は[白|しろ]いドレスを[纏|まと]っていた。', en: 'She was wearing a white dress.' },
            { jp: '[彼|かれ]は[不思議|ふしぎ]な[雰囲気|ふんいき]を[纏|まと]っている。', en: 'He has a mysterious air about him.' } ] },
        { id: 'pk_tenki_41', w: '影', r: 'かげ', pos: 'n.', m: 'shadow',
          ex: [
            { jp: '[夕方|ゆうがた]になると[影|かげ]が[長|なが]くなる。', en: 'Shadows grow long in the evening.' },
            { jp: '[光|ひかり]があれば[影|かげ]もある。', en: 'Where there is light, there is shadow.' } ] },
        { id: 'pk_tenki_42', w: '解く', r: 'ほどく', pos: 'v.', m: 'to untie, to undo (a knot). Also read とく = to solve',
          ex: [
            { jp: '[靴|くつ]ひもを[解|ほど]いた。', en: 'I untied my shoelaces.' },
            { jp: '[絡|から]まった[糸|いと]を[解|ほど]く。', en: 'I untangle the knotted thread.' } ] },
        { id: 'pk_tenki_43', w: '届く', r: 'とどく', pos: 'v.', m: 'to reach, to arrive',
          ex: [
            { jp: '[荷物|にもつ]が[昨日|きのう][届|とど]いた。', en: 'The package arrived yesterday.' },
            { jp: '[棚|たな]の[上|うえ]に[手|て]が[届|とど]かない。', en: "I can't reach the top shelf." } ] },
        { id: 'pk_tenki_44', w: '季節', r: 'きせつ', pos: 'n.', m: 'season',
          ex: [
            { jp: '[一番|いちばん][好|す]きな[季節|きせつ]は[春|はる]です。', en: 'My favorite season is spring.' },
            { jp: '[季節|きせつ]の[変|か]わり[目|め]は[風邪|かぜ]をひきやすい。', en: "It's easy to catch a cold when the seasons change." } ] },
        { id: 'pk_tenki_45', w: '乗り越える', r: 'のりこえる', pos: 'v.', m: 'to overcome, to get through',
          ex: [
            { jp: 'みんなで[困難|こんなん]を[乗|の]り[越|こ]えた。', en: 'We got through the hardship together.' },
            { jp: 'この[試練|しれん]も、きっと[乗|の]り[越|こ]えられる。', en: 'We can surely overcome this trial too.' } ] },
        { id: 'pk_tenki_46', w: '未体験', r: 'みたいけん', pos: 'n.', m: 'something not yet experienced',
          ex: [
            { jp: '[未体験|みたいけん]のことに[挑戦|ちょうせん]したい。', en: "I want to try something I've never experienced." },
            { jp: '[雪|ゆき]は[私|わたし]にとって[未体験|みたいけん]だった。', en: "Snow was something I'd never experienced." } ] },
        { id: 'pk_tenki_47', w: '育つ', r: 'そだつ', pos: 'v.', m: 'to grow up, to be raised (intransitive)',
          ex: [
            { jp: '[彼|かれ]は[東京|とうきょう]で[生|う]まれ[育|そだ]った。', en: 'He was born and raised in Tokyo.' },
            { jp: '[庭|にわ]のトマトがよく[育|そだ]っている。', en: 'The tomatoes in the garden are growing well.' } ] },
        { id: 'pk_tenki_48', w: '照らす', r: 'てらす', pos: 'v.', m: 'to shine on, to light up',
          ex: [
            { jp: '[月|つき]の[光|ひかり]が[道|みち]を[照|て]らしている。', en: 'The moonlight is lighting up the road.' },
            { jp: '[君|きみ]の[笑顔|えがお]が[僕|ぼく]を[照|て]らしてくれる。', en: 'Your smile lights me up.' } ] },
        { id: 'pk_tenki_49', w: '太陽', r: 'たいよう', pos: 'n.', m: 'the sun',
          ex: [
            { jp: '[太陽|たいよう]が[東|ひがし]から[昇|のぼ]る。', en: 'The sun rises in the east.' },
            { jp: '[彼女|かのじょ]はクラスの[太陽|たいよう]みたいな[人|ひと]だ。', en: "She's like the sunshine of the class." } ] },
        { id: 'pk_tenki_50', w: '側', r: 'そば', pos: 'n.', m: 'beside, near (also read かわ = side)',
          ex: [
            { jp: '[駅|えき]の[側|そば]にカフェがある。', en: "There's a café near the station." },
            { jp: 'ずっと[側|そば]にいてほしい。', en: 'I want you to stay by my side forever.' } ] },
        { id: 'pk_tenki_51', w: '魅せる', r: 'みせる', pos: 'v.', m: 'to captivate, to enchant (stylized 見せる)',
          ex: [
            { jp: '[彼|かれ]のダンスは[観客|かんきゃく]を[魅|み]せた。', en: 'His dance captivated the audience.' },
            { jp: '[最高|さいこう]のステージで[魅|み]せてくれた。', en: 'They captivated us with an amazing stage.' } ] },
        { id: 'pk_tenki_52', w: '曇り空', r: 'くもりぞら', pos: 'n.', m: 'cloudy sky, overcast',
          ex: [
            { jp: '[今日|きょう]は[一日中|いちにちじゅう][曇|くも]り[空|ぞら]だった。', en: 'It was overcast all day today.' },
            { jp: '[曇|くも]り[空|ぞら]の[下|した]でも[気持|きも]ちは[晴|は]れている。', en: 'Even under a cloudy sky, my mood is bright.' } ] },
        { id: 'pk_tenki_53', w: 'さらば', r: 'さらば', pos: 'interj.', m: 'farewell (dramatic, old-fashioned)',
          ex: [
            { jp: 'さらば、[青春|せいしゅん]の[日々|ひび]よ。', en: 'Farewell, O days of youth.' },
            { jp: '[悪|わる]い[習慣|しゅうかん]とはさらばだ。', en: 'Goodbye to bad habits.' } ] },
        { id: 'pk_tenki_54', w: 'それでも', r: 'それでも', pos: 'conj.', m: 'even so, still, nevertheless',
          ex: [
            { jp: '[雨|あめ]だった。それでも[試合|しあい]は[続|つづ]いた。', en: 'It was raining. Even so, the match went on.' },
            { jp: '[難|むずか]しい。それでも[諦|あきら]めない。', en: "It's hard. Even so, I won't give up." } ] },
      ],
    },
    {
      id: 'haruka',
      title: 'ハルカ',
      artist: 'YOASOBI',
      source: 'YOASOBI「ハルカ」',
      createdAt: Date.UTC(2026, 10, 22, 14, 0, 0),
      words: [
        { id: 'pk_haruka_01', w: '元', r: 'もと', pos: 'n.', m: "someone's side or care; origin, base",
          ex: [
            { jp: '[親|おや]の[元|もと]を[離|はな]れて[一人|ひとり]で[暮|く]らす。', en: "I left my parents' care and live alone." },
            { jp: '[彼|かれ]は[家族|かぞく]の[元|もと]へ[帰|かえ]った。', en: 'He returned to his family.' } ] },
        { id: 'pk_haruka_02', w: '見つけ出す', r: 'みつけだす', pos: 'v.', m: 'to find (and bring out), to discover',
          ex: [
            { jp: 'なくした[鍵|かぎ]をやっと[見|み]つけ[出|だ]した。', en: "I finally found the key I'd lost." },
            { jp: '[自分|じぶん]の[好|す]きなことを[見|み]つけ[出|だ]そう。', en: "Let's discover what you love." } ] },
        { id: 'pk_haruka_03', w: '救い出す', r: 'すくいだす', pos: 'v.', m: 'to rescue (out of somewhere)',
          ex: [
            { jp: '[消防士|しょうぼうし]が[子供|こども]を[救|すく]い[出|だ]した。', en: 'The firefighter rescued the child.' },
            { jp: '[君|きみ]が[僕|ぼく]を[暗闇|くらやみ]から[救|すく]い[出|だ]してくれた。', en: 'You rescued me from the darkness.' } ] },
        { id: 'pk_haruka_04', w: '暮らし', r: 'くらし', pos: 'n.', m: 'daily life, living (暮らす = to live)',
          ex: [
            { jp: '[東京|とうきょう]での[暮|く]らしにもう[慣|な]れた。', en: "I've already gotten used to life in Tokyo." },
            { jp: 'シンプルな[暮|く]らしがしたい。', en: 'I want to live a simple life.' } ] },
        { id: 'pk_haruka_05', w: '隙間', r: 'すきま', pos: 'n.', m: 'gap, crack; small space in between (often written すきま)',
          ex: [
            { jp: 'ドアの[隙間|すきま]から[光|ひかり]が[入|はい]ってくる。', en: 'Light comes in through the gap in the door.' },
            { jp: '[仕事|しごと]の[隙間|すきま][時間|じかん]に[単語|たんご]を[覚|おぼ]える。', en: 'I memorize words in the spare moments between work.' } ] },
        { id: 'pk_haruka_06', w: '夜更け', r: 'よふけ', pos: 'n.', m: 'late at night (often written よふけ)',
          ex: [
            { jp: '[夜更|よふ]けまでゲームをしてしまった。', en: 'I ended up gaming until late at night.' },
            { jp: '[夜更|よふ]けに[電話|でんわ]が[鳴|な]った。', en: 'The phone rang late at night.' } ] },
        { id: 'pk_haruka_07', w: '祈り', r: 'いのり', pos: 'n.', m: 'prayer, wish (祈る = to pray)',
          ex: [
            { jp: '[毎朝|まいあさ]、[祈|いの]りの[時間|じかん]を[持|も]っている。', en: 'Every morning I have a time of prayer.' },
            { jp: 'みんなの[祈|いの]りが[届|とど]いた。', en: "Everyone's prayers were answered." } ] },
        { id: 'pk_haruka_08', w: '共に', r: 'ともに', pos: 'adv.', m: 'together (with). Poetic; と一緒に in conversation',
          ex: [
            { jp: '[家族|かぞく]と[共|とも]に[新年|しんねん]を[迎|むか]えた。', en: 'I welcomed the New Year together with my family.' },
            { jp: '[喜|よろこ]ぶ[人|ひと]と[共|とも]に[喜|よろこ]ぼう。', en: 'Rejoice with those who rejoice.' } ] },
        { id: 'pk_haruka_09', w: '奇跡', r: 'きせき', pos: 'n.', m: 'miracle (same sound as 軌跡)',
          ex: [
            { jp: '[君|きみ]に[出会|であ]えたのは[奇跡|きせき]だ。', en: 'Meeting you was a miracle.' },
            { jp: '[奇跡|きせき]が[起|お]きて、チームが[勝|か]った。', en: 'A miracle happened and the team won.' } ] },
        { id: 'pk_haruka_10', w: '軌跡', r: 'きせき', pos: 'n.', m: 'path traced, trajectory; track record (same sound as 奇跡)',
          ex: [
            { jp: '[流|なが]れ[星|ぼし]が[美|うつく]しい[軌跡|きせき]を[描|えが]いた。', en: 'The shooting star traced a beautiful path.' },
            { jp: 'この[写真|しゃしん]は[僕|ぼく]たちの[軌跡|きせき]だ。', en: "These photos are the path we've walked." } ] },
        { id: 'pk_haruka_11', w: '辛い', r: 'つらい', pos: 'i-adj.', m: 'painful, hard (emotionally). Same kanji as からい = spicy',
          ex: [
            { jp: '[朝|あさ][早|はや]く[起|お]きるのが[辛|つら]い。', en: 'Getting up early in the morning is hard.' },
            { jp: '[辛|つら]い[時|とき]こそ、[友達|ともだち]に[話|はな]そう。', en: 'Especially when things are hard, talk to a friend.' } ] },
        { id: 'pk_haruka_12', w: '分かち合う', r: 'わかちあう', pos: 'v.', m: 'to share (joys, sorrows) with each other',
          ex: [
            { jp: '[喜|よろこ]びも[悲|かな]しみも[分|わ]かち[合|あ]おう。', en: "Let's share both joy and sorrow." },
            { jp: '[仲間|なかま]と[経験|けいけん]を[分|わ]かち[合|あ]う。', en: 'I share experiences with my friends.' } ] },
        { id: 'pk_haruka_13', w: '振り返る', r: 'ふりかえる', pos: 'v.', m: 'to look back (on); to turn around',
          ex: [
            { jp: '[一年|いちねん]を[振|ふ]り[返|かえ]ると、いろいろあった。', en: 'Looking back on the year, a lot happened.' },
            { jp: '[名前|なまえ]を[呼|よ]ばれて[振|ふ]り[返|かえ]った。', en: 'I turned around when my name was called.' } ] },
        { id: 'pk_haruka_14', w: '数え切れない', r: 'かぞえきれない', pos: 'i-adj.', m: 'countless, too many to count (～きれない = can\'t finish ~ing)',
          ex: [
            { jp: '[空|そら]には[数|かぞ]え[切|き]れないほどの[星|ほし]があった。', en: 'There were countless stars in the sky.' },
            { jp: '[彼|かれ]には[数|かぞ]え[切|き]れないほど[助|たす]けてもらった。', en: "He's helped me more times than I can count." } ] },
        { id: 'pk_haruka_15', w: '思い出', r: 'おもいで', pos: 'n.', m: 'a memory (of an experience)',
          ex: [
            { jp: '[日本|にほん][旅行|りょこう]はいい[思|おも]い[出|で]になった。', en: 'The trip to Japan became a good memory.' },
            { jp: '[子供|こども]の[頃|ころ]の[思|おも]い[出|で]を[話|はな]した。', en: 'We talked about childhood memories.' } ] },
        { id: 'pk_haruka_16', w: '溢れ出す', r: 'あふれだす', pos: 'v.', m: 'to overflow, to come flooding out',
          ex: [
            { jp: '[涙|なみだ]が[溢|あふ]れ[出|だ]した。', en: 'Tears came flooding out.' },
            { jp: '[川|かわ]の[水|みず]が[道|みち]に[溢|あふ]れ[出|だ]した。', en: 'The river water overflowed onto the road.' } ] },
        { id: 'pk_haruka_17', w: '幸せ', r: 'しあわせ', pos: 'na-adj.', m: 'happy; happiness (幸せなんだ: な before んだ)',
          ex: [
            { jp: '[家族|かぞく]と[一緒|いっしょ]にいられて[幸|しあわ]せだ。', en: "I'm happy I can be with my family." },
            { jp: '[幸|しあわ]せな[時間|じかん]はすぐ[過|す]ぎる。', en: 'Happy times pass quickly.' } ] },
        { id: 'pk_haruka_18', w: '込み上げる', r: 'こみあげる', pos: 'v.', m: '(a feeling, tears) to well up',
          ex: [
            { jp: '[卒業式|そつぎょうしき]で[涙|なみだ]が[込|こ]み[上|あ]げてきた。', en: 'At the graduation ceremony, tears welled up.' },
            { jp: '[嬉|うれ]しさが[込|こ]み[上|あ]げる。', en: 'Joy wells up inside me.' } ] },
        { id: 'pk_haruka_19', w: '想い', r: 'おもい', pos: 'n.', m: 'heartfelt feelings, longing (for someone)',
          ex: [
            { jp: '[君|きみ]への[想|おも]いを[手紙|てがみ]に[書|か]いた。', en: 'I wrote my feelings for you in a letter.' },
            { jp: 'その[想|おも]いはきっと[伝|つた]わる。', en: 'Those feelings will surely get through.' } ] },
        { id: 'pk_haruka_20', w: 'ただ', r: 'ただ', pos: 'adv.', m: 'just, simply, only; (also) free of charge',
          ex: [
            { jp: 'ただ[見|み]ているだけです。', en: "I'm just looking." },
            { jp: '[今日|きょう]は[入場|にゅうじょう]がただだ。', en: 'Admission is free today.' } ] },
        { id: 'pk_haruka_21', w: '訪れる', r: 'おとずれる', pos: 'v.', m: 'to visit (formal); (a season, chance) to arrive',
          ex: [
            { jp: 'ようやく[春|はる]が[訪|おとず]れた。', en: 'Spring has finally arrived.' },
            { jp: '[去年|きょねん]、[初|はじ]めて[京都|きょうと]を[訪|おとず]れた。', en: 'Last year I visited Kyoto for the first time.' } ] },
        { id: 'pk_haruka_22', w: '喜び', r: 'よろこび', pos: 'n.', m: 'joy, delight (喜ぶ = to be glad)',
          ex: [
            { jp: '[合格|ごうかく]の[喜|よろこ]びを[家族|かぞく]と[分|わ]かち[合|あ]った。', en: 'I shared the joy of passing with my family.' },
            { jp: '[小|ちい]さな[喜|よろこ]びを[大切|たいせつ]にしたい。', en: 'I want to treasure the small joys.' } ] },
        { id: 'pk_haruka_23', w: '旅立ち', r: 'たびだち', pos: 'n.', m: 'departure, setting off (on a new life)',
          ex: [
            { jp: '[卒業|そつぎょう]は[新|あたら]しい[旅立|たびだ]ちだ。', en: 'Graduation is a new departure.' },
            { jp: '[旅立|たびだ]ちの[日|ひ]、[母|はは]は[笑顔|えがお]で[見送|みおく]ってくれた。', en: 'On the day I set off, my mother saw me off with a smile.' } ] },
        { id: 'pk_haruka_24', w: '離れる', r: 'はなれる', pos: 'v.', m: 'to leave, to be apart, to be away from',
          ex: [
            { jp: '[大学|だいがく]に[入|はい]って[家|いえ]を[離|はな]れた。', en: 'I left home when I started university.' },
            { jp: '[駅|えき]から[少|すこ]し[離|はな]れたところに[住|す]んでいる。', en: 'I live a little way from the station.' } ] },
        { id: 'pk_haruka_25', w: '街', r: 'まち', pos: 'n.', m: 'town, city, streets',
          ex: [
            { jp: 'この[街|まち]は[夜|よる]もにぎやかだ。', en: 'This town is lively even at night.' },
            { jp: '[知|し]らない[街|まち]を[歩|ある]くのが[好|す]きだ。', en: 'I like walking around unfamiliar towns.' } ] },
        { id: 'pk_haruka_26', w: '不安', r: 'ふあん', pos: 'na-adj.', m: 'anxious, uneasy; anxiety',
          ex: [
            { jp: '[明日|あした]の[試験|しけん]が[不安|ふあん]だ。', en: "I'm anxious about tomorrow's exam." },
            { jp: '[不安|ふあん]な[気持|きも]ちを[友達|ともだち]に[話|はな]した。', en: 'I told a friend about my anxious feelings.' } ] },
        { id: 'pk_haruka_27', w: '寂しい', r: 'さみしい', pos: 'i-adj.', m: 'lonely (also read さびしい)',
          ex: [
            { jp: '[一人|ひとり]で[食|た]べるのは[寂|さみ]しい。', en: 'Eating alone is lonely.' },
            { jp: '[友達|ともだち]が[引|ひ]っ[越|こ]して、[寂|さみ]しくなった。', en: 'My friend moved away and I got lonely.' } ] },
        { id: 'pk_haruka_28', w: '日常', r: 'にちじょう', pos: 'n.', m: 'everyday life, daily routine',
          ex: [
            { jp: '[日常|にちじょう][会話|かいわ]なら[問題|もんだい]ない。', en: 'Everyday conversation is no problem.' },
            { jp: '[旅行|りょこう]から[帰|かえ]って[日常|にちじょう]に[戻|もど]った。', en: 'I came back from the trip and returned to everyday life.' } ] },
        { id: 'pk_haruka_29', w: 'こんなに', r: 'こんなに', pos: 'adv.', m: 'this much, so (much)',
          ex: [
            { jp: 'こんなに[楽|たの]しいとは[思|おも]わなかった。', en: "I didn't think it would be this fun." },
            { jp: 'こんなにたくさん[食|た]べられないよ。', en: "I can't eat this much." } ] },
        { id: 'pk_haruka_30', w: 'それだけで', r: 'それだけで', pos: 'expr.', m: 'that alone, just that (is enough)',
          ex: [
            { jp: '[君|きみ]が[笑|わら]ってくれる、それだけでいい。', en: 'You smiling for me. That alone is enough.' },
            { jp: '[元気|げんき]でいてくれたら、それだけで[十分|じゅうぶん]だ。', en: "If you're well, that alone is plenty." } ] },
        { id: 'pk_haruka_31', w: 'いられる', r: 'いられる', pos: 'v.', m: 'can be, can stay (potential of いる). そばにいられる = to be able to stay by someone\'s side',
          ex: [
            { jp: 'あなたと[一緒|いっしょ]にいられるだけで[嬉|うれ]しい。', en: "Just being able to be with you makes me happy." },
            { jp: '[来年|らいねん]も[日本|にほん]にいられるかな。', en: "I wonder if I'll be able to stay in Japan next year too." } ] },
        { id: 'pk_haruka_32', w: 'てくる', r: 'てくる', pos: 'expr.', m: '(て-form + くる) something comes toward you, or a change starts and grows: 込み上げてくる = wells up in me, 溢れ出してくる = comes pouring out',
          ex: [
            { jp: '[話|はな]しているうちに[涙|なみだ]が[出|で]てきた。', en: 'While I was talking, tears started to come.' },
            { jp: 'だんだん[寒|さむ]くなってきたね。', en: "It's gradually getting colder, isn't it." } ] },
        { id: 'pk_haruka_33', w: 'ば', r: 'ば', pos: 'expr.', m: 'if, when (ば-form: change the final -u to -e + ば). 振り返る → 振り返れば = when I look back',
          ex: [
            { jp: '[駅|えき]まで[歩|ある]けば[十分|じゅっぷん]です。', en: "If you walk to the station, it's ten minutes." },
            { jp: '[分|わ]からなければ、[聞|き]いてください。', en: "If you don't understand, please ask." } ] },
        { id: 'pk_haruka_34', w: '連れ出す', r: 'つれだす', pos: 'v.', m: 'to take someone out (with you), to lead someone out of a place (連れる = to take along + 出す = out)',
          ex: [
            { jp: '[元気|げんき]のない[友達|ともだち]を[散歩|さんぽ]に[連|つ]れ[出|だ]した。', en: 'I took my down-hearted friend out for a walk.' },
            { jp: '[週末|しゅうまつ]は[子供|こども]たちを[公園|こうえん]に[連|つ]れ[出|だ]そう。', en: "Let's take the kids out to the park this weekend." } ] },
        { id: 'pk_haruka_35', w: '寂しそう', r: 'さみしそう', pos: 'na-adj.', m: 'looks lonely, seems sad (寂しい: drop い + そう = looks ~). 寂しそうな顔 = a lonely-looking face',
          ex: [
            { jp: '[猫|ねこ]が[窓|まど]の[外|そと]を[寂|さみ]しそうに[見|み]ている。', en: 'The cat is looking out of the window, looking lonely.' },
            { jp: '[彼|かれ]は[駅|えき]で[寂|さみ]しそうな[顔|かお]をしていた。', en: 'He had a lonely look on his face at the station.' } ] },
        { id: 'pk_haruka_36', w: 'ついてる', r: 'ついてる', pos: 'expr.', m: '(付いている, casual) to be with someone, to stand by them: 私がついてるよ = I\'m right here with you. Also: to be lucky (今日はついてる = lucky day)',
          ex: [
            { jp: '[大丈夫|だいじょうぶ]、[私|わたし]がついてるから。', en: "It's okay, I'm here with you." },
            { jp: '[今日|きょう]は[本当|ほんとう]についてるな。', en: "I'm really lucky today." } ] },
      ],
    },
    {
      id: 'bloom',
      title: '咲き誇れ',
      artist: 'YOASOBI',
      source: 'YOASOBI「The Bloom」',
      createdAt: Date.UTC(2026, 10, 22, 15, 0, 0),
      words: [
        { id: 'pk_bloom_01', w: '咲く', r: 'さく', pos: 'v.', m: 'to bloom',
          ex: [
            { jp: '[桜|さくら]が[咲|さ]き[始|はじ]めた。', en: 'The cherry blossoms have started to bloom.' },
            { jp: '[庭|にわ]に[赤|あか]い[花|はな]が[咲|さ]いている。', en: 'Red flowers are blooming in the garden.' } ] },
        { id: 'pk_bloom_02', w: '咲き誇る', r: 'さきほこる', pos: 'v.', m: 'to bloom in full glory (咲く + 誇る, to be proud)',
          ex: [
            { jp: '[公園|こうえん]のバラが[咲|さ]き[誇|ほこ]っていた。', en: 'The roses in the park were in full bloom.' },
            { jp: '[桜|さくら]が[咲|さ]き[誇|ほこ]る[季節|きせつ]になった。', en: "It's the season when the cherry blossoms are at their best." } ] },
        { id: 'pk_bloom_03', w: '生きる', r: 'いきる', pos: 'v.', m: 'to live, to be alive',
          ex: [
            { jp: '[毎日|まいにち]を[大切|たいせつ]に[生|い]きたい。', en: 'I want to make the most of every day.' },
            { jp: 'この[魚|さかな]はまだ[生|い]きている。', en: 'This fish is still alive.' } ] },
        { id: 'pk_bloom_04', w: '夢中', r: 'むちゅう', pos: 'na-adj.', m: 'absorbed in, crazy about (夢中で = absorbedly)',
          ex: [
            { jp: '[弟|おとうと]はゲームに[夢中|むちゅう]だ。', en: 'My little brother is hooked on games.' },
            { jp: '[夢中|むちゅう]で[本|ほん]を[読|よ]んでいたら、[朝|あさ]になっていた。', en: 'I was so absorbed in my book that morning came.' } ] },
        { id: 'pk_bloom_05', w: '過ぎる', r: 'すぎる', pos: 'v.', m: 'to pass (time, a place); after a stem: too much (高すぎる)',
          ex: [
            { jp: '[駅|えき]を[一|ひと]つ[乗|の]り[過|す]ぎてしまった。', en: 'I rode one station too far.' },
            { jp: '[夏休|なつやす]みはあっという[間|ま]に[過|す]ぎた。', en: 'Summer vacation went by in no time.' } ] },
        { id: 'pk_bloom_06', w: '繰り返す', r: 'くりかえす', pos: 'v.', m: 'to repeat',
          ex: [
            { jp: 'もう[一度|いちど][繰|く]り[返|かえ]してください。', en: 'Please say that one more time.' },
            { jp: '[同|おな]じ[間違|まちが]いを[繰|く]り[返|かえ]さないようにしよう。', en: "Let's try not to make the same mistake again." } ] },
        { id: 'pk_bloom_07', w: '出会い', r: 'であい', pos: 'n.', m: 'meeting, encounter (出会う = to meet by chance)',
          ex: [
            { jp: '[旅|たび]の[楽|たの]しみは[新|あたら]しい[出会|であ]いだ。', en: 'The joy of travel is meeting new people.' },
            { jp: '[二人|ふたり]の[出会|であ]いは[大学|だいがく]だった。', en: 'The two of them met at university.' } ] },
        { id: 'pk_bloom_08', w: '別れ', r: 'わかれ', pos: 'n.', m: 'parting, goodbye (別れる = to part, to break up)',
          ex: [
            { jp: '[駅|えき]での[別|わか]れは[寂|さび]しかった。', en: 'Saying goodbye at the station was sad.' },
            { jp: '[出会|であ]いがあれば[別|わか]れもある。', en: 'Where there are meetings, there are partings.' } ] },
        { id: 'pk_bloom_09', w: '身支度', r: 'みじたく', pos: 'n.', m: 'getting ready (dressing, grooming)',
          ex: [
            { jp: '[急|いそ]いで[身支度|みじたく]をして[家|いえ]を[出|で]た。', en: 'I got ready in a hurry and left the house.' },
            { jp: '[朝|あさ]の[身支度|みじたく]に[三十分|さんじゅっぷん]かかる。', en: 'Getting ready in the morning takes me thirty minutes.' } ] },
        { id: 'pk_bloom_10', w: '暇', r: 'ひま', pos: 'n.', m: 'free time (also na-adj.: free, not busy)',
          ex: [
            { jp: '[今|いま]、[暇|ひま]？ちょっと[手伝|てつだ]って。', en: 'Are you free right now? Give me a hand.' },
            { jp: '[忙|いそが]しくて[休|やす]む[暇|ひま]もない。', en: "I'm so busy I don't even have time to rest." } ] },
        { id: 'pk_bloom_11', w: '朝日', r: 'あさひ', pos: 'n.', m: 'morning sun',
          ex: [
            { jp: '[窓|まど]から[朝日|あさひ]が[入|はい]ってくる。', en: 'The morning sun comes in through the window.' },
            { jp: '[山|やま]の[上|うえ]で[朝日|あさひ]を[見|み]た。', en: 'I watched the sunrise from the top of the mountain.' } ] },
        { id: 'pk_bloom_12', w: '昇る', r: 'のぼる', pos: 'v.', m: '(sun) to rise, to go up (登る = to climb a mountain)',
          ex: [
            { jp: '[太陽|たいよう]は[東|ひがし]から[昇|のぼ]る。', en: 'The sun rises in the east.' },
            { jp: '[日|ひ]が[昇|のぼ]る[前|まえ]に[出発|しゅっぱつ]しよう。', en: "Let's set off before the sun comes up." } ] },
        { id: 'pk_bloom_13', w: '願い', r: 'ねがい', pos: 'n.', m: 'wish, request (お願いします comes from this)',
          ex: [
            { jp: '[一|ひと]つだけお[願|ねが]いがあります。', en: 'I have just one favor to ask.' },
            { jp: '[流|なが]れ[星|ぼし]に[願|ねが]いをかけた。', en: 'I made a wish on a shooting star.' } ] },
        { id: 'pk_bloom_14', w: '重ねる', r: 'かさねる', pos: 'v.', m: 'to stack, to layer; to do again and again',
          ex: [
            { jp: '[皿|さら]を[重|かさ]ねて[片付|かたづ]けた。', en: 'I stacked the plates and put them away.' },
            { jp: '[練習|れんしゅう]を[重|かさ]ねて[上手|じょうず]になった。', en: 'I got good through practice after practice.' } ] },
        { id: 'pk_bloom_15', w: '恋', r: 'こい', pos: 'n.', m: 'romantic love (恋人 = boyfriend or girlfriend)',
          ex: [
            { jp: '[彼女|かのじょ]は[初|はじ]めて[恋|こい]をした。', en: 'She fell in love for the first time.' },
            { jp: '[恋|こい]の[歌|うた]が[好|す]きだ。', en: 'I like love songs.' } ] },
        { id: 'pk_bloom_16', w: '知る', r: 'しる', pos: 'v.', m: "to know (知っている = I know, 知らない = I don't know)",
          ex: [
            { jp: 'その[店|みせ]を[知|し]っていますか。', en: 'Do you know that shop?' },
            { jp: '[誰|だれ]も[本当|ほんとう]のことを[知|し]らない。', en: 'Nobody knows the truth.' } ] },
        { id: 'pk_bloom_17', w: '歩く', r: 'あるく', pos: 'v.', m: 'to walk',
          ex: [
            { jp: '[駅|えき]まで[歩|ある]いて[十分|じゅっぷん]です。', en: "It's a ten-minute walk to the station." },
            { jp: '[雨|あめ]の[中|なか]を[歩|ある]いて[帰|かえ]った。', en: 'I walked home in the rain.' } ] },
        { id: 'pk_bloom_18', w: '先', r: 'さき', pos: 'n.', m: 'ahead, beyond; first, before others',
          ex: [
            { jp: 'お[先|さき]に[失礼|しつれい]します。', en: 'Excuse me for leaving before you.' },
            { jp: 'この[先|さき]にコンビニがあります。', en: "There's a convenience store up ahead." } ] },
        { id: 'pk_bloom_19', w: '待ち受ける', r: 'まちうける', pos: 'v.', m: 'to lie in wait, to await (spoken: 待っている)',
          ex: [
            { jp: '[駅|えき]の[前|まえ]で[友達|ともだち]が[待|ま]ち[受|う]けていた。', en: 'My friend was waiting for me in front of the station.' },
            { jp: 'この[先|さき]に[何|なに]が[待|ま]ち[受|う]けているか[分|わ]からない。', en: 'Nobody knows what lies ahead.' } ] },
        { id: 'pk_bloom_20', w: '答え', r: 'こたえ', pos: 'n.', m: 'answer (答える = to answer)',
          ex: [
            { jp: '[答|こた]えが[分|わ]かったら[手|て]を[挙|あ]げてください。', en: 'Raise your hand when you know the answer.' },
            { jp: 'その[質問|しつもん]にはまだ[答|こた]えがない。', en: 'That question has no answer yet.' } ] },
        { id: 'pk_bloom_21', w: 'きっと', r: 'きっと', pos: 'adv.', m: 'surely, I bet, definitely',
          ex: [
            { jp: '[明日|あした]はきっと[晴|は]れるよ。', en: "I bet it'll be sunny tomorrow." },
            { jp: 'きっと[大丈夫|だいじょうぶ]だよ。', en: "It'll surely be fine." } ] },
        { id: 'pk_bloom_22', w: 'おかしい', r: 'おかしい', pos: 'i-adj.', m: 'strange, odd; funny (おかしな before a noun)',
          ex: [
            { jp: 'このパソコン、[何|なん]だか[様子|ようす]がおかしい。', en: 'This computer is acting kind of strange.' },
            { jp: 'それはおかしな[話|はなし]だね。', en: "That's a strange story." } ] },
        { id: 'pk_bloom_23', w: '枯れる', r: 'かれる', pos: 'v.', m: 'to wither, to die (plants)',
          ex: [
            { jp: '[水|みず]をあげなかったので、[花|はな]が[枯|か]れてしまった。', en: "I didn't water the flowers, so they died." },
            { jp: '[冬|ふゆ]になると[草|くさ]が[枯|か]れる。', en: 'The grass withers when winter comes.' } ] },
        { id: 'pk_bloom_24', w: '吹く', r: 'ふく', pos: 'v.', m: '(wind) to blow; to blow, play (a wind instrument)',
          ex: [
            { jp: '[今日|きょう]は[強|つよ]い[風|かぜ]が[吹|ふ]いている。', en: 'A strong wind is blowing today.' },
            { jp: '[彼|かれ]はトランペットを[吹|ふ]くのが[上手|じょうず]だ。', en: 'He plays the trumpet well.' } ] },
        { id: 'pk_bloom_25', w: '待つ', r: 'まつ', pos: 'v.', m: 'to wait',
          ex: [
            { jp: 'ちょっと[待|ま]って！', en: 'Wait a sec!' },
            { jp: '[三十分|さんじゅっぷん]も[待|ま]った。', en: 'I waited a whole thirty minutes.' } ] },
        { id: 'pk_bloom_26', w: 'ずっと', r: 'ずっと', pos: 'adv.', m: 'the whole time, all along; by far',
          ex: [
            { jp: '[朝|あさ]からずっと[雨|あめ]が[降|ふ]っている。', en: "It's been raining since morning." },
            { jp: 'こっちの[方|ほう]がずっと[安|やす]い。', en: 'This one is far cheaper.' } ] },
        { id: 'pk_bloom_27', w: '心', r: 'こころ', pos: 'n.', m: 'heart, mind',
          ex: [
            { jp: '[心|こころ]から[感謝|かんしゃ]しています。', en: "I'm grateful from the bottom of my heart." },
            { jp: '[彼女|かのじょ]は[心|こころ]の[優|やさ]しい[人|ひと]だ。', en: "She's a kind-hearted person." } ] },
        { id: 'pk_bloom_28', w: '弾む', r: 'はずむ', pos: 'v.', m: 'to bounce; (heart, conversation) to come alive',
          ex: [
            { jp: 'このボールはよく[弾|はず]む。', en: 'This ball bounces well.' },
            { jp: '[久|ひさ]しぶりに[会|あ]って[話|はなし]が[弾|はず]んだ。', en: "We hadn't met in ages, and the conversation flowed." } ] },
        { id: 'pk_bloom_29', w: '繋がる', r: 'つながる', pos: 'v.', m: 'to connect, to go through (a call); to lead to',
          ex: [
            { jp: '[電話|でんわ]がなかなか[繋|つな]がらない。', en: "The call just won't go through." },
            { jp: 'この[道|みち]は[駅|えき]に[繋|つな]がっている。', en: 'This road leads to the station.' } ] },
        { id: 'pk_bloom_30', w: '涙', r: 'なみだ', pos: 'n.', m: 'tears',
          ex: [
            { jp: '[映画|えいが]を[見|み]て[涙|なみだ]が[出|で]た。', en: 'The movie brought tears to my eyes.' },
            { jp: '[嬉|うれ]しくて[涙|なみだ]が[止|と]まらない。', en: "I'm so happy I can't stop crying." } ] },
        { id: 'pk_bloom_31', w: '見つける', r: 'みつける', pos: 'v.', m: 'to find',
          ex: [
            { jp: 'やっと[鍵|かぎ]を[見|み]つけた。', en: 'I finally found my key.' },
            { jp: '[駅|えき]の[近|ちか]くでいい[店|みせ]を[見|み]つけた。', en: 'I found a nice shop near the station.' } ] },
        { id: 'pk_bloom_32', w: '見逃す', r: 'みのがす', pos: 'v.', m: 'to miss (seeing), to overlook; to let slide',
          ex: [
            { jp: '[好|す]きな[番組|ばんぐみ]を[見逃|みのが]した。', en: 'I missed my favorite show.' },
            { jp: '[今回|こんかい]だけは[見逃|みのが]してください。', en: 'Please let it slide just this once.' } ] },
        { id: 'pk_bloom_33', w: '何一つ', r: 'なにひとつ', pos: 'expr.', m: '(with a negative) not a single thing',
          ex: [
            { jp: '[冷蔵庫|れいぞうこ]には[何|なに][一|ひと]つ[残|のこ]っていない。', en: "There's not a single thing left in the fridge." },
            { jp: '[昨日|きのう]のことは[何|なに][一|ひと]つ[覚|おぼ]えていない。', en: "I don't remember a thing about yesterday." } ] },
        { id: 'pk_bloom_34', w: '今すぐ', r: 'いますぐ', pos: 'adv.', m: 'right now, at once',
          ex: [
            { jp: '[今|いま]すぐ[来|き]てください。', en: 'Please come right now.' },
            { jp: '[今|いま]すぐには[決|き]められない。', en: "I can't decide right this minute." } ] },
        { id: 'pk_bloom_35', w: '真っ直ぐ', r: 'まっすぐ', pos: 'adv.', m: 'straight (also na-adj.: straight, honest); usually written まっすぐ',
          ex: [
            { jp: 'この[道|みち]を[真|ま]っ[直|す]ぐ[行|い]ってください。', en: 'Please go straight down this road.' },
            { jp: '[仕事|しごと]のあと、[真|ま]っ[直|す]ぐ[家|いえ]に[帰|かえ]った。', en: 'After work I went straight home.' } ] },
        { id: 'pk_bloom_36', w: '頬', r: 'ほお', pos: 'n.', m: 'cheek (often sung ほほ)',
          ex: [
            { jp: '[寒|さむ]さで[頬|ほお]が[赤|あか]くなった。', en: 'My cheeks turned red from the cold.' },
            { jp: '[彼女|かのじょ]の[頬|ほお]を[涙|なみだ]が[流|なが]れた。', en: 'Tears ran down her cheeks.' } ] },
        { id: 'pk_bloom_37', w: '濡れる', r: 'ぬれる', pos: 'v.', m: 'to get wet (濡らす = to make something wet)',
          ex: [
            { jp: '[傘|かさ]を[忘|わす]れて[濡|ぬ]れてしまった。', en: 'I forgot my umbrella and got soaked.' },
            { jp: '[床|ゆか]が[濡|ぬ]れているので[気|き]をつけて。', en: 'Careful, the floor is wet.' } ] },
        { id: 'pk_bloom_38', w: '雨粒', r: 'あまつぶ', pos: 'n.', m: 'raindrop (雨 becomes あま in compounds)',
          ex: [
            { jp: '[窓|まど]に[雨粒|あまつぶ]がついている。', en: 'There are raindrops on the window.' },
            { jp: '[大|おお]きな[雨粒|あまつぶ]が[落|お]ちてきた。', en: 'Big raindrops started to fall.' } ] },
        { id: 'pk_bloom_39', w: '並木', r: 'なみき', pos: 'n.', m: 'row of trees (並木道 = tree-lined avenue)',
          ex: [
            { jp: '[駅|えき]まで[桜|さくら]の[並木|なみき]が[続|つづ]いている。', en: 'A row of cherry trees runs all the way to the station.' },
            { jp: '[秋|あき]の[並木|なみき][道|みち]を[散歩|さんぽ]した。', en: 'I took a walk down a tree-lined street in autumn.' } ] },
        { id: 'pk_bloom_40', w: '続ける', r: 'つづける', pos: 'v.', m: 'to continue; after a stem: keep doing (歩き続ける)',
          ex: [
            { jp: '[日本語|にほんご]の[勉強|べんきょう]を[毎日|まいにち][続|つづ]けている。', en: 'I keep up my Japanese study every day.' },
            { jp: '[彼|かれ]は[三時間|さんじかん][歩|ある]き[続|つづ]けた。', en: 'He kept walking for three hours.' } ] },
        { id: 'pk_bloom_41', w: '気付く', r: 'きづく', pos: 'v.', m: 'to notice, to realize',
          ex: [
            { jp: '[間違|まちが]いに[気付|きづ]かなかった。', en: "I didn't notice the mistake." },
            { jp: '[財布|さいふ]がないことに[駅|えき]で[気付|きづ]いた。', en: 'I realized at the station that my wallet was gone.' } ] },
        { id: 'pk_bloom_42', w: '雨風', r: 'あめかぜ', pos: 'n.', m: 'wind and rain, the elements',
          ex: [
            { jp: '[雨風|あめかぜ]をしのげる[場所|ばしょ]を[探|さが]した。', en: 'We looked for somewhere to shelter from the wind and rain.' },
            { jp: '[今夜|こんや]は[雨風|あめかぜ]が[強|つよ]くなるそうだ。', en: 'They say the wind and rain will get stronger tonight.' } ] },
        { id: 'pk_bloom_43', w: '受ける', r: 'うける', pos: 'v.', m: 'to receive, to take (an exam, a hit)',
          ex: [
            { jp: '[明日|あした][試験|しけん]を[受|う]ける。', en: "I'm taking an exam tomorrow." },
            { jp: '[台風|たいふう]で[家|いえ]が[被害|ひがい]を[受|う]けた。', en: 'The house was damaged in the typhoon.' } ] },
        { id: 'pk_bloom_44', w: '爪先', r: 'つまさき', pos: 'n.', m: 'tiptoe, toes',
          ex: [
            { jp: '[爪先|つまさき]で[立|た]って[棚|たな]の[上|うえ]を[見|み]た。', en: 'I stood on tiptoe and looked on top of the shelf.' },
            { jp: '[靴|くつ]が[小|ちい]さくて[爪先|つまさき]が[痛|いた]い。', en: 'My shoes are small, so my toes hurt.' } ] },
        { id: 'pk_bloom_45', w: '痛み', r: 'いたみ', pos: 'n.', m: 'pain, ache',
          ex: [
            { jp: '[背中|せなか]に[痛|いた]みがあります。', en: 'I have a pain in my back.' },
            { jp: 'この[薬|くすり]を[飲|の]めば[痛|いた]みが[治|おさ]まります。', en: 'This medicine will ease the pain.' } ] },
        { id: 'pk_bloom_46', w: '確か', r: 'たしか', pos: 'na-adj.', m: 'certain, reliable; (adv.) if I remember right',
          ex: [
            { jp: '[確|たし]か、[会議|かいぎ]は[三時|さんじ]からだよね。', en: 'If I remember right, the meeting starts at three.' },
            { jp: 'それは[確|たし]かな[情報|じょうほう]ですか。', en: 'Is that information reliable?' } ] },
        { id: 'pk_bloom_47', w: '踏み出す', r: 'ふみだす', pos: 'v.', m: 'to step forward, to take the first step',
          ex: [
            { jp: '[新|あたら]しい[生活|せいかつ]への[一歩|いっぽ]を[踏|ふ]み[出|だ]した。', en: 'I took the first step into a new life.' },
            { jp: '[勇気|ゆうき]を[出|だ]して[踏|ふ]み[出|だ]そう。', en: "Let's be brave and take the first step." } ] },
        { id: 'pk_bloom_48', w: '信じる', r: 'しんじる', pos: 'v.', m: 'to believe, to trust',
          ex: [
            { jp: '[自分|じぶん]を[信|しん]じて。', en: 'Believe in yourself.' },
            { jp: 'その[話|はなし]はとても[信|しん]じられない。', en: 'I can hardly believe that story.' } ] },
        { id: 'pk_bloom_49', w: '道', r: 'みち', pos: 'n.', m: 'road, way, path',
          ex: [
            { jp: '[道|みち]に[迷|まよ]ってしまった。', en: 'I got lost.' },
            { jp: '[駅|えき]までの[道|みち]を[教|おし]えてください。', en: 'Could you tell me the way to the station?' } ] },
        { id: 'pk_bloom_50', w: '進む', r: 'すすむ', pos: 'v.', m: 'to advance, to go forward; to progress',
          ex: [
            { jp: '[前|まえ]へお[進|すす]みください。', en: 'Please move forward.' },
            { jp: '[仕事|しごと]が[順調|じゅんちょう]に[進|すす]んでいる。', en: 'Work is going smoothly.' } ] },
        { id: 'pk_bloom_51', w: '選ぶ', r: 'えらぶ', pos: 'v.', m: 'to choose',
          ex: [
            { jp: '[好|す]きな[色|いろ]を[選|えら]んでください。', en: 'Please pick the color you like.' },
            { jp: 'これは[自分|じぶん]で[選|えら]んだ[道|みち]だ。', en: 'This is the path I chose myself.' } ] },
        { id: 'pk_bloom_52', w: '空', r: 'そら', pos: 'n.', m: 'sky',
          ex: [
            { jp: '[今日|きょう]は[空|そら]がきれいだ。', en: 'The sky is beautiful today.' },
            { jp: '[急|きゅう]に[空|そら]が[暗|くら]くなってきた。', en: 'The sky suddenly got dark.' } ] },
        { id: 'pk_bloom_53', w: '目指す', r: 'めざす', pos: 'v.', m: 'to aim for, to head for',
          ex: [
            { jp: '[来年|らいねん]の[試験|しけん]で[合格|ごうかく]を[目指|めざ]している。', en: "I'm aiming to pass next year's exam." },
            { jp: '[山頂|さんちょう]を[目指|めざ]して[歩|ある]いた。', en: 'We walked on toward the summit.' } ] },
        { id: 'pk_bloom_54', w: '晴れやか', r: 'はれやか', pos: 'na-adj.', m: 'bright, radiant, cheerful (晴れ = sunny)',
          ex: [
            { jp: '[彼女|かのじょ]は[晴|は]れやかな[顔|かお]をしていた。', en: 'She had a radiant look on her face.' },
            { jp: '[試験|しけん]が[終|お]わって[晴|は]れやかな[気分|きぶん]だ。', en: 'The exam is over and I feel great.' } ] },
        { id: 'pk_bloom_55', w: '何度でも', r: 'なんどでも', pos: 'adv.', m: 'as many times as you like, again and again',
          ex: [
            { jp: '[分|わ]からなければ[何度|なんど]でも[聞|き]いてね。', en: "If you don't understand, ask as many times as you need." },
            { jp: '[好|す]きな[映画|えいが]は[何度|なんど]でも[見|み]たい。', en: 'I could watch my favorite movie again and again.' } ] },
        { id: 'pk_bloom_56', w: '惜しむ', r: 'おしむ', pos: 'v.', m: 'to regret losing, to hold dear; to spare (effort)',
          ex: [
            { jp: '[彼|かれ]は[努力|どりょく]を[惜|お]しまない。', en: 'He spares no effort.' },
            { jp: 'みんなが[彼|かれ]との[別|わか]れを[惜|お]しんだ。', en: 'Everyone was sad to say goodbye to him.' } ] },
        { id: 'pk_bloom_57', w: '仕合わせ', r: 'しあわせ', pos: 'n.', m: 'happiness, good fortune (older spelling of 幸せ)',
          ex: [
            { jp: '「[仕合|しあ]わせ」は「[幸|しあわ]せ」の[古|ふる]い[書|か]き[方|かた]だ。', en: '仕合わせ is an old way of writing 幸せ.' },
            { jp: '[祖母|そぼ]は[仕合|しあ]わせな[人生|じんせい]を[送|おく]った。', en: 'My grandmother lived a happy life.' } ] },
        { id: 'pk_bloom_58', w: '忽ち', r: 'たちまち', pos: 'adv.', m: 'instantly, in no time (usually written in kana)',
          ex: [
            { jp: '[新|しん][商品|しょうひん]は[忽|たちま]ち[売|う]り[切|き]れた。', en: 'The new product sold out in no time.' },
            { jp: '[先生|せんせい]が[来|く]ると、[教室|きょうしつ]は[忽|たちま]ち[静|しず]かになった。', en: 'When the teacher came, the classroom went quiet at once.' } ] },
        { id: 'pk_bloom_59', w: '行く末', r: 'ゆくすえ', pos: 'n.', m: 'the future, how things turn out (literary)',
          ex: [
            { jp: '[子供|こども]たちの[行|ゆ]く[末|すえ]が[心配|しんぱい]だ。', en: "I worry about how the children's futures will turn out." },
            { jp: 'この[町|まち]の[行|ゆ]く[末|すえ]を[見守|みまも]りたい。', en: "I want to watch over this town's future." } ] },
        { id: 'pk_bloom_60', w: 'いじらしい', r: 'いじらしい', pos: 'i-adj.', m: 'touchingly earnest, endearing (someone trying hard against the odds)',
          ex: [
            { jp: '[小|ちい]さな[子|こ]が[一生懸命|いっしょうけんめい][手伝|てつだ]う[姿|すがた]がいじらしい。', en: "It's touching to see a little child trying so hard to help." },
            { jp: '[泣|な]くのを[我慢|がまん]する[姿|すがた]がいじらしかった。', en: 'The way she held back her tears was heartbreaking.' } ] },
        { id: 'pk_bloom_61', w: '凛と', r: 'りんと', pos: 'adv.', m: 'dignified, crisp, standing tall',
          ex: [
            { jp: '[彼女|かのじょ]はいつも[凛|りん]としている。', en: 'She always carries herself with dignity.' },
            { jp: '[冬|ふゆ]の[朝|あさ]の[凛|りん]とした[空気|くうき]が[好|す]きだ。', en: 'I love the crisp air of a winter morning.' } ] },
        { id: 'pk_bloom_62', w: '証', r: 'あかし', pos: 'n.', m: 'proof, testament (everyday: 証拠 evidence, 証明 proof)',
          ex: [
            { jp: 'この[指輪|ゆびわ]は[二人|ふたり]の[愛|あい]の[証|あかし]だ。', en: 'This ring is a token of our love.' },
            { jp: '[手|て]のまめは[努力|どりょく]の[証|あかし]だ。', en: 'The blisters on your hands are proof of your hard work.' } ] },
        { id: 'pk_bloom_63', w: '爪弾き', r: 'つまはじき', pos: 'n.', m: 'shunning, being shut out (爪弾きにされる = to be shunned)',
          ex: [
            { jp: '[彼|かれ]はクラスで[爪弾|つまはじ]きにされていた。', en: 'He was shut out by his class.' },
            { jp: '[新|あたら]しい[人|ひと]を[爪弾|つまはじ]きにしてはいけない。', en: "You mustn't freeze out newcomers." } ] },
        { id: 'pk_bloom_64', w: '其処', r: 'そこ', pos: 'n.', m: 'there (old kanji spelling of そこ)',
          ex: [
            { jp: '[其処|そこ]に[荷物|にもつ]を[置|お]いてください。', en: 'Please put your bags there.' },
            { jp: '[其処|そこ]から[駅|えき]が[見|み]える。', en: 'You can see the station from there.' } ] },
        { id: 'pk_bloom_65', w: '何処', r: 'どこ', pos: 'n.', m: 'where (old kanji spelling of どこ)',
          ex: [
            { jp: '[何処|どこ]へ[行|い]くの？', en: 'Where are you going?' },
            { jp: '[何処|どこ]にでも[桜|さくら]が[咲|さ]いている。', en: 'There are cherry blossoms everywhere.' } ] },
        { id: 'pk_bloom_66', w: '嗚呼', r: 'ああ', pos: 'interj.', m: 'ah!, oh! (literary spelling of ああ; often mistyped 鳴呼)',
          ex: [
            { jp: '[嗚呼|ああ]、やっと[終|お]わった。', en: "Ah, it's finally over." },
            { jp: '[嗚呼|ああ]、なんて[美|うつく]しい[景色|けしき]だろう。', en: 'Oh, what beautiful scenery.' } ] },
      ],
    },
    {
      id: 'aonohako',
      title: 'アオのハコ',
      artist: 'Blue Box (anime)',
      source: 'アオのハコ',
      createdAt: Date.UTC(2026, 10, 22, 16, 0, 0),
      words: [
        { id: 'pk_ao_01', w: '付き合う', r: 'つきあう', pos: 'v.', m: 'to go out with, to date; to keep someone company (付き合って = go out with me)',
          ex: [
            { jp: '[二人|ふたり]は[去年|きょねん]から[付|つ]き[合|あ]っている。', en: 'The two of them have been going out since last year.' },
            { jp: '[買|か]い[物|もの]に[付|つ]き[合|あ]ってくれる？', en: 'Will you come shopping with me?' } ] },
        { id: 'pk_ao_02', w: 'ってこと', r: 'ってこと', pos: 'expr.', m: '"so you mean…?", "it means that…". Casual という こと, often as a question',
          ex: [
            { jp: 'つまり、[明日|あした]は[来|こ]ないってこと？', en: "So you mean you're not coming tomorrow?" },
            { jp: '[付|つ]き[合|あ]うってことでいいんだよね？', en: "So that means we're going out, right?" } ] },
        { id: 'pk_ao_03', w: 'のことが好き', r: 'のことがすき', pos: 'expr.', m: 'to like (someone). のこと = "about you", everything about the person; softer than just ～が好き',
          ex: [
            { jp: 'ずっと[前|まえ]から[君|きみ]のことが[好|す]きだった。', en: "I've liked you for a long time." },
            { jp: '[彼|かれ]のことが[好|す]きなの？', en: 'Do you like him?' } ] },
        { id: 'pk_ao_04', w: 'ふわふわ', r: 'ふわふわ', pos: 'adv.', m: 'fluffy, soft; (feeling) floaty, dreamy, on cloud nine (ふわふわする)',
          ex: [
            { jp: 'このパンケーキはふわふわだ。', en: 'This pancake is so fluffy.' },
            { jp: '[告白|こくはく]されて、[一日中|いちにちじゅう]ふわふわしていた。', en: 'After being confessed to, I was floating all day.' } ] },
        { id: 'pk_ao_05', w: '恋をする', r: 'こいをする', pos: 'expr.', m: 'to fall in love, to be in love',
          ex: [
            { jp: '[高校生|こうこうせい]のとき、[初|はじ]めて[恋|こい]をした。', en: 'I fell in love for the first time in high school.' },
            { jp: '[恋|こい]をすると、[毎日|まいにち]が[楽|たの]しくなる。', en: 'When you fall in love, every day becomes fun.' } ] },
        { id: 'pk_ao_06', w: 'うまくいく', r: 'うまくいく', pos: 'expr.', m: 'to go well, to work out (うまくいった = it worked out)',
          ex: [
            { jp: '[心配|しんぱい]しないで。きっとうまくいくよ。', en: "Don't worry. I'm sure it'll work out." },
            { jp: '[試合|しあい]はうまくいった？', en: 'Did the match go well?' } ] },
        { id: 'pk_ao_07', w: '平均', r: 'へいきん', pos: 'n.', m: 'average (平均点 = average score)',
          ex: [
            { jp: '[今回|こんかい]のテストは[平均|へいきん]より[上|うえ]だった。', en: 'I was above average on this test.' },
            { jp: '[一日|いちにち][平均|へいきん][二時間|にじかん][練習|れんしゅう]している。', en: 'I practice two hours a day on average.' } ] },
        { id: 'pk_ao_08', w: '秘密にする', r: 'ひみつにする', pos: 'expr.', m: 'to keep (something) secret (秘密 = a secret)',
          ex: [
            { jp: 'このことは[秘密|ひみつ]にするって[約束|やくそく]して。', en: 'Promise you\'ll keep this a secret.' },
            { jp: '[二人|ふたり]は[付|つ]き[合|あ]っていることを[秘密|ひみつ]にしている。', en: "They're keeping it secret that they're dating." } ] },
        { id: 'pk_ao_09', w: '内緒', r: 'ないしょ', pos: 'n.', m: 'secret, between us (casual, spoken; 内緒にしてね = keep it between us)',
          ex: [
            { jp: 'お[母|かあ]さんには[内緒|ないしょ]だよ。', en: "Don't tell Mom, it's a secret." },
            { jp: 'それは[内緒|ないしょ]。', en: "That's a secret." } ] },
        { id: 'pk_ao_10', w: '握手', r: 'あくしゅ', pos: 'n.', m: 'handshake (握手する = to shake hands)',
          ex: [
            { jp: '[試合|しあい]の[後|あと]、[相手|あいて]と[握手|あくしゅ]した。', en: 'After the match, I shook hands with my opponent.' },
            { jp: '[握手|あくしゅ]してもいいですか。', en: 'May I shake your hand?' } ] },
        { id: 'pk_ao_11', w: '出ていく', r: 'でていく', pos: 'v.', m: 'to go out, to leave (a room or home). Casual past 出てった = 出ていった',
          ex: [
            { jp: '[彼|かれ]は[何|なに]も[言|い]わずに[部屋|へや]を[出|で]ていった。', en: 'He left the room without saying anything.' },
            { jp: '[姉|あね]はもう[家|いえ]を[出|で]てった。', en: 'My older sister already left home.' } ] },
        { id: 'pk_ao_12', w: 'てしまう', r: 'てしまう', pos: 'expr.', m: '~ completely, or ~ by accident / with regret. Casual ちゃう (でしまう → じゃう): 言っちゃった = I went and said it',
          ex: [
            { jp: '[夜|よる]になると、つい[食|た]べてしまう。', en: 'At night I end up eating without meaning to.' },
            { jp: 'ごめん、[全部|ぜんぶ][飲|の]んじゃった。', en: 'Sorry, I drank it all.' } ] },
        { id: 'pk_ao_13', w: '今度から', r: 'こんどから', pos: 'expr.', m: 'from now on, starting next time',
          ex: [
            { jp: '[今度|こんど]から[気|き]をつけます。', en: "I'll be careful from now on." },
            { jp: '[今度|こんど]から[遅|おく]れるときは[連絡|れんらく]してね。', en: "From now on, let me know when you'll be late." } ] },
        { id: 'pk_ao_14', w: '今回', r: 'こんかい', pos: 'n.', m: 'this time, this occasion (the one happening now or just done)',
          ex: [
            { jp: '[今回|こんかい]は[許|ゆる]してあげる。', en: "I'll let it go this time." },
            { jp: '[今回|こんかい]の[旅行|りょこう]はとても[楽|たの]しかった。', en: 'This trip was really fun.' } ] },
        { id: 'pk_ao_15', w: '今度', r: 'こんど', pos: 'n.', m: 'next time, sometime soon (casual, vague); can also mean "this time". 今度ね = some other time',
          ex: [
            { jp: '[今度|こんど]、[一緒|いっしょ]にご[飯|はん][行|い]こうよ。', en: "Let's go eat together sometime." },
            { jp: 'また[今度|こんど]ね。', en: 'Some other time, then.' } ] },
        { id: 'pk_ao_16', w: '次', r: 'つぎ', pos: 'n.', m: 'next (in order: the next one, next time). 次は = next time / next up',
          ex: [
            { jp: '[次|つぎ]は[絶対|ぜったい]に[勝|か]つ。', en: "Next time I'll win for sure." },
            { jp: '[次|つぎ]の[駅|えき]で[降|お]りよう。', en: "Let's get off at the next station." } ] },
        { id: 'pk_ao_17', w: '次回', r: 'じかい', pos: 'n.', m: 'next time, next session (formal or scheduled: classes, episodes, meetings)',
          ex: [
            { jp: '[次回|じかい]の[授業|じゅぎょう]は[月曜日|げつようび]です。', en: 'The next class is on Monday.' },
            { jp: '[続|つづ]きは[次回|じかい]にしましょう。', en: "Let's continue next time." } ] },
        { id: 'pk_ao_18', w: '前回', r: 'ぜんかい', pos: 'n.', m: 'last time, the previous session (opposite of 次回)',
          ex: [
            { jp: '[前回|ぜんかい]の[試合|しあい]では[負|ま]けた。', en: 'I lost in the last match.' },
            { jp: '[前回|ぜんかい]より[上手|じょうず]になったね。', en: "You've gotten better than last time." } ] },
        { id: 'pk_ao_19', w: '意地悪', r: 'いじわる', pos: 'na-adj.', m: 'mean, nasty, teasing (意地悪しないで = stop being mean)',
          ex: [
            { jp: 'そんな[意地悪|いじわる]なこと[言|い]わないで。', en: "Don't say such mean things." },
            { jp: '[兄|あに]はいつも[意地悪|いじわる]をする。', en: 'My older brother is always mean to me.' } ] },
        { id: 'pk_ao_20', w: '笑う', r: 'わらう', pos: 'v.', m: 'to laugh, to smile (笑わないで = don\'t laugh)',
          ex: [
            { jp: '[彼女|かのじょ]はいつも[笑|わら]っている。', en: 'She is always smiling.' },
            { jp: '[変|へん]な[顔|かお]を[見|み]て[笑|わら]ってしまった。', en: 'I saw a funny face and burst out laughing.' } ] },
        { id: 'pk_ao_21', w: '寝る', r: 'ねる', pos: 'v.', m: 'to sleep, to go to bed (寝てもいい = is it okay to sleep?)',
          ex: [
            { jp: '[昨日|きのう]は[早|はや]く[寝|ね]た。', en: 'I went to bed early yesterday.' },
            { jp: '[毎晩|まいばん][十一時|じゅういちじ]に[寝|ね]る。', en: 'I go to bed at eleven every night.' } ] },
        { id: 'pk_ao_22', w: 'てもいい', r: 'てもいい', pos: 'expr.', m: 'it\'s okay to ~, may I ~? (て-form + もいい; でもいい after ん/ぐ/ぶ/む verbs)',
          ex: [
            { jp: '[疲|つか]れたなら、[先|さき]に[寝|ね]てもいいよ。', en: "If you're tired, it's fine to go to bed first." },
            { jp: 'ここに[座|すわ]ってもいい？', en: 'Can I sit here?' } ] },
        { id: 'pk_ao_23', w: '緊張する', r: 'きんちょうする', pos: 'v.', m: 'to be nervous, to feel tense (緊張 = nervousness)',
          ex: [
            { jp: '[試合|しあい]の[前|まえ]はいつも[緊張|きんちょう]する。', en: 'I always get nervous before a match.' },
            { jp: '[好|す]きな[人|ひと]と[話|はな]すと[緊張|きんちょう]する。', en: 'I get nervous when I talk to someone I like.' } ] },
        { id: 'pk_ao_24', w: 'なら', r: 'なら', pos: 'expr.', m: 'if (that\'s the case), if you\'re going to ~. Picks up a situation and gives advice: 緊張するなら = if you get nervous, then…',
          ex: [
            { jp: '[緊張|きんちょう]するなら、[深呼吸|しんこきゅう]してみて。', en: 'If you get nervous, try taking a deep breath.' },
            { jp: 'コンビニに[行|い]くなら、[水|みず][買|か]ってきて。', en: "If you're going to the convenience store, get me some water." } ] },
        { id: 'pk_ao_25', w: 'もしかして', r: 'もしかして', pos: 'adv.', m: '"could it be…?", "by any chance…?". Opens a guess, usually a question. ～って、もしかして…？ = is that maybe…?',
          ex: [
            { jp: 'もしかして、[田中|たなか]さんですか。', en: 'Excuse me, are you Mr. Tanaka by any chance?' },
            { jp: 'あの[人|ひと]って、もしかして[先輩|せんぱい]の[弟|おとうと]？', en: "That guy, could he be your senpai's little brother?" } ] },
        { id: 'pk_ao_26', w: 'かもしれない', r: 'かもしれない', pos: 'expr.', m: 'might, maybe (ends the sentence; casual かも). もしかして starts a guess, かもしれない ends one: もしかしたら雨かもしれない',
          ex: [
            { jp: '[明日|あした]は[雨|あめ]が[降|ふ]るかもしれない。', en: 'It might rain tomorrow.' },
            { jp: 'もう[間|ま]に[合|あ]わないかもしれない。', en: "We might not make it in time anymore." } ] },
      ],
    },
    {
      id: 'notes',
      title: 'Study notes',
      artist: 'words met along the way',
      source: 'Song study notes',
      createdAt: Date.UTC(2026, 10, 22, 12, 0, 0),
      words: [
        { id: 'pk_notes_01', w: '待ちきれない', r: 'まちきれない', pos: 'expr.', m: "can't wait (待つ + ～きれない)",
          ex: [
            { jp: '[週末|しゅうまつ]のコンサートが[待|ま]ちきれない！', en: "I can't wait for the concert this weekend!" },
            { jp: '[待|ま]ちきれなくて、[先|さき]に[食|た]べちゃった。', en: "I couldn't wait, so I ate first." } ] },
        { id: 'pk_notes_02', w: '忘れきれない', r: 'わすれきれない', pos: 'expr.', m: "can't completely forget (a trace lingers)",
          ex: [
            { jp: '[昔|むかし]の[恋|こい]がまだ[忘|わす]れきれない。', en: "I still can't fully get over an old love." },
            { jp: 'あの[日|ひ]の[景色|けしき]は[忘|わす]れきれない。', en: "I can't quite forget the scenery of that day." } ] },
        { id: 'pk_notes_03', w: '売り切れ', r: 'うりきれ', pos: 'n.', m: 'sold out',
          ex: [
            { jp: 'グッズはもう[売|う]り[切|き]れだった。', en: 'The merch was already sold out.' },
            { jp: '[人気|にんき]のパンは[昼前|ひるまえ]に[売|う]り[切|き]れになる。', en: 'The popular bread sells out before noon.' } ] },
        { id: 'pk_notes_04', w: '税込', r: 'ぜいこみ', pos: 'n.', m: 'tax included (税抜 = before tax)',
          ex: [
            { jp: 'この[値段|ねだん]は[税込|ぜいこみ]ですか。', en: 'Is this price tax included?' },
            { jp: '[税込|ぜいこみ]で[千円|せんえん]です。', en: "It's 1,000 yen including tax." } ] },
        { id: 'pk_notes_05', w: '人混み', r: 'ひとごみ', pos: 'n.', m: 'crowd, crowded place (also written 人込み)',
          ex: [
            { jp: '[人混|ひとご]みは[苦手|にがて]だ。', en: "I'm not good with crowds." },
            { jp: '[駅|えき]の[人混|ひとご]みで[友達|ともだち]を[見失|みうしな]った。', en: 'I lost sight of my friend in the station crowd.' } ] },
        { id: 'pk_notes_06', w: '落ち込む', r: 'おちこむ', pos: 'v.', m: 'to feel down, to be depressed',
          ex: [
            { jp: '[試験|しけん]に[落|お]ちて[落|お]ち[込|こ]んでいる。', en: "I failed the exam and I'm feeling down." },
            { jp: 'そんなに[落|お]ち[込|こ]まないで。', en: "Don't be so down." } ] },
        { id: 'pk_notes_07', w: '申し込む', r: 'もうしこむ', pos: 'v.', m: 'to apply, to sign up',
          ex: [
            { jp: 'チケットをネットで[申|もう]し[込|こ]んだ。', en: 'I applied for tickets online.' },
            { jp: '[日本語|にほんご]の[試験|しけん]に[申|もう]し[込|こ]むつもりだ。', en: 'I plan to sign up for the Japanese exam.' } ] },
        { id: 'pk_notes_08', w: '思い込む', r: 'おもいこむ', pos: 'v.', m: 'to be convinced (often wrongly), to assume',
          ex: [
            { jp: '[今日|きょう]は[休|やす]みだと[思|おも]い[込|こ]んでいた。', en: 'I was convinced today was a day off.' },
            { jp: '[自分|じぶん]にはできないと[思|おも]い[込|こ]まないで。', en: "Don't convince yourself that you can't do it." } ] },
        { id: 'pk_notes_09', w: '思い出す', r: 'おもいだす', pos: 'v.', m: 'to remember, to recall',
          ex: [
            { jp: '[彼|かれ]の[名前|なまえ]が[思|おも]い[出|だ]せない。', en: "I can't remember his name." },
            { jp: 'この[歌|うた]を[聞|き]くと、[夏|なつ]を[思|おも]い[出|だ]す。', en: 'When I hear this song, I remember summer.' } ] },
        { id: 'pk_notes_10', w: '青春', r: 'せいしゅん', pos: 'n.', m: 'youth, the springtime of life',
          ex: [
            { jp: '[高校|こうこう][時代|じだい]は[青春|せいしゅん]そのものだった。', en: 'High school was youth itself.' },
            { jp: '[青春|せいしゅん]は[一度|いちど]しかない。', en: "You're only young once." } ] },
        { id: 'pk_notes_11', w: '救急車', r: 'きゅうきゅうしゃ', pos: 'n.', m: 'ambulance',
          ex: [
            { jp: 'すぐに[救急車|きゅうきゅうしゃ]を[呼|よ]んでください！', en: 'Please call an ambulance right away!' },
            { jp: '[救急車|きゅうきゅうしゃ]のサイレンが[聞|き]こえる。', en: 'I can hear an ambulance siren.' } ] },
        { id: 'pk_notes_12', w: '非常口', r: 'ひじょうぐち', pos: 'n.', m: 'emergency exit',
          ex: [
            { jp: '[非常口|ひじょうぐち]はあちらです。', en: 'The emergency exit is over there.' },
            { jp: '[非常口|ひじょうぐち]の[場所|ばしょ]を[確認|かくにん]しておこう。', en: "Let's check where the emergency exit is." } ] },
        { id: 'pk_notes_13', w: '向く', r: 'むく', pos: 'v.', m: 'to face, to turn toward; (～に向いている) to be suited for',
          ex: [
            { jp: '[前|まえ]を[向|む]いて[歩|ある]こう。', en: "Let's walk looking forward." },
            { jp: '[彼|かれ]は[先生|せんせい]に[向|む]いている。', en: "He's cut out to be a teacher." } ] },
        { id: 'pk_notes_14', w: '支え合う', r: 'ささえあう', pos: 'v.', m: 'to support each other',
          ex: [
            { jp: '[家族|かぞく]で[支|ささ]え[合|あ]って[生|い]きている。', en: 'As a family we live supporting each other.' },
            { jp: '[困|こま]った[時|とき]は[支|ささ]え[合|あ]おう。', en: "When times are tough, let's support each other." } ] },
        { id: 'pk_notes_15', w: '話し合う', r: 'はなしあう', pos: 'v.', m: 'to discuss, to talk things over',
          ex: [
            { jp: '[問題|もんだい]についてみんなで[話|はな]し[合|あ]った。', en: 'We all talked the problem over.' },
            { jp: 'ちゃんと[話|はな]し[合|あ]おう。', en: "Let's talk this through properly." } ] },
        { id: 'pk_notes_16', w: '連濁', r: 'れんだく', pos: 'n.', m: 'sequential voicing (あお + そら → あおぞら)',
          ex: [
            { jp: '「[青空|あおぞら]」は[連濁|れんだく]の[例|れい]だ。', en: '「青空」 is an example of rendaku.' },
            { jp: '[連濁|れんだく]で「そら」が「ぞら」になる。', en: 'Through rendaku, そら becomes ぞら.' } ] },
        { id: 'pk_notes_17', w: '自然', r: 'しぜん', pos: 'n.', m: 'nature; natural (自然な = natural, 不自然 = unnatural, awkward; 自然に = naturally, on its own)',
          ex: [
            { jp: '[日本語|にほんご]を[自然|しぜん]に[話|はな]せるようになりたい。', en: 'I want to be able to speak Japanese naturally.' },
            { jp: '[田舎|いなか]は[自然|しぜん]が[多|おお]くて[気持|きも]ちいい。', en: "The countryside has lots of nature and feels great." } ] },
        { id: 'pk_notes_18', w: 'おいくつですか', r: 'おいくつですか', pos: 'expr.', m: 'How old are you? (polite, for adults). 何歳ですか is plainer: fine for kids, can sound blunt to an adult',
          ex: [
            { jp: '[失礼|しつれい]ですが、おいくつですか。', en: 'If you don\'t mind my asking, how old are you?' },
            { jp: 'お[子|こ]さんはおいくつですか。', en: 'How old is your child?' } ] },
        { id: 'pk_notes_19', w: '初心者', r: 'しょしんしゃ', pos: 'n.', m: 'beginner, novice (初心者マーク = the green-and-yellow new-driver sticker)',
          ex: [
            { jp: '[日本語|にほんご]はまだ[初心者|しょしんしゃ]です。', en: "I'm still a beginner at Japanese." },
            { jp: 'このクラスは[初心者|しょしんしゃ]でも[大丈夫|だいじょうぶ]ですか。', en: 'Is this class okay for beginners?' } ] },
        { id: 'pk_notes_20', w: 'べき', r: 'べき', pos: 'expr.', m: 'should, ought to (dictionary form + べき). やるべき = should do; やるべきこと = what I need to do. する → すべき (or するべき); べきじゃない = shouldn\'t',
          ex: [
            { jp: '[今日|きょう]やるべきことを[先|さき]に[終|お]わらせよう。', en: "Let's finish the things I need to do today first." },
            { jp: 'もっと[早|はや]く[言|い]うべきだった。', en: 'I should have said it sooner.' } ] },
        { id: 'pk_notes_21', w: 'した方がいい', r: 'したほうがいい', pos: 'expr.', m: "you'd better ~, it's better to ~ (past た-form + 方がいい). Friendly advice, softer than べき. Don't: ない-form + 方がいい (行かない方がいい = better not go)",
          ex: [
            { jp: '[熱|ねつ]があるなら、[病院|びょういん]に[行|い]った[方|ほう]がいいよ。', en: "If you have a fever, you'd better go to the hospital." },
            { jp: '[予約|よやく]した[方|ほう]がいいですか。', en: 'Should I make a reservation?' } ] },
        { id: 'pk_notes_22', w: 'とにかく', r: 'とにかく', pos: 'adv.', m: "anyway, in any case, at any rate; (before a verb/adj.) just, really. Brushes aside details to get to the point",
          ex: [
            { jp: '[細|こま]かいことはいいから、とにかく[行|い]ってみよう。', en: "Never mind the details, let's just go and see." },
            { jp: '[昨日|きのう]はとにかく[忙|いそが]しかった。', en: 'Yesterday was just crazy busy.' } ] },
        { id: 'pk_notes_23', w: 'とりあえず', r: 'とりあえず', pos: 'adv.', m: "for now, to start with, first of all (とりあえずビール = beer to start, please). A placeholder choice you may change later",
          ex: [
            { jp: 'とりあえず[生|なま]ビールを[二|ふた]つお[願|ねが]いします。', en: 'Two draft beers to start, please.' },
            { jp: '[分|わ]からないけど、とりあえずやってみる。', en: "I'm not sure, but I'll give it a try for now." } ] },
        { id: 'pk_notes_24', w: 'なんか', r: 'なんか', pos: 'expr.', m: "casual: something (= 何か); kind of, somehow (a soft filler). 私なんか = someone like me (humble, a bit self-deprecating)",
          ex: [
            { jp: 'お[腹|なか]すいた。なんか[食|た]べたい。', en: "I'm hungry. I want to eat something." },
            { jp: 'なんか[今日|きょう]、[変|へん]だね。', en: 'Something feels kind of off today.' } ] },
        { id: 'pk_notes_25', w: 'なんて', r: 'なんて', pos: 'expr.', m: "strong feeling. (1) What a ~! / How ~! (なんてきれい！) (2) things like ~, looking down on it (勉強なんて嫌い). 私なんて ≈ 私なんか, but stronger",
          ex: [
            { jp: 'なんてきれいな[夕日|ゆうひ]だろう！', en: 'What a beautiful sunset!' },
            { jp: '[勉強|べんきょう]なんて[大嫌|だいきら]い。', en: 'I hate stuff like studying.' } ] },
        { id: 'pk_notes_26', w: 'いい感じ', r: 'いいかんじ', pos: 'expr.', m: "good vibe, going well, looking good (いい感じだね！ = that's looking good!). Also: two people hitting it off",
          ex: [
            { jp: 'この[写真|しゃしん]、いい[感|かん]じだね！', en: 'This photo looks really nice!' },
            { jp: 'あの[二人|ふたり]、[最近|さいきん]いい[感|かん]じだよ。', en: "Those two have been hitting it off lately." } ] },
        { id: 'pk_notes_27', w: 'ところで', r: 'ところで', pos: 'conj.', m: "by the way, incidentally. Starts a new topic (not the た+ところ grammar). Softer than それより; さて is more formal",
          ex: [
            { jp: 'ところで、[週末|しゅうまつ]は[何|なに]をしていましたか。', en: 'By the way, what did you do on the weekend?' },
            { jp: 'ところで、この[近|ちか]くにいいラーメン[屋|や]ある？', en: 'By the way, is there a good ramen place around here?' } ] },
        { id: 'pk_notes_28', w: 'てみる', r: 'てみる', pos: 'expr.', m: "to try doing ~ and see how it is (て-form + みる). You really do it; tried but couldn't = ようとした. Past: てみた",
          ex: [
            { jp: 'これ、[食|た]べてみる。', en: "I'll try eating this." },
            { jp: '[駅|えき]の[人|ひと]に[聞|き]いてみる。', en: "I'll try asking the station staff." } ] },
        { id: 'pk_notes_29', w: 'てみたい', r: 'てみたい', pos: 'expr.', m: "I'd like to try ~, I want to ~ and see what it's like. Often for a first time; 行きたい is just \"I want to go\". Polite: てみたいです",
          ex: [
            { jp: '[富山|とやま]に[行|い]ってみたいです。', en: "I'd like to go to Toyama and see what it's like." },
            { jp: '[一度|いちど][着物|きもの]を[着|き]てみたい。', en: "I'd like to try wearing a kimono once." } ] },
        { id: 'pk_notes_30', w: 'てみて', r: 'てみて', pos: 'expr.', m: 'try ~!, give ~ a go (telling someone else to try it). Casual; polite: てみてください',
          ex: [
            { jp: 'このアニメ、[見|み]てみて！', en: 'Try watching this anime!' },
            { jp: 'おいしいから、[食|た]べてみて。', en: "It's good, so try some." } ] },
        { id: 'pk_notes_31', w: 'ほとんど', r: 'ほとんど', pos: 'adv.', m: 'almost all, mostly; with a negative verb: hardly, almost never. Before a noun add の: ほとんどの人 = most people',
          ex: [
            { jp: '[宿題|しゅくだい]はほとんど[終|お]わりました。', en: 'My homework is almost all done.' },
            { jp: '[朝|あさ]ご[飯|はん]はほとんど[食|た]べない。', en: 'I hardly ever eat breakfast.' } ] },
        { id: 'pk_notes_32', w: 'てさ', r: 'てさ', pos: 'expr.', m: 'I did ~ and, like, ... (て-form + さ). Keeps the listener with you mid-story. Casual, friends only; polite: 〜てですね or just 〜て',
          ex: [
            { jp: '[昨日|きのう]ラーメンを[食|た]べてさ、すごくおいしかった。', en: 'So I had ramen yesterday, and it was so good.' },
            { jp: '[電車|でんしゃ]が[遅|おく]れてさ、[大変|たいへん]だったよ。', en: 'The train was late, and, man, it was rough.' } ] },
        { id: 'pk_notes_33', w: 'あのさ', r: 'あのさ', pos: 'interj.', m: 'hey, listen; you know what (gets attention before you say something). Casual, friends only; polite: あの、すみません / あのですね',
          ex: [
            { jp: 'あのさ、[明日|あした][暇|ひま]？', en: 'Hey, are you free tomorrow?' },
            { jp: 'あのさ、ちょっと[聞|き]いてもいい？', en: 'Hey, can I ask you something?' } ] },
        { id: 'pk_notes_34', w: 'それでさ', r: 'それでさ', pos: 'conj.', m: 'and so, and then (moves your story on to the next part). Casual, friends only; polite: それで / それでですね',
          ex: [
            { jp: 'それでさ、[結局|けっきょく][行|い]かなかったんだ。', en: "And so, in the end I didn't go." },
            { jp: 'それでさ、[友達|ともだち]に[電話|でんわ]したの。', en: 'And then I called my friend.' } ] },
        { id: 'pk_notes_35', w: '着いた', r: 'ついた', pos: 'expr.', m: "I'm here, I've arrived (past of 着く; what you say or text on arrival). Place takes に: 駅に着いた. Polite: 着きました",
          ex: [
            { jp: '[今|いま]、[駅|えき]に[着|つ]いたよ。', en: 'I just got to the station.' },
            { jp: 'もうホテルに[着|つ]いた？', en: 'Did you get to the hotel yet?' } ] },
        { id: 'pk_notes_36', w: '今から', r: 'いまから', pos: 'adv.', m: "from now, (starting) right now; about to ~. これから is close but can also mean 'from now on, in the future'",
          ex: [
            { jp: '[今|いま]から[行|い]くね。', en: "I'm heading over now." },
            { jp: '[今|いま]から[晩|ばん]ご[飯|はん]を[食|た]べます。', en: "I'm about to have dinner." } ] },
        { id: 'pk_notes_37', w: 'しょうがない', r: 'しょうがない', pos: 'expr.', m: "it can't be helped, oh well. The casual everyday one, said with friends; 仕方がない means the same but is a little more formal",
          ex: [
            { jp: '[雨|あめ]だから、しょうがないね。', en: "It's raining, so oh well." },
            { jp: 'しょうがない、[次|つぎ]の[電車|でんしゃ]に[乗|の]ろう。', en: "Oh well, let's take the next train." } ] },
        { id: 'pk_notes_38', w: '仕方がない', r: 'しかたがない', pos: 'expr.', m: "it can't be helped, there's no other way (仕方 = way of doing). A little more formal than しょうがない. Often 仕方ない; polite: 仕方がありません",
          ex: [
            { jp: '[仕事|しごと]だから、[仕方|しかた]がないです。', en: "It's work, so it can't be helped." },
            { jp: '[時間|じかん]がないから、[仕方|しかた]がない。', en: "There's no time, so we have no choice." } ] },
        { id: 'pk_notes_39', w: '真面目', r: 'まじめ', pos: 'na-adj.', m: 'serious, earnest, hard-working (a person who does things properly). 真面目な人 = a serious person, 真面目に = seriously. Often written まじめ',
          ex: [
            { jp: '[彼|かれ]はとても[真面目|まじめ]な[人|ひと]です。', en: 'He is a very earnest person.' },
            { jp: '[毎日|まいにち][真面目|まじめ]に[勉強|べんきょう]しています。', en: 'I study seriously every day.' } ] },
        { id: 'pk_notes_40', w: '店内', r: 'てんない', pos: 'n.', m: 'inside the shop; at the counter: eating in (店内で = for here). Opposite: 持ち帰り (to go)',
          ex: [
            { jp: '[店内|てんない]で[食|た]べます。', en: "I'll eat in." },
            { jp: '[店内|てんない]でお[願|ねが]いします。', en: 'For here, please.' } ] },
        { id: 'pk_notes_41', w: '持ち帰り', r: 'もちかえり', pos: 'n.', m: 'takeaway, to go (持つ hold + 帰る go home). Staff say お持ち帰りですか; テイクアウト means the same. Opposite: 店内 (eating in)',
          ex: [
            { jp: '[持|も]ち[帰|かえ]りでお[願|ねが]いします。', en: 'To go, please.' },
            { jp: '[店内|てんない]ですか、お[持|も]ち[帰|かえ]りですか。', en: 'For here or to go?' } ] },
        { id: 'pk_notes_42', w: '返して', r: 'かえして', pos: 'expr.', m: 'give it back (て-form of 返す, to return a thing). Casual and direct; polite: 返してください / 返してもらえますか. Not 帰って (go home)',
          ex: [
            { jp: 'それ、わたしのだよ。[返|かえ]して！', en: "That's mine. Give it back!" },
            { jp: '[来週|らいしゅう]までに[本|ほん]を[返|かえ]してください。', en: 'Please return the book by next week.' } ] },
        { id: 'pk_notes_43', w: 'お返し', r: 'おかえし', pos: 'n.', m: 'something given back: a return gift, or the change as staff say it when handing it over (500円のお返しです). As a customer, call your change お釣り',
          ex: [
            { jp: '[五百円|ごひゃくえん]のお[返|かえ]しです。', en: "Here's your 500 yen change. (staff)" },
            { jp: 'プレゼントのお[返|かえ]しに、お[菓子|かし]をあげました。', en: 'I gave sweets in return for the present.' } ] },
        { id: 'pk_notes_44', w: 'お釣り', r: 'おつり', pos: 'n.', m: 'change (money left over when you pay). The normal word for anyone; only money, never a gift. Staff often say お返し instead. Often written おつり',
          ex: [
            { jp: 'お[釣|つ]りはいりません。', en: 'Keep the change.' },
            { jp: 'すみません、お[釣|つ]りが[違|ちが]います。', en: 'Excuse me, the change is wrong.' } ] },
        { id: 'pk_notes_45', w: 'いつの間にか', r: 'いつのまにか', pos: 'adv.', m: "before I knew it, without my noticing (間 is ま here, not あいだ). Without か, いつの間に is a surprised question: when did that happen?!",
          ex: [
            { jp: 'いつの[間|ま]にか[寝|ね]ていた。', en: 'I fell asleep before I knew it.' },
            { jp: 'いつの[間|ま]にか[外|そと]が[暗|くら]くなりました。', en: 'It got dark outside without my noticing.' } ] },
        { id: 'pk_notes_46', w: '紹介する', r: 'しょうかいする', pos: 'v. (suru)', m: "to introduce (a person); to recommend (a shop or place). Don't drop the い: しょうかい, not しょうか. 自己紹介 = introducing yourself",
          ex: [
            { jp: '[友達|ともだち]を[紹介|しょうかい]するね。', en: 'Let me introduce my friend.' },
            { jp: 'いいお[店|みせ]を[紹介|しょうかい]してください。', en: 'Please recommend a good place.' } ] },
        { id: 'pk_notes_47', w: 'どきどきする', r: 'どきどきする', pos: 'v. (suru)', m: "heart pounding, from nerves, excitement, a crush or fear. Often written ドキドキする. ワクワクする is only happy excitement; どきどき can be nervous too",
          ex: [
            { jp: '[発表|はっぴょう]の[前|まえ]は、いつもどきどきする。', en: 'My heart always pounds before a presentation.' },
            { jp: '[好|す]きな[人|ひと]と[話|はな]すと、どきどきする。', en: 'My heart races when I talk to the person I like.' } ] },
        { id: 'pk_notes_48', w: 'そろそろ', r: 'そろそろ', pos: 'adv.', m: "it's about time to ~, soon (the right moment has nearly come). そろそろ帰ります is a soft, polite way to say you're leaving",
          ex: [
            { jp: 'そろそろ[帰|かえ]りましょうか。', en: 'Shall we head home soon?' },
            { jp: 'そろそろ[電車|でんしゃ]が[来|く]るよ。', en: 'The train should be here any minute.' } ] },
      ],
    },
    {
      id: 'kaiwa',
      title: '会話練習',
      source: '会話練習',
      createdAt: Date.UTC(2026, 10, 22, 17, 0, 0),
      words: [
        { id: 'pk_kaiwa_01', w: '彗星', r: 'すいせい', pos: 'n.', m: 'comet. Look-alike: 水星 (also すいせい) = Mercury. Memory trick: 彗 means broom, like a comet\'s tail',
          ex: [
            { jp: '[夜|よる]の[空|そら]に[彗星|すいせい]が[見|み]えた。', en: 'A comet was visible in the night sky.' },
            { jp: '[彗星|すいせい]は[何年|なんねん]かに[一回|いっかい][来|く]る。', en: 'A comet comes once every few years.' } ] },
        { id: 'pk_kaiwa_02', w: '水星', r: 'すいせい', pos: 'n.', m: 'Mercury (the planet). Same sound as 彗星 (comet). 水 = water, 星 = star',
          ex: [
            { jp: '[水星|すいせい]は[太陽|たいよう]にいちばん[近|ちか]い。', en: 'Mercury is the closest planet to the sun.' },
            { jp: '[水星|すいせい]はとても[小|ちい]さい[星|ほし]です。', en: 'Mercury is a very small planet.' } ] },
        { id: 'pk_kaiwa_03', w: '一週間に', r: 'いっしゅうかんに', pos: 'expr.', m: 'per week (一週間に3回 = 3 times a week; shorter: 週に3回). For habits use ます (行きます), not ました. Don\'t mix up with 一緒に (together)',
          ex: [
            { jp: '[一週間|いっしゅうかん]に3[回|かい]くらいジムに[行|い]きます。', en: 'I go to the gym about 3 times a week.' },
            { jp: '[一週間|いっしゅうかん]に[一回|いっかい]、[日本語|にほんご]のレッスンがあります。', en: 'I have a Japanese lesson once a week.' } ] },
        { id: 'pk_kaiwa_04', w: '一緒に', r: 'いっしょに', pos: 'adv.', m: 'together (一緒に行こう = let\'s go together). Sounds a bit like 一週間に (per week)',
          ex: [
            { jp: '[友達|ともだち]と[一緒|いっしょ]に[晩|ばん]ご[飯|はん]を[食|た]べました。', en: 'I had dinner together with a friend.' },
            { jp: '[一緒|いっしょ]に[写真|しゃしん]を[撮|と]りませんか。', en: 'Shall we take a photo together?' } ] },
        { id: 'pk_kaiwa_05', w: 'くらい', r: 'くらい', pos: 'part.', m: 'about, around (amounts and times): 3回くらい = about 3 times, 10分くらい = about 10 minutes. ぐらい means the same. 〜くらいできます = I can do about ~',
          ex: [
            { jp: '[駅|えき]まで10[分|ぷん]くらいです。', en: "It's about 10 minutes to the station." },
            { jp: '[腕|うで][立|た]て[伏|ふ]せは20[回|かい]くらいできます。', en: 'I can do about 20 push-ups.' } ] },
        { id: 'pk_kaiwa_06', w: '毎日', r: 'まいにち', pos: 'n.', m: 'every day. A habit takes ます: 毎日走ります = I run every day (not 走りました)',
          ex: [
            { jp: '[毎日|まいにち][朝|あさ]ご[飯|はん]を[食|た]べます。', en: 'I eat breakfast every day.' },
            { jp: '[毎日|まいにち]30[分|ぷん]くらい[歩|ある]きます。', en: 'I walk for about 30 minutes every day.' } ] },
        { id: 'pk_kaiwa_07', w: '炒め物', r: 'いためもの', pos: 'n.', m: 'stir-fry, stir-fried dish (炒める = to stir-fry). Not 焼き物 (grilled food / pottery)',
          ex: [
            { jp: '[野菜|やさい]の[炒め物|いためもの]が[好|す]きです。', en: 'I like stir-fried vegetables.' },
            { jp: '[今日|きょう]の[晩|ばん]ご[飯|はん]は[肉|にく]の[炒め物|いためもの]です。', en: "Tonight's dinner is a meat stir-fry." } ] },
        { id: 'pk_kaiwa_08', w: '焼き物', r: 'やきもの', pos: 'n.', m: 'grilled or broiled food (焼く = to grill, bake); also pottery, ceramics. Not 炒め物 (stir-fry)',
          ex: [
            { jp: 'この[店|みせ]は[焼き物|やきもの]がおいしいです。', en: 'The grilled dishes at this restaurant are good.' },
            { jp: '[京都|きょうと]で[焼き物|やきもの]のお[皿|さら]を[買|か]いました。', en: 'I bought a ceramic plate in Kyoto.' } ] },
        { id: 'pk_kaiwa_09', w: '背中', r: 'せなか', pos: 'n.', m: 'back (of the body). Back workout = 背中のトレーニング; locals may not get バックトレーニング',
          ex: [
            { jp: '[今日|きょう]は[背中|せなか]のトレーニングをしました。', en: 'I trained my back today.' },
            { jp: '[背中|せなか]が[少|すこ]し[痛|いた]いです。', en: 'My back hurts a little.' } ] },
        { id: 'pk_kaiwa_10', w: '胸', r: 'むね', pos: 'n.', m: 'chest (胸のトレーニング = chest workout). Also heart, feelings: 胸がいっぱい = my heart is full',
          ex: [
            { jp: '[月曜日|げつようび]は[胸|むね]のトレーニングをします。', en: 'I train chest on Mondays.' },
            { jp: '[胸|むね]が[痛|いた]いので、[病院|びょういん]に[行|い]きます。', en: "My chest hurts, so I'm going to the hospital." } ] },
        { id: 'pk_kaiwa_11', w: '懸垂', r: 'けんすい', pos: 'n.', m: 'pull-up, chin-up (懸垂をする). Use this word, not プルアップ',
          ex: [
            { jp: '[懸垂|けんすい]は5[回|かい]くらいできます。', en: 'I can do about 5 pull-ups.' },
            { jp: '[公園|こうえん]で[懸垂|けんすい]をしている[人|ひと]がいた。', en: 'There was someone doing pull-ups in the park.' } ] },
        { id: 'pk_kaiwa_12', w: '筋トレ', r: 'きんとれ', pos: 'n.', m: 'strength training, working out (short for 筋肉トレーニング). 筋トレする = to work out',
          ex: [
            { jp: '[週|しゅう]に3[回|かい][筋|きん]トレをしています。', en: 'I do strength training 3 times a week.' },
            { jp: '[筋|きん]トレの[後|あと]はお[腹|なか]がすきます。', en: 'I get hungry after working out.' } ] },
        { id: 'pk_kaiwa_13', w: '筋肉ムキムキ', r: 'きんにくむきむき', pos: 'expr.', m: 'super muscly, ripped. ムキムキ alone works too: ムキムキな人 = a muscly person',
          ex: [
            { jp: 'あの[人|ひと]は[筋肉|きんにく]ムキムキですね。', en: 'That person is really ripped.' },
            { jp: 'ムキムキな[女|おんな]の[人|ひと]、どう[思|おも]いますか。', en: 'What do you think of muscly women?' } ] },
        { id: 'pk_kaiwa_14', w: 'お手伝いさん', r: 'おてつだいさん', pos: 'n.', m: 'housekeeper, domestic helper (手伝う = to help)',
          ex: [
            { jp: 'この[料理|りょうり]はお[手伝|てつだ]いさんが[作|つく]りました。', en: 'Our helper made this dish.' },
            { jp: 'お[手伝|てつだ]いさんは[毎朝|まいあさ][来|き]ます。', en: 'The housekeeper comes every morning.' } ] },
        { id: 'pk_kaiwa_15', w: '泣く', r: 'なく', pos: 'v.', m: 'to cry. 泣いてしまいました / 泣いちゃった = I ended up crying (てしまう: couldn\'t help it)',
          ex: [
            { jp: '[最後|さいご]のシーンで[泣|な]いてしまいました。', en: 'I ended up crying at the last scene.' },
            { jp: '[赤|あか]ちゃんが[泣|な]いています。', en: 'The baby is crying.' } ] },
        { id: 'pk_kaiwa_16', w: '涙が出る', r: 'なみだがでる', pos: 'expr.', m: 'tears come out, to tear up. 涙が出ました is softer than 泣きました (I cried)',
          ex: [
            { jp: '[映画|えいが]を[見|み]て、[涙|なみだ]が[出|で]ました。', en: 'I teared up watching the movie.' },
            { jp: 'うれしくて[涙|なみだ]が[出|で]た。', en: 'I was so happy I teared up.' } ] },
        { id: 'pk_kaiwa_17', w: 'そう思います', r: 'そうおもいます', pos: 'expr.', m: 'I think so, I agree. Casual: そう思う or たしかに. Not そうと思います',
          ex: [
            { jp: '「この[店|みせ]、おいしいね。」「うん、そう[思|おも]う。」', en: '"This place is good, huh." "Yeah, I think so."' },
            { jp: 'わたしもそう[思|おも]います。', en: 'I think so too.' } ] },
        { id: 'pk_kaiwa_18', w: 'かたわれ時', r: 'かたわれどき', pos: 'n.', m: 'twilight, the moment between day and night (made famous by the film 君の名は). Everyday words: 夕方, 夕暮れ',
          ex: [
            { jp: 'かたわれ[時|どき]の[空|そら]はとてもきれいです。', en: 'The twilight sky is really beautiful.' },
            { jp: 'かたわれ[時|どき]に[湖|みずうみ]を[見|み]に[行|い]きたい。', en: 'I want to go see the lake at twilight.' } ] },
        { id: 'pk_kaiwa_19', w: '元気', r: 'げんき', pos: 'na-adj.', m: 'well, energetic, in good spirits. "I feel good today" = 今日は元気です. 今日はいいです sounds like "no thanks, I\'m fine today"',
          ex: [
            { jp: '[今日|きょう]はとても[元気|げんき]です。', en: "I'm feeling great today." },
            { jp: 'お[元気|げんき]ですか。', en: 'How are you? (Are you well?)' } ] },
        { id: 'pk_kaiwa_20', w: 'いい日', r: 'いいひ', pos: 'n.', m: 'a good day. 今日はいい日でした = today was a good day',
          ex: [
            { jp: '[今日|きょう]はいい[日|ひ]でした。', en: 'Today was a good day.' },
            { jp: '[明日|あした]もいい[日|ひ]になるといいですね。', en: 'I hope tomorrow is a good day too.' } ] },
        { id: 'pk_kaiwa_21', w: 'えーと', r: 'えーと', pos: 'interj.', m: 'um, let me see (filler while you think; えっと is the same). Say it once, then go: stacking あ、えっと… sounds unsure',
          ex: [
            { jp: 'えーと、[駅|えき]はどこですか。', en: 'Um, where is the station?' },
            { jp: 'えーと、[少|すこ]し[待|ま]ってください。', en: 'Let me see, please wait a moment.' } ] },
      ],
    },
  ];

  // Merge pack words into a deck object in place. Returns how many were added.
  function applyVocabPacks(deck) {
    if (!deck || !Array.isArray(deck.words)) return 0;
    const tombs = new Set((deck.tombstones || []).map(t => t && t.id));
    const ids = new Set(deck.words.map(w => w && w.id));
    const written = new Set(deck.words.map(w => String((w && w.w) || '').trim()));
    let added = 0;
    for (const pack of VOCAB_PACKS) {
      pack.words.forEach((word, i) => {
        if (tombs.has(word.id) || ids.has(word.id) || written.has(word.w)) return;
        // Earlier words in a pack get later timestamps, so newest-first
        // sorting keeps them in pack order.
        const t = pack.createdAt - i * 1000;
        deck.words.push({
          id: word.id, w: word.w, r: word.r, pos: word.pos, m: word.m,
          ex: word.ex.map(e => ({ jp: e.jp, en: e.en })),
          source: pack.source, pack: pack.id,
          createdAt: t, updatedAt: t, aiGenerated: false,
        });
        ids.add(word.id); written.add(word.w);
        added++;
      });
    }
    if (added) deck.words.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return added;
  }

  root.VOCAB_PACKS = VOCAB_PACKS;
  root.applyVocabPacks = applyVocabPacks;
})(typeof window !== 'undefined' ? window : globalThis);
