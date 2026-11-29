import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, RotateCcw, Timer, Users } from 'lucide-react';
import { WORD_WOLF_PAIRS, WordWolfPair, makeFunnyPlayerNames } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';
import { RuleReaderButton } from '../RuleReaderButton';

interface WordWolfGameProps {
  initialPlayerCount?: number;
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'REVEAL_PASS' | 'PLAYING' | 'VOTING' | 'GAME_OVER';

const makePlayers = (count: number) => makeFunnyPlayerNames(count);

export const WordWolfGame: React.FC<WordWolfGameProps> = ({
  initialPlayerCount,
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const defaultCount = Math.min(8, Math.max(3, initialPlayerCount ?? 4));
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(() => makePlayers(defaultCount));
  const [discussionMinutes, setDiscussionMinutes] = useState(3);
  const [categoryFilter, setCategoryFilter] = useState<'すべて' | WordWolfPair['category']>('すべて');
  const [wolfCount, setWolfCount] = useState(1);

  const [currentPair, setCurrentPair] = useState<WordWolfPair>(WORD_WOLF_PAIRS[0]);
  const [wolfIndices, setWolfIndices] = useState<number[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [isWordVisible, setIsWordVisible] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerPaused, setTimerPaused] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const [votes, setVotes] = useState<Record<number, number>>({});
  const [voterIndex, setVoterIndex] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(Date.now());

  useEffect(() => {
    if (phase !== 'PLAYING' || timerPaused) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          soundEngine.playBuzz();
          window.clearInterval(id);
          return 0;
        }
        if (prev <= 11) {
          soundEngine.playTick(true);
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, timerPaused]);

  const handleSetPlayerCount = (count: number) => {
    soundEngine.playClick();
    setPlayers(makePlayers(count));
    if (count < 6) setWolfCount(1);
  };

  const startGame = () => {
    soundEngine.playSuccess();
    const pool =
      categoryFilter === 'すべて'
        ? WORD_WOLF_PAIRS
        : WORD_WOLF_PAIRS.filter((p) => p.category === categoryFilter);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || WORD_WOLF_PAIRS[0];
    const swapRoles = Math.random() < 0.5;
    const finalPair: WordWolfPair = swapRoles
      ? { ...chosen, majority: chosen.wolf, wolf: chosen.majority }
      : chosen;

    const indices = players.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const maxWolves = players.length >= 6 ? Math.min(wolfCount, 2) : 1;
    setWolfIndices(indices.slice(0, maxWolves));
    setCurrentPair(finalPair);
    setRevealIndex(0);
    setIsWordVisible(false);
    setSecondsLeft(discussionMinutes * 60);
    setTimerPaused(false);
    setShowHint(false);
    setVotes({});
    setVoterIndex(0);
    setStartedAt(Date.now());
    setPhase('REVEAL_PASS');
    onGameStart();
  };

  const handleNextReveal = () => {
    soundEngine.playFlip();
    setIsWordVisible(false);
    if (revealIndex + 1 < players.length) {
      setRevealIndex((prev) => prev + 1);
    } else {
      setPhase('PLAYING');
    }
  };

  const handleCastVote = (targetIdx: number) => {
    soundEngine.playClick();
    const updatedVotes = {
      ...votes,
      [targetIdx]: (votes[targetIdx] || 0) + 1,
    };
    setVotes(updatedVotes);
    if (voterIndex + 1 < players.length) {
      setVoterIndex((prev) => prev + 1);
    } else {
      soundEngine.playFanfare();
      setPhase('GAME_OVER');
      const elapsedMin = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
      onGameComplete(elapsedMin);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const maxVotes = Math.max(0, ...Object.values(votes));
  const topVotedIndices = Object.entries(votes)
    .filter(([, count]) => count === maxVotes)
    .map(([idx]) => Number(idx));
  const citizenWon = topVotedIndices.some((idx) => wolfIndices.includes(idx));

  return (
    <div className="mx-auto max-w-3xl w-full h-full flex flex-col px-3 py-2 sm:px-6 sm:py-4 overflow-hidden">
      <div className="mb-2 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>戻る</span>
        </button>
        <div className="text-[11px] sm:text-xs text-slate-500">
          <span>ワードウルフ 10min</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{players.length}人</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="space-y-1.5 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                ワードウルフ 10min
              </h1>
              <RuleReaderButton script="ルールを説明します。ワードウルフ。全員にお題が配られますが、少数だけ違うお題を持つウルフが混ざっています。スマホを回して自分のお題を確認したら、話し合いで誰がウルフか見抜いてください。" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              少数だけ違うお題の「ウルフ」を雑談で見破ろう！ウルフは{players.length >= 6 ? wolfCount : 1}人です。
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-slate-500" />
              参加人数 ({players.length}人)
            </label>
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
              {[3, 4, 5, 6, 7, 8].map((count) => {
                const active = players.length === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleSetPlayerCount(count)}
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

          <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">お題ジャンル</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'すべて' | WordWolfPair['category'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs sm:text-sm text-slate-900"
              >
                <option value="すべて">すべて</option>
                <option value="グルメ">グルメ</option>
                <option value="日常">日常</option>
                <option value="恋バナ・学校">恋バナ</option>
                <option value="エンタメ">エンタメ</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">制限時間</label>
              <select
                value={discussionMinutes}
                onChange={(e) => setDiscussionMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs sm:text-sm text-slate-900"
              >
                <option value={2}>2分</option>
                <option value={3}>3分</option>
                <option value={5}>5分</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">ウルフ数</label>
              <select
                value={players.length >= 6 ? wolfCount : 1}
                disabled={players.length < 6}
                onChange={(e) => setWolfCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs sm:text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value={1}>1人</option>
                {players.length >= 6 && <option value={2}>2人</option>}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
          >
            お題を配布してスタート
          </button>
        </section>
      )}

      {phase === 'REVEAL_PASS' && (
        <section className="flex-1 min-h-0 flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-950 p-4 sm:p-8 text-center text-white space-y-3.5 overflow-y-auto">
          <p className="text-xs font-bold text-amber-300">
            {revealIndex > 0
              ? `スマホを次の人（${revealIndex + 1}人目）へ渡してください`
              : `スマホを 1人目 の人が持ってください`}
            <span className="ml-2 font-mono text-slate-400 tabular-nums">
              ({revealIndex + 1} / {players.length})
            </span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug">
            {revealIndex + 1}人目のあなたは「{players[revealIndex]}」さんです
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            他の人に見られないように「お題を見る」を押して、自分のお題を確認してください。
          </p>

          <div className="mx-auto w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-6">
            {isWordVisible ? (
              <div className="space-y-1.5">
                <p className="text-xs text-slate-400">あなたのお題</p>
                <p className="font-display text-3xl font-extrabold text-rose-400">
                  {wolfIndices.includes(revealIndex) ? currentPair.wolf : currentPair.majority}
                </p>
                <p className="text-xs text-slate-400 pt-1">覚えたら隠して次の人へ</p>
              </div>
            ) : (
              <div className="py-3 text-slate-400 text-sm">お題は隠されています</div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsWordVisible((v) => !v);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 cursor-pointer"
            >
              {isWordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>{isWordVisible ? 'お題を隠す' : 'お題を見る'}</span>
            </button>

            {isWordVisible && (
              <button
                type="button"
                onClick={handleNextReveal}
                className="w-full sm:w-auto rounded-lg bg-rose-600 px-6 py-3 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                {revealIndex + 1 < players.length ? '覚えた！次の人へ' : '全員確認完了 · 開始'}
              </button>
            )}
          </div>
        </section>
      )}

      {phase === 'PLAYING' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-8 text-center overflow-y-auto gap-3">
          <div className="text-xs text-slate-500 shrink-0">
            <span>話し合いタイム</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>ジャンル: {currentPair.category}</span>
          </div>

          <div className="my-auto space-y-2">
            <div
              className={`font-mono text-6xl sm:text-7xl font-bold tabular-nums ${
                secondsLeft <= 15 ? 'text-rose-600' : 'text-slate-950'
              }`}
            >
              {formatTime(secondsLeft)}
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              質問し合って、少数派のウルフを特定しよう！
            </p>
            {showHint && (
              <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-slate-700">
                ヒント：{currentPair.hint}
              </div>
            )}
          </div>

          <div className="space-y-3 shrink-0">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTimerPaused((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <Timer className="h-4 w-4" />
                <span>{timerPaused ? '再開' : '一時停止'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSecondsLeft((s) => s + 60);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                +1分
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowHint((h) => !h);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                {showHint ? 'ヒント閉じる' : '会話ヒント'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPhase('VOTING');
              }}
              className="w-full rounded-xl bg-rose-600 px-6 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              話し合い終了 · 投票へ進む
            </button>
          </div>
        </section>
      )}

      {phase === 'VOTING' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="text-center space-y-1 shrink-0">
            <p className="text-xs font-bold text-rose-600">
              {voterIndex > 0
                ? `スマホを次の人（${voterIndex + 1}人目）へ渡してください`
                : `スマホを 1人目 の人が持ってください`}
              <span className="ml-2 font-mono text-slate-500 tabular-nums">
                ({voterIndex + 1} / {players.length})
              </span>
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950">
              {voterIndex + 1}人目のあなたは「{players[voterIndex]}」さんです
            </h2>
            <p className="text-xs text-slate-600">ウルフだと思う人を1人選んで投票してください</p>
          </div>

          <div className="grid grid-cols-2 gap-2 my-auto">
            {players.map((name, idx) => (
              <button
                key={idx}
                type="button"
                disabled={idx === voterIndex}
                onClick={() => handleCastVote(idx)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-left text-xs sm:text-sm font-semibold text-slate-900 hover:border-rose-600 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span className="truncate">{name}</span>
                <span className="text-[11px] text-slate-500 shrink-0 ml-1">
                  {idx === voterIndex ? '自分' : '投票'}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-6 overflow-y-auto gap-2.5">
          <div className="text-center space-y-0.5 pb-2 border-b border-slate-200 shrink-0">
            <p className="text-[11px] font-semibold text-rose-600">結果発表</p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              {citizenWon ? '市民チームの勝利！' : 'ウルフの逃げ切り勝利！'}
            </h2>
            <p className="text-xs text-slate-600 truncate">
              最多票: {topVotedIndices.map((i) => players[i]).join(' / ')} ({maxVotes}票)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 sm:p-3.5">
              <p className="text-[11px] text-slate-500">市民のお題</p>
              <p className="font-display text-base sm:text-xl font-bold text-slate-950 truncate">{currentPair.majority}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 sm:p-3.5">
              <p className="text-[11px] text-rose-700">ウルフのお題</p>
              <p className="font-display text-base sm:text-xl font-bold text-rose-700 truncate">{currentPair.wolf}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-2.5 sm:p-3 shrink-0">
            <p className="text-[11px] font-semibold text-slate-500 mb-1.5">正体と得票数</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {players.map((name, idx) => {
                const isWolf = wolfIndices.includes(idx);
                return (
                  <div key={idx} className="flex items-center justify-between text-xs py-0.5">
                    <span className="truncate font-semibold text-slate-900">
                      {name}
                      <span className={`ml-1 font-normal ${isWolf ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                        ({isWolf ? '狼' : '市'})
                      </span>
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums shrink-0 ml-1">
                      {votes[idx] || 0}票
                    </span>
                  </div>
                );
              })}
            </div>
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
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              人数変更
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
