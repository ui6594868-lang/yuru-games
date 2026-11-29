import {
  GameCatalogItem,
  GameId,
  GameRoadmapItem,
  GenreTag,
  ImprovementTask,
  PlayerCountPreset,
  RevenueLedgerEntry,
  SeoKeywordTarget,
} from '../types';
import heroBannerImg from '../assets/images/hero_party_tabletop_1795967642840.jpg';
import wordWolfImg from '../assets/images/game_word_wolf_1795967643510.jpg';
import wavelengthDialImg from '../assets/images/game_wavelength_dial_1795967643552.jpg';
import bombWordImg from '../assets/images/game_bomb_word_1795967644112.jpg';
import highLowCardsImg from '../assets/images/game_high_low_cards_1795967643738.jpg';

export const HERO_BANNER_IMAGE = heroBannerImg;

export interface PlayerCountOption {
  id: Exclude<PlayerCountPreset, 'any'>;
  shortLabel: string;
  title: string;
  tag: string;
  scene: string;
  durationHint: string;
  recommendedGameId: GameId;
  recommendedReason: string;
}

export const PLAYER_COUNT_OPTIONS: PlayerCountOption[] = [
  {
    id: '1',
    shortLabel: '1人',
    title: '1人で遊ぶ',
    tag: '暇つぶし・ソロ',
    scene: '電車の待ち時間やスキマ時間にサクッと',
    durationHint: '約2〜5分',
    recommendedGameId: 'blind-timer',
    recommendedReason: 'スタートから3秒で数字が消える緊張感！片手操作・最短2分で気軽にリトライできます。',
  },
  {
    id: '2',
    shortLabel: '2人',
    title: '2人で遊ぶ',
    tag: 'サシ・ペア',
    scene: '友達やカップルで向かい合って勝負・協力',
    durationHint: '約3〜10分',
    recommendedGameId: 'just-right-scale',
    recommendedReason: 'お題のヒントから相手の感覚を当てる価値観ゲーム。2人の会話と笑いが自然に広がります。',
  },
  {
    id: '3-4',
    shortLabel: '3〜4人',
    title: '3〜4人で遊ぶ',
    tag: '少人数パーティー',
    scene: 'ランチ・カフェ・少人数の宅飲みに',
    durationHint: '約3〜10分',
    recommendedGameId: 'word-wolf',
    recommendedReason: 'スマホ1台を回して秘密のお題を確認。少人数でも会話が濃く盛り上がる王道心理戦です。',
  },
  {
    id: '5+',
    shortLabel: '5人以上',
    title: '5人以上で遊ぶ',
    tag: '大人数・飲み会',
    scene: '飲み会・合コン・歓送迎会で一斉に盛り上がる',
    durationHint: '約3〜10分',
    recommendedGameId: 'majority-shock',
    recommendedReason: '究極の2択を全員でこっそり投票！大人数で多数派・少数派が割れると一気に場が湧きます。',
  },
];

export const GENRE_TAG_META: { id: GenreTag; label: string }[] = [
  { id: 'all', label: 'すべて' },
  { id: 'talk-psych', label: '心理戦・トーク' },
  { id: 'values-coop', label: '価値観・ひらめき' },
  { id: 'word-speed', label: 'ワード・早口' },
  { id: 'card-luck', label: 'カード・度胸試し' },
  { id: 'reflex-timer', label: 'スピード・体内時計' },
];

export function matchesPlayerCount(game: GameCatalogItem, preset: PlayerCountPreset): boolean {
  if (preset === 'any') return true;
  if (preset === '1') return game.minPlayers <= 1;
  if (preset === '2') return game.minPlayers <= 2 && game.maxPlayers >= 2;
  if (preset === '3-4') return game.minPlayers <= 4 && game.maxPlayers >= 3;
  return game.maxPlayers >= 5;
}

export const FUNNY_PLAYER_PRESETS: string[] = [
  'ぷりぷりぷりん',
  'からあげ奉行',
  '深夜のポテチ',
  '二度寝マスター',
  'もちもち大福',
  '全力ダッシュ亀',
  '謎のパリピ',
  '冷蔵庫の番人',
  'タピオカ仙人',
  '焼きそばパン長',
  '終電ギリギリ星人',
  'こたつ虫',
];

export const FUNNY_TEAM_PRESETS: string[] = [
  'ぷりぷりぷりん組',
  'からあげ組',
  'ぽてち組',
  '二度寝組',
  '大福組',
  'ダッシュ亀組',
  'パリピ組',
  'こたつ組',
];

function shufflePick(pool: string[], count: number): string[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function makeFunnyPlayerNames(count: number): string[] {
  return shufflePick(FUNNY_PLAYER_PRESETS, count);
}

export function makeFunnyTeamNames(count: number): string[] {
  return shufflePick(FUNNY_TEAM_PRESETS, count);
}

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'word-wolf',
    title: 'ワードウルフ 10min',
    subtitle: '会話に紛れた少数派を炙り出す正体隠匿トーク',
    durationLabel: '約5〜8分',
    playersLabel: '3〜8人',
    minPlayers: 3,
    maxPlayers: 8,
    genreLabel: '心理戦・トーク',
    genreTag: 'talk-psych',
    soloFriendly: false,
    partyFriendly: true,
    categories: ['all', 'party', 'talk'],
    imagePath: wordWolfImg,
    description:
      'スマホ1台を順番に回して秘密のお題をチェック。たった1人だけ違うお題を持つ「ウルフ」を3分の雑談で見破ろう。',
    monetizationHook: '飲み会・学校向け追加お題パック＆リザルト画面バナー高CTR枠',
  },
  {
    id: 'just-right-scale',
    title: 'ちょうどいいライン！',
    subtitle: '感覚のズレが笑いを生む0〜100シンクロゲーム',
    durationLabel: '約5〜10分',
    playersLabel: '1〜8人',
    minPlayers: 1,
    maxPlayers: 8,
    genreLabel: '価値観・ひらめき',
    genreTag: 'values-coop',
    soloFriendly: true,
    partyFriendly: true,
    categories: ['all', 'solo-ok', 'party', 'talk'],
    imagePath: wavelengthDialImg,
    description:
      '出題者が決めた「絶妙なヒント」から、0〜100のメモリ上の正解位置を全員で予想。1人用テレパシーモードも搭載。',
    monetizationHook: 'ブランド・グルメコラボお題（例：コンビニ商品格付け）に最適',
  },
  {
    id: 'bomb-word',
    title: 'カタカナ＆NG禁止！ボムワード',
    subtitle: '60秒以内にNGワードを避けてお題を伝え切れ',
    durationLabel: '約4〜8分',
    playersLabel: '2〜8人',
    minPlayers: 2,
    maxPlayers: 8,
    genreLabel: 'ワード・早口',
    genreTag: 'word-speed',
    soloFriendly: false,
    partyFriendly: true,
    categories: ['all', 'party', 'talk'],
    imagePath: bombWordImg,
    description:
      '「電話」「画面」「アプリ」を使わずにスマホを説明できる？カウントダウンの緊張感で初対面でも一気に盛り上がる。',
    monetizationHook: '連続ラウンド周回率が高くインプレッション単価が伸びやすい設計',
  },
  {
    id: 'high-low-party',
    title: 'ハイ＆ロー・チキンレース',
    subtitle: '次のトランプは上か下か。欲張ると全没収！',
    durationLabel: '約3〜7分',
    playersLabel: '1〜8人',
    minPlayers: 1,
    maxPlayers: 8,
    genreLabel: 'カード・度胸試し',
    genreTag: 'card-luck',
    soloFriendly: true,
    partyFriendly: true,
    categories: ['all', 'solo-ok', 'party', 'card'],
    imagePath: highLowCardsImg,
    description:
      '52枚のカードから次に出る数字がHighかLowかを予想。連続成功でポイント倍増、外せばゼロ。1人で暇つぶしハイスコア挑戦も可。',
    monetizationHook: '1人暇つぶし検索からの直帰率を下げ、平均滞在時間を底上げ',
  },
  {
    id: 'majority-shock',
    title: 'マジョリティ・ショック！',
    subtitle: '究極の2択で多数派に入れ！少数派は即アウト',
    durationLabel: '約5分',
    playersLabel: '3〜10人',
    minPlayers: 3,
    maxPlayers: 10,
    genreLabel: '心理戦・トーク',
    genreTag: 'talk-psych',
    soloFriendly: false,
    partyFriendly: true,
    categories: ['all', 'party', 'talk'],
    imagePath: '',
    description:
      '「一生夏 vs 一生冬」など究極の2択にスマホを回して秘密投票。全員の多数派に入ればセーフ、少数派になった人にポイント（または罰ゲーム）！',
    monetizationHook: '飲み会・新歓のアイスブレイク定番としてSNSシェア率が高い',
  },
  {
    id: 'blind-timer',
    title: '10秒ストップ！体内時計',
    subtitle: '目隠しタイマーを10.00秒ジャストで止めろ',
    durationLabel: '約2〜5分',
    playersLabel: '1〜8人',
    minPlayers: 1,
    maxPlayers: 8,
    genreLabel: 'スピード・体内時計',
    genreTag: 'reflex-timer',
    soloFriendly: true,
    partyFriendly: true,
    categories: ['all', 'solo-ok', 'party', 'card'],
    imagePath: '',
    description:
      'スタートから3秒で数字が消える！自分の体内時計だけを頼りに目標タイム（10.00秒など）でストップ。1人の暇つぶしにも飲み会の罰ゲーム決めにも最適。',
    monetizationHook: '1プレイ2〜3分でリトライ率が高く、広告インプレッション量産に最適',
  },
];

export interface MajorityDilemma {
  question: string;
  optionA: string;
  optionB: string;
}

export const MAJORITY_DILEMMAS: MajorityDilemma[] = [
  { question: '一生どちらかしか選べないなら？', optionA: '一生ずーっと真夏 (35℃)', optionB: '一生ずーっと真冬 (0℃)' },
  { question: '1つだけ超能力をもらえるなら？', optionA: '透明人間になれる', optionB: '空を自由に飛べる' },
  { question: '今の職場・学校で選ぶなら？', optionA: '週休3日だけど給料そのまま', optionB: '週休2日だけど給料1.5倍' },
  { question: '究極の贅沢！どちらか1年無料なら？', optionA: '全国のコンビニ全品無料', optionB: '全国のタクシー乗り放題' },
  { question: '旅行に行くならどっち派？', optionA: '分刻みで予定ぎっしり旅', optionB: 'ノープランで気まま旅' },
  { question: 'ラーメン屋で絶対に外せないのは？', optionA: '濃厚こってり豚骨系', optionB: 'あっさり醤油・塩系' },
  { question: '恋人・友達に求めるなら？', optionA: '遅刻するけどめちゃくちゃ面白い', optionB: '時間厳守だけど超真面目' },
  { question: '1億円もらえるが条件付き。選ぶなら？', optionA: '一生スマホ禁止で1億円', optionB: '条件なしで100万円' },
  { question: 'タイムマシンで1回だけ行けるなら？', optionA: '10年前の自分アドバイス', optionB: '100年後の世界を見学' },
  { question: 'カラオケで最初に盛り上げるなら？', optionA: '平成の名曲ヒットメドレー', optionB: '最新の流行トレンド曲' },
  { question: 'スマホの充電、耐えられる限界は？', optionA: '残量20%切るとソワソワする', optionB: '残量5%でも余裕で粘る' },
  { question: '無人島に1つだけ持っていくなら？', optionA: 'サバイバルナイフ', optionB: '万能ライター（火起こし）' },
];

export interface WordWolfPair {
  category: 'グルメ' | '日常' | '恋バナ・学校' | 'エンタメ';
  majority: string;
  wolf: string;
  hint: string;
}

export const WORD_WOLF_PAIRS: WordWolfPair[] = [
  { category: 'グルメ', majority: 'ラーメン', wolf: 'うどん', hint: '麺の太さやスープのジャンルを語ろう' },
  { category: 'グルメ', majority: '焼肉', wolf: 'しゃぶしゃぶ', hint: '好きな部位やタレの話をしてみよう' },
  { category: 'グルメ', majority: 'コーヒー', wolf: '紅茶', hint: '飲む時間帯やカスタマイズについて話そう' },
  { category: 'グルメ', majority: 'たこ焼き', wolf: 'お好み焼き', hint: 'トッピングや食べるシチュエーションは？' },
  { category: 'グルメ', majority: 'マクドナルド', wolf: 'モスバーガー', hint: 'お気に入りのサイドメニューを話そう' },
  { category: 'グルメ', majority: 'カレーライス', wolf: 'ハヤシライス', hint: '具材や辛さの好みを語ろう' },
  { category: '日常', majority: 'LINE', wolf: 'Instagram', hint: '毎日開く頻度や使い方を話してみよう' },
  { category: '日常', majority: '新幹線', wolf: '飛行機', hint: '乗る前の準備や移動中の過ごし方は？' },
  { category: '日常', majority: 'サウナ', wolf: '岩盤浴', hint: '終わった後のドリンクや服装について語ろう' },
  { category: '日常', majority: 'コンビニ', wolf: 'スーパー', hint: 'つい買ってしまうものを挙げよう' },
  { category: '日常', majority: '洗濯機', wolf: '食洗機', hint: 'ないと困る度合いや使う頻度は？' },
  { category: '日常', majority: '犬', wolf: '猫', hint: '一緒に暮らすとしたら大変なことは？' },
  { category: '恋バナ・学校', majority: '文化祭', wolf: '体育祭', hint: '一番思い出に残っている準備や本番は？' },
  { category: '恋バナ・学校', majority: '初恋', wolf: '失恋', hint: '思い出すとどんな気持ちになる？' },
  { category: '恋バナ・学校', majority: '水族館デート', wolf: '遊園地デート', hint: '服装や待ち時間の過ごし方を語ろう' },
  { category: '恋バナ・学校', majority: '夏休み', wolf: '冬休み', hint: '宿題やイベントの思い出は？' },
  { category: 'エンタメ', majority: '東京ディズニーランド', wolf: 'USJ', hint: '絶対に外せない楽しみ方を話そう' },
  { category: 'エンタメ', majority: 'YouTube', wolf: 'TikTok', hint: 'ついつい見てしまう時間帯やジャンルは？' },
  { category: 'エンタメ', majority: 'カラオケ', wolf: 'ボウリング', hint: '何人くらいで行くのが一番楽しい？' },
  { category: 'エンタメ', majority: 'Switch', wolf: 'PS5', hint: '友達と遊ぶならどんなジャンルのソフト？' },
];

export interface ScaleTheme {
  left: string;
  right: string;
  category: string;
  sampleClue: string;
  sampleValue: number;
}

export const SCALE_THEMES: ScaleTheme[] = [
  { left: '安い', right: '高い', category: '金銭感覚', sampleClue: 'コンビニのちょっと良いスイーツ', sampleValue: 38 },
  { left: '朝っぽい', right: '夜っぽい', category: '時間帯', sampleClue: 'ジャズが流れるカフェ', sampleValue: 74 },
  { left: 'すぐ忘れる', right: '一生忘れない', category: '記憶', sampleClue: '小学生のときの自由研究のテーマ', sampleValue: 42 },
  { left: '弱い', right: '最強', category: '強さ', sampleClue: '本気を出した大型犬', sampleValue: 72 },
  { left: '地味', right: '派手', category: '見た目', sampleClue: '文化祭のステージ衣装', sampleValue: 76 },
  { left: '初心者向け', right: 'ガチ勢向け', category: '難易度', sampleClue: 'キャンプで薪から火を起こす', sampleValue: 68 },
  { left: '落ち着く', right: 'テンション上がる', category: '感情', sampleClue: '金曜日の夜20時', sampleValue: 86 },
  { left: '体に悪い', right: '体に良い', category: '健康', sampleClue: '夜中に食べる具だくさん味噌汁', sampleValue: 64 },
  { left: '日常的', right: '非日常', category: '体験', sampleClue: '少し遠出して日帰り温泉', sampleValue: 58 },
  { left: '無口', right: 'おしゃべり', category: 'キャラ', sampleClue: '美容室の気さくな担当さん', sampleValue: 72 },
  { left: '寒い', right: '暑い', category: '温度', sampleClue: '春先のちょっと風が冷たい日', sampleValue: 34 },
  { left: 'インドア', right: 'アウトドア', category: '趣味', sampleClue: '大型ショッピングモールで散歩', sampleValue: 46 },
  { left: '重たい', right: '軽い', category: '重量・ノリ', sampleClue: '友達からの「今日暇？」のLINE', sampleValue: 82 },
  { left: 'すぐ終わる', right: '果てしない', category: '時間感覚', sampleClue: '歯医者の定期検診', sampleValue: 36 },
  { left: 'ありきたり', right: 'クセが強い', category: '個性', sampleClue: 'パクチー山盛りのラーメン', sampleValue: 78 },
  { left: '昔っぽい', right: '未来的', category: '時代', sampleClue: 'QRコード決済で屋台払い', sampleValue: 62 },
];

export interface BombWordCard {
  category: 'グルメ・日用品' | 'IT・SNS' | 'エンタメ・遊び';
  target: string;
  ngWords: [string, string, string];
}

export const BOMB_WORD_CARDS: BombWordCard[] = [
  { category: 'IT・SNS', target: 'スマートフォン', ngWords: ['電話', '画面', 'アプリ'] },
  { category: 'IT・SNS', target: 'YouTube', ngWords: ['動画', 'チャンネル', '再生'] },
  { category: 'IT・SNS', target: 'Wi-Fi', ngWords: ['電波', 'ネット', '無線'] },
  { category: 'IT・SNS', target: 'QRコード', ngWords: ['読み取り', 'カメラ', '四角'] },
  { category: 'IT・SNS', target: 'スクリーンショット', ngWords: ['写真', '保存', '画面'] },
  { category: 'IT・SNS', target: 'リモートワーク', ngWords: ['会社', '自宅', 'パソコン'] },
  { category: 'IT・SNS', target: 'キャッシュレス', ngWords: ['お金', 'カード', '支払い'] },
  { category: 'IT・SNS', target: 'AI', ngWords: ['人工', 'チャット', 'ロボット'] },
  { category: 'グルメ・日用品', target: 'タピオカ', ngWords: ['もちもち', 'ミルクティー', 'ストロー'] },
  { category: 'グルメ・日用品', target: '回転寿司', ngWords: ['魚', '皿', '回る'] },
  { category: 'グルメ・日用品', target: 'コンビニのおでん', ngWords: ['冬', '大根', 'だし'] },
  { category: 'グルメ・日用品', target: '傘', ngWords: ['雨', '濡れる', 'さす'] },
  { category: 'グルメ・日用品', target: '目覚まし時計', ngWords: ['朝', '音', '起きる'] },
  { category: 'グルメ・日用品', target: '自動販売機', ngWords: ['飲み物', '小銭', 'ボタン'] },
  { category: 'グルメ・日用品', target: 'ホットプレート', ngWords: ['焼く', '焼肉', 'テーブル'] },
  { category: 'グルメ・日用品', target: '冷蔵庫', ngWords: ['冷やす', '氷', '扉'] },
  { category: 'エンタメ・遊び', target: 'カラオケ', ngWords: ['歌', 'マイク', '部屋'] },
  { category: 'エンタメ・遊び', target: '人狼ゲーム', ngWords: ['嘘', '夜', '村人'] },
  { category: 'エンタメ・遊び', target: '花火大会', ngWords: ['夏', '空', '音'] },
  { category: 'エンタメ・遊び', target: 'ボウリング', ngWords: ['ピン', '球', 'ストライク'] },
  { category: 'エンタメ・遊び', target: 'サウナ', ngWords: ['熱い', '水風呂', '汗'] },
  { category: 'エンタメ・遊び', target: 'ジェットコースター', ngWords: ['遊園地', '速い', '叫ぶ'] },
  { category: 'エンタメ・遊び', target: 'ガチャガチャ', ngWords: ['カプセル', '回す', 'おもちゃ'] },
  { category: 'エンタメ・遊び', target: 'トランプ', ngWords: ['カード', '数字', 'ババ抜き'] },
];

export const INITIAL_SEO_KEYWORDS: SeoKeywordTarget[] = [
  {
    id: 'kw-1',
    keyword: '暇つぶし ゲーム ブラウザ',
    intent: '暇系',
    monthlyVolume: 49500,
    difficulty: '高',
    currentRank: 0,
    targetRank: 5,
    landingPage: '/?filter=solo-ok',
    optimized: true,
  },
  {
    id: 'kw-2',
    keyword: 'パーティーゲーム 10分 無料',
    intent: 'パーティー系',
    monthlyVolume: 14800,
    difficulty: '中',
    currentRank: 0,
    targetRank: 1,
    landingPage: '/?filter=party',
    optimized: true,
  },
  {
    id: 'kw-3',
    keyword: '飲み会 ゲーム アプリ不要',
    intent: 'パーティー系',
    monthlyVolume: 22200,
    difficulty: '中',
    currentRank: 0,
    targetRank: 3,
    landingPage: '/games/word-wolf',
    optimized: true,
  },
  {
    id: 'kw-4',
    keyword: 'ワードウルフ web ブラウザ',
    intent: 'パーティー系',
    monthlyVolume: 33100,
    difficulty: '高',
    currentRank: 0,
    targetRank: 4,
    landingPage: '/games/word-wolf',
    optimized: false,
  },
  {
    id: 'kw-5',
    keyword: '2人 暇つぶし ゲーム スマホ1台',
    intent: '人数・シーン別',
    monthlyVolume: 18100,
    difficulty: '低',
    currentRank: 0,
    targetRank: 2,
    landingPage: '/games/just-right-scale',
    optimized: true,
  },
  {
    id: 'kw-6',
    keyword: '待ち時間 5分 ゲーム インストール不要',
    intent: '暇系',
    monthlyVolume: 9900,
    difficulty: '低',
    currentRank: 0,
    targetRank: 1,
    landingPage: '/games/high-low-party',
    optimized: false,
  },
];

export const INITIAL_IMPROVEMENT_TASKS: ImprovementTask[] = [
  {
    id: 'task-1',
    area: 'SEO・集客',
    title: 'タイトル・JSON-LD構造化データに「10分」「アプリ不要」「暇つぶし」を最適化',
    impact: '大',
    status: '実装済み',
  },
  {
    id: 'task-2',
    area: 'ゲーム体験',
    title: '1人検索（「暇」）の離脱防止にハイ＆ローとちょうどいいラインをソロ対応化',
    impact: '大',
    status: '実装済み',
  },
  {
    id: 'task-3',
    area: 'SNS拡散',
    title: 'リザルト画面に「勝敗カードテキストコピー（LINE/X共有用）」を設置',
    impact: '大',
    status: '検証中',
  },
  {
    id: 'task-4',
    area: '収益化',
    title: 'ゲーム終了後リザルト画面のネイティブ協賛バナー（誤タップ防止設計）導入',
    impact: '中',
    status: '実装済み',
  },
  {
    id: 'task-5',
    area: 'SEO・集客',
    title: 'シーン別ランディング（「電車の10分」「合コン・宅飲み」「Zoom飲み」）の増設',
    impact: '中',
    status: '未着手',
  },
];

export const INITIAL_LEDGER_ENTRIES: RevenueLedgerEntry[] = [];

export const INITIAL_ROADMAP: GameRoadmapItem[] = [
  {
    id: 'rm-1',
    title: 'ワードウルフ 10min',
    concept: 'スマホ1台回し見で即スタートできる定番正体隠匿トーク',
    duration: '5〜8分',
    players: '3〜8人',
    viralHook: '「誰がウルフだったか」の結果テキストをLINEグループへ即シェア',
    status: '公開中',
  },
  {
    id: 'rm-2',
    title: 'ちょうどいいライン！',
    concept: '0〜100の感覚を言葉のヒントで合わせる価値観シンクロゲーム',
    duration: '5〜10分',
    players: '1〜8人',
    viralHook: '価値観のズレが面白スクショになりXでバズりやすい',
    status: '公開中',
  },
  {
    id: 'rm-3',
    title: 'カタカナ＆NG禁止！ボムワード',
    concept: '60秒タイマー付きでNGワードを避けながら早口解説',
    duration: '4〜8分',
    players: '1〜8人',
    viralHook: '配信・通話・宅飲みのどれでもテンポ良く盛り上がる',
    status: '公開中',
  },
  {
    id: 'rm-4',
    title: 'ハイ＆ロー・チキンレース',
    concept: '1人でもみんなでも遊べる52枚トランプの度胸試し',
    duration: '3〜7分',
    players: '1〜6人',
    viralHook: '「暇」検索の1人客を逃さず、連続記録でSNS自慢を促進',
    status: '公開中',
  },
  {
    id: 'rm-5',
    title: 'マジョリティ・ショック！',
    concept: '究極の2択を全員で選び、少数派になるとショック',
    duration: '5分',
    players: '3〜10人',
    viralHook: '合コン・新歓・社員懇親会のアイスブレイク定番化',
    status: '公開中',
  },
  {
    id: 'rm-6',
    title: '10秒ストップ！体内時計',
    concept: '3秒で数字が消える目隠しタイマーで10.00秒ジャストを狙う',
    duration: '2〜5分',
    players: '1〜8人',
    viralHook: '「暇」「罰ゲーム」どちらの検索意図でも1分以内に遊ばれる',
    status: '公開中',
  },
  {
    id: 'rm-7',
    title: '水平思考ウミガメ10分チャレンジ',
    concept: '出題者のYes/Noヒントで不可解な謎を10分で解く',
    duration: '8〜10分',
    players: '1〜6人',
    viralHook: '「暇つぶし ミステリー」検索からの新規流入柱',
    status: '開発中',
  },
];
