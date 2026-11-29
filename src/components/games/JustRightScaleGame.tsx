import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { SCALE_THEMES, ScaleTheme, makeFunnyPlayerNames } from '../../data/portalData';
import { soundEngine } from '../../utils/sound';
import { ResultSponsorBanner } from '../ResultSponsorBanner';
import { RuleReaderButton } from '../RuleReaderButton';

interface JustRightScaleGameProps {
  initialPlayerCount?: number;
  showResultBanner: boolean;
  onExit: () => void;
  onGameStart: () => void;
  onGameComplete: (durationMinutes: number) => void;
  onSponsorClick: () => void;
}

type Phase = 'TITLE_MENU' | 'HINT_VIEW' | 'GUESS_VIEW' | 'ROUND_SUMMARY' | 'GAME_OVER';

const makePlayers = (count: number) => makeFunnyPlayerNames(count);

export const JustRightScaleGame: React.FC<JustRightScaleGameProps> = ({
  initialPlayerCount,
  showResultBanner,
  onExit,
  onGameStart,
  onGameComplete,
  onSponsorClick,
}) => {
  const isDefaultSolo = initialPlayerCount === 1;
  const defaultCount = Math.min(8, Math.max(2, initialPlayerCount ?? 3));
  const [phase, setPhase] = useState<Phase>('TITLE_MENU');
  const [soloMode, setSoloMode] = useState(isDefaultSolo);
  const [players, setPlayers] = useState<string[]>(() => makePlayers(defaultCount));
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
    const jitter = Math.floor(Math.random() * 7) - 3;
    const nextTarget = isSolo
      ? Math.max(5, Math.min(95, chosen.sampleValue + jitter))
      : 10 + Math.floor(Math.random() * 81);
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
    const valToAngle = (val: number) => ((val / 100) * 180 - 90) * (Math.PI / 180);
    const tAngle = valToAngle(targetValue);
    const gAngle = valToAngle(guessValue);

    return (
      <div className="mx-auto w-full max-w-xs sm:max-w-sm">
        <svg viewBox="0 0 260 145" className="h-24 sm:h-36 w-auto mx-auto overflow-visible">
          <path
            d="M 20 130 A 110 110 0 0 1 240 130"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="22"
            strokeLinecap="round"
          />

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

        <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-slate-700">
          <span className="max-w-[46%] truncate">0 · {theme.left}</span>
          <span className="max-w-[46%] truncate text-right">{theme.right} · 100</span>
        </div>
      </div>
    );
  };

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
          <span>ちょうどいいライン！</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{soloMode ? '1人モード' : `${players.length}人`}</span>
        </div>
      </div>

      {phase === 'TITLE_MENU' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="space-y-1.5 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                ちょうどいいライン！
              </h1>
              <RuleReaderButton script="ルールを説明します。ちょうどいいライン。0から100までのメモリ上で、出題者が決めた目標の位置をヒントの言葉だけで当てます。正解に近いほど高得点です。1人モードでも遊べます。" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              0〜100の針が示す位置を、言葉のヒントだけでピタリと当てる価値観ゲーム！
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 w-fit">
            <button
              type="button"
              onClick={() => setSoloMode(false)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                !soloMode ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              2〜8人で遊ぶ
            </button>
            <button
              type="button"
              onClick={() => setSoloMode(true)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                soloMode ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              1人で遊ぶ
            </button>
          </div>

          {!soloMode && (
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-semibold text-slate-900">
                参加人数 ({players.length}人)
              </label>
              <div className="grid grid-cols-7 gap-1.5">
                {[2, 3, 4, 5, 6, 7, 8].map((count) => {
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
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">ラウンド数</label>
            <select
              value={totalRounds}
              onChange={(e) => setTotalRounds(Number(e.target.value))}
              className="w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900"
            >
              <option value={3}>3ラウンド（約5分）</option>
              <option value={5}>5ラウンド（約8分）</option>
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

      {phase === 'HINT_VIEW' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-6 overflow-y-auto gap-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500 shrink-0">
            <span className="font-mono tabular-nums">Round {round} / {totalRounds}</span>
            <span>出題者：{players[hintGiverIdx]}</span>
          </div>

          <div className="text-center space-y-0.5 shrink-0">
            <p className="text-xs font-bold text-rose-600">
              スマホを出題者（{hintGiverIdx + 1}人目）へ渡してください
            </p>
            <h2 className="font-display text-base sm:text-xl font-bold text-slate-950">
              {hintGiverIdx + 1}人目のあなたは「{players[hintGiverIdx]}」さんです
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-600">
              目標を見て、ちょうど良さそうな言葉のヒントを入力してください
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center space-y-2 shrink-0">
            <p className="font-display text-sm sm:text-base font-bold text-slate-950">
              {theme.left} ◀───▶ {theme.right}
            </p>

            {targetRevealedToHintGiver ? (
              <div className="space-y-1">
                {renderDial(true, false)}
                <p className="font-mono text-base sm:text-lg font-bold text-rose-600 tabular-nums">
                  目標位置：{targetValue} / 100
                </p>
              </div>
            ) : (
              <div className="py-5 text-xs sm:text-sm text-slate-500">目標の針は隠されています</div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTargetRevealedToHintGiver((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              {targetRevealedToHintGiver ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{targetRevealedToHintGiver ? '目標を隠す' : '目標を見る'}</span>
            </button>
          </div>

          <div className="space-y-1 shrink-0">
            <label className="block text-[11px] font-semibold text-slate-700">
              ヒントの言葉（口頭でもOK）
            </label>
            <input
              type="text"
              value={clueText}
              onChange={(e) => setClueText(e.target.value)}
              placeholder={`例：${theme.sampleClue}`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playFlip();
              setTargetRevealedToHintGiver(false);
              setPhase('GUESS_VIEW');
            }}
            className="w-full rounded-xl bg-slate-900 py-3 text-xs sm:text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer shrink-0"
          >
            目標を隠して回答へ！
          </button>
        </section>
      )}

      {phase === 'GUESS_VIEW' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="flex items-center justify-between text-xs text-slate-500 shrink-0">
            <span className="font-mono tabular-nums">Round {round} / {totalRounds}</span>
            <span>{soloMode ? '出題：ゆるゲーAI' : `ヒント役：${players[hintGiverIdx]}`}</span>
          </div>

          <div className="text-center space-y-1 shrink-0">
            {!soloMode && (
              <p className="text-[11px] font-bold text-slate-700">
                スマホを回答するみんなへ渡してください
              </p>
            )}
            <p className="text-[11px] font-semibold text-rose-600">提示されたヒント</p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              「{clueText.trim() || theme.sampleClue}」
            </h2>
            <p className="text-xs text-slate-600">
              {soloMode
                ? `「${players[0]}」さん、スライダーで針の位置を予想してください`
                : 'みんなで相談してスライダーで針の位置を合わせてください'}
            </p>
          </div>

          <div className="my-auto space-y-3">
            {renderDial(false, true)}

            <div className="space-y-1 px-1">
              <input
                type="range"
                min={0}
                max={100}
                value={guessValue}
                onChange={(e) => setGuessValue(Number(e.target.value))}
                className="w-full accent-rose-600 h-2.5 cursor-pointer"
              />
              <div className="text-center font-mono text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                予想位置：{guessValue}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={submitGuess}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
          >
            この位置で決定！答え合わせ
          </button>
        </section>
      )}

      {phase === 'ROUND_SUMMARY' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-center overflow-y-auto gap-2.5">
          <div className="space-y-0.5 shrink-0">
            <p className="font-mono text-xs text-slate-500 tabular-nums">Round {round} 結果</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">{outcome.label}</h2>
          </div>

          <div className="my-auto space-y-3">
            {renderDial(true, true)}

            <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono tabular-nums">
              <div>
                <p className="text-[11px] text-slate-500">正解(赤)</p>
                <p className="text-lg sm:text-xl font-bold text-rose-600">{targetValue}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">予想(黒)</p>
                <p className="text-lg sm:text-xl font-bold text-slate-950">{guessValue}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">得点</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-600">+{outcome.pts}pt</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={nextRound}
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer shrink-0"
          >
            {round >= totalRounds ? '最終結果を見る' : '次のラウンドへ'}
          </button>
        </section>
      )}

      {phase === 'GAME_OVER' && (
        <section className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-y-auto gap-3">
          <div className="text-center space-y-1 border-b border-slate-200 pb-3 shrink-0">
            <p className="text-xs font-semibold text-rose-600">最終結果</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              {soloMode
                ? `トータル ${soloScore} / ${totalRounds * 4} pt！`
                : 'シンクロ・ゲーム終了！'}
            </h2>
          </div>

          {!soloMode && (
            <div className="rounded-xl border border-slate-200 p-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {players
                .map((name, i) => ({ name, score: scores[i] }))
                .sort((a, b) => b.score - a.score)
                .map((entry, rank) => (
                  <div key={entry.name} className="flex items-center justify-between text-xs sm:text-sm py-0.5">
                    <span className="truncate font-semibold text-slate-900">
                      {rank + 1}位 · {entry.name}
                    </span>
                    <span className="font-mono font-bold text-rose-600 tabular-nums shrink-0 ml-1">
                      {entry.score}pt
                    </span>
                  </div>
                ))}
            </div>
          )}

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
