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
  matchesPlayerCount,
} from './data/portalData';
import {
  AdConfig,
  GameId,
  GamePlayStats,
  GameRoadmapItem,
  GenreTag,
  ImprovementTask,
  MonetizationSlots,
  PlayerCountPreset,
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

const STORAGE_KEY = 'yuru_games_state_v1';

const DEFAULT_PLAY_STATS: Record<GameId, GamePlayStats> = {
  'word-wolf': { plays: 0, completions: 0, totalMinutes: 0, adImpressions: 0, adClicks: 0 },
  'just-right-scale': { plays: 0, completions: 0, totalMinutes: 0, adImpressions: 0, adClicks: 0 },
  'bomb-word': { plays: 0, completions: 0, totalMinutes: 0, adImpressions: 0, adClicks: 0 },
  'high-low-party': { plays: 0, completions: 0, totalMinutes: 0, adImpressions: 0, adClicks: 0 },
  'majority-shock': { plays: 0, completions: 0, totalMinutes: 0, adImpressions: 0, adClicks: 0 },
  'blind-timer': { plays: 0, completions: 0, totalMinutes: 0, adImpressions: 0, adClicks: 0 },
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
  const [selectedPlayerCount, setSelectedPlayerCount] = useState<PlayerCountPreset | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<GenreTag>('all');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [muted, setMuted] = useState(false);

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
    if (next) {
      soundEngine.stopSpeaking();
    } else {
      soundEngine.playClick();
    }
  };

  const handleLaunchGame = (id: GameId) => {
    soundEngine.stopSpeaking();
    soundEngine.playClick();
    setActiveGame(id);
    setActiveSection('games');
  };

  const handlePlayRandom = () => {
    const pool = selectedPlayerCount
      ? GAME_CATALOG.filter((g) => matchesPlayerCount(g, selectedPlayerCount))
      : GAME_CATALOG;
    const list = pool.length > 0 ? pool : GAME_CATALOG;
    const randomGame = list[Math.floor(Math.random() * list.length)];
    handleLaunchGame(randomGame.id);
  };

  const handleSelectPlayerCount = (next: PlayerCountPreset | null) => {
    soundEngine.playClick();
    setSelectedPlayerCount(next);
    setSelectedGenre('all');
  };

  const handleSelectNav = (target: TopNavTarget) => {
    soundEngine.stopSpeaking();
    soundEngine.playClick();
    setActiveGame(null);
    setActiveSection('games');

    if (target === 'all') {
      setSelectedPlayerCount(null);
      setSelectedGenre('all');
    } else if (target === 'solo-ok') {
      setSelectedPlayerCount('1');
      setSelectedGenre('all');
    } else if (target === 'party') {
      setSelectedPlayerCount('5+');
      setSelectedGenre('all');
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

  const initialPlayerCount =
    selectedPlayerCount === '1'
      ? 1
      : selectedPlayerCount === '2'
      ? 2
      : selectedPlayerCount === '3-4'
      ? 4
      : selectedPlayerCount === '5+'
      ? 6
      : undefined;

  const exitGame = () => {
    soundEngine.stopSpeaking();
    soundEngine.playClick();
    setActiveGame(null);
  };

  const renderActiveGame = () => {
    if (!activeGame) return null;
    switch (activeGame) {
      case 'word-wolf':
        return (
          <WordWolfGame
            initialPlayerCount={initialPlayerCount}
            showResultBanner={monetizationSlots.resultBanner}
            onExit={exitGame}
            onGameStart={() => recordGameStart('word-wolf')}
            onGameComplete={(m) => recordGameComplete('word-wolf', m)}
            onSponsorClick={() => recordSponsorClick('word-wolf')}
          />
        );
      case 'just-right-scale':
        return (
          <JustRightScaleGame
            initialPlayerCount={initialPlayerCount}
            showResultBanner={monetizationSlots.resultBanner}
            onExit={exitGame}
            onGameStart={() => recordGameStart('just-right-scale')}
            onGameComplete={(m) => recordGameComplete('just-right-scale', m)}
            onSponsorClick={() => recordSponsorClick('just-right-scale')}
          />
        );
      case 'bomb-word':
        return (
          <BombWordGame
            initialPlayerCount={initialPlayerCount}
            showResultBanner={monetizationSlots.resultBanner}
            onExit={exitGame}
            onGameStart={() => recordGameStart('bomb-word')}
            onGameComplete={(m) => recordGameComplete('bomb-word', m)}
            onSponsorClick={() => recordSponsorClick('bomb-word')}
          />
        );
      case 'high-low-party':
        return (
          <HighLowPartyGame
            initialPlayerCount={initialPlayerCount}
            showResultBanner={monetizationSlots.resultBanner}
            onExit={exitGame}
            onGameStart={() => recordGameStart('high-low-party')}
            onGameComplete={(m) => recordGameComplete('high-low-party', m)}
            onSponsorClick={() => recordSponsorClick('high-low-party')}
          />
        );
      case 'majority-shock':
        return (
          <MajorityShockGame
            initialPlayerCount={initialPlayerCount}
            showResultBanner={monetizationSlots.resultBanner}
            onExit={exitGame}
            onGameStart={() => recordGameStart('majority-shock')}
            onGameComplete={(m) => recordGameComplete('majority-shock', m)}
            onSponsorClick={() => recordSponsorClick('majority-shock')}
          />
        );
      case 'blind-timer':
        return (
          <BlindTimerGame
            initialPlayerCount={initialPlayerCount}
            showResultBanner={monetizationSlots.resultBanner}
            onExit={exitGame}
            onGameStart={() => recordGameStart('blind-timer')}
            onGameComplete={(m) => recordGameComplete('blind-timer', m)}
            onSponsorClick={() => recordSponsorClick('blind-timer')}
          />
        );
    }
  };

  const openLegalTab = (tab: LegalTab) => {
    soundEngine.stopSpeaking();
    soundEngine.playClick();
    setActiveGame(null);
    setLegalTab(tab);
    setActiveSection('legal');
  };

  const isPlayerSelectScreen =
    !activeGame && activeSection === 'games' && selectedPlayerCount === null;
  const showTwoRowTabs =
    !activeGame && activeSection === 'games' && selectedPlayerCount !== null;
  const isScrollableSecondaryView =
    !activeGame && (activeSection === 'legal' || activeSection === 'admin');

  return (
    <AdConfigProvider value={adConfig}>
      <div className="h-[100dvh] overflow-hidden flex flex-col bg-slate-50 text-slate-900">
        <TopBar
          selectedPlayerCount={selectedPlayerCount}
          selectedGenre={selectedGenre}
          showTwoRowTabs={showTwoRowTabs}
          muted={muted}
          onSelectHome={() => handleSelectNav('all')}
          onSelectPlayerCount={(preset) => handleSelectPlayerCount(preset)}
          onSelectGenre={(genre) => {
            soundEngine.playClick();
            setSelectedGenre(genre);
          }}
          onToggleMute={handleToggleMute}
          onPlayRandom={handlePlayRandom}
        />

        <div
          className={
            isScrollableSecondaryView
              ? 'flex-1 min-h-0 overflow-y-auto'
              : 'flex-1 min-h-0 overflow-hidden'
          }
        >
          {activeGame ? (
            renderActiveGame()
          ) : activeSection === 'legal' ? (
            <LegalPagesView
              initialTab={legalTab}
              adConfig={adConfig}
              onBack={() => setActiveSection('games')}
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
              onBackToSite={() => setActiveSection('games')}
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
              monetizationSlots={monetizationSlots}
              selectedPlayerCount={selectedPlayerCount}
              selectedGenre={selectedGenre}
              onSelectPlayerCount={handleSelectPlayerCount}
              onSelectGenre={(genre) => {
                soundEngine.playClick();
                setSelectedGenre(genre);
              }}
              onLaunchGame={handleLaunchGame}
              onSponsorClick={() => recordSponsorClick('word-wolf')}
            />
          )}
        </div>

        {/* Single-line compact footer on Step 2 only (never causes vertical page scroll) */}
        {!isPlayerSelectScreen && !activeGame && activeSection === 'games' && (
          <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-1.5 sm:px-6">
            <div className="mx-auto max-w-6xl flex items-center justify-between gap-2 text-[10px] sm:text-xs text-slate-500 whitespace-nowrap overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => openLegalTab('privacy')}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  プライバシー
                </button>
                <button
                  type="button"
                  onClick={() => openLegalTab('terms')}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  利用規約
                </button>
                <button
                  type="button"
                  onClick={() => openLegalTab('contact')}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  運営情報
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.stopSpeaking();
                  soundEngine.playClick();
                  setActiveGame(null);
                  setActiveSection('admin');
                }}
                className="text-slate-400 hover:text-slate-800 shrink-0 cursor-pointer"
              >
                収益・運営管理
              </button>
            </div>
          </footer>
        )}
      </div>
    </AdConfigProvider>
  );
}
