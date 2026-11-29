import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, Plus, RotateCcw, SkipForward, Trash2, XCircle } from 'lucide-react';
import { BOMB_WORD_CARDS, BombWordCard } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';

interface BombWordGameProps {
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'READY_TURN' | 'PLAYING' | 'ROUND_SUMMARY' | 'GAME_OVER';

export const BombWordGame: React.FC<BombWordGameProps> = ({
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(['チームA', 'チームB']);
  const [newPlayer, setNewPlayer] = useState('');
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
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>ゲーム広場に戻る</span>
        </button>
        <div className="text-xs text-slate-500">
          <span>カタカナ＆NG禁止！ボムワード</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>1〜8人</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              カタカナ＆NG禁止！ボムワード
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              表示された「お題」を、3つの「NGワード」を絶対に口に出さずに制限時間内でチームに説明しよう！1人用の即興説明トレーニングとしても遊べます。
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-900">
              プレイヤー / チーム ({players.length}/8)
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
                  placeholder="チームまたは名前を追加..."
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1ターンの制限時間</label>
              <select
                value={turnDuration}
                onChange={(e) => setTurnDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value={30}>30秒（超ハイテンポ）</option>
                <option value={45}>45秒（標準）</option>
                <option value={60}>60秒（たっぷり）</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">お題ジャンル</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'すべて' | BombWordCard['category'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
            className="w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            ゲーム開始
          </button>
        </section>
      )}

      {phase === 'READY_TURN' && (
        <section className="rounded-2xl border border-slate-200 bg-slate-950 p-8 text-center text-white space-y-6">
          <p className="font-mono text-xs text-slate-400 tabular-nums">
            ターン {turnIndex + 1} / {players.length}
          </p>
          <h2 className="font-display text-3xl font-extrabold">
            {players[turnIndex]} の説明ターン！
          </h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            説明する人だけが画面を見てください。スタートを押すと {turnDuration} 秒のカウントダウンが始まります。
          </p>
          <button
            type="button"
            onClick={beginTurn}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-8 py-4 text-base font-bold text-white hover:bg-rose-700 cursor-pointer"
          >
            <Flame className="h-5 w-5" />
            <span>タイマー開始！</span>
          </button>
        </section>
      )}

      {phase === 'PLAYING' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">説明中：{players[turnIndex]}</p>
              <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                このターン：{turnPoints >= 0 ? `+${turnPoints}` : turnPoints} pt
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

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 text-center space-y-5">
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
                    className="rounded-lg border border-rose-200 bg-white py-2.5 px-2 text-sm font-bold text-rose-700"
                  >
                    {ng}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={handleNgPenalty}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-4 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <XCircle className="h-5 w-5" />
              <span>NG踏んだ (-1)</span>
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-4 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <SkipForward className="h-5 w-5" />
              <span>パス (0)</span>
            </button>
            <button
              type="button"
              onClick={handleCorrect}
              className="flex flex-col items-center justify-center gap-1 rounded-xl bg-emerald-600 py-4 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>正解！ (+1)</span>
            </button>
          </div>
        </section>
      )}

      {phase === 'ROUND_SUMMARY' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-6">
          <p className="text-xs font-semibold text-rose-600">タイムアップ！</p>
          <h2 className="font-display text-3xl font-extrabold text-slate-950">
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
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1 border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold text-rose-600">結果発表</p>
            <h2 className="font-display text-3xl font-extrabold text-slate-950">ボムワード終了！</h2>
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
              設定へ戻る
            </button>
          </div>

          <ResultSponsorBanner
            visible={showResultBanner}
            shareText={`【JUPPON ボムワード】${players[0]}たちのトップスコアは ${Math.max(...scores)}pt でした！`}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
