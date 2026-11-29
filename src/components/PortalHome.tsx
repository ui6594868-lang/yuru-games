import React, { useState } from 'react';
import {
  Clock,
  Sparkles,
  Timer,
  Users,
} from 'lucide-react';
import {
  GAME_CATALOG,
  GENRE_TAG_META,
  PLAYER_COUNT_OPTIONS,
  matchesPlayerCount,
} from '../data/portalData';
import {
  GameId,
  GenreTag,
  MonetizationSlots,
  PlayerCountPreset,
} from '../types';
import { PersonCountGlyph } from './PersonCountGlyph';

interface PortalHomeProps {
  monetizationSlots: MonetizationSlots;
  selectedPlayerCount: PlayerCountPreset | null;
  selectedGenre: GenreTag;
  onSelectPlayerCount: (next: PlayerCountPreset | null) => void;
  onSelectGenre: (next: GenreTag) => void;
  onLaunchGame: (id: GameId) => void;
  onSponsorClick: () => void;
}

export const PortalHome: React.FC<PortalHomeProps> = ({
  selectedPlayerCount,
  selectedGenre,
  onSelectPlayerCount,
  onSelectGenre,
  onLaunchGame,
}) => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const renderCardArtwork = (gameId: GameId, imagePath: string, title: string, compact = false) => {
    if (gameId === 'majority-shock') {
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-900 p-2 sm:p-4">
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5 w-full max-w-[180px]">
            <div className="rounded-md sm:rounded-lg bg-rose-600 p-1.5 sm:p-3 text-center text-white shadow-sm -rotate-3">
              <p className="font-mono text-[8px] sm:text-[10px] opacity-80">A</p>
              <p className={`font-display font-extrabold ${compact ? 'text-xs sm:text-base' : 'text-sm sm:text-xl'}`}>
                多数派
              </p>
            </div>
            <div className="rounded-md sm:rounded-lg bg-white p-1.5 sm:p-3 text-center text-slate-950 shadow-sm rotate-3">
              <p className="font-mono text-[8px] sm:text-[10px] text-slate-400">B</p>
              <p className={`font-display font-extrabold ${compact ? 'text-xs sm:text-base' : 'text-sm sm:text-xl'}`}>
                少数派
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (gameId === 'blind-timer') {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950 p-2 sm:p-4 text-white text-center">
          <div className="flex items-center gap-1 text-rose-400">
            <Timer className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="font-mono text-[8px] sm:text-[10px] tracking-widest">TARGET</span>
          </div>
          <p className={`font-mono font-extrabold tracking-tight tabular-nums ${compact ? 'text-lg sm:text-3xl' : 'text-2xl sm:text-4xl'}`}>
            10.00s
          </p>
          <p className="text-[9px] sm:text-xs text-slate-400">体内時計</p>
        </div>
      );
    }

    if (imagePath && !imgErrors[gameId]) {
      return (
        <img
          src={imagePath}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgErrors((prev) => ({ ...prev, [gameId]: true }))}
          className="h-full w-full object-cover"
        />
      );
    }

    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-800 text-white p-3">
        <span className="font-display text-sm font-bold text-center">{title}</span>
      </div>
    );
  };

  // STEP 1: Minimal, Non-Scrolling Player Count Selection Screen (under TopBar Site Name Banner)
  if (selectedPlayerCount === null) {
    return (
      <main className="h-full w-full overflow-hidden flex flex-col items-center justify-center px-4 select-none">
        <div className="flex flex-col items-center gap-5 sm:gap-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            人数選択
          </h1>

          <div className="grid grid-cols-2 gap-5 sm:gap-8">
            {PLAYER_COUNT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-label={option.title}
                onClick={() => onSelectPlayerCount(option.id)}
                className="group flex h-32 w-32 sm:h-40 sm:w-40 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-slate-200 bg-white text-slate-800 shadow-sm transition-all duration-150 hover:border-rose-500 hover:text-rose-600 hover:shadow-md active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600"
              >
                <PersonCountGlyph preset={option.id} className="h-11 w-16 sm:h-13 sm:w-20" />
                <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-slate-950 group-hover:text-rose-600">
                  {option.shortLabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // STEP 2: Zero-Scroll Layout — 1 Recommended Game + Auto-Fitting 2-Column Tappable Thumbnails
  const activeOption = PLAYER_COUNT_OPTIONS.find((o) => o.id === selectedPlayerCount) || null;
  const countMatchedGames = GAME_CATALOG.filter((g) => matchesPlayerCount(g, selectedPlayerCount));

  const recommendedGameId = activeOption ? activeOption.recommendedGameId : 'word-wolf';
  const recommendedGame =
    countMatchedGames.find((g) => g.id === recommendedGameId) ||
    countMatchedGames[0] ||
    GAME_CATALOG[0];
  const recommendedReason = activeOption
    ? activeOption.recommendedReason
    : 'スマホ1台をテーブルに置くだけで、初対面でもすぐ打ち解けて盛り上がる定番タイトルです。';

  const availableGenres = GENRE_TAG_META.filter((tag) => {
    if (tag.id === 'all') return true;
    return countMatchedGames.some((g) => g.genreTag === tag.id);
  });

  const effectiveGenre: GenreTag = availableGenres.some((t) => t.id === selectedGenre)
    ? selectedGenre
    : 'all';

  const activeGenreLabel =
    availableGenres.find((t) => t.id === effectiveGenre)?.label || 'すべて';

  const genreFilteredGames =
    effectiveGenre === 'all'
      ? countMatchedGames
      : countMatchedGames.filter((g) => g.genreTag === effectiveGenre);

  const mobileRowCount = Math.max(1, Math.ceil(genreFilteredGames.length / 2));
  const desktopRowCount = Math.max(1, Math.ceil(genreFilteredGames.length / 3));

  const mobileRowsClass =
    mobileRowCount === 1
      ? 'grid-rows-1'
      : mobileRowCount === 2
      ? 'grid-rows-2'
      : 'grid-rows-3';
  const desktopRowsClass =
    desktopRowCount === 1 ? 'md:grid-rows-1' : 'md:grid-rows-2';

  return (
    <main className="mx-auto max-w-6xl w-full h-full overflow-hidden flex flex-col px-3 py-2.5 sm:px-6 sm:py-4 gap-2.5 sm:gap-4">
      {/* 1 Recommended Game (compact horizontal banner, tap to launch) */}
      {effectiveGenre === 'all' && (
        <section aria-label="おすすめのゲーム" className="shrink-0 space-y-1">
          <div className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-rose-600" />
            <h1 className="font-display text-xs sm:text-sm font-extrabold text-slate-950">
              {activeOption ? `${activeOption.shortLabel}におすすめ` : 'おすすめゲーム'}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onLaunchGame(recommendedGame.id)}
            className="group w-full text-left flex flex-row items-stretch h-[78px] sm:h-[118px] overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200 bg-white transition-all duration-150 hover:border-rose-400 hover:shadow-md active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            <div className="w-28 sm:w-48 shrink-0 bg-slate-100 border-r border-slate-100 overflow-hidden">
              {renderCardArtwork(
                recommendedGame.id,
                recommendedGame.imagePath,
                recommendedGame.title
              )}
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-center px-3 py-2 sm:px-5 sm:py-3">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-500 whitespace-nowrap overflow-hidden">
                <span className="rounded bg-rose-50 px-1.5 py-0.5 font-bold text-rose-700 shrink-0">
                  イチオシ
                </span>
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  <Clock className="h-3 w-3" />
                  {recommendedGame.durationLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  <Users className="h-3 w-3" />
                  {recommendedGame.playersLabel}
                </span>
              </div>

              <h2 className="mt-0.5 font-display text-sm sm:text-xl font-extrabold text-slate-950 truncate group-hover:text-rose-600 transition-colors">
                {recommendedGame.title}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 truncate">
                {recommendedReason}
              </p>
            </div>
          </button>
        </section>
      )}

      {/* 2-Column Thumbnail Grid (auto-fits remaining screen height without scroll) */}
      <section id="game-catalog" className="flex-1 min-h-0 flex flex-col gap-1.5 sm:gap-2">
        <div className="shrink-0 flex items-center justify-between gap-2">
          <h2 className="font-display text-xs sm:text-base font-bold text-slate-950">
            {effectiveGenre === 'all'
              ? `${activeOption ? activeOption.shortLabel : 'すべて'}で遊べるゲーム (${genreFilteredGames.length}本)`
              : `${activeGenreLabel} (${genreFilteredGames.length}本)`}
          </h2>
          {effectiveGenre !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectGenre('all')}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              すべて表示
            </button>
          )}
        </div>

        <div
          className={`flex-1 min-h-0 grid grid-cols-2 md:grid-cols-3 ${mobileRowsClass} ${desktopRowsClass} gap-2 sm:gap-4`}
        >
          {genreFilteredGames.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => onLaunchGame(game.id)}
              className="group h-full min-h-0 flex flex-col text-left overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-150 hover:border-rose-400 hover:shadow-md active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                {renderCardArtwork(game.id, game.imagePath, game.title, true)}
              </div>

              <div className="shrink-0 px-2 py-1.5 sm:px-3.5 sm:py-2.5">
                <h3 className="font-display text-xs sm:text-sm font-bold text-slate-950 truncate group-hover:text-rose-600 transition-colors">
                  {game.title}
                </h3>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-500 whitespace-nowrap">
                  <span>{game.durationLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{game.playersLabel}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
};
