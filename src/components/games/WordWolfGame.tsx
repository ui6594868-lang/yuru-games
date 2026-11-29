import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Plus, RotateCcw, Timer, Trash2, Users } from 'lucide-react';
import { WORD_WOLF_PAIRS, WordWolfPair } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';

interface WordWolfGameProps {
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'REVEAL_PASS' | 'PLAYING' | 'VOTING' | 'GAME_OVER';

export const WordWolfGame: React.FC<WordWolfGameProps> = ({
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(['プレイヤー1', 'プレイヤー2', 'プレイヤー3', 'プレイヤー4']);
  const [newPlayerName, setNewPlayerName] = useState('');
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

  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed || players.length >= 8) return;
    soundEngine.playClick();
    setPlayers((prev) => [...prev, trimmed]);
    setNewPlayerName('');
  };

  const handleRemovePlayer = (idx: number) => {
    if (players.length <= 3) return;
    soundEngine.playClick();
    setPlayers((prev) => prev.filter((_, i) => i !== idx));
    if (wolfCount >= players.length - 1) setWolfCount(1);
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

  // Compute executed player(s)
  const maxVotes = Math.max(0, ...Object.values(votes));
  const topVotedIndices = Object.entries(votes)
    .filter(([, count]) => count === maxVotes)
    .map(([idx]) => Number(idx));
  const citizenWon = topVotedIndices.some((idx) => wolfIndices.includes(idx));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>ゲーム広場に戻る</span>
        </button>
        <div className="text-xs text-slate-500">
          <span>ワードウルフ 10min</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>3〜8人</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              ワードウルフ 10min
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              全員に配られたお題について3分間雑談しよう。たった{players.length >= 6 ? wolfCount : 1}人だけ配られたお題が少し違う「ウルフ」が紛れ込んでいます。誰がウルフか見抜けば市民の勝ち！
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <Users className="h-4 w-4 text-slate-500" />
                参加メンバー ({players.length}/8人)
              </label>
              <span className="text-xs text-slate-500">タップして名前編集可</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {players.map((name, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <span className="font-mono text-xs text-slate-400 w-5">{idx + 1}.</span>
                  <input
                    type="text"
                    value={name}
                    maxLength={12}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPlayers((prev) => prev.map((p, i) => (i === idx ? val : p)));
                    }}
                    className="w-full bg-transparent text-sm font-medium text-slate-900 focus:outline-none"
                  />
                  {players.length > 3 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(idx)}
                      aria-label={`${name}を削除`}
                      className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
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
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddPlayer();
                  }}
                  placeholder="新しいプレイヤー名を入力..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddPlayer}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>追加</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">お題ジャンル</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'すべて' | WordWolfPair['category'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="すべて">すべてランダム</option>
                <option value="グルメ">グルメ</option>
                <option value="日常">日常</option>
                <option value="恋バナ・学校">恋バナ・学校</option>
                <option value="エンタメ">エンタメ</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">話し合い時間</label>
              <select
                value={discussionMinutes}
                onChange={(e) => setDiscussionMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value={2}>2分（超スピーディ）</option>
                <option value={3}>3分（標準）</option>
                <option value={5}>5分（じっくり）</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">ウルフ人数</label>
              <select
                value={players.length >= 6 ? wolfCount : 1}
                disabled={players.length < 6}
                onChange={(e) => setWolfCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value={1}>1人</option>
                {players.length >= 6 && <option value={2}>2人</option>}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            お題を配布してスタート
          </button>
        </section>
      )}

      {phase === 'REVEAL_PASS' && (
        <section className="rounded-2xl border border-slate-200 bg-slate-950 p-6 sm:p-10 text-center text-white space-y-6">
          <div className="text-xs text-slate-400 font-mono tabular-nums">
            配布チェック {revealIndex + 1} / {players.length}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {players[revealIndex]} さんの番です
          </h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            他の人が画面を見ていないことを確認してから、下のボタンを押してお題を確認してください。
          </p>

          <div className="mx-auto max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-8">
            {isWordVisible ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-400">あなたのお題</p>
                <p className="font-display text-3xl font-extrabold text-rose-400">
                  {wolfIndices.includes(revealIndex) ? currentPair.wolf : currentPair.majority}
                </p>
                <p className="text-xs text-slate-400 pt-2">覚えたら隠して次の人へ渡してください</p>
              </div>
            ) : (
              <div className="py-4 text-slate-400 text-sm">お題は隠されています</div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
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
                {revealIndex + 1 < players.length ? '覚えた！次の人へ' : '全員確認完了 · 話し合い開始'}
              </button>
            )}
          </div>
        </section>
      )}

      {phase === 'PLAYING' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 text-center space-y-6">
          <div className="text-xs text-slate-500">
            <span>話し合いタイム</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>ジャンル: {currentPair.category}</span>
          </div>

          <div className="py-2">
            <div
              className={`font-mono text-6xl sm:text-7xl font-bold tabular-nums ${
                secondsLeft <= 15 ? 'text-rose-600' : 'text-slate-950'
              }`}
            >
              {formatTime(secondsLeft)}
            </div>
            <p className="mt-2 text-sm text-slate-600">
              自分のお題がバレないように質問し合って、ウルフを特定しよう！
            </p>
          </div>

          {showHint && (
            <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              トークのヒント：{currentPair.hint}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTimerPaused((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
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
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              +1分延長
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowHint((h) => !h);
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              {showHint ? 'ヒントを閉じる' : '会話ヒントを見る'}
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPhase('VOTING');
              }}
              className="w-full sm:w-auto rounded-xl bg-rose-600 px-8 py-3.5 text-base font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              話し合い終了 · 投票へ進む
            </button>
          </div>
        </section>
      )}

      {phase === 'VOTING' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              投票 {voterIndex + 1} / {players.length}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950">
              {players[voterIndex]} さん、ウルフだと思う人を選んでください
            </h2>
            <p className="text-sm text-slate-600">
              1人ずつタップして秘密投票します。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {players.map((name, idx) => (
              <button
                key={idx}
                type="button"
                disabled={idx === voterIndex}
                onClick={() => handleCastVote(idx)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-left text-base font-semibold text-slate-900 hover:border-rose-600 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>{name}</span>
                <span className="text-xs text-slate-500">{idx === voterIndex ? '自分' : '投票する'}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 pb-4 border-b border-slate-200">
            <p className="text-xs font-semibold text-rose-600">結果発表</p>
            <h2 className="font-display text-3xl font-extrabold text-slate-950">
              {citizenWon ? '市民チームの勝利！' : 'ウルフの逃げ切り勝利！'}
            </h2>
            <p className="text-sm text-slate-600">
              最多票: {topVotedIndices.map((i) => players[i]).join(' / ')} ({maxVotes}票)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs text-slate-500">市民のお題（多数派）</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-950">{currentPair.majority}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
              <p className="text-xs text-rose-700">ウルフのお題（少数派）</p>
              <p className="mt-1 font-display text-2xl font-bold text-rose-700">{currentPair.wolf}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500 mb-3">全員の正体と得票数</p>
            <div className="divide-y divide-slate-100">
              {players.map((name, idx) => {
                const isWolf = wolfIndices.includes(idx);
                return (
                  <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{name}</span>
                      <span className="text-xs text-slate-500">
                        ({isWolf ? 'ウルフ' : '市民'})
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {votes[idx] || 0} 票
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startGame}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>同じメンバーでもう1回遊ぶ</span>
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
            shareText={`【JUPPON ワードウルフ】${citizenWon ? '市民の勝利！' : 'ウルフの勝利！'} 市民「${currentPair.majority}」vs ウルフ「${currentPair.wolf}」`}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
