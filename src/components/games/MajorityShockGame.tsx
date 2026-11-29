import React, { useState } from 'react';
import { ArrowLeft, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { MAJORITY_DILEMMAS, MajorityDilemma } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';

interface MajorityShockGameProps {
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'VOTING' | 'ROUND_SUMMARY' | 'GAME_OVER';

export const MajorityShockGame: React.FC<MajorityShockGameProps> = ({
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(['プレイヤー1', 'プレイヤー2', 'プレイヤー3', 'プレイヤー4']);
  const [newPlayer, setNewPlayer] = useState('');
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
      // Score majority (+1pt to majority voters; tie = everyone +1pt)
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
          <span>マジョリティ・ショック！</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{players.length}人</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              マジョリティ・ショック！
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              全員に提示される「究極の2択」にスマホを回して秘密投票！みんなの多数派に入れば+1ポイント。少数派になった人は負け残りのショック！
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-900">
              参加メンバー ({players.length}/10人)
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
                  {players.length > 3 && (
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
            {players.length < 10 && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlayer}
                  onChange={(e) => setNewPlayer(e.target.value)}
                  placeholder="プレイヤー名を追加..."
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
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">出題数</label>
            <select
              value={totalRounds}
              onChange={(e) => setTotalRounds(Number(e.target.value))}
              className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value={3}>3問（約3分）</option>
              <option value={5}>5問（約5分）</option>
              <option value={7}>7問（約8分）</option>
            </select>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            ゲームスタート
          </button>
        </section>
      )}

      {phase === 'VOTING' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-center">
          <p className="font-mono text-xs text-slate-500 tabular-nums">
            第 {round} / {totalRounds} 問 · 回答 {voterIdx + 1} / {players.length} 人目
          </p>

          <div className="space-y-2">
            <p className="text-sm font-bold text-rose-600">{players[voterIdx]} さんの番です</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              {currentDilemma.question}
            </h2>
            <p className="text-xs text-slate-500">
              他の人に見られないように、多数派になりそうな方をタップ！
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={() => handleVote('A')}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-6 text-left hover:border-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <p className="font-mono text-xs font-bold text-slate-400">OPTION A</p>
              <p className="mt-2 font-display text-lg font-bold text-slate-950">
                {currentDilemma.optionA}
              </p>
            </button>
            <button
              type="button"
              onClick={() => handleVote('B')}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-6 text-left hover:border-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <p className="font-mono text-xs font-bold text-slate-400">OPTION B</p>
              <p className="mt-2 font-display text-lg font-bold text-slate-950">
                {currentDilemma.optionB}
              </p>
            </button>
          </div>
        </section>
      )}

      {phase === 'ROUND_SUMMARY' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 border-b border-slate-200 pb-4">
            <p className="font-mono text-xs text-slate-500">第 {round} 問 結果発表</p>
            <h2 className="font-display text-2xl font-extrabold text-slate-950">{majorityLabel}</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center font-mono tabular-nums">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">A: {currentDilemma.optionA}</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{countA} 票</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">B: {currentDilemma.optionB}</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{countB} 票</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 p-4">
            {players.map((p, idx) => {
              const choice = roundChoices[idx];
              const isMajority = isTie || (countA > countB ? choice === 'A' : choice === 'B');
              return (
                <div key={p} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-semibold text-slate-900">{p}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">
                      選択 {choice} ({isMajority ? '多数派 +1pt' : '少数派ショック！'})
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{scores[idx]}pt</span>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNextRound}
            className="w-full rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            {round >= totalRounds ? '最終順位を発表する' : '次の2択へ'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold text-rose-600">最終結果</p>
            <h2 className="font-display text-3xl font-extrabold text-slate-950">
              {players[scores.indexOf(Math.max(...scores))]} が空気読み王！
            </h2>
          </div>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 p-4">
            {players
              .map((name, i) => ({ name, score: scores[i] }))
              .sort((a, b) => b.score - a.score)
              .map((row, rank) => (
                <div key={row.name} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-semibold text-slate-900">
                    {rank + 1}位 · {row.name}
                  </span>
                  <span className="font-mono font-bold text-rose-600 tabular-nums">{row.score} pt</span>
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
              <span>もう1回遊ぶ</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('TITLE_MENU')}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              メンバー変更
            </button>
          </div>

          <ResultSponsorBanner
            visible={showResultBanner}
            shareText={`【JUPPON マジョリティ・ショック】空気読み王は ${players[scores.indexOf(Math.max(...scores))]} (${Math.max(...scores)}pt) でした！`}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
