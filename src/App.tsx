/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  GAME_CATALOG,
  INITIAL_IMPROVEMENT_TASKS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_ROADMAP,
  INITIAL_SEO_KEYWORDS,
} from './data/portalData';
import {
  AdConfig,
  GameCategoryFilter,
  GameId,
  GamePlayStats,
  GameRoadmapItem,
  ImprovementTask,
  MonetizationSlots,
  PortalSection,
  RevenueLedgerEntry,
  SeoKeywordTarget,
} from './types';
import { soundEngine } from './utils/sound';
import { AdConfigProvider, DEFAULT_AD_CONFIG } from './context/AdConfigContext';
import { TopBar, TopNavTarget } from './components/TopBar';
import { PortalHome } from './components/PortalHome';
import { OpsAdminShell } from './components/OpsAdminShell';
import { LegalPagesView, LegalTab } from './components/LegalPagesView';
import { WordWolfGame } from './components/games/WordWolfGame';
import { JustRightScaleGame } from './components/games/JustRightScaleGame';
import { BombWordGame } from './components/games/BombWordGame';
import { HighLowPartyGame } from './components/games/HighLowPartyGame';
import { MajorityShockGame } from './components/games/MajorityShockGame';
import { BlindTimerGame } from './components/games/BlindTimerGame';

const STORAGE_KEY = 'juppon_portal_state_v2';

const DEFAULT_PLAY_STATS: Record<GameId, GamePlayStats> = {
  'word-wolf': { plays: 1842, completions: 1620, totalMinutes: 11200, adImpressions: 1590, adClicks: 46 },
  'just-right-scale': { plays: 1290, completions: 1110, totalMinutes: 8900, adImpressions: 1095, adClicks: 31 },
  'bomb-word': { plays: 1105, completions: 960, totalMinutes: 5800, adImpressions: 940, adClicks: 24 },
  'high-low-party': { plays: 2140, completions: 1980, totalMinutes: 9100, adImpressions: 1910, adClicks: 52 },
  'majority-shock': { plays: 980, completions: 895, totalMinutes: 4300, adImpressions: 860, adClicks: 28 },
  'blind-timer': { plays: 1650, completions: 1590, totalMinutes: 4800, adImpressions: 1480, adClicks: 39 },
};

const DEFAULT_SLOTS: MonetizationSlots = {
  lobbyNativeSponsor: true,
  resultBanner: true,
  premiumThemeUpsell: false,
  tipJarFooter: true,
};

interface PersistedState {
  playStats: Record<GameId, GamePlayStats>;
  monetizationSlots: MonetizationSlots;
  ledgerEntries: RevenueLedgerEntry[];
  seoKeywords: SeoKeywordTarget[];
  improvementTasks: ImprovementTask[];
  roadmapItems: GameRoadmapItem[];
  adConfig: AdConfig;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        playStats: { ...DEFAULT_PLAY_STATS, ...(parsed.playStats || {}) },
        monetizationSlots: parsed.monetizationSlots || DEFAULT_SLOTS,
        ledgerEntries: parsed.ledgerEntries || INITIAL_LEDGER_ENTRIES,
        seoKeywords: parsed.seoKeywords || INITIAL_SEO_KEYWORDS,
        improvementTasks: parsed.improvementTasks || INITIAL_IMPROVEMENT_TASKS,
        roadmapItems: parsed.roadmapItems || INITIAL_ROADMAP,
        adConfig: { ...DEFAULT_AD_CONFIG, ...(parsed.adConfig || {}) },
      };
    }
  } catch {
    // Fallback to defaults if storage unavailable
  }
  return {
    playStats: DEFAULT_PLAY_STATS,
    monetizationSlots: DEFAULT_SLOTS,
    ledgerEntries: INITIAL_LEDGER_ENTRIES,
    seoKeywords: INITIAL_SEO_KEYWORDS,
    improvementTasks: INITIAL_IMPROVEMENT_TASKS,
    roadmapItems: INITIAL_ROADMAP,
    adConfig: DEFAULT_AD_CONFIG,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [activeSection, setActiveSection] = useState<PortalSection>('games');
  const [legalTab, setLegalTab] = useState<LegalTab>('privacy');
  const [activeNavTarget, setActiveNavTarget] = useState<TopNavTarget>('all');
  const [catalogFilter, setCatalogFilter] = useState<GameCategoryFilter>('all');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [muted, setMuted] = useState(false);
  const [tipNotice, setTipNotice] = useState(false);

  const [playStats, setPlayStats] = useState<Record<GameId, GamePlayStats>>(initial.playStats);
  const [monetizationSlots, setMonetizationSlots] = useState<MonetizationSlots>(initial.monetizationSlots);
  const [ledgerEntries, setLedgerEntries] = useState<RevenueLedgerEntry[]>(initial.ledgerEntries);
  const [seoKeywords, setSeoKeywords] = useState<SeoKeywordTarget[]>(initial.seoKeywords);
  const [improvementTasks, setImprovementTasks] = useState<ImprovementTask[]>(initial.improvementTasks);
  const [roadmapItems, setRoadmapItems] = useState<GameRoadmapItem[]>(initial.roadmapItems);
  const [adConfig, setAdConfig] = useState<AdConfig>(initial.adConfig);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        playStats,
        monetizationSlots,
        ledgerEntries,
        seoKeywords,
        improvementTasks,
        roadmapItems,
        adConfig,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [playStats, monetizationSlots, ledgerEntries, seoKeywords, improvementTasks, roadmapItems, adConfig]);

  const handleToggleMute = () => {
    const next = !muted;
    soundEngine.muted = next;
    setMuted(next);
    if (!next) soundEngine.playClick();
  };

  const handleLaunchGame = (id: GameId) => {
    soundEngine.playClick();
    setActiveGame(id);
    setActiveSection('games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayRandom = () => {
    const randomGame = GAME_CATALOG[Math.floor(Math.random() * GAME_CATALOG.length)];
    handleLaunchGame(randomGame.id);
  };

  const handleSelectNav = (target: TopNavTarget) => {
    soundEngine.playClick();
    setActiveGame(null);
    setActiveSection('games');
    setActiveNavTarget(target);

    if (target === 'all') {
      setCatalogFilter('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'solo-ok' || target === 'party') {
      setCatalogFilter(target);
      window.setTimeout(() => {
        document.getElementById('game-catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else if (target === 'faq') {
      window.setTimeout(() => {
        document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  };

  const recordGameStart = (id: GameId) => {
    setPlayStats((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        plays: prev[id].plays + 1,
      },
    }));
  };

  const recordGameComplete = (id: GameId, minutes: number) => {
    setPlayStats((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        completions: prev[id].completions + 1,
        totalMinutes: prev[id].totalMinutes + minutes,
        adImpressions: monetizationSlots.resultBanner
          ? prev[id].adImpressions + 1
          : prev[id].adImpressions,
      },
    }));
  };

  const recordSponsorClick = (id: GameId) => {
    setPlayStats((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        adClicks: prev[id].adClicks + 1,
      },
    }));
  };

  const renderActiveGame = () => {
    if (!activeGame) return null;
    switch (activeGame) {
      case 'word-wolf':
        return (
          <WordWolfGame
            showResultBanner={monetizationSlots.resultBanner}
            onExit={() => setActiveGame(null)}
            onGameStart={() => recordGameStart('word-wolf')}
            onGameComplete={(m) => recordGameComplete('word-wolf', m)}
            onSponsorClick={() => recordSponsorClick('word-wolf')}
          />
        );
      case 'just-right-scale':
        return (
          <JustRightScaleGame
            showResultBanner={monetizationSlots.resultBanner}
            onExit={() => setActiveGame(null)}
            onGameStart={() => recordGameStart('just-right-scale')}
            onGameComplete={(m) => recordGameComplete('just-right-scale', m)}
            onSponsorClick={() => recordSponsorClick('just-right-scale')}
          />
        );
      case 'bomb-word':
        return (
          <BombWordGame
            showResultBanner={monetizationSlots.resultBanner}
            onExit={() => setActiveGame(null)}
            onGameStart={() => recordGameStart('bomb-word')}
            onGameComplete={(m) => recordGameComplete('bomb-word', m)}
            onSponsorClick={() => recordSponsorClick('bomb-word')}
          />
        );
      case 'high-low-party':
        return (
          <HighLowPartyGame
            showResultBanner={monetizationSlots.resultBanner}
            onExit={() => setActiveGame(null)}
            onGameStart={() => recordGameStart('high-low-party')}
            onGameComplete={(m) => recordGameComplete('high-low-party', m)}
            onSponsorClick={() => recordSponsorClick('high-low-party')}
          />
        );
      case 'majority-shock':
        return (
          <MajorityShockGame
            showResultBanner={monetizationSlots.resultBanner}
            onExit={() => setActiveGame(null)}
            onGameStart={() => recordGameStart('majority-shock')}
            onGameComplete={(m) => recordGameComplete('majority-shock', m)}
            onSponsorClick={() => recordSponsorClick('majority-shock')}
          />
        );
      case 'blind-timer':
        return (
          <BlindTimerGame
            showResultBanner={monetizationSlots.resultBanner}
            onExit={() => setActiveGame(null)}
            onGameStart={() => recordGameStart('blind-timer')}
            onGameComplete={(m) => recordGameComplete('blind-timer', m)}
            onSponsorClick={() => recordSponsorClick('blind-timer')}
          />
        );
    }
  };

  const openLegalTab = (tab: LegalTab) => {
    soundEngine.playClick();
    setActiveGame(null);
    setLegalTab(tab);
    setActiveSection('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AdConfigProvider value={adConfig}>
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTarget={activeNavTarget}
        isAdminView={activeSection !== 'games'}
        onSelectNav={handleSelectNav}
        onPlayRandom={handlePlayRandom}
      />

      <div className="flex-1">
        {activeGame ? (
          renderActiveGame()
        ) : activeSection === 'legal' ? (
          <LegalPagesView
            initialTab={legalTab}
            adConfig={adConfig}
            onBack={() => {
              setActiveSection('games');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeSection === 'admin' ? (
          <OpsAdminShell
            playStats={playStats}
            monetizationSlots={monetizationSlots}
            ledgerEntries={ledgerEntries}
            seoKeywords={seoKeywords}
            improvementTasks={improvementTasks}
            roadmapItems={roadmapItems}
            adConfig={adConfig}
            onUpdateAdConfig={setAdConfig}
            onBackToSite={() => {
              setActiveSection('games');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleSlot={(key) =>
              setMonetizationSlots((prev) => ({ ...prev, [key]: !prev[key] }))
            }
            onAddLedgerEntry={(entry) =>
              setLedgerEntries((prev) => [{ ...entry, id: `rev-${Date.now()}` }, ...prev])
            }
            onToggleEntryStatus={(id) =>
              setLedgerEntries((prev) =>
                prev.map((e) =>
                  e.id === id ? { ...e, status: e.status === '確定' ? '見込み' : '確定' } : e
                )
              )
            }
            onDeleteLedgerEntry={(id) =>
              setLedgerEntries((prev) => prev.filter((e) => e.id !== id))
            }
            onAddKeyword={(kw) =>
              setSeoKeywords((prev) => [...prev, { ...kw, id: `kw-${Date.now()}` }])
            }
            onToggleKeywordOptimized={(id) =>
              setSeoKeywords((prev) =>
                prev.map((k) => (k.id === id ? { ...k, optimized: !k.optimized } : k))
              )
            }
            onDeleteKeyword={(id) =>
              setSeoKeywords((prev) => prev.filter((k) => k.id !== id))
            }
            onAddTask={(task) =>
              setImprovementTasks((prev) => [...prev, { ...task, id: `task-${Date.now()}` }])
            }
            onCycleTaskStatus={(id) =>
              setImprovementTasks((prev) =>
                prev.map((t) => {
                  if (t.id !== id) return t;
                  const nextStatus: ImprovementTask['status'] =
                    t.status === '未着手'
                      ? '検証中'
                      : t.status === '検証中'
                      ? '実装済み'
                      : '未着手';
                  return { ...t, status: nextStatus };
                })
              )
            }
            onDeleteTask={(id) =>
              setImprovementTasks((prev) => prev.filter((t) => t.id !== id))
            }
            onAddIdea={(item) =>
              setRoadmapItems((prev) => [...prev, { ...item, id: `rm-${Date.now()}` }])
            }
            onCycleRoadmapStatus={(id) =>
              setRoadmapItems((prev) =>
                prev.map((r) => {
                  if (r.id !== id) return r;
                  const next: GameRoadmapItem['status'] =
                    r.status === '企画案' ? '開発中' : r.status === '開発中' ? '公開中' : '企画案';
                  return { ...r, status: next };
                })
              )
            }
            onDeleteIdea={(id) =>
              setRoadmapItems((prev) => prev.filter((r) => r.id !== id))
            }
            onLaunchGame={handleLaunchGame}
          />
        ) : (
          <PortalHome
            playStats={playStats}
            monetizationSlots={monetizationSlots}
            filter={catalogFilter}
            muted={muted}
            onChangeFilter={(f) => setCatalogFilter(f)}
            onToggleMute={handleToggleMute}
            onLaunchGame={handleLaunchGame}
            onSponsorClick={() => recordSponsorClick('word-wolf')}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-slate-900">
              JUPPON｜10分パーティーゲームズ
            </p>
            <p className="text-xs text-slate-500">
              暇つぶし・パーティーですぐ遊べる無料ブラウザゲーム集
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => handleSelectNav('all')}
              className="hover:text-slate-950 cursor-pointer"
            >
              ゲーム一覧
            </button>
            <button
              type="button"
              onClick={() => handleSelectNav('solo-ok')}
              className="hover:text-slate-950 cursor-pointer"
            >
              1人で暇つぶし
            </button>
            <button
              type="button"
              onClick={() => handleSelectNav('party')}
              className="hover:text-slate-950 cursor-pointer"
            >
              みんなでパーティー
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('privacy')}
              className="hover:text-slate-950 cursor-pointer"
            >
              プライバシーポリシー
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('terms')}
              className="hover:text-slate-950 cursor-pointer"
            >
              利用規約
            </button>
            <button
              type="button"
              onClick={() => openLegalTab('contact')}
              className="hover:text-slate-950 cursor-pointer"
            >
              運営者情報・お問い合わせ
            </button>
            {monetizationSlots.tipJarFooter && (
              <button
                type="button"
                onClick={() => {
                  setTipNotice(true);
                  setTimeout(() => setTipNotice(false), 2500);
                }}
                className="font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                {tipNotice ? '応援ありがとうございます！' : '10分楽しめたら開発を応援'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveGame(null);
                setActiveSection('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-slate-400 hover:text-slate-800 cursor-pointer"
            >
              サイト運営・収益管理
            </button>
          </div>
        </div>
      </footer>
    </div>
    </AdConfigProvider>
  );
}
