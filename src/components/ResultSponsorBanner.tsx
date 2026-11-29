import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useAdConfig } from '../context/AdConfigContext';
import { AdUnit } from './AdUnit';

interface ResultSponsorBannerProps {
  visible: boolean;
  shareText: string;
  onSponsorClick: () => void;
}

export const ResultSponsorBanner: React.FC<ResultSponsorBannerProps> = ({
  visible,
  shareText,
  onSponsorClick,
}) => {
  const [copied, setCopied] = useState(false);
  const adConfig = useAdConfig();

  const handleCopyShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="text-sm text-slate-700">
          <p className="font-semibold text-slate-900">結果をLINEやXにシェア</p>
          <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{shareText}</p>
        </div>
        <button
          type="button"
          onClick={handleCopyShare}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'コピーしました' : '結果テキストをコピー'}</span>
        </button>
      </div>

      {visible && (
        <AdUnit
          placement="result"
          adConfig={adConfig}
          fallbackHeadline="宅飲み・パーティーがもっと盛り上がる人気ボードゲーム＆おつまみ特集"
          fallbackSubcopy="10分ゲームの合間に頼めるドリンク＆話題のカードゲームまとめをチェック。"
          onSponsorClick={onSponsorClick}
        />
      )}
    </div>
  );
};
