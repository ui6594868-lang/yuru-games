import React, { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { AdConfig } from '../types';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdUnitProps {
  placement: 'lobby' | 'result';
  adConfig: AdConfig;
  fallbackHeadline: string;
  fallbackSubcopy: string;
  onSponsorClick: () => void;
}

export const AdUnit: React.FC<AdUnitProps> = ({
  placement,
  adConfig,
  fallbackHeadline,
  fallbackSubcopy,
  onSponsorClick,
}) => {
  const pushedRef = useRef(false);
  const slotId = placement === 'lobby' ? adConfig.lobbySlotId : adConfig.resultSlotId;
  const hasRealAdSense =
    adConfig.publisherId.trim().startsWith('ca-pub-') && slotId.trim().length > 0;

  useEffect(() => {
    if (!hasRealAdSense) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-adsense-client="${adConfig.publisherId.trim()}"]`
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adConfig.publisherId.trim()
      )}`;
      script.crossOrigin = 'anonymous';
      script.dataset.adsenseClient = adConfig.publisherId.trim();
      document.head.appendChild(script);
    }

    if (!pushedRef.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch {
        // Ignore duplicate push errors in dev
      }
    }
  }, [hasRealAdSense, adConfig.publisherId, slotId]);

  if (hasRealAdSense) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-3 text-center overflow-hidden">
        <p className="text-[11px] text-slate-400 mb-1">スポンサーリンク</p>
        <ins
          className="adsbygoogle block"
          data-ad-client={adConfig.publisherId.trim()}
          data-ad-slot={slotId.trim()}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  const targetUrl = adConfig.affiliateUrl.trim();
  const titleToShow =
    placement === 'lobby' && adConfig.affiliateTitle.trim()
      ? adConfig.affiliateTitle.trim()
      : fallbackHeadline;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <div className="space-y-1">
        <div className="text-xs text-slate-500">
          <span>PR</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>おすすめパーティー特集</span>
        </div>
        <p className="text-sm font-semibold text-slate-900">{titleToShow}</p>
        <p className="text-xs text-slate-600">{fallbackSubcopy}</p>
      </div>

      {targetUrl ? (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={onSponsorClick}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0"
        >
          <span>詳しく見る</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      ) : (
        <button
          type="button"
          onClick={onSponsorClick}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>詳しく見る</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
