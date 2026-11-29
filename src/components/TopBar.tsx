import React from 'react';

export type TopNavTarget = 'all' | 'solo-ok' | 'party' | 'faq';

interface TopBarProps {
  activeTarget: TopNavTarget;
  isAdminView: boolean;
  onSelectNav: (target: TopNavTarget) => void;
  onPlayRandom: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTarget,
  isAdminView,
  onSelectNav,
  onPlayRandom,
}) => {
  const navItems: { id: TopNavTarget; label: string }[] = [
    { id: 'all', label: 'ゲーム一覧' },
    { id: 'solo-ok', label: '1人で暇つぶし' },
    { id: 'party', label: 'みんなでパーティー' },
    { id: 'faq', label: '遊び方・FAQ' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectNav('all')}
          className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600"
        >
          JUPPON
        </button>

        <nav
          aria-label="メインナビゲーション"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = !isAdminView && activeTarget === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600 ${
                  isActive
                    ? 'border-b-2 border-rose-600 text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlayRandom}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            ランダムで1本遊ぶ
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="モバイルナビゲーション"
        className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 py-2 text-xs font-medium"
      >
        {navItems.map((item) => {
          const isActive = !isAdminView && activeTarget === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              className={`px-2 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-rose-600 font-semibold' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
