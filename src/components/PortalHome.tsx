import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Clock, Sparkles, Timer, Users, Volume2, VolumeX } from 'lucide-react';
import { GAME_CATALOG, HERO_BANNER_IMAGE } from '../data/portalData';
import { GameCategoryFilter, GameId, GamePlayStats, MonetizationSlots } from '../types';
import { useAdConfig } from '../context/AdConfigContext';
import { AdUnit } from './AdUnit';

const LobbyAdSlot: React.FC<{ onSponsorClick: () => void }> = ({ onSponsorClick }) => {
  const adConfig = useAdConfig();
  return (
    <AdUnit
      placement="lobby"
      adConfig={adConfig}
      fallbackHeadline="パーティーの買い出し＆デリバリーがお得になる期間限定特集"
      fallbackSubcopy="ゲーム開始前の待ち時間にチェックして、みんなでシェアできるおつまみ＆ドリンクを用意しよう。"
      onSponsorClick={onSponsorClick}
    />
  );
};

interface PortalHomeProps {
  playStats: Record<GameId, GamePlayStats>;
  monetizationSlots: MonetizationSlots;
  filter: GameCategoryFilter;
  muted: boolean;
  onChangeFilter: (next: GameCategoryFilter) => void;
  onToggleMute: () => void;
  onLaunchGame: (id: GameId) => void;
  onSponsorClick: () => void;
}

const FAQS = [
  {
    q: '本当にアプリ不要・登録不要で10分以内に遊びきれますか？',
    a: 'はい。すべてのゲームがスマートフォンやPCのブラウザだけで即起動し、1ゲームあたり3〜10分で決着がつくタイマー・進行設計になっています。',
  },
  {
    q: '「暇」なときに1人だけでも遊べるゲームはありますか？',
    a: '「10秒ストップ！体内時計」「ハイ＆ロー・チキンレース」「ちょうどいいライン！（1人モード）」「ボムワード」は1人からプレイ可能です。上の「1人・暇つぶしOK」からすぐに遊べます。',
  },
  {
    q: 'スマホ1台だけで複数人パーティーができますか？',
    a: 'はい。「ワードウルフ」「マジョリティ・ショック！」は覗き見防止の回し見に対応しており、スマホ1台をテーブルに置いてそのまま盛り上がれます。Zoom等の画面共有でも遊べます。',
  },
];

export const PortalHome: React.FC<PortalHomeProps> = ({
  playStats,
  monetizationSlots,
  filter,
  muted,
  onChangeFilter,
  onToggleMute,
  onLaunchGame,
  onSponsorClick,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const filteredGames = GAME_CATALOG.filter((g) => g.categories.includes(filter));
  const totalPlays = Object.values(playStats).reduce((acc, s) => acc + s.plays, 0);

  const filterTabs: { id: GameCategoryFilter; label: string }[] = [
    { id: 'all', label: `すべて (${GAME_CATALOG.length})` },
    { id: 'solo-ok', label: '1人・暇つぶしOK' },
    { id: 'party', label: '3人〜・パーティー' },
    { id: 'talk', label: 'トーク・心理戦' },
    { id: 'card', label: 'カード・反射' },
  ];

  const renderCardArtwork = (gameId: GameId, imagePath: string, title: string) => {
    if (gameId === 'majority-shock') {
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-900 p-6">
          <div className="grid grid-cols-2 gap-4 w-full max-w-[240px]">
            <div className="rounded-xl bg-rose-600 p-5 text-center text-white shadow-md -rotate-3">
              <p className="font-mono text-xs opacity-80">OPTION A</p>
              <p className="mt-1 font-display text-2xl font-extrabold">多数派</p>
            </div>
            <div className="rounded-xl bg-white p-5 text-center text-slate-950 shadow-md rotate-3">
              <p className="font-mono text-xs text-slate-400">OPTION B</p>
              <p className="mt-1 font-display text-2xl font-extrabold">少数派</p>
            </div>
          </div>
        </div>
      );
    }

    if (gameId === 'blind-timer') {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950 p-6 text-white">
          <div className="flex items-center gap-2 text-rose-400 mb-2">
            <Timer className="h-5 w-5" />
            <span className="font-mono text-xs tracking-widest">TARGET TIME</span>
          </div>
          <p className="font-mono text-5xl font-extrabold tracking-tight tabular-nums">10.00s</p>
          <p className="mt-2 text-xs text-slate-400">3秒後に数字が消える体内時計バトル</p>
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
      <div className="flex h-full w-full items-center justify-center bg-slate-800 text-white p-6">
        <span className="font-display text-xl font-bold">{title}</span>
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-16">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-2">
          <div className="space-y-4">
            <div className="text-xs font-medium text-slate-500">
              <span>ブラウザ即プレイ</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>1プレイ3〜10分完結</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>アプリ・登録不要</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.15] [text-wrap:balance]">
              10分で場が湧く。暇もパーティーも、ブラウザひとつで。
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              「ちょっと暇な5分」の1人プレイから、「飲み会・宅飲み・待ち時間」の大人数パーティーまで。URLを開くだけで、10分以内にしっかり決着がついて盛り上がるWebゲームを公開中。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onLaunchGame('word-wolf')}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <span>一番人気「ワードウルフ」を遊ぶ</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeFilter('solo-ok');
                document.getElementById('game-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>1人で暇つぶしを探す</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? '効果音をオンにする' : '効果音をミュートする'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{muted ? '消音中' : '効果音ON'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
            {!imgErrors['hero'] ? (
              <img
                src={HERO_BANNER_IMAGE}
                alt="テーブルを囲んで10分パーティーゲームを楽しむ様子"
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, hero: true }))}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-8 text-center text-white">
                <Sparkles className="h-10 w-10 text-rose-500 mb-3" />
                <p className="font-display text-xl font-bold">JUPPON Party Tabletop</p>
                <p className="text-sm text-slate-300 mt-1">10分で決着がつく厳選パーティーゲーム集</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
              <div>
                <p className="text-xs text-slate-200">登録不要・無料公開中</p>
                <p className="font-display text-lg font-bold">厳選6タイトル · 最短2分で決着</p>
              </div>
              <span className="font-mono text-xs text-slate-200 tabular-nums">
                累計 {totalPlays.toLocaleString()} 回プレイ
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column Portal KPI Strip */}
      <section aria-label="ポータル特徴" className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 bg-white rounded-xl border">
        <div className="p-5 border-b lg:border-b-0 border-r border-slate-200">
          <p className="text-xs text-slate-500">公開中の10分ゲーム</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {GAME_CATALOG.length}本
          </p>
        </div>
        <div className="p-5 border-b lg:border-b-0 lg:border-r border-slate-200">
          <p className="text-xs text-slate-500">1ゲーム目安時間</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">2〜10分</p>
        </div>
        <div className="p-5 border-r border-slate-200">
          <p className="text-xs text-slate-500">対応人数</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">1〜10人</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">累計プレイ回数</p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-600 tabular-nums">
            {totalPlays.toLocaleString()} 回
          </p>
        </div>
      </section>

      {/* Game Catalog Section */}
      <section id="game-catalog" className="space-y-6 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              今すぐ遊べる10分ゲーム一覧
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              人数や気分に合わせて選んで、ワンクリックでスタートできます。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map((game) => {
            const stats = playStats[game.id];
            return (
              <article
                key={game.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                  {renderCardArtwork(game.id, game.imagePath, game.title)}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {game.durationLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {game.playersLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{game.genreLabel}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-950">
                      {game.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-700">{game.subtitle}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{game.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {stats.plays.toLocaleString()} 回プレイ
                    </span>
                    <button
                      type="button"
                      onClick={() => onLaunchGame(game.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>今すぐ遊ぶ</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Conditional Native Sponsor Banner (controlled from Admin Revenue Console) */}
      {monetizationSlots.lobbyNativeSponsor && (
        <section aria-label="おすすめパーティー特集">
          <LobbyAdSlot onSponsorClick={onSponsorClick} />
        </section>
      )}

      {/* Scene Guide & FAQ */}
      <section id="faq-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-slate-200 pt-12 scroll-mt-20">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold text-slate-950">
            シーン別・おすすめの遊び方
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            「ちょっと暇な時間」から「大人数の盛り上げ」まで、10分以内でサクッと完結するタイトルを揃えています。
          </p>
          <div className="space-y-4 pt-2">
            <div className="border-b border-slate-200 pb-3">
              <p className="text-sm font-semibold text-slate-900">1人で電車の待ち時間・昼休みが暇なとき</p>
              <p className="text-xs text-slate-600 mt-1">
                「10秒ストップ！体内時計」や「ハイ＆ロー・チキンレース」なら、片手操作2〜3分でサクッと楽しめます。
              </p>
            </div>
            <div className="border-b border-slate-200 pb-3">
              <p className="text-sm font-semibold text-slate-900">宅飲み・合コン・会社の懇親会で場を温めたいとき</p>
              <p className="text-xs text-slate-600 mt-1">
                「ワードウルフ 10min」や「マジョリティ・ショック！」ならスマホ1台で初対面でもすぐ仲良くなれます。
              </p>
            </div>
            <div className="pb-1">
              <p className="text-sm font-semibold text-slate-900">オンライン通話・Zoom飲み会でネタが尽きたとき</p>
              <p className="text-xs text-slate-600 mt-1">
                画面共有で「ちょうどいいライン！」や「ボムワード」を映せば、全員で議論して10分で大盛り上がり。
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-display text-lg font-bold text-slate-950">よくある質問</h3>
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {FAQS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={item.q} className="p-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
