import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { SCALE_THEMES, ScaleTheme } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';

interface JustRightScaleGameProps {
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'HINT_VIEW' | 'GUESS_VIEW' | 'ROUND_SUMMARY' | 'GAME_OVER';

export const JustRightScaleGame: React.FC<JustRightScaleGameProps> = ({
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [soloMode, setSoloMode] = useState(false);
  const [players, setPlayers] = useState<string[]>(['プレイヤー1', 'プレイヤー2', 'プレイヤー3']);
  const [newPlayer, setNewPlayer] = useState('');
  const [totalRounds, setTotalRounds] = useState(3);

  const [round, setRound] = useState(1);
  const [scores, setScores] = useState<number[]>([0, 0, 0]);
  const [soloScore, setSoloScore] = useState(0);
  const [theme, setTheme] = useState<ScaleTheme>(SCALE_THEMES[0]);
  const [targetValue, setTargetValue] = useState(50);
  const [clueText, setClueText] = useState('');
  const [guessValue, setGuessValue] = useState(50);
  const [targetRevealedToHintGiver, setTargetRevealedToHintGiver] = useState(false);
  const [startedAt, setStartedAt] = useState(Date.now());

  const hintGiverIdx = (round - 1) % players.length;

  const pickRoundTheme = (isSolo: boolean) => {
    const chosen = SCALE_THEMES[Math.floor(Math.random() * SCALE_THEMES.length)];
    // In solo mode, simulate an AI clue positioned near 50 or sampleClue
    const nextTarget = isSolo ? 45 + Math.floor(Math.random() * 35) : 10 + Math.floor(Math.random() * 81);
    setTheme(chosen);
    setTargetValue(nextTarget);
    setClueText(isSolo ? chosen.sampleClue : '');
    setGuessValue(50);
    setTargetRevealedToHintGiver(false);
  };

  const startGame = () => {
    soundEngine.playSuccess();
    setRound(1);
    setScores(players.map(() => 0));
    setSoloScore(0);
    setStartedAt(Date.now());
    pickRoundTheme(soloMode);
    setPhase(soloMode ? 'GUESS_VIEW' : 'HINT_VIEW');
    onGameStart();
  };

  const calculateRoundPoints = (diff: number) => {
    if (diff <= 4) return { pts: 4, label: 'ドンピシャ！ (±4以内)' };
    if (diff <= 10) return { pts: 3, label: 'かなり惜しい！ (±10以内)' };
    if (diff <= 18) return { pts: 2, label: 'まあまあ！ (±18以内)' };
    return { pts: 0, label: 'ズレた…！ (0pt)' };
  };

  const submitGuess = () => {
    const diff = Math.abs(targetValue - guessValue);
    const { pts } = calculateRoundPoints(diff);
    if (pts >= 3) {
      soundEngine.playFanfare();
    } else if (pts > 0) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playBuzz();
    }

    if (soloMode) {
      setSoloScore((prev) => prev + pts);
    } else {
      setScores((prev) =>
        prev.map((s, idx) => (idx === hintGiverIdx ? s + pts : s + Math.max(0, pts - 1)))
      );
    }
    setPhase('ROUND_SUMMARY');
  };

  const nextRound = () => {
    soundEngine.playClick();
    if (round >= totalRounds) {
      setPhase('GAME_OVER');
      const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
      onGameComplete(mins);
    } else {
      setRound((r) => r + 1);
      pickRoundTheme(soloMode);
      setPhase(soloMode ? 'GUESS_VIEW' : 'HINT_VIEW');
    }
  };

  const diff = Math.abs(targetValue - guessValue);
  const outcome = calculateRoundPoints(diff);

  const renderDial = (showTarget: boolean, showGuess: boolean) => {
    // Convert 0..100 to angle -90..90 deg
    const valToAngle = (val: number) => ((val / 100) * 180 - 90) * (Math.PI / 180);
    const tAngle = valToAngle(targetValue);
    const gAngle = valToAngle(guessValue);

    return (
      <div className="mx-auto max-w-md py-2">
        <svg viewBox="0 0 260 150" className="w-full h-auto overflow-visible">
          {/* Outer arc */}
          <path
            d="M 20 130 A 110 110 0 0 1 240 130"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="22"
            strokeLinecap="round"
          />

          {/* Target green/rose band */}
          {showTarget && (
            <>
              <line
                x1="130"
                y1="130"
                x2={130 + Math.sin(tAngle) * 102}
                y2={130 - Math.cos(tAngle) * 102}
                stroke="#e11d48"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle
                cx={130 + Math.sin(tAngle) * 110}
                cy={130 - Math.cos(tAngle) * 110}
                r="7"
                fill="#e11d48"
              />
            </>
          )}

          {/* Guess needle */}
          {showGuess && (
            <>
              <line
                x1="130"
                y1="130"
                x2={130 + Math.sin(gAngle) * 96}
                y2={130 - Math.cos(gAngle) * 96}
                stroke="#0f172a"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle
                cx={130 + Math.sin(gAngle) * 96}
                cy={130 - Math.cos(gAngle) * 96}
                r="5"
                fill="#0f172a"
              />
            </>
          )}

          <circle cx="130" cy="130" r="8" fill="#0f172a" />
        </svg>

        <div className="mt-1 flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="max-w-[44%] truncate">0 · {theme.left}</span>
          <span className="max-w-[44%] truncate text-right">{theme.right} · 100</span>
        </div>
      </div>
    );
  };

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
          <span>ちょうどいいライン！</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{soloMode ? '1人モード' : `${players.length}人`}</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              ちょうどいいライン！
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              0〜100の針が示す「ちょうどいい位置」を、言葉のヒントだけでピタリと当てる価値観シンクロゲーム。1人での暇つぶしチャレンジにも対応！
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 w-fit">
            <button
              type="button"
              onClick={() => setSoloMode(false)}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                !soloMode ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              みんな・2〜8人で遊ぶ
            </button>
            <button
              type="button"
              onClick={() => setSoloMode(true)}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                soloMode ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              1人で遊ぶ（暇つぶし）
            </button>
          </div>

          {!soloMode && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-900">
                参加メンバー ({players.length}/8人)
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
                    {players.length > 2 && (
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
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">ラウンド数（10分以内目安）</label>
            <select
              value={totalRounds}
              onChange={(e) => setTotalRounds(Number(e.target.value))}
              className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value={3}>3ラウンド（約5分）</option>
              <option value={5}>5ラウンド（約8分）</option>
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

      {phase === 'HINT_VIEW' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono tabular-nums">Round {round} / {totalRounds}</span>
            <span>出題者：{players[hintGiverIdx]}</span>
          </div>

          <div className="text-center space-y-2">
            <h2 className="font-display text-2xl font-bold text-slate-950">
              {players[hintGiverIdx]} さんがヒントを出します
            </h2>
            <p className="text-sm text-slate-600">
              他の人は見ないようにして、目標の数値を確認してください。
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center space-y-4">
            <p className="text-xs text-slate-500">今回のお題軸（{theme.category}）</p>
            <p className="font-display text-xl font-bold text-slate-950">
              {theme.left} ◀───▶ {theme.right}
            </p>

            {targetRevealedToHintGiver ? (
              <div className="space-y-3">
                {renderDial(true, false)}
                <p className="font-mono text-2xl font-bold text-rose-600 tabular-nums">
                  目標位置：{targetValue} / 100
                </p>
              </div>
            ) : (
              <div className="py-8 text-sm text-slate-500">目標の針は隠されています</div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTargetRevealedToHintGiver((v) => !v);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              {targetRevealedToHintGiver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>{targetRevealedToHintGiver ? '目標を隠す' : '出題者だけ目標を見る'}</span>
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              ヒントの言葉（口頭で伝えてもOK、メモしてもOK）
            </label>
            <input
              type="text"
              value={clueText}
              onChange={(e) => setClueText(e.target.value)}
              placeholder={`例：${theme.sampleClue}`}
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playFlip();
              setTargetRevealedToHintGiver(false);
              setPhase('GUESS_VIEW');
            }}
            className="w-full rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            目標を隠して、回答フェーズへ！
          </button>
        </section>
      )}

      {phase === 'GUESS_VIEW' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono tabular-nums">Round {round} / {totalRounds}</span>
            <span>{soloMode ? '出題：JUPPONお題AI' : `ヒント役：${players[hintGiverIdx]}`}</span>
          </div>

          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-rose-600">提示されたヒント</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              「{clueText.trim() || theme.sampleClue}」
            </h2>
            <p className="text-sm text-slate-600">
              このヒントは 0（{theme.left}）〜 100（{theme.right}）のどの辺り？スライダーで針を動かそう！
            </p>
          </div>

          {renderDial(false, true)}

          <div className="space-y-2 px-2">
            <input
              type="range"
              min={0}
              max={100}
              value={guessValue}
              onChange={(e) => setGuessValue(Number(e.target.value))}
              className="w-full accent-rose-600 h-2.5 cursor-pointer"
            />
            <div className="text-center font-mono text-xl font-bold text-slate-900 tabular-nums">
              予想位置：{guessValue}
            </div>
          </div>

          <button
            type="button"
            onClick={submitGuess}
            className="w-full rounded-xl bg-rose-600 py-3.5 text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            この位置で決定！答え合わせする
          </button>
        </section>
      )}

      {phase === 'ROUND_SUMMARY' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-center">
          <p className="font-mono text-xs text-slate-500 tabular-nums">Round {round} 結果</p>
          <h2 className="font-display text-3xl font-extrabold text-slate-950">{outcome.label}</h2>

          {renderDial(true, true)}

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono tabular-nums">
            <div>
              <p className="text-xs text-slate-500">正解(赤)</p>
              <p className="text-xl font-bold text-rose-600">{targetValue}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">予想(黒)</p>
              <p className="text-xl font-bold text-slate-950">{guessValue}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">獲得ポイント</p>
              <p className="text-xl font-bold text-emerald-600">+{outcome.pts}pt</p>
            </div>
          </div>

          <button
            type="button"
            onClick={nextRound}
            className="w-full rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
          >
            {round >= totalRounds ? '最終結果を見る' : '次のラウンドへ'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold text-rose-600">最終結果</p>
            <h2 className="font-display text-3xl font-extrabold text-slate-950">
              {soloMode
                ? `トータル ${soloScore} / ${totalRounds * 4} ポイント！`
                : 'シンクロ・ゲーム終了！'}
            </h2>
          </div>

          {!soloMode && (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 p-4">
              {players
                .map((name, i) => ({ name, score: scores[i] }))
                .sort((a, b) => b.score - a.score)
                .map((entry, rank) => (
                  <div key={entry.name} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="font-semibold text-slate-900">
                      {rank + 1}位 · {entry.name}
                    </span>
                    <span className="font-mono font-bold text-rose-600 tabular-nums">{entry.score} pt</span>
                  </div>
                ))}
            </div>
          )}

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
            shareText={`【JUPPON ちょうどいいライン！】最終スコア ${soloMode ? `${soloScore}pt` : `${Math.max(...scores)}pt`} を記録！`}
            onSponsorClick={onSponsorClick}
          />
        </section>
      )}
    </div>
  );
};
