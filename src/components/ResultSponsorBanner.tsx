import React from 'react';
import { useAdConfig } from '../context/AdConfigContext';
import { AdUnit } from './AdUnit';

interface ResultSponsorBannerProps {
  visible: boolean;
  shareText?: string;
  onSponsorClick: () => void;
}

export const ResultSponsorBanner: React.FC<ResultSponsorBannerProps> = ({
  visible,
  onSponsorClick,
}) => {
  const adConfig = useAdConfig();

  if (!visible) return null;

  return (
    <div className="shrink-0">
      <AdUnit
        placement="result"
        adConfig={adConfig}
        fallbackHeadline="宅飲み・パーティーがもっと盛り上がる人気ボードゲーム＆おつまみ特集"
        fallbackSubcopy="10分ゲームの合間に頼めるドリンク＆話題のカードゲームまとめをチェック。"
        onSponsorClick={onSponsorClick}
      />
    </div>
  );
};
