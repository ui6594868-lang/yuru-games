import React, { createContext, useContext } from 'react';
import { AdConfig } from '../types';

export const DEFAULT_AD_CONFIG: AdConfig = {
  publisherId: '',
  lobbySlotId: '',
  resultSlotId: '',
  affiliateUrl: '',
  affiliateTitle: 'パーティーの買い出し＆人気ボードゲーム特集',
  operatorName: '10分ゆるゲームズ運営事務局',
  contactEmail: 'ui6594868@gmail.com',
  customDomain: 'ui6594868-lang.github.io/yuru-games',
};

const AdConfigContext = createContext<AdConfig>(DEFAULT_AD_CONFIG);

export const AdConfigProvider: React.FC<{
  value: AdConfig;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <AdConfigContext.Provider value={value}>{children}</AdConfigContext.Provider>
);

export function useAdConfig(): AdConfig {
  return useContext(AdConfigContext);
}
