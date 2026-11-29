import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Banknote, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';

interface HighLowPartyGameProps {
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

type Phase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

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
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [players, setPlayers] = useState<string[]>(['プレイヤー1']);
  const [newPlayer, setNewPlayer] = useState('');
  const [targetScore, setTargetScore] = useState(15);

  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [currentCard, setCurrentCard] = useState<PlayingCard>({ suit: '♠', value: 7, label: '7' });
  const [nextPreviewCard, setNextPreviewCard] = useState<PlayingCard | null>(null);
  const [scores, setScores] = useState<number[]>([0]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [streakPot, setStreakPot] = useState(0);
  const [streakCount, setStreakCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState('次のカードは今の数字より上(HIGH)か下(LOW)か？');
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
    setStatusMessage('次のカードは今の数字より HIGH か LOW か予想しよう！');
    setStartedAt(Date.now());
    setPhase('PLAYING');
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
          ? `同数引き分けセーフ！ (+${added}pt 加算、ポット計 ${newPot}pt)`
          : `${nextStreak}連続的中！ (+${added}pt 加算、ポット計 ${newPot}pt)`
      );
    } else {
      soundEngine.playBuzz();
      setStreakCount(0);
      setStreakPot(0);

      if (isSolo) {
        const nextLives = livesLeft - 1;
        setLivesLeft(nextLives);
        if (nextLives <= 0) {
          setStatusMessage(`バースト！ライフ0で終了です。`);
          finishGame();
          return;
        }
        setStatusMessage(`バースト！ポットが0になりました（残りライフ ${nextLives}）`);
      } else {
        const nextTurn = (turnIndex + 1) % players.length;
        setTurnIndex(nextTurn);
        setStatusMessage(`バースト！得点没収で ${players[nextTurn]} さんのターンへ！`);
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
      setStatusMessage(`${banked}pt を確定キープ！ 続けてハイスコアを狙おう！`);
    } else {
      const nextTurn = (turnIndex + 1) % players.length;
      setTurnIndex(nextTurn);
      setStatusMessage(`${banked}pt を確保！次は ${players[nextTurn]} さんの番です。`);
    }
  };

  const isRedSuit = (suit: Suit) => suit === '♥' || suit === '♦';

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
          <span>ハイ＆ロー・チキンレース</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{isSolo ? '1人サバイバル' : `${players.length}人対戦`}</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              ハイ＆ロー・チキンレース
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              次に出るトランプの数字（A=1 〜 K=13）が今より大きい(HIGH)か小さい(LOW)かを予想！連続成功で獲得ポイントが +1, +2, +3… と急上昇。欲張って外すとポット全没収！
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-900">
              参加プレイヤー ({players.length}/6人 · 1人ならソロモード)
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
            {players.length < 6 && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlayer}
                  onChange={(e) => setNewPlayer(e.target.value)}
                  placeholder="友達を追加すると対戦モードに..."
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

          {players.length > 1 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">勝利目標スコア</label>
              <select
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value={10}>10pt（超サクッと3分）</option>
                <option value={15}>15pt（標準5分）</option>
                <option value={25}>25pt（白熱8分）</option>
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            カードを配ってスタート
          </button>
        </section>
      )}

      {phase === 'PLAYING' && (
        <section className="rounded-2xl border border-emerald-900 bg-[#0F5132] p-6 sm:p-8 text-white space-y-6">
          {/* HUD Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-800 pb-4">
            <div>
              <p className="text-xs text-emerald-200">
                {isSolo ? `残りライフ：${'♥ '.repeat(livesLeft)}` : `現在の番：${players[turnIndex]}`}
              </p>
              <p className="font-mono text-sm font-bold text-white tabular-nums">
                {isSolo ? `確定スコア：${scores[0]} pt` : `目標 ${targetScore} pt`}
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-xs text-emerald-200">残り山札 {deck.length}枚</p>
              <p className="text-lg font-bold text-amber-300">
                蓄積ポット：{streakPot} pt ({streakCount}連勝中)
              </p>
            </div>
          </div>

          {/* Scoreboard strip for multiplayer */}
          {!isSolo && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {players.map((p, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg px-3 py-2 text-xs flex items-center justify-between ${
                    idx === turnIndex
                      ? 'bg-white text-slate-950 font-bold'
                      : 'bg-emerald-900/70 text-emerald-100'
                  }`}
                >
                  <span className="truncate">{p}</span>
                  <span className="font-mono tabular-nums">{scores[idx]}pt</span>
                </div>
              ))}
            </div>
          )}

          {/* Playing Card Table Center */}
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div className="flex items-center gap-6">
              <div className="relative h-48 w-32 rounded-2xl bg-white p-3.5 text-slate-950 shadow-lg flex flex-col justify-between select-none">
                <div
                  className={`font-display text-2xl font-bold leading-none ${
                    isRedSuit(currentCard.suit) ? 'text-rose-600' : 'text-slate-950'
                  }`}
                >
                  <div>{currentCard.label}</div>
                  <div className="text-lg">{currentCard.suit}</div>
                </div>

                <div
                  className={`text-center text-5xl ${
                    isRedSuit(currentCard.suit) ? 'text-rose-600' : 'text-slate-950'
                  }`}
                >
                  {currentCard.suit}
                </div>

                <div
                  className={`font-display text-2xl font-bold leading-none self-end rotate-180 ${
                    isRedSuit(currentCard.suit) ? 'text-rose-600' : 'text-slate-950'
                  }`}
                >
                  <div>{currentCard.label}</div>
                  <div className="text-lg">{currentCard.suit}</div>
                </div>
              </div>
            </div>

            <p className="text-sm font-medium text-emerald-100 text-center max-w-md">
              {statusMessage}
            </p>
            {nextPreviewCard && (
              <p className="font-mono text-xs text-emerald-200 tabular-nums">
                強さ基準：A(1) ＜ 2 ＜ … ＜ Q(12) ＜ K(13)
              </p>
            )}
          </div>

          {/* Action Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleGuess('HIGH')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-4 text-base font-bold text-white hover:bg-rose-500 transition-colors cursor-pointer"
            >
              <ArrowUp className="h-5 w-5" />
              <span>HIGH (大きい)</span>
            </button>
            <button
              type="button"
              onClick={() => handleGuess('LOW')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-4 text-base font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ArrowDown className="h-5 w-5" />
              <span>LOW (小さい)</span>
            </button>
            <button
              type="button"
              disabled={streakPot === 0}
              onClick={handleBankPoints}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-4 text-sm font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Banknote className="h-5 w-5" />
              <span>降りて +{streakPot}pt 確定</span>
            </button>
          </div>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold text-rose-600">決着！</p>
            <h2 className="font-display text-3xl font-extrabold text-slate-950">
              {isSolo
                ? `最終確定スコア：${scores[0]} pt`
                : `${players[scores.indexOf(Math.max(...scores))]} の勝利！`}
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
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{row.score} pt</span>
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
              人数変更
            </button>
          </div>

          <ResultSponsorBanner
            visible={showResultBanner}
            shareText={`【JUPPON ハイ＆ロー】最終スコア ${Math.max(...scores)}pt を獲得しました！`}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
