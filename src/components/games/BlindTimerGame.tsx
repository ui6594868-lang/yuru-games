import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, EyeOff, Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';

interface BlindTimerGameProps {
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

export const BlindTimerGame: React.FC<BlindTimerGameProps> = ({
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(['プレイヤー1']);
  const [newPlayer, setNewPlayer] = useState('');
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
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>ゲーム一覧に戻る</span>
        </button>
        <div className="text-xs text-slate-500">
          <span>10秒ストップ！体内時計</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>目標 {targetSec}.00 秒</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              10秒ストップ！体内時計チャレンジ
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              スタート後3秒を過ぎるとタイマーの数字が真っ暗に隠れます！頭の中でカウントして、目標タイムぴったりでストップボタンを押そう。1人で極めるも良し、飲み会で一番ズレた人が負けも良し！
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-900">
              参加プレイヤー ({players.length}/8人 · 1人ならタイムアタック)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {players.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <input
                    type="text"
                    value={p}
                    maxLength={12}
                    onChange={(e) => setPlayers((prev) => prev.map((x, i) => (i === idx ? e.target.value : x)))}
                    className="w-full bg-transparent text-sm font-medium text-slate-900 focus:outline-none"
                  />
                  {players.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPlayers((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {players.length < 8 && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlayer}
                  onChange={(e) => setNewPlayer(e.target.value)}
                  placeholder="友達の名前を追加すると勝負に..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newPlayer.trim()) return;
                    setPlayers((prev) => [...prev, newPlayer.trim()]);
                    setNewPlayer('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>追加</span>
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">目標タイム</label>
            <select
              value={targetSec}
              onChange={(e) => setTargetSec(Number(e.target.value))}
              className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value={5}>5.00 秒（お手軽）</option>
              <option value={10}>10.00 秒（王道）</option>
              <option value={15}>15.00 秒（上級・緊張感MAX）</option>
            </select>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            チャレンジ開始
          </button>
        </section>
      )}

      {phase === 'READY' && (
        <section className="rounded-2xl border border-slate-200 bg-slate-950 p-8 sm:p-10 text-center text-white space-y-6">
          <p className="font-mono text-xs text-slate-400 tabular-nums">
            チャレンジャー {turnIdx + 1} / {players.length}
          </p>
          <h2 className="font-display text-3xl font-extrabold">{players[turnIdx]} さんの挑戦</h2>
          <p className="text-sm text-slate-300">
            目標は <span className="font-mono font-bold text-rose-400">{targetSec}.00 秒</span>。{blindThreshold}秒を過ぎると画面が隠れます！
          </p>
          <button
            type="button"
            onClick={beginTimer}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-8 py-4 text-base font-bold text-white hover:bg-rose-500 cursor-pointer"
          >
            <Play className="h-5 w-5" />
            <span>スタート！</span>
          </button>
        </section>
      )}

      {phase === 'RUNNING' && (
        <section className="rounded-2xl border border-slate-200 bg-slate-950 p-8 sm:p-12 text-center text-white space-y-8">
          <p className="text-xs font-semibold text-slate-400">
            目標：{targetSec}.00 秒 · {players[turnIdx]}
          </p>

          <div className="py-6">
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
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-12 py-5 text-xl font-extrabold text-white hover:bg-rose-500 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Square className="h-5 w-5 fill-current" />
            <span>ここでストップ！</span>
          </button>
        </section>
      )}

      {phase === 'TURN_RESULT' && lastRecord && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-6">
          <p className="text-xs font-semibold text-slate-500">{lastRecord.player} さんの記録</p>
          <div className="font-mono text-5xl sm:text-6xl font-extrabold text-slate-950 tabular-nums">
            {lastRecord.stoppedAt.toFixed(2)} 秒
          </div>
          <p className="font-mono text-lg font-bold text-rose-600 tabular-nums">
            目標 {targetSec}.00 秒との誤差：{lastRecord.diff <= 0.15 ? '神業！ ' : ''}±{lastRecord.diff.toFixed(2)} 秒
          </p>

          <button
            type="button"
            onClick={handleNext}
            className="w-full sm:w-auto rounded-xl bg-slate-900 px-8 py-3.5 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            {turnIdx + 1 < players.length ? '次の人へバトンタッチ' : '最終ランキングを見る'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold text-rose-600">最終結果</p>
            <h2 className="font-display text-3xl font-extrabold text-slate-950">
              {players.length === 1
                ? `誤差 ±${sortedRecords[0]?.diff.toFixed(2)} 秒！`
                : `1位：${sortedRecords[0]?.player}（誤差 ±${sortedRecords[0]?.diff.toFixed(2)} 秒）`}
            </h2>
          </div>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 p-4">
            {sortedRecords.map((rec, rank) => (
              <div key={`${rec.player}-${rank}`} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-semibold text-slate-900">
                  {rank + 1}位 · {rec.player}
                </span>
                <span className="font-mono text-slate-700 tabular-nums">
                  {rec.stoppedAt.toFixed(2)}s (誤差 ±{rec.diff.toFixed(2)}s)
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startGame}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>もう1回チャレンジ</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('TITLE_MENU')}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              設定へ戻る
            </button>
          </div>

          <ResultSponsorBanner
            visible={showResultBanner}
            shareText={`【JUPPON 10秒ストップ】目標${targetSec}.00秒に対して ${sortedRecords[0]?.stoppedAt.toFixed(2)}秒（誤差 ±${sortedRecords[0]?.diff.toFixed(2)}秒）を記録！`}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
