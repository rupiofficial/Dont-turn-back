import React from 'react';
import { Trophy, ArrowRight, Home, Key, ShieldCheck, Sparkles } from 'lucide-react';
import { LevelConfig } from '../types';

interface LevelCompleteModalProps {
  levelConfig: LevelConfig;
  forgivenessKeys: number;
  onNextLevel: () => void;
  onReturnToMenu: () => void;
}

export function LevelCompleteModal({
  levelConfig,
  forgivenessKeys,
  onNextLevel,
  onReturnToMenu,
}: LevelCompleteModalProps) {
  const isFinalLevel = levelConfig.levelNumber >= 1000;

  return (
    <div
      id="level-complete-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-lg select-none"
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-900/95 border-2 border-amber-500/50 p-6 sm:p-8 shadow-[0_0_50px_rgba(245,158,11,0.25)] text-slate-100 flex flex-col items-center text-center animate-fade-in">
        {/* Golden Trophy / Badge */}
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
          <Trophy className="w-8 h-8 text-amber-400" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-black tracking-widest uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>LEVEL COMPLETE</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-white mb-2">
          LEVEL {levelConfig.levelNumber} / 1000
        </h2>

        <p className="text-slate-400 text-xs sm:text-sm max-w-sm mb-6">
          You secured the <strong className="text-amber-300">{levelConfig.objective.itemName}</strong> and evaded the beast to the extraction portal!
        </p>

        {/* Level Stats Summary Card */}
        <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-4 mb-6 grid grid-cols-2 gap-3 text-left">
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Sector Cleared</div>
            <div className="text-xs font-bold text-slate-200 truncate mt-0.5">{levelConfig.wingName}</div>
          </div>

          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Forgiveness Keys</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-bold text-amber-300">{forgivenessKeys} / 3 Preserved</span>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Artifact Secured</div>
            <div className="text-xs font-bold text-emerald-400 truncate mt-0.5">
              {levelConfig.objective.itemName}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Next Floor</div>
            <div className="text-xs font-bold text-cyan-400 mt-0.5">
              {isFinalLevel ? 'Final Mystery Cleared' : `Level ${levelConfig.levelNumber + 1}`}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-3">
          <button
            type="button"
            id="btn-next-level"
            onClick={onNextLevel}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(245,158,11,0.4)] border border-amber-300/60 active:scale-95 transition-all cursor-pointer"
          >
            <span>{isFinalLevel ? 'Claim Ultimate Escape' : `Enter Level ${levelConfig.levelNumber + 1}`}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <button
            type="button"
            id="btn-level-complete-menu"
            onClick={onReturnToMenu}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-semibold text-xs uppercase tracking-wider border border-slate-800 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Save & Return to Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
