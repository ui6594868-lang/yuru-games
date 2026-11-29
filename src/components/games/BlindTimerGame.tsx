import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, EyeOff, Play, RotateCcw, Square } from 'lucide-react';
import { makeFunnyPlayerNames } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';
import { RuleReaderButton } from '../RuleReaderButton';

interface BlindTimerGameProps {
  initialPlayerCount?: number;
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'READY' | 'RUNNING' | 'TURN_RESULT' | 'GAME_OVER';

interface AttemptRecord {
  player: string;
  stoppedAt: number;
  diff: number;
}

const makePlayers = (count: number) => makeFunnyPlayerNames(count);

export const BlindTimerGame: React.FC<BlindTimerGameProps> = ({
  initialPlayerCount,
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const defaultCount = Math.min(8, Math.max(1, initialPlayerCount ?? 1));
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(() => makePlayers(defaultCount));
  const [targetSec, setTargetSec] = useState(10);

  const [turnIdx, setTurnIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [records, setRecords] = useState<AttemptRecord[]>([]);
  const [startedAt, setStartedAt] = useState(Date.now());
  const rafRef = useRef<number | null>(null);
  const timerStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startGame = () => {
    soundEngine.playSuccess();
    setTurnIdx(0);
    setRecords([]);
    setElapsedSec(0);
    setStartedAt(Date.now());
    setPhase('READY');
    onGameStart();
  };

  const beginTimer = () => {
    soundEngine.playFlip();
    timerStartRef.current = performance.now();
    setElapsedSec(0);
    setPhase('RUNNING');

    const loop = (now: number) => {
      const sec = (now - timerStartRef.current) / 1000;
      setElapsedSec(sec);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const stopTimer = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const exact = (performance.now() - timerStartRef.current) / 1000;
    const diff = Math.abs(exact - targetSec);
    setElapsedSec(exact);

    if (diff <= 0.2) {
      soundEngine.playFanfare();
    } else if (diff <= 0.8) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playBuzz();
    }

    const updated = [...records, { player: players[turnIdx], stoppedAt: exact, diff }];
    setRecords(updated);
    setPhase('TURN_RESULT');
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (turnIdx + 1 < players.length) {
      setTurnIdx((i) => i + 1);
      setPhase('READY');
    } else {
      setPhase('GAME_OVER');
      const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
      onGameComplete(mins);
    }
  };

  const blindThreshold = targetSec <= 5 ? 1.8 : 3.0;
  const isBlind = elapsedSec >= blindThreshold;
  const lastRecord = records[records.length - 1];
  const sortedRecords = [...records].sort((a, b) => a.diff - b.diff);

  return (
    <div className="mx-auto max-w-3xl w-full h-full flex flex-col px-3 py-2 sm:px-6 sm:py-4 overflow-hidden">
      <div className="mb-2 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>戻る</span>
        </button>
        <div className="text-[11px] sm:text-xs text-slate-500">
          <span>10秒ストップ！</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>目標 {targetSec}.00 秒</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="space-y-1.5 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                10秒ストップ！体内時計
              </h1>
              <RuleReaderButton script="ルールを説明します。10秒ストップ、体内時計チャレンジ。スタートから3秒たつとタイマーの数字が真っ暗に隠れます。頭の中で秒数を数えて、目標タイムぴったりでストップを押してください。" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              3秒で数字が真っ暗に！頭の中で数えて目標タイムぴったりで止めよう！
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-semibold text-slate-900">
              参加人数 ({players.length}人 · {players.length === 1 ? 'タイムアタック' : '対戦'})
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 sm:gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => {
                const active = players.length === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setPlayers(makePlayers(count));
                    }}
                    className={`rounded-lg border py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {count}人
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">目標タイム</label>
            <select
              value={targetSec}
              onChange={(e) => setTargetSec(Number(e.target.value))}
              className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
            >
              <option value={5}>5.00 秒（お手軽）</option>
              <option value={10}>10.00 秒（王道）</option>
              <option value={15}>15.00 秒（上級）</option>
            </select>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
          >
            チャレンジ開始
          </button>
        </section>
      )}

      {phase === 'READY' && (
        <section className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-950 p-5 sm:p-8 text-center text-white space-y-4 overflow-y-auto">
          {players.length > 1 && (
            <p className="text-xs font-bold text-amber-300">
              {turnIdx > 0
                ? `スマホを次の人（${turnIdx + 1}人目）へ渡してください`
                : `スマホを 1人目 の人が持ってください`}
              <span className="ml-2 font-mono text-slate-400 tabular-nums">
                ({turnIdx + 1} / {players.length})
              </span>
            </p>
          )}
          <h2 className="font-display text-xl sm:text-3xl font-extrabold leading-snug">
            {players.length > 1
              ? `${turnIdx + 1}人目のあなたは「${players[turnIdx]}」さんです`
              : `あなたは「${players[0]}」さんです`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            スタートを押して、<span className="font-mono font-bold text-rose-400">{targetSec}.00 秒</span> ぴったりを目指してストップしてください！（{blindThreshold}秒で画面が隠れます）
          </p>
          <button
            type="button"
            onClick={beginTimer}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-8 py-3.5 text-base font-bold text-white hover:bg-rose-500 cursor-pointer"
          >
            <Play className="h-5 w-5" />
            <span>スタート！</span>
          </button>
        </section>
      )}

      {phase === 'RUNNING' && (
        <section className="flex-1 min-h-0 flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-slate-950 p-5 sm:p-10 text-center text-white overflow-y-auto">
          <p className="text-xs font-semibold text-slate-400">
            目標：{targetSec}.00 秒 · {players[turnIdx]}
          </p>

          <div className="my-auto py-4">
            {!isBlind ? (
              <div className="font-mono text-6xl sm:text-7xl font-extrabold text-white tabular-nums">
                {elapsedSec.toFixed(2)}s
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-2 text-rose-400">
                <EyeOff className="h-12 w-12" />
                <p className="font-display text-2xl font-bold tracking-wider">目隠しカウント中…</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={stopTimer}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-12 py-4 text-xl font-extrabold text-white hover:bg-rose-500 active:scale-[0.98] transition-transform cursor-pointer shrink-0"
          >
            <Square className="h-5 w-5 fill-current" />
            <span>ここでストップ！</span>
          </button>
        </section>
      )}

      {phase === 'TURN_RESULT' && lastRecord && (
        <section className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-4 overflow-y-auto">
          <p className="text-xs font-semibold text-slate-500">{lastRecord.player} さんの記録</p>
          <div className="font-mono text-5xl sm:text-6xl font-extrabold text-slate-950 tabular-nums">
            {lastRecord.stoppedAt.toFixed(2)} 秒
          </div>
          <p className="font-mono text-base sm:text-lg font-bold text-rose-600 tabular-nums">
            目標 {targetSec}.00 秒との誤差：{lastRecord.diff <= 0.15 ? '神業！ ' : ''}±{lastRecord.diff.toFixed(2)} 秒
          </p>

          <button
            type="button"
            onClick={handleNext}
            className="w-full sm:w-auto rounded-xl bg-slate-900 px-8 py-3.5 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            {turnIdx + 1 < players.length ? '次の人へ渡す' : '最終ランキングを見る'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="text-center space-y-1 border-b border-slate-200 pb-3 shrink-0">
            <p className="text-xs font-semibold text-rose-600">最終結果</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              {players.length === 1
                ? `誤差 ±${sortedRecords[0]?.diff.toFixed(2)} 秒！`
                : `1位：${sortedRecords[0]?.player}（±${sortedRecords[0]?.diff.toFixed(2)}s）`}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 p-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {sortedRecords.map((rec, rank) => (
              <div key={`${rec.player}-${rank}`} className="flex items-center justify-between text-xs sm:text-sm py-0.5">
                <span className="truncate font-semibold text-slate-900">
                  {rank + 1}位 · {rec.player}
                </span>
                <span className="font-mono text-slate-700 tabular-nums shrink-0 ml-1">
                  {rec.stoppedAt.toFixed(2)}s
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={startGame}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>もう1回遊ぶ</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('TITLE_MENU')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              設定へ
            </button>
          </div>

          <ResultSponsorBanner
            visible={showResultBanner}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
