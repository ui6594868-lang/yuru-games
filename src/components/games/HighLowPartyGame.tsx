import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Banknote, RotateCcw } from 'lucide-react';
import { makeFunnyPlayerNames } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';
import { RuleReaderButton } from '../RuleReaderButton';

interface HighLowPartyGameProps {
  initialPlayerCount?: number;
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Suit = '♠' | '♥' | '♦' | '♣';

interface PlayingCard {
  suit: Suit;
  value: number; // 1..13
  label: string;
}

type Phase = 'TITLE_MENU' | 'HANDOFF' | 'PLAYING' | 'GAME_OVER';

const makePlayers = (count: number) => makeFunnyPlayerNames(count);

const createShuffledDeck = (): PlayingCard[] => {
  const suits: Suit[] = ['♠', '♥', '♦', '♣'];
  const labels: Record<number, string> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const deck: PlayingCard[] = [];
  for (const suit of suits) {
    for (let v = 1; v <= 13; v++) {
      deck.push({ suit, value: v, label: labels[v] || String(v) });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

export const HighLowPartyGame: React.FC<HighLowPartyGameProps> = ({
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
  const [targetScore, setTargetScore] = useState(15);

  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [currentCard, setCurrentCard] = useState<PlayingCard>({ suit: '♠', value: 7, label: '7' });
  const [nextPreviewCard, setNextPreviewCard] = useState<PlayingCard | null>(null);
  const [scores, setScores] = useState<number[]>([0]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [streakPot, setStreakPot] = useState(0);
  const [streakCount, setStreakCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState('次のカードは上(HIGH)か下(LOW)か予想しよう！');
  const [handoffReason, setHandoffReason] = useState('');
  const [livesLeft, setLivesLeft] = useState(3);
  const [startedAt, setStartedAt] = useState(Date.now());

  const isSolo = players.length === 1;

  const startGame = () => {
    soundEngine.playSuccess();
    const freshDeck = createShuffledDeck();
    const first = freshDeck.pop()!;
    setDeck(freshDeck);
    setCurrentCard(first);
    setNextPreviewCard(null);
    setScores(players.map(() => 0));
    setTurnIndex(0);
    setStreakPot(0);
    setStreakCount(0);
    setLivesLeft(3);
    setStatusMessage('次のカードは HIGH か LOW か予想しよう！');
    setHandoffReason('ゲーム開始！スマホを 1人目 の人が持ってください');
    setStartedAt(Date.now());
    setPhase(players.length === 1 ? 'PLAYING' : 'HANDOFF');
    onGameStart();
  };

  const finishGame = () => {
    soundEngine.playFanfare();
    setPhase('GAME_OVER');
    const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    onGameComplete(mins);
  };

  const handleGuess = (choice: 'HIGH' | 'LOW') => {
    let workingDeck = [...deck];
    if (workingDeck.length === 0) {
      workingDeck = createShuffledDeck();
    }
    const drawn = workingDeck.pop()!;
    setDeck(workingDeck);
    setNextPreviewCard(drawn);

    const win =
      drawn.value === currentCard.value ||
      (choice === 'HIGH' && drawn.value > currentCard.value) ||
      (choice === 'LOW' && drawn.value < currentCard.value);

    setCurrentCard(drawn);

    if (win) {
      soundEngine.playFlip();
      const nextStreak = streakCount + 1;
      const added = nextStreak;
      const newPot = streakPot + added;
      setStreakCount(nextStreak);
      setStreakPot(newPot);
      setStatusMessage(
        drawn.value === currentCard.value
          ? `引き分けセーフ！ (+${added}pt / 計${newPot}pt)`
          : `${nextStreak}連続的中！ (+${added}pt / 計${newPot}pt)`
      );
    } else {
      soundEngine.playBuzz();
      setStreakCount(0);
      setStreakPot(0);

      if (isSolo) {
        const nextLives = livesLeft - 1;
        setLivesLeft(nextLives);
        if (nextLives <= 0) {
          setStatusMessage('バースト！ライフ0で終了です。');
          finishGame();
          return;
        }
        setStatusMessage(`バースト！ポット没収（残りライフ ${nextLives}）`);
      } else {
        const prevName = players[turnIndex];
        const nextTurn = (turnIndex + 1) % players.length;
        setTurnIndex(nextTurn);
        setHandoffReason(`「${prevName}」さんがバースト！（${drawn.label}${drawn.suit}）スマホを次の人へ渡してください`);
        setStatusMessage(`次は ${nextTurn + 1}人目「${players[nextTurn]}」さんの番です！`);
        setPhase('HANDOFF');
      }
    }
  };

  const handleBankPoints = () => {
    if (streakPot <= 0) return;
    soundEngine.playSuccess();
    const updatedScores = scores.map((s, idx) => (idx === turnIndex ? s + streakPot : s));
    setScores(updatedScores);
    const banked = streakPot;
    setStreakPot(0);
    setStreakCount(0);

    if (!isSolo && updatedScores[turnIndex] >= targetScore) {
      finishGame();
      return;
    }

    if (isSolo) {
      setStatusMessage(`${banked}pt を確定！さらに上を目指そう！`);
    } else {
      const prevName = players[turnIndex];
      const nextTurn = (turnIndex + 1) % players.length;
      setTurnIndex(nextTurn);
      setHandoffReason(`「${prevName}」さんが +${banked}pt 確定！スマホを次の人へ渡してください`);
      setStatusMessage(`次は ${nextTurn + 1}人目「${players[nextTurn]}」さんの番です！`);
      setPhase('HANDOFF');
    }
  };

  const isRedSuit = (suit: Suit) => suit === '♥' || suit === '♦';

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
          <span>ハイ＆ロー</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{isSolo ? '1人サバイバル' : `${players.length}人対戦`}</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="space-y-1.5 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                ハイ＆ロー・チキンレース
              </h1>
              <RuleReaderButton script="ルールを説明します。ハイアンドロー、チキンレース。次に出るトランプの数字が、今より大きいか小さいかを予想します。連続で当てると獲得ポイントが増えますが、外すとその回のポイントはすべて没収されます。途中でストップして確定させましょう。" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              次のトランプ(A=1〜K=13)が上か下かを予想！連続的中すると得点倍増、外すと全没収！
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-semibold text-slate-900">
              参加人数 ({players.length}人 · {players.length === 1 ? 'ソロ' : '対戦'})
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

          {players.length > 1 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">勝利目標スコア</label>
              <select
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
              >
                <option value={10}>10pt（サクッと3分）</option>
                <option value={15}>15pt（標準5分）</option>
                <option value={25}>25pt（白熱8分）</option>
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
          >
            カードを配ってスタート
          </button>
        </section>
      )}

      {phase === 'HANDOFF' && (
        <section className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-emerald-900 bg-[#0F5132] p-5 sm:p-8 text-center text-white space-y-4 overflow-y-auto">
          <p className="text-xs font-bold text-amber-300">{handoffReason}</p>
          <h2 className="font-display text-xl sm:text-3xl font-extrabold leading-snug">
            {turnIndex + 1}人目のあなたは「{players[turnIndex]}」さんです
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-md mx-auto">
            今のカード「{currentCard.label}{currentCard.suit}」より大きいか小さいかを予想して、得点を稼いでください！（現在の持ち点：{scores[turnIndex]}pt / 目標 {targetScore}pt）
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playFlip();
              setPhase('PLAYING');
            }}
            className="w-full sm:w-auto rounded-xl bg-amber-400 px-8 py-3.5 text-sm sm:text-base font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
          >
            「{players[turnIndex]}」のターンを始める
          </button>
        </section>
      )}

      {phase === 'PLAYING' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-emerald-900 bg-[#0F5132] p-3.5 sm:p-6 text-white overflow-y-auto gap-2.5">
          {/* HUD Header */}
          <div className="flex items-center justify-between gap-2 border-b border-emerald-800 pb-2 shrink-0">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-emerald-200 truncate">
                {isSolo
                  ? `あなた：「${players[0]}」 · ライフ ${'♥'.repeat(livesLeft)}`
                  : `${turnIndex + 1}人目の「${players[turnIndex]}」さんの番`}
              </p>
              <p className="font-mono text-xs sm:text-sm font-bold text-white tabular-nums">
                {isSolo ? `確定スコア：${scores[0]} pt` : `持ち点 ${scores[turnIndex]} / 目標 ${targetScore} pt`}
              </p>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0">
              <p className="text-[10px] sm:text-xs text-emerald-200">山札 {deck.length}枚</p>
              <p className="text-sm sm:text-lg font-bold text-amber-300">
                ポット {streakPot}pt ({streakCount}連)
              </p>
            </div>
          </div>

          {/* Scoreboard strip for multiplayer */}
          {!isSolo && (
            <div className="grid grid-cols-4 gap-1.5 shrink-0">
              {players.map((p, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg px-2 py-1 text-[10px] sm:text-xs flex items-center justify-between gap-1 ${
                    idx === turnIndex
                      ? 'bg-white text-slate-950 font-bold'
                      : 'bg-emerald-900/70 text-emerald-100'
                  }`}
                >
                  <span className="truncate">{p}</span>
                  <span className="font-mono tabular-nums shrink-0">{scores[idx]}</span>
                </div>
              ))}
            </div>
          )}

          {/* Playing Card Table Center */}
          <div className="my-auto flex flex-col items-center justify-center space-y-2.5">
            <div className="relative h-36 w-24 sm:h-44 sm:w-32 rounded-2xl bg-white p-2.5 sm:p-3.5 text-slate-950 shadow-lg flex flex-col justify-between select-none">
              <div
                className={`font-display text-lg sm:text-2xl font-bold leading-none ${
                  isRedSuit(currentCard.suit) ? 'text-rose-600' : 'text-slate-950'
                }`}
              >
                <div>{currentCard.label}</div>
                <div className="text-sm sm:text-lg">{currentCard.suit}</div>
              </div>

              <div
                className={`text-center text-4xl sm:text-5xl ${
                  isRedSuit(currentCard.suit) ? 'text-rose-600' : 'text-slate-950'
                }`}
              >
                {currentCard.suit}
              </div>

              <div
                className={`font-display text-lg sm:text-2xl font-bold leading-none self-end rotate-180 ${
                  isRedSuit(currentCard.suit) ? 'text-rose-600' : 'text-slate-950'
                }`}
              >
                <div>{currentCard.label}</div>
                <div className="text-sm sm:text-lg">{currentCard.suit}</div>
              </div>
            </div>

            <p className="text-xs sm:text-sm font-medium text-emerald-100 text-center max-w-md leading-snug">
              {statusMessage}
            </p>
            {nextPreviewCard && (
              <p className="font-mono text-[10px] sm:text-xs text-emerald-200 tabular-nums">
                A(1) ＜ 2 ＜ … ＜ Q(12) ＜ K(13)
              </p>
            )}
          </div>

          {/* Action Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleGuess('HIGH')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-3 sm:py-3.5 text-sm sm:text-base font-bold text-white hover:bg-rose-500 transition-colors cursor-pointer"
            >
              <ArrowUp className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>HIGH (上)</span>
            </button>
            <button
              type="button"
              onClick={() => handleGuess('LOW')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-3 sm:py-3.5 text-sm sm:text-base font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ArrowDown className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>LOW (下)</span>
            </button>
            <button
              type="button"
              disabled={streakPot === 0}
              onClick={handleBankPoints}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2.5 sm:py-3.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Banknote className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>降りて +{streakPot}pt 確定</span>
            </button>
          </div>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="text-center space-y-1 border-b border-slate-200 pb-3 shrink-0">
            <p className="text-xs font-semibold text-rose-600">決着！</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              {isSolo
                ? `最終確定スコア：${scores[0]} pt`
                : `${players[scores.indexOf(Math.max(...scores))]} の勝利！`}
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
                  <span className="font-mono font-bold text-emerald-700 tabular-nums shrink-0 ml-1">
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
