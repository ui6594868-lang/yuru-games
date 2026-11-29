import React from 'react';
import { Hash, Volume2, VolumeX } from 'lucide-react';
import {
  GAME_CATALOG,
  GENRE_TAG_META,
  PLAYER_COUNT_OPTIONS,
  matchesPlayerCount,
} from '../data/portalData';
import { GenreTag, PlayerCountPreset } from '../types';
import { PersonCountGlyph } from './PersonCountGlyph';

export type TopNavTarget = 'all' | 'solo-ok' | 'party' | 'faq';

interface TopBarProps {
  selectedPlayerCount: PlayerCountPreset | null;
  selectedGenre: GenreTag;
  showTwoRowTabs: boolean;
  muted: boolean;
  onSelectHome: () => void;
  onSelectPlayerCount: (next: PlayerCountPreset) => void;
  onSelectGenre: (next: GenreTag) => void;
  onToggleMute: () => void;
  onPlayRandom: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  selectedPlayerCount,
  selectedGenre,
  showTwoRowTabs,
  muted,
  onSelectHome,
  onSelectPlayerCount,
  onSelectGenre,
  onToggleMute,
  onPlayRandom,
}) => {
  const countMatchedGames = selectedPlayerCount
    ? GAME_CATALOG.filter((g) => matchesPlayerCount(g, selectedPlayerCount))
    : GAME_CATALOG;

  const availableGenres = GENRE_TAG_META.filter((tag) => {
    if (tag.id === 'all') return true;
    return countMatchedGames.some((g) => g.genreTag === tag.id);
  });

  const effectiveGenre: GenreTag = availableGenres.some((t) => t.id === selectedGenre)
    ? selectedGenre
    : 'all';

  return (
    <header className="shrink-0 z-40 border-b border-slate-200 bg-white">
      {/* Site Name Banner */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3.5 py-2 sm:px-6 sm:py-2.5">
        <button
          type="button"
          onClick={onSelectHome}
          className="flex items-baseline gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600"
        >
          <span className="font-display text-base sm:text-xl font-extrabold tracking-tight text-slate-950">
            10分ゆるゲームズ
          </span>
          <span className="hidden sm:inline text-xs font-medium text-slate-500">
            登録不要・無料ブラウザゲーム
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '効果音をオンにする' : '効果音をミュートする'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onPlayRandom}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            ランダムで1本
          </button>
        </div>
      </div>

      {/* 2-Row Tab Bar (Row 1: Player Count Icons, Row 2: Genre Tags) */}
      {showTwoRowTabs && (
        <div className="border-t border-slate-100 bg-slate-50/80">
          {/* Row 1: Player Count Icons */}
          <div className="mx-auto max-w-6xl px-2 sm:px-6 border-b border-slate-200/80">
            <div
              role="tablist"
              aria-label="人数切り替え"
              className="grid grid-cols-4 gap-1 py-1"
            >
              {PLAYER_COUNT_OPTIONS.map((opt) => {
                const active = selectedPlayerCount === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectPlayerCount(opt.id)}
                    className={`flex flex-row items-center justify-center gap-1 rounded-lg py-1.5 px-1.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-950'
                    }`}
                  >
                    <PersonCountGlyph preset={opt.id} className="h-3.5 w-5 sm:h-4 sm:w-7 shrink-0" />
                    <span className="whitespace-nowrap">{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Genre Tags */}
          <div className="mx-auto max-w-6xl px-3 sm:px-6">
            <div
              role="tablist"
              aria-label="ジャンルタグ"
              className="flex items-center gap-1.5 overflow-x-auto py-1.5 no-scrollbar"
            >
              {availableGenres.map((tag) => {
                const active = effectiveGenre === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectGenre(tag.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400 hover:text-slate-950'
                    }`}
                  >
                    {tag.id !== 'all' && <Hash className="h-3 w-3 opacity-75" />}
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
