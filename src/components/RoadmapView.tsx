import React, { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { GameId, GameRoadmapItem } from '../types';

interface RoadmapViewProps {
  items: GameRoadmapItem[];
  onAddIdea: (item: Omit<GameRoadmapItem, 'id'>) => void;
  onCycleStatus: (id: string) => void;
  onDeleteIdea: (id: string) => void;
  onLaunchGame: (id: GameId) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  items,
  onAddIdea,
  onCycleStatus,
  onDeleteIdea,
  onLaunchGame,
}) => {
  const [title, setTitle] = useState('');
  const [concept, setConcept] = useState('');
  const [duration, setDuration] = useState('5〜8分');
  const [players, setPlayers] = useState('2〜6人');
  const [viralHook, setViralHook] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !concept.trim()) return;
    onAddIdea({
      title: title.trim(),
      concept: concept.trim(),
      duration: duration.trim() || '5〜10分',
      players: players.trim() || '2〜8人',
      viralHook: viralHook.trim() || 'リザルト画像のSNSシェア導線',
      status: '企画案',
    });
    setTitle('');
    setConcept('');
    setViralHook('');
  };

  const titleToGameId: Record<string, GameId> = {
    'ワードウルフ 10min': 'word-wolf',
    'ちょうどいいライン！': 'just-right-scale',
    'カタカナ＆NG禁止！ボムワード': 'bomb-word',
    'ハイ＆ロー・チキンレース': 'high-low-party',
    'マジョリティ・ショック！': 'majority-shock',
    '10秒ストップ！体内時計': 'blind-timer',
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs text-slate-500">10分ゲーム量産計画</p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          新規パーティーゲーム企画パイプライン
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          「10分で遊びきれる」を軸に、次に開発・公開するゲームのアイデアと拡散導線をストックして育てていきます。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((item) => {
          const playableId = titleToGameId[item.title];
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs text-slate-500">
                    <span>{item.duration}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.players}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCycleStatus(item.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                      item.status === '公開中'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : item.status === '開発中'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {item.status}
                  </button>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-950">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.concept}</p>
                <p className="text-xs text-slate-500 pt-1">
                  拡散・SEO狙い：{item.viralHook}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                {playableId ? (
                  <button
                    type="button"
                    onClick={() => onLaunchGame(playableId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <span>公開中のゲームを遊ぶ</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">ステータスをクリックで更新可</span>
                )}
                {!playableId && (
                  <button
                    type="button"
                    onClick={() => onDeleteIdea(item.id)}
                    aria-label={`${item.title}を削除`}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Add new 10-min game idea form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-950">新しい10分ゲーム案を登録する</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ゲームタイトル（例：10秒絵しりとりリレー）"
            className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="所要時間（例：5〜8分）"
              className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              value={players}
              onChange={(e) => setPlayers(e.target.value)}
              placeholder="人数（例：2〜6人）"
              className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <input
            type="text"
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="ルール概要（10分以内に盛り上がる仕組み）"
            className="sm:col-span-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            value={viralHook}
            onChange={(e) => setViralHook(e.target.value)}
            placeholder="検索キーワード・SNS拡散フック（例：絵心ない芸人風のスクショ共有）"
            className="sm:col-span-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>企画パイプラインに追加</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};
