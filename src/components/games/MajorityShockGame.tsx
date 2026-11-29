import React, { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { MAJORITY_DILEMMAS, MajorityDilemma, makeFunnyPlayerNames } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';
import { RuleReaderButton } from '../RuleReaderButton';

interface MajorityShockGameProps {
  initialPlayerCount?: number;
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'VOTING' | 'ROUND_SUMMARY' | 'GAME_OVER';

const makePlayers = (count: number) => makeFunnyPlayerNames(count);

export const MajorityShockGame: React.FC<MajorityShockGameProps> = ({
  initialPlayerCount,
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const defaultCount = Math.min(10, Math.max(3, initialPlayerCount ?? 4));
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(() => makePlayers(defaultCount));
  const [totalRounds, setTotalRounds] = useState(5);

  const [round, setRound] = useState(1);
  const [dilemmas, setDilemmas] = useState<MajorityDilemma[]>([]);
  const [voterIdx, setVoterIdx] = useState(0);
  const [roundChoices, setRoundChoices] = useState<('A' | 'B')[]>([]);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [startedAt, setStartedAt] = useState(Date.now());

  const startGame = () => {
    soundEngine.playSuccess();
    const shuffled = [...MAJORITY_DILEMMAS];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setDilemmas(shuffled.slice(0, totalRounds));
    setRound(1);
    setVoterIdx(0);
    setRoundChoices([]);
    setScores(players.map(() => 0));
    setStartedAt(Date.now());
    setPhase('VOTING');
    onGameStart();
  };

  const currentDilemma = dilemmas[round - 1] || MAJORITY_DILEMMAS[0];

  const handleVote = (choice: 'A' | 'B') => {
    soundEngine.playFlip();
    const updated = [...roundChoices, choice];
    setRoundChoices(updated);

    if (voterIdx + 1 < players.length) {
      setVoterIdx((i) => i + 1);
    } else {
      const countA = updated.filter((c) => c === 'A').length;
      const countB = updated.filter((c) => c === 'B').length;
      if (countA === countB) {
        soundEngine.playSuccess();
        setScores((prev) => prev.map((s) => s + 1));
      } else {
        const majorityChoice: 'A' | 'B' = countA > countB ? 'A' : 'B';
        soundEngine.playFanfare();
        setScores((prev) =>
          prev.map((s, idx) => (updated[idx] === majorityChoice ? s + 1 : s))
        );
      }
      setPhase('ROUND_SUMMARY');
    }
  };

  const handleNextRound = () => {
    soundEngine.playClick();
    if (round >= totalRounds) {
      setPhase('GAME_OVER');
      const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
      onGameComplete(mins);
    } else {
      setRound((r) => r + 1);
      setVoterIdx(0);
      setRoundChoices([]);
      setPhase('VOTING');
    }
  };

  const countA = roundChoices.filter((c) => c === 'A').length;
  const countB = roundChoices.filter((c) => c === 'B').length;
  const isTie = countA === countB;
  const majorityLabel = isTie
    ? '完全引き分け！（全員セーフ +1pt）'
    : countA > countB
    ? `多数派は「${currentDilemma.optionA}」(${countA}票)`
    : `多数派は「${currentDilemma.optionB}」(${countB}票)`;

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
          <span>マジョリティ・ショック！</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{players.length}人</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="space-y-1.5 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                マジョリティ・ショック！
              </h1>
              <RuleReaderButton script="ルールを説明します。マジョリティショック。提示された究極の2択に、スマホを回して秘密で投票します。全員の中で多数派に入れば1ポイント。少数派になった人はショックを受けます。" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              究極の2択に秘密投票！多数派に入れば+1pt、少数派になるとショック！
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-semibold text-slate-900">
              参加人数 ({players.length}人)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 sm:gap-2">
              {[3, 4, 5, 6, 7, 8, 9, 10].map((count) => {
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
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">出題数</label>
            <select
              value={totalRounds}
              onChange={(e) => setTotalRounds(Number(e.target.value))}
              className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
            >
              <option value={3}>3問（約3分）</option>
              <option value={5}>5問（約5分）</option>
              <option value={7}>7問（約8分）</option>
            </select>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
          >
            ゲームスタート
          </button>
        </section>
      )}

      {phase === 'VOTING' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-center overflow-y-auto gap-3">
          <p className="text-xs font-bold text-rose-600 shrink-0">
            {voterIdx > 0
              ? `スマホを次の人（${voterIdx + 1}人目）へ渡してください`
              : `スマホを 1人目 の人が持ってください`}
            <span className="ml-2 font-mono text-slate-400 tabular-nums">
              第{round}/{totalRounds}問 ({voterIdx + 1}/{players.length})
            </span>
          </p>

          <div className="space-y-1 shrink-0">
            <p className="text-sm sm:text-base font-bold text-slate-900">
              {voterIdx + 1}人目のあなたは「{players[voterIdx]}」さんです
            </p>
            <h2 className="font-display text-xl sm:text-3xl font-extrabold text-slate-950 leading-snug">
              {currentDilemma.question}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500">
              見られないように、多数派になりそうな方をタップしてください！
            </p>
          </div>

          <div className="my-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleVote('A')}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-6 text-left hover:border-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <p className="font-mono text-[11px] font-bold text-slate-400">OPTION A</p>
              <p className="mt-1 font-display text-base sm:text-lg font-bold text-slate-950">
                {currentDilemma.optionA}
              </p>
            </button>
            <button
              type="button"
              onClick={() => handleVote('B')}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-6 text-left hover:border-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <p className="font-mono text-[11px] font-bold text-slate-400">OPTION B</p>
              <p className="mt-1 font-display text-base sm:text-lg font-bold text-slate-950">
                {currentDilemma.optionB}
              </p>
            </button>
          </div>
        </section>
      )}

      {phase === 'ROUND_SUMMARY' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-6 overflow-y-auto gap-2.5">
          <div className="text-center space-y-0.5 border-b border-slate-200 pb-2 shrink-0">
            <p className="font-mono text-[11px] text-slate-500">第 {round} 問 結果</p>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-slate-950 leading-snug">
              {majorityLabel}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-center font-mono tabular-nums shrink-0">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <p className="text-[11px] text-slate-500 truncate">A: {currentDilemma.optionA}</p>
              <p className="text-lg sm:text-2xl font-bold text-slate-950">{countA} 票</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <p className="text-[11px] text-slate-500 truncate">B: {currentDilemma.optionB}</p>
              <p className="text-lg sm:text-2xl font-bold text-slate-950">{countB} 票</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-2.5 grid grid-cols-2 gap-x-3 gap-y-1 shrink-0">
            {players.map((p, idx) => {
              const choice = roundChoices[idx];
              const isMajority = isTie || (countA > countB ? choice === 'A' : choice === 'B');
              return (
                <div key={p} className="flex items-center justify-between text-xs py-0.5">
                  <span className="truncate font-semibold text-slate-900">
                    {p}
                    <span className={`ml-1 ${isMajority ? 'text-emerald-600' : 'text-rose-600'}`}>
                      ({choice})
                    </span>
                  </span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0 ml-1">
                    {scores[idx]}pt
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNextRound}
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer shrink-0"
          >
            {round >= totalRounds ? '最終順位を発表する' : '次の2択へ'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="text-center space-y-1 border-b border-slate-200 pb-3 shrink-0">
            <p className="text-xs font-semibold text-rose-600">最終結果</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              {players[scores.indexOf(Math.max(...scores))]} が空気読み王！
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 p-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {players
              .map((name, i) => ({ name, score: scores[i] }))
              .sort((a, b) => b.score - a.score)
              .map((row, rank) => (
                <div key={row.name} className="flex items-center justify-between text-xs sm:text-sm py-0.5">
                  <span className="truncate font-semibold text-slate-900">
                    {rank + 1}位 · {row.name}
                  </span>
                  <span className="font-mono font-bold text-rose-600 tabular-nums shrink-0 ml-1">
                    {row.score}pt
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
              メンバー変更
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
