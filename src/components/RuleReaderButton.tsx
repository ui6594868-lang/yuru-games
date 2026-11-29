import React, { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface RuleReaderButtonProps {
  script: string;
}

export const RuleReaderButton: React.FC<RuleReaderButtonProps> = ({ script }) => {
  const [speaking, setSpeaking] = useState(false);
  const supported = soundEngine.isSpeechSupported();

  useEffect(() => {
    return () => {
      soundEngine.stopSpeaking();
    };
  }, []);

  if (!supported) return null;

  const handleToggle = () => {
    if (speaking) {
      soundEngine.stopSpeaking();
      setSpeaking(false);
      return;
    }

    const started = soundEngine.speak(script, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });

    if (started) {
      setSpeaking(true);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        speaking
          ? 'border-rose-600 bg-rose-50 text-rose-700 hover:bg-rose-100'
          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:text-slate-950'
      }`}
    >
      {speaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{speaking ? '読み上げ停止' : 'ルールを読み上げる'}</span>
    </button>
  );
};
