import React, { useState } from 'react';
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import { ImprovementTask, SeoKeywordTarget } from '../types';

interface OpsSeoViewProps {
  keywords: SeoKeywordTarget[];
  tasks: ImprovementTask[];
  onAddKeyword: (kw: Omit<SeoKeywordTarget, 'id'>) => void;
  onToggleKeywordOptimized: (id: string) => void;
  onDeleteKeyword: (id: string) => void;
  onAddTask: (task: Omit<ImprovementTask, 'id'>) => void;
  onCycleTaskStatus: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export const OpsSeoView: React.FC<OpsSeoViewProps> = ({
  keywords,
  tasks,
  onAddKeyword,
  onToggleKeywordOptimized,
  onDeleteKeyword,
  onAddTask,
  onCycleTaskStatus,
  onDeleteTask,
}) => {
  const [kwSearch, setKwSearch] = useState('');
  const [intentFilter, setIntentFilter] = useState<'すべて' | SeoKeywordTarget['intent']>('すべて');

  const [newKwText, setNewKwText] = useState('');
  const [newKwIntent, setNewKwIntent] = useState<SeoKeywordTarget['intent']>('パーティー系');
  const [newKwVolume, setNewKwVolume] = useState(12000);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskArea, setNewTaskArea] = useState<ImprovementTask['area']>('SEO・集客');
  const [newTaskImpact, setNewTaskImpact] = useState<ImprovementTask['impact']>('大');

  const filteredKeywords = keywords.filter((k) => {
    const matchIntent = intentFilter === 'すべて' || k.intent === intentFilter;
    const matchText = k.keyword.toLowerCase().includes(kwSearch.toLowerCase());
    return matchIntent && matchText;
  });

  const totalVolume = keywords.reduce((sum, k) => sum + k.monthlyVolume, 0);
  const optimizedCount = keywords.filter((k) => k.optimized).length;
  const completedTasks = tasks.filter((t) => t.status === '実装済み').length;

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKwText.trim()) return;
    onAddKeyword({
      keyword: newKwText.trim(),
      intent: newKwIntent,
      monthlyVolume: Number(newKwVolume) || 1000,
      difficulty: '中',
      currentRank: 0,
      targetRank: 5,
      landingPage: '/',
      optimized: false,
    });
    setNewKwText('');
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      area: newTaskArea,
      title: newTaskTitle.trim(),
      impact: newTaskImpact,
      status: '未着手',
    });
    setNewTaskTitle('');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-10">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs text-slate-500">検索流入最適化 · PDCA運営管理</p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          SEO戦略＆サイト改善コンソール
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          「暇」「パーティー」「10分ゲーム」の検索キーワード対策と、サイト回遊率を高める改善バックログを一元管理します。
        </p>
      </div>

      {/* 4-column Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white">
        <div className="p-5 border-b lg:border-b-0 border-r border-slate-200">
          <p className="text-xs text-slate-500">狙う月間検索ボリューム計</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {totalVolume.toLocaleString()}
          </p>
        </div>
        <div className="p-5 border-b lg:border-b-0 lg:border-r border-slate-200">
          <p className="text-xs text-slate-500">メタ・構造化データ最適化</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 tabular-nums">
            {optimizedCount} / {keywords.length} KW
          </p>
        </div>
        <div className="p-5 border-r border-slate-200">
          <p className="text-xs text-slate-500">改善PDCA完了数</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {completedTasks} / {tasks.length} 件
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">JSON-LD 実装状態</p>
          <p className="mt-1 font-display text-lg font-bold text-emerald-600">
            WebApplication 実装済
          </p>
        </div>
      </section>

      {/* Embedded Live SEO Metadata Preview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-slate-950">
          Google検索スニペット・実装済みSEOタグプレビュー
        </h2>
        <div className="border-t border-slate-100 pt-3 space-y-1 max-w-2xl">
          <p className="text-xs text-slate-500 font-mono">https://ui6594868-lang.github.io/yuru-games/</p>
          <p className="text-lg font-semibold text-blue-700">
            10分ゆるゲームズ｜暇つぶし・パーティーで即遊べる無料ゲーム集
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            「暇」「パーティー」「飲み会」ですぐ遊べる、インストール不要・10分完結の無料ブラウザパーティーゲーム集。1人用から8人対戦まで今すぐスタート。
          </p>
        </div>
      </section>

      {/* Keyword Matrix Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">ターゲット検索キーワード戦略</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              「暇」系（1人回遊）と「パーティー」系（複数人シェア）の2軸で自然検索流入を獲得します。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kwSearch}
                onChange={(e) => setKwSearch(e.target.value)}
                placeholder="キーワード検索..."
                className="rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {(['すべて', '暇系', 'パーティー系', '人数・シーン別'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setIntentFilter(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                    intentFilter === tab ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">検索キーワード</th>
                <th className="py-3 px-4 font-semibold">意図分類</th>
                <th className="py-3 px-4 font-semibold text-right">月間検索数</th>
                <th className="py-3 px-4 font-semibold text-right">現在 / 目標順位</th>
                <th className="py-3 px-4 font-semibold">着地ページ</th>
                <th className="py-3 px-4 font-semibold">LP最適化</th>
                <th className="py-3 px-4 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredKeywords.map((kw) => (
                <tr key={kw.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">{kw.keyword}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{kw.intent}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {kw.monthlyVolume.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {kw.currentRank > 0 ? `${kw.currentRank}位` : '未計測'} →{' '}
                    <span className="font-bold text-rose-600">目標 {kw.targetRank}位</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{kw.landingPage}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onToggleKeywordOptimized(kw.id)}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        kw.optimized
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {kw.optimized && <Check className="h-3 w-3" />}
                      <span>{kw.optimized ? '対策済み' : '未対応'}</span>
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteKeyword(kw.id)}
                      aria-label={`${kw.keyword}を削除`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredKeywords.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    条件に一致するキーワードがありません。下のフォームから追加できます。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAddKeyword}
          className="border-t border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center gap-2.5"
        >
          <input
            type="text"
            value={newKwText}
            onChange={(e) => setNewKwText(e.target.value)}
            placeholder="新規狙いキーワード（例：電車 暇つぶし ゲーム）"
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <select
            value={newKwIntent}
            onChange={(e) => setNewKwIntent(e.target.value as SeoKeywordTarget['intent'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="暇系">暇系</option>
            <option value="パーティー系">パーティー系</option>
            <option value="人数・シーン別">人数・シーン別</option>
          </select>
          <input
            type="number"
            min={100}
            step={100}
            value={newKwVolume}
            onChange={(e) => setNewKwVolume(Number(e.target.value))}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            aria-label="月間検索ボリューム"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>キーワード追加</span>
          </button>
        </form>
      </section>

      {/* PDCA Improvement Backlog */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-display text-lg font-bold text-slate-950">運営・改善バックログ (PDCA)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ステータスをクリックすると「未着手 → 検証中 → 実装済み」で進行管理できます。
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50/70">
              <div className="space-y-1">
                <div className="text-xs text-slate-500">
                  <span>{task.area}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>インパクト: {task.impact}</span>
                </div>
                <p className="text-sm font-medium text-slate-900">{task.title}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onCycleTaskStatus(task.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                    task.status === '実装済み'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : task.status === '検証中'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {task.status}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label="タスクを削除"
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddTask}
          className="border-t border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center gap-2.5"
        >
          <select
            value={newTaskArea}
            onChange={(e) => setNewTaskArea(e.target.value as ImprovementTask['area'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="SEO・集客">SEO・集客</option>
            <option value="ゲーム体験">ゲーム体験</option>
            <option value="収益化">収益化</option>
            <option value="SNS拡散">SNS拡散</option>
          </select>
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="改善施策を入力（例：ゲーム別のOGP画像生成）"
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <select
            value={newTaskImpact}
            onChange={(e) => setNewTaskImpact(e.target.value as ImprovementTask['impact'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="大">影響度：大</option>
            <option value="中">影響度：中</option>
            <option value="小">影響度：小</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>改善案を追加</span>
          </button>
        </form>
      </section>
    </main>
  );
};
