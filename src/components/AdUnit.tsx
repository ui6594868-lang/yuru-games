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
      <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-center overflow-hidden">
        <p className="text-[10px] text-slate-400 mb-1">スポンサーリンク</p>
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
    <div className="flex flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:px-4 sm:py-3">
      <div className="min-w-0 flex-1">
        <div className="text-[10px] sm:text-xs text-slate-500">
          <span>PR</span>
          <span className="mx-1" aria-hidden="true">·</span>
          <span>おすすめ特集</span>
        </div>
        <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{titleToShow}</p>
        <p className="hidden sm:block text-xs text-slate-600 truncate">{fallbackSubcopy}</p>
      </div>

      {targetUrl ? (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={onSponsorClick}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-white hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0"
        >
          <span>見る</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      ) : (
        <button
          type="button"
          onClick={onSponsorClick}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>見る</span>
          <ExternalLink className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};
