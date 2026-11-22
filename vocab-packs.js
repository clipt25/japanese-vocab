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
