import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { GAME_CATALOG } from '../data/portalData';
import { AdConfig, GameId, GamePlayStats, MonetizationSlots, RevenueLedgerEntry } from '../types';

interface RevenueManagerViewProps {
  playStats: Record<GameId, GamePlayStats>;
  monetizationSlots: MonetizationSlots;
  ledgerEntries: RevenueLedgerEntry[];
  adConfig: AdConfig;
  onUpdateAdConfig: (next: AdConfig) => void;
  onToggleSlot: (key: keyof MonetizationSlots) => void;
  onAddLedgerEntry: (entry: Omit<RevenueLedgerEntry, 'id'>) => void;
  onToggleEntryStatus: (id: string) => void;
  onDeleteLedgerEntry: (id: string) => void;
}

export const RevenueManagerView: React.FC<RevenueManagerViewProps> = ({
  playStats,
  monetizationSlots,
  ledgerEntries,
  adConfig,
  onUpdateAdConfig,
  onToggleSlot,
  onAddLedgerEntry,
  onToggleEntryStatus,
  onDeleteLedgerEntry,
}) => {
  const [dailyPv, setDailyPv] = useState(3500);
  const [rpmYen, setRpmYen] = useState(420);
  const [monthlySponsorDeal, setMonthlySponsorDeal] = useState(85000);

  const [categoryFilter, setCategoryFilter] = useState<'すべて' | RevenueLedgerEntry['category']>('すべて');
  const [newDate, setNewDate] = useState('2026-11-29');
  const [newCategory, setNewCategory] = useState<RevenueLedgerEntry['category']>('アドセンス広告');
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('15000');

  const totalPlays = Object.values(playStats).reduce((acc, s) => acc + s.plays, 0);
  const totalImpressions = Object.values(playStats).reduce((acc, s) => acc + s.adImpressions, 0);
  const totalClicks = Object.values(playStats).reduce((acc, s) => acc + s.adClicks, 0);

  const totalIncome = ledgerEntries
    .filter((e) => e.amount > 0)
    .reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = ledgerEntries
    .filter((e) => e.amount < 0)
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  const netProfit = totalIncome - totalExpense;

  const estimatedMonthlyAdRevenue = Math.round(((dailyPv * 30) / 1000) * rpmYen);
  const estimatedTotalMonthly = estimatedMonthlyAdRevenue + monthlySponsorDeal;

  const filteredLedger = ledgerEntries.filter(
    (e) => categoryFilter === 'すべて' || e.category === categoryFilter
  );

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(newAmount);
    if (!newTitle.trim() || Number.isNaN(numeric) || numeric === 0) return;
    const normalizedAmount =
      newCategory === 'サーバー・ドメイン費' ? -Math.abs(numeric) : Math.abs(numeric);
    onAddLedgerEntry({
      date: newDate,
      category: newCategory,
      title: newTitle.trim(),
      amount: normalizedAmount,
      status: '確定',
    });
    setNewTitle('');
  };

  const slotConfigs: { key: keyof MonetizationSlots; title: string; desc: string; effect: string }[] = [
    {
      key: 'resultBanner',
      title: 'リザルト画面終了後バナー',
      desc: '各ゲーム決着後にシェア導線の下へクリーンなPRカードを表示します。',
      effect: '推定 +¥180 RPM',
    },
    {
      key: 'lobbyNativeSponsor',
      title: 'ゲーム広場ネイティブ協賛枠',
      desc: 'トップのゲーム一覧直下に幹事向けクーポンや商品タイアップ枠を表示します。',
      effect: '固定月額 / 送客CV',
    },
    {
      key: 'premiumThemeUpsell',
      title: '幹事向けカスタムお題パス導線',
      desc: '広告非表示＆社内イベント・合コン用の独自お題作成機能を有料化します。',
      effect: '買い切り ¥300〜',
    },
    {
      key: 'tipJarFooter',
      title: 'フッター応援サポートリンク',
      desc: '「10分楽しめたら開発を応援」の少額サポート導線をフッターに表示します。',
      effect: '継続ファン収益',
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-10">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs text-slate-500">広告枠制御 · 収益シミュレーション · 収支台帳</p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          ウェブサイト収益管理コンソール
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          ゲーム広場の実際のプレイ数・広告表示と連動しながら、マネタイズ枠のON/OFFと月次収支をリアルタイムで管理します。
        </p>
      </div>

      {/* 4-column Financial & Telemetry KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white">
        <div className="p-5 border-b lg:border-b-0 border-r border-slate-200">
          <p className="text-xs text-slate-500">今月の粗利（収益 − 経費）</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 tabular-nums">
            ¥{netProfit.toLocaleString()}
          </p>
        </div>
        <div className="p-5 border-b lg:border-b-0 lg:border-r border-slate-200">
          <p className="text-xs text-slate-500">月間シミュレーション売上</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            ¥{estimatedTotalMonthly.toLocaleString()}
          </p>
        </div>
        <div className="p-5 border-r border-slate-200">
          <p className="text-xs text-slate-500">この端末での累計プレイ数</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {totalPlays.toLocaleString()} 回
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">広告枠計測（Imp / Click）</p>
          <p className="mt-1 font-mono text-2xl font-bold text-rose-600 tabular-nums">
            {totalImpressions} / {totalClicks}
          </p>
        </div>
      </section>

      {/* Live Monetization Placement Toggles + Simulator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              広告・マネタイズ枠のライブ切替
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              スイッチを切り替えると、実際のゲーム広場やゲーム終了画面の広告枠が即座に反映されます。
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {slotConfigs.map((slot) => {
              const enabled = monetizationSlots[slot.key];
              return (
                <div key={slot.key} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{slot.title}</p>
                      <span className="font-mono text-xs text-slate-500">{slot.effect}</span>
                    </div>
                    <p className="text-xs text-slate-600">{slot.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleSlot(slot.key)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      enabled
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {enabled ? '公開中 ON' : '停止中 OFF'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">月間収益シミュレーター</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              検索流入の増加に応じた売上イメージを即座に試算できます。
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>1日あたりPV数</span>
                <span className="font-mono tabular-nums">{dailyPv.toLocaleString()} PV/日</span>
              </div>
              <input
                type="range"
                min={500}
                max={30000}
                step={500}
                value={dailyPv}
                onChange={(e) => setDailyPv(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>広告RPM（1,000PVあたり単価）</span>
                <span className="font-mono tabular-nums">¥{rpmYen}</span>
              </div>
              <input
                type="range"
                min={150}
                max={1200}
                step={30}
                value={rpmYen}
                onChange={(e) => setRpmYen(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                タイアップ・アフィリエイト月額見込み (¥)
              </label>
              <input
                type="number"
                step={5000}
                value={monthlySponsorDeal}
                onChange={(e) => setMonthlySponsorDeal(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2 font-mono tabular-nums">
            <div className="flex justify-between text-xs text-slate-600">
              <span>月間広告予測 ({(dailyPv * 30).toLocaleString()} PV)</span>
              <span>¥{estimatedMonthlyAdRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-950">
              <span>想定月商合計</span>
              <span className="text-rose-600">¥{estimatedTotalMonthly.toLocaleString()} / 月</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>年商換算</span>
              <span>¥{(estimatedTotalMonthly * 12).toLocaleString()} / 年</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live AdSense & Affiliate Configuration */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              本番 Google AdSense・アフィリエイト連携設定
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              審査通過後に発行される ID を入力すると、ゲーム広場とリザルト画面が自動で本物の広告タグに切り替わります。
            </p>
          </div>
          <span
            className={`rounded-md px-3 py-1 text-xs font-semibold border whitespace-nowrap shrink-0 ${
              adConfig.publisherId.trim().startsWith('ca-pub-')
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {adConfig.publisherId.trim().startsWith('ca-pub-')
              ? 'AdSense 本番タグ有効'
              : '現在はPR枠プレビュー中'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              AdSense パブリッシャーID
            </label>
            <input
              type="text"
              value={adConfig.publisherId}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, publisherId: e.target.value })}
              placeholder="ca-pub-0000000000000000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ロビー広告スロットID
            </label>
            <input
              type="text"
              value={adConfig.lobbySlotId}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, lobbySlotId: e.target.value })}
              placeholder="例：1234567890"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ゲーム終了画面スロットID
            </label>
            <input
              type="text"
              value={adConfig.resultSlotId}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, resultSlotId: e.target.value })}
              placeholder="例：0987654321"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              アフィリエイト紹介リンクURL（Amazon・楽天・A8など）
            </label>
            <input
              type="url"
              value={adConfig.affiliateUrl}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, affiliateUrl: e.target.value })}
              placeholder="https://amzn.to/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              PR枠の見出しテキスト
            </label>
            <input
              type="text"
              value={adConfig.affiliateTitle}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, affiliateTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              運営者名（お問い合わせページ表示用）
            </label>
            <input
              type="text"
              value={adConfig.operatorName}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, operatorName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              問い合わせ先メールアドレス
            </label>
            <input
              type="email"
              value={adConfig.contactEmail}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, contactEmail: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              取得した独自ドメイン
            </label>
            <input
              type="text"
              value={adConfig.customDomain}
              onChange={(e) => onUpdateAdConfig({ ...adConfig, customDomain: e.target.value })}
              placeholder="例：juppon-games.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>
      </section>

      {/* Per-Game Performance Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-display text-lg font-bold text-slate-950">タイトル別エンゲージメント＆収益貢献</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">ゲーム名</th>
                <th className="py-3 px-4 font-semibold text-right">プレイ回数</th>
                <th className="py-3 px-4 font-semibold text-right">完走率</th>
                <th className="py-3 px-4 font-semibold text-right">バナー表示</th>
                <th className="py-3 px-4 font-semibold">収益化ポイント</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GAME_CATALOG.map((g) => {
                const st = playStats[g.id];
                const rate = st.plays > 0 ? Math.round((st.completions / st.plays) * 100) : 0;
                return (
                  <tr key={g.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{g.title}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{st.plays.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{rate}%</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{st.adImpressions.toLocaleString()}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{g.monetizationHook}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Revenue Ledger */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">収支台帳</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              広告・タイアップ売上とサーバー維持費を管理します（ブラウザに自動保存）。
            </p>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'すべて' | RevenueLedgerEntry['category'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          >
            <option value="すべて">すべてのカテゴリ</option>
            <option value="アドセンス広告">アドセンス広告</option>
            <option value="企業タイアップ">企業タイアップ</option>
            <option value="アフィリエイト">アフィリエイト</option>
            <option value="有料お題パック">有料お題パック</option>
            <option value="サーバー・ドメイン費">サーバー・ドメイン費</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">日付</th>
                <th className="py-3 px-4 font-semibold">カテゴリ</th>
                <th className="py-3 px-4 font-semibold">内容</th>
                <th className="py-3 px-4 font-semibold">ステータス</th>
                <th className="py-3 px-4 font-semibold text-right">金額 (¥)</th>
                <th className="py-3 px-4 font-semibold text-right">削除</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLedger.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">{entry.date}</td>
                  <td className="py-3 px-4 text-xs text-slate-700">{entry.category}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{entry.title}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onToggleEntryStatus(entry.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                        entry.status === '確定'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {entry.status}
                    </button>
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono font-bold tabular-nums ${
                      entry.amount >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {entry.amount >= 0 ? `+¥${entry.amount.toLocaleString()}` : `-¥${Math.abs(entry.amount).toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteLedgerEntry(entry.id)}
                      aria-label={`${entry.title}を削除`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLedger.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    まだ収支の記録はありません。下のフォームから実際の売上やドメイン費を追加できます。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAddEntry}
          className="border-t border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center gap-2.5"
        >
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as RevenueLedgerEntry['category'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="アドセンス広告">アドセンス広告</option>
            <option value="企業タイアップ">企業タイアップ</option>
            <option value="アフィリエイト">アフィリエイト</option>
            <option value="有料お題パック">有料お題パック</option>
            <option value="サーバー・ドメイン費">サーバー・ドメイン費（支出）</option>
          </select>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="案件・明細タイトル..."
            className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="金額"
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>台帳に記録</span>
          </button>
        </form>
      </section>
    </main>
  );
};
