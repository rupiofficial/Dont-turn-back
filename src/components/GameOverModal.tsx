import React from 'react';
import { Skull, RotateCcw, Home, Key, AlertOctagon } from 'lucide-react';
import { LevelConfig } from '../types';

interface GameOverModalProps {
  levelConfig: LevelConfig;
  onTryAgain: () => void;
  onReturnToMenu: () => void;
}

export function GameOverModal({
  levelConfig,
  onTryAgain,
  onReturnToMenu,
}: GameOverModalProps) {
  return (
    <div
      id="game-over-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl select-none"
    >
      <div className="w-full max-w-md rounded-3xl bg-slate-900/95 border-2 border-red-600/60 p-6 sm:p-8 shadow-[0_0_60px_rgba(220,38,38,0.35)] text-slate-100 flex flex-col items-center text-center animate-fade-in">
        {/* Skull Icon */}
        <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-500/50 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(239,68,68,0.4)]">
          <Skull className="w-8 h-8 text-red-500 animate-pulse" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-black tracking-widest uppercase mb-2">
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>INVESTIGATION COMPROMISED</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-red-500 mb-2">
          YOU ARE OUT
        </h2>

        <p className="text-slate-300 text-xs sm:text-sm mb-6 leading-relaxed">
          All 3 Forgiveness Keys were consumed by the supernatural stalker in <strong className="text-amber-300">Level {levelConfig.levelNumber}</strong>.
        </p>

        {/* Action Buttons */}
        <div className="w-full space-y-3">
          <button
            type="button"
            id="btn-retry-level"
            onClick={onTryAgain}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(225,29,72,0.4)] border border-red-400/60 active:scale-95 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Level {levelConfig.levelNumber} Again</span>
          </button>

          <button
            type="button"
            id="btn-gameover-menu"
            onClick={onReturnToMenu}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-semibold text-xs uppercase tracking-wider border border-slate-800 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 mt-5 text-[11px] text-slate-500">
          <Key className="w-3.5 h-3.5 text-amber-400" />
          <span>Retrying restores 3 fresh Forgiveness Keys</span>
        </div>
      </div>
    </div>
  );
}
