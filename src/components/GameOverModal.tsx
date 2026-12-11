import React from 'react';
import { Home, RotateCcw, Trophy } from 'lucide-react';
import {
  APP_AUTHOR,
  APP_VERSION_NAME,
  CHARACTERS,
  CharacterId,
  DIFFICULTIES,
  DifficultyId,
  RunStats,
} from '../types/game';

interface GameOverModalProps {
  stats: RunStats;
  bestScore: number;
  character: CharacterId;
  difficulty: DifficultyId;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export function GameOverModal({
  stats,
  bestScore,
  character,
  difficulty,
  onPlayAgain,
  onBackToMenu,
}: GameOverModalProps) {
  const charConfig = CHARACTERS.find((c) => c.id === character);
  const diffConfig = DIFFICULTIES[difficulty];

  const stopProp = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      onPointerDown={stopProp}
      style={{ touchAction: 'manipulation' }}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm bg-white rounded-3xl border-2 border-slate-900 shadow-[0_8px_0_#0f172a] p-6 flex flex-col items-center text-center gap-4">
        <div>
          {stats.isNewRecord ? (
            <div className="inline-flex items-center gap-1.5 text-amber-600 font-display font-bold text-lg mb-1">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Novi rekord!</span>
            </div>
          ) : null}
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Konec igre!
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {charConfig?.name} · {diffConfig.name} · Level {stats.level}
          </p>
        </div>

        {/* Score & Best Score */}
        <div className="w-full grid grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200">
          <div className="flex flex-col items-center">
            <span className="text-xs font-bold text-slate-500">Točke</span>
            <span className="font-display text-4xl font-bold text-slate-900 tabular-nums mt-0.5">
              {stats.score}
            </span>
          </div>
          <div className="flex flex-col items-center border-l border-slate-200">
            <span className="text-xs font-bold text-amber-600">Rekord</span>
            <span className="font-display text-4xl font-bold text-amber-600 tabular-nums mt-0.5">
              {bestScore}
            </span>
          </div>
        </div>

        {/* Clean unboxed bonus summary */}
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-600 tabular-nums">
          <span>Zvezdice: {stats.stars}</span>
          <span aria-hidden="true">·</span>
          <span>Prigrizki: {stats.snacks}</span>
          <span aria-hidden="true">·</span>
          <span>Ščiti: {stats.shieldsUsed}</span>
          <span aria-hidden="true">·</span>
          <span>Banane: {stats.bananasDodged}</span>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2.5 mt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full min-h-[52px] rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 active:translate-y-0.5 text-slate-950 font-display font-bold text-lg border-2 border-slate-900 shadow-[0_4px_0_#0f172a] active:shadow-[0_1px_0_#0f172a] flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Začni znova</span>
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="w-full min-h-[46px] rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-800 font-bold text-sm border border-slate-300 flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Začetni zaslon</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 font-medium">
          {APP_VERSION_NAME} · <span className="font-semibold text-slate-500">{APP_AUTHOR}</span>
        </p>
      </div>
    </div>
  );
}
