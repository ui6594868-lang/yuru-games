import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, RotateCcw, SkipForward, XCircle } from 'lucide-react';
import { BOMB_WORD_CARDS, BombWordCard, makeFunnyTeamNames } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';
import { RuleReaderButton } from '../RuleReaderButton';

interface BombWordGameProps {
  initialPlayerCount?: number;
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'READY_TURN' | 'PLAYING' | 'ROUND_SUMMARY' | 'GAME_OVER';

const makePlayers = (count: number) => makeFunnyTeamNames(count);

export const BombWordGame: React.FC<BombWordGameProps> = ({
  initialPlayerCount,
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const defaultCount = Math.min(8, Math.max(2, initialPlayerCount ?? 2));
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(() => makePlayers(defaultCount));
  const [turnDuration, setTurnDuration] = useState(45);
  const [category, setCategory] = useState<'すべて' | BombWordCard['category']>('すべて');

  const [turnIndex, setTurnIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([0, 0]);
  const [turnPoints, setTurnPoints] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [deck, setDeck] = useState<BombWordCard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          soundEngine.playBuzz();
          window.clearInterval(id);
          setPhase('ROUND_SUMMARY');
          return 0;
        }
        soundEngine.playTick(prev <= 10);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const shuffleDeck = () => {
    const pool =
      category === 'すべて'
        ? [...BOMB_WORD_CARDS]
        : BOMB_WORD_CARDS.filter((c) => c.category === category);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  };

  const startGame = () => {
    soundEngine.playSuccess();
    setDeck(shuffleDeck());
    setCardIndex(0);
    setTurnIndex(0);
    setScores(players.map(() => 0));
    setTurnPoints(0);
    setSecondsLeft(turnDuration);
    setStartedAt(Date.now());
    setPhase('READY_TURN');
    onGameStart();
  };

  const beginTurn = () => {
    soundEngine.playFlip();
    setTurnPoints(0);
    setSecondsLeft(turnDuration);
    setPhase('PLAYING');
  };

  const advanceCard = () => {
    setCardIndex((prev) => (prev + 1 < deck.length ? prev + 1 : 0));
  };

  const handleCorrect = () => {
    soundEngine.playSuccess();
    setTurnPoints((p) => p + 1);
    setScores((prev) => prev.map((s, i) => (i === turnIndex ? s + 1 : s)));
    advanceCard();
  };

  const handleNgPenalty = () => {
    soundEngine.playBuzz();
    setTurnPoints((p) => p - 1);
    setScores((prev) => prev.map((s, i) => (i === turnIndex ? s - 1 : s)));
    advanceCard();
  };

  const handleSkip = () => {
    soundEngine.playClick();
    advanceCard();
  };

  const handleNextTurnOrFinish = () => {
    soundEngine.playClick();
    if (turnIndex + 1 < players.length) {
      setTurnIndex((i) => i + 1);
      setPhase('READY_TURN');
    } else {
      soundEngine.playFanfare();
      setPhase('GAME_OVER');
      const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
      onGameComplete(mins);
    }
  };

  const currentCard = deck[cardIndex] || BOMB_WORD_CARDS[0];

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
          <span>ボムワード</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>2〜8人</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="space-y-1.5 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                カタカナ＆NG禁止！ボムワード
              </h1>
              <RuleReaderButton script="ルールを説明します。ボムワード。表示されたお題を、3つの禁止ワードを言わずに制限時間内で仲間に説明してください。禁止ワードを言うとマイナス1点、正解するたびにプラス1点です。" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              3つのNGワードを口に出さずに制限時間内で仲間に説明しよう！
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-semibold text-slate-900">
              参加チーム / 人数 ({players.length}組)
            </label>
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
              {[2, 3, 4, 5, 6, 8].map((count) => {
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
                    {count}組
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">制限時間</label>
              <select
                value={turnDuration}
                onChange={(e) => setTurnDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm"
              >
                <option value={30}>30秒（高速）</option>
                <option value={45}>45秒（標準）</option>
                <option value={60}>60秒（たっぷり）</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">ジャンル</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'すべて' | BombWordCard['category'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm"
              >
                <option value="すべて">すべて</option>
                <option value="グルメ・日用品">グルメ・日用品</option>
                <option value="IT・SNS">IT・SNS</option>
                <option value="エンタメ・遊び">エンタメ・遊び</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
          >
            ゲーム開始
          </button>
        </section>
      )}

      {phase === 'READY_TURN' && (
        <section className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-950 p-5 text-center text-white space-y-4 overflow-y-auto">
          <p className="text-xs font-bold text-amber-300">
            {turnIndex > 0
              ? `スマホを次の人（${turnIndex + 1}人目）へ渡してください`
              : `スマホを 1人目 の人が持ってください`}
            <span className="ml-2 font-mono text-slate-400 tabular-nums">
              ({turnIndex + 1} / {players.length})
            </span>
          </p>
          <h2 className="font-display text-xl sm:text-3xl font-extrabold leading-snug">
            {turnIndex + 1}人目のあなたは「{players[turnIndex]}」さんです
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            仲間に画面が見えないように持って、「タイマー開始！」を押したら {turnDuration} 秒でNGワードを言わずに説明してください！
          </p>
          <button
            type="button"
            onClick={beginTurn}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-8 py-3.5 text-base font-bold text-white hover:bg-rose-700 cursor-pointer"
          >
            <Flame className="h-5 w-5" />
            <span>タイマー開始！</span>
          </button>
        </section>
      )}

      {phase === 'PLAYING' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 shrink-0">
            <div>
              <p className="text-xs text-slate-500">説明中：{players[turnIndex]}</p>
              <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                得点：{turnPoints >= 0 ? `+${turnPoints}` : turnPoints} pt
              </p>
            </div>
            <div
              className={`font-mono text-4xl font-extrabold tabular-nums ${
                secondsLeft <= 10 ? 'text-rose-600' : 'text-slate-950'
              }`}
            >
              {secondsLeft}s
            </div>
          </div>

          <div className="my-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6 text-center space-y-4">
            <p className="text-xs text-slate-500">{currentCard.category}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
              {currentCard.target}
            </h2>

            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs font-semibold text-rose-600 mb-2">使用禁止 NGワード</p>
              <div className="grid grid-cols-3 gap-2">
                {currentCard.ngWords.map((ng) => (
                  <div
                    key={ng}
                    className="rounded-lg border border-rose-200 bg-white py-2 px-1.5 text-xs sm:text-sm font-bold text-rose-700"
                  >
                    {ng}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleNgPenalty}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-3 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <XCircle className="h-5 w-5" />
              <span>NG (-1)</span>
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <SkipForward className="h-5 w-5" />
              <span>パス (0)</span>
            </button>
            <button
              type="button"
              onClick={handleCorrect}
              className="flex flex-col items-center justify-center gap-1 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>正解 (+1)</span>
            </button>
          </div>
        </section>
      )}

      {phase === 'ROUND_SUMMARY' && (
        <section className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-5 overflow-y-auto">
          <p className="text-xs font-semibold text-rose-600">タイムアップ！</p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            {players[turnIndex]}：{turnPoints >= 0 ? `+${turnPoints}` : turnPoints} ポイント獲得
          </h2>
          <button
            type="button"
            onClick={handleNextTurnOrFinish}
            className="w-full sm:w-auto rounded-xl bg-slate-900 px-8 py-3.5 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            {turnIndex + 1 < players.length ? '次のプレイヤーへ' : '最終結果を見る'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="text-center space-y-1 border-b border-slate-200 pb-3 shrink-0">
            <p className="text-xs font-semibold text-rose-600">結果発表</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">ボムワード終了！</h2>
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
