import React from 'react';
import { Crown, Sparkles, Trophy, RotateCcw, Home, Star } from 'lucide-react';
import { InvestigatorCharacter, PlayerProfile } from '../types';

interface GameVictoryModalProps {
  character: InvestigatorCharacter;
  playerProfile?: PlayerProfile;
  onPlayAgain: () => void;
  onReturnToMenu: () => void;
}

export function GameVictoryModal({
  character,
  playerProfile,
  onPlayAgain,
  onReturnToMenu,
}: GameVictoryModalProps) {
  const displayName = playerProfile?.name || character.name;
  const displayAvatar = playerProfile?.avatarUrl || character.image;
  const genderLabel = (playerProfile?.gender || character.id) === 'female' ? 'GIRL' : 'BOY';

  return (
    <div
      id="game-victory-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl select-none"
    >
      <div className="w-full max-w-lg rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-amber-400 p-6 sm:p-10 shadow-[0_0_80px_rgba(245,158,11,0.4)] text-slate-100 flex flex-col items-center text-center animate-fade-in">
        {/* Crown Emblem & Avatar */}
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.5)] bg-black">
            <img
              src={displayAvatar}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg animate-bounce">
            <Crown className="w-4 h-4" />
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-black tracking-widest uppercase mb-3 shadow-md">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>ALL 1000 LEVELS CONQUERED</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-white mb-3">
          YOU ESCAPED THE PALACE!
        </h2>

        <p className="text-slate-300 text-sm sm:text-base mb-6 leading-relaxed">
          Through courage, intellect, and relentless determination, <strong className="text-amber-300">Investigator {displayName} ({genderLabel})</strong> solved all 1000 supernatural mysteries and dispelled the ancient demonic curse forever.
        </p>

        {/* Victory Badges */}
        <div className="w-full bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 mb-6 grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center">
            <Trophy className="w-5 h-5 text-amber-400 mb-1" />
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Levels</div>
            <div className="text-sm font-bold text-amber-300">1000 / 1000</div>
          </div>
          <div className="flex flex-col items-center">
            <Crown className="w-5 h-5 text-emerald-400 mb-1" />
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Rank</div>
            <div className="text-sm font-bold text-emerald-300">Master Scout</div>
          </div>
          <div className="flex flex-col items-center">
            <Star className="w-5 h-5 text-cyan-400 mb-1" />
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Curse</div>
            <div className="text-sm font-bold text-cyan-300">Banished</div>
          </div>
        </div>

        {/* Buttons */}
        <div className="w-full space-y-3">
          <button
            type="button"
            id="btn-victory-play-again"
            onClick={onPlayAgain}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(245,158,11,0.5)] border border-amber-200 active:scale-95 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>Embark on New Journey</span>
          </button>

          <button
            type="button"
            id="btn-victory-menu"
            onClick={onReturnToMenu}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
