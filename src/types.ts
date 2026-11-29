export type PortalSection = 'games' | 'admin' | 'legal';

export type AdminTab = 'revenue' | 'seo' | 'roadmap';

export interface AdConfig {
  publisherId: string; // e.g. ca-pub-1234567890123456
  lobbySlotId: string;
  resultSlotId: string;
  affiliateUrl: string;
  affiliateTitle: string;
  operatorName: string;
  contactEmail: string;
  customDomain: string;
}

export type GameId =
  | 'word-wolf'
  | 'just-right-scale'
  | 'bomb-word'
  | 'high-low-party'
  | 'majority-shock'
  | 'blind-timer';

export type GameCategoryFilter = 'all' | 'solo-ok' | 'party' | 'talk' | 'card';

export type PlayerCountPreset = '1' | '2' | '3-4' | '5+' | 'any';

export type GenreTag =
  | 'all'
  | 'talk-psych'
  | 'values-coop'
  | 'word-speed'
  | 'card-luck'
  | 'reflex-timer';

export interface GameCatalogItem {
  id: GameId;
  title: string;
  subtitle: string;
  durationLabel: string;
  playersLabel: string;
  minPlayers: number;
  maxPlayers: number;
  genreLabel: string;
  genreTag: Exclude<GenreTag, 'all'>;
  soloFriendly: boolean;
  partyFriendly: boolean;
  categories: GameCategoryFilter[];
  imagePath: string;
  description: string;
  monetizationHook: string;
}

export interface GamePlayStats {
  plays: number;
  completions: number;
  totalMinutes: number;
  adImpressions: number;
  adClicks: number;
}

export interface MonetizationSlots {
  lobbyNativeSponsor: boolean;
  resultBanner: boolean;
  premiumThemeUpsell: boolean;
  tipJarFooter: boolean;
}

export interface RevenueLedgerEntry {
  id: string;
  date: string;
  category: 'アドセンス広告' | '企業タイアップ' | 'アフィリエイト' | '有料お題パック' | 'サーバー・ドメイン費';
  title: string;
  amount: number; // positive = income, negative = expense
  status: '確定' | '見込み';
}

export interface SeoKeywordTarget {
  id: string;
  keyword: string;
  intent: '暇系' | 'パーティー系' | '人数・シーン別';
  monthlyVolume: number;
  difficulty: '低' | '中' | '高';
  currentRank: number;
  targetRank: number;
  landingPage: string;
  optimized: boolean;
}

export interface ImprovementTask {
  id: string;
  area: 'SEO・集客' | 'ゲーム体験' | '収益化' | 'SNS拡散';
  title: string;
  impact: '大' | '中' | '小';
  status: '未着手' | '検証中' | '実装済み';
}

export interface GameRoadmapItem {
  id: string;
  title: string;
  concept: string;
  duration: string;
  players: string;
  viralHook: string;
  status: '公開中' | '開発中' | '企画案';
}
