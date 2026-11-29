import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  AdConfig,
  AdminTab,
  GameId,
  GamePlayStats,
  GameRoadmapItem,
  ImprovementTask,
  MonetizationSlots,
  RevenueLedgerEntry,
  SeoKeywordTarget,
} from '../types';
import { RevenueManagerView } from './RevenueManagerView';
import { OpsSeoView } from './OpsSeoView';
import { RoadmapView } from './RoadmapView';

interface OpsAdminShellProps {
  playStats: Record<GameId, GamePlayStats>;
  monetizationSlots: MonetizationSlots;
  ledgerEntries: RevenueLedgerEntry[];
  seoKeywords: SeoKeywordTarget[];
  improvementTasks: ImprovementTask[];
  roadmapItems: GameRoadmapItem[];
  adConfig: AdConfig;
  onUpdateAdConfig: (next: AdConfig) => void;
  onBackToSite: () => void;
  onToggleSlot: (key: keyof MonetizationSlots) => void;
  onAddLedgerEntry: (entry: Omit<RevenueLedgerEntry, 'id'>) => void;
  onToggleEntryStatus: (id: string) => void;
  onDeleteLedgerEntry: (id: string) => void;
  onAddKeyword: (kw: Omit<SeoKeywordTarget, 'id'>) => void;
  onToggleKeywordOptimized: (id: string) => void;
  onDeleteKeyword: (id: string) => void;
  onAddTask: (task: Omit<ImprovementTask, 'id'>) => void;
  onCycleTaskStatus: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddIdea: (item: Omit<GameRoadmapItem, 'id'>) => void;
  onCycleRoadmapStatus: (id: string) => void;
  onDeleteIdea: (id: string) => void;
  onLaunchGame: (id: GameId) => void;
}

export const OpsAdminShell: React.FC<OpsAdminShellProps> = (props) => {
  const [tab, setTab] = useState<AdminTab>('revenue');

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={props.onBackToSite}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>公開サイトに戻る</span>
          </button>
          <span className="text-xs font-semibold text-slate-500">運営者専用スタジオ</span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 w-fit">
          <button
            type="button"
            onClick={() => setTab('revenue')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'revenue' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            収益管理
          </button>
          <button
            type="button"
            onClick={() => setTab('seo')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'seo' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            SEO・サイト改善
          </button>
          <button
            type="button"
            onClick={() => setTab('roadmap')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'roadmap' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            新規ゲーム企画
          </button>
        </div>
      </div>

      {tab === 'revenue' && (
        <RevenueManagerView
          playStats={props.playStats}
          monetizationSlots={props.monetizationSlots}
          ledgerEntries={props.ledgerEntries}
          adConfig={props.adConfig}
          onUpdateAdConfig={props.onUpdateAdConfig}
          onToggleSlot={props.onToggleSlot}
          onAddLedgerEntry={props.onAddLedgerEntry}
          onToggleEntryStatus={props.onToggleEntryStatus}
          onDeleteLedgerEntry={props.onDeleteLedgerEntry}
        />
      )}

      {tab === 'seo' && (
        <OpsSeoView
          keywords={props.seoKeywords}
          tasks={props.improvementTasks}
          onAddKeyword={props.onAddKeyword}
          onToggleKeywordOptimized={props.onToggleKeywordOptimized}
          onDeleteKeyword={props.onDeleteKeyword}
          onAddTask={props.onAddTask}
          onCycleTaskStatus={props.onCycleTaskStatus}
          onDeleteTask={props.onDeleteTask}
        />
      )}

      {tab === 'roadmap' && (
        <RoadmapView
          items={props.roadmapItems}
          onAddIdea={props.onAddIdea}
          onCycleStatus={props.onCycleRoadmapStatus}
          onDeleteIdea={props.onDeleteIdea}
          onLaunchGame={props.onLaunchGame}
        />
      )}
    </div>
  );
};
