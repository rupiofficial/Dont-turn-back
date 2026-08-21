import React from 'react';
import { Play, RotateCcw, User, Settings, Sparkles, Shield, Compass, Key } from 'lucide-react';
import { GameSaveData } from '../types';

interface MainMenuProps {
  saveData: GameSaveData | null;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onOpenCharacterSelect: () => void;
  onOpenSettings: () => void;
}

export function MainMenu({
  saveData,
  onStartNewGame,
  onContinueGame,
  onOpenCharacterSelect,
  onOpenSettings,
}: MainMenuProps) {
  const hasSavedProgress = saveData && (saveData.currentLevel > 1 || saveData.completedLevels > 0);
  const playerName = saveData?.playerName || (saveData?.selectedCharacter === 'male' ? 'Avan' : 'Ava');
  const playerGender = saveData?.selectedCharacter || 'female';
  const playerAvatar =
    saveData?.playerAvatarUrl ||
    (playerGender === 'male'
      ? '/src/assets/images/male_character_new_1787301710834.jpg'
      : '/src/assets/images/female_character_new_1787301693039.jpg');

  return (
    <div
      id="main-menu-container"
      className="relative w-full h-full min-h-screen bg-[#07090e] text-slate-100 flex flex-col justify-between p-4 sm:p-6 md:p-10 overflow-hidden select-none font-sans"
    >
      {/* Background Dark Fog & Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(3,7,18,0.85)_80%,_rgba(3,7,18,0.98)_100%)] z-10" />

      {/* Subtle Ancient Jaali Grid Pattern in background */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:24px_24px] z-0" />

      {/* TOP BAR: Palace Status & Active Investigator Profile */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <Compass className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="text-xs font-black tracking-[0.25em] uppercase text-amber-400">
              HAUNTED INVESTIGATION
            </div>
            <div className="text-[11px] text-slate-400">1000 Procedural Ancient Levels</div>
          </div>
        </div>

        {/* Active Investigator Profile Pill / Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="btn-menu-profile-card"
            onClick={onOpenCharacterSelect}
            title="Click to customize name, gender & avatar"
            className="flex items-center gap-2.5 p-1.5 pr-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-amber-500/40 text-left backdrop-blur-md shadow-xl transition-all hover:scale-[1.02] cursor-pointer"
          >
            <img
              src={playerAvatar}
              alt={playerName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-amber-400/80 shadow-md"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-100 uppercase tracking-wide">
                  {playerName}
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black">
                  {playerGender === 'female' ? 'GIRL' : 'BOY'}
                </span>
              </div>
              <div className="text-[10px] text-amber-400/80 font-medium">
                Edit Character / Photo
              </div>
            </div>
          </button>

          {/* Level Progression Pill */}
          {saveData && (
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-xs text-slate-300 backdrop-blur-md shadow-xl">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-semibold">Lvl {saveData.currentLevel} / 1000</span>
              <span className="text-slate-600">•</span>
              <div className="flex items-center gap-1 text-amber-400 font-bold">
                <Key className="w-3 h-3" />
                <span>{saveData.forgivenessKeys} Keys</span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* CENTER: Main Title & Menu Options */}
      <main className="relative z-20 max-w-2xl mx-auto text-center my-auto flex flex-col items-center">
        {/* Atmosphere Subtitle */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold tracking-widest uppercase mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Ancient Haveli Supernatural Expedition
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-slate-100 via-slate-200 to-amber-200/90 drop-shadow-2xl mb-4">
          PALACE OF SHADOWS
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-lg mb-8 leading-relaxed font-normal">
          Explore hundreds of forgotten chambers, uncover ancient royal relics, survive the prowling demonic stalker, and escape through 1000 mysterious levels.
        </p>

        {/* Action Buttons Stack */}
        <div className="w-full max-w-xs space-y-3">
          {/* CONTINUE GAME (If Progress Exists) */}
          {hasSavedProgress ? (
            <button
              type="button"
              id="btn-menu-continue"
              onClick={onContinueGame}
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(245,158,11,0.4)] border border-amber-300/60 active:scale-95 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.5]" />
              <span>Continue (Level {saveData.currentLevel})</span>
            </button>
          ) : null}

          {/* START NEW GAME */}
          <button
            type="button"
            id="btn-menu-start"
            onClick={onStartNewGame}
            className={`w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider active:scale-95 transition-all cursor-pointer ${
              hasSavedProgress
                ? 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 shadow-xl'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.4)] border border-amber-300/60'
            }`}
          >
            <Play className="w-4 h-4 fill-current stroke-[2]" />
            <span>{hasSavedProgress ? 'New Investigation' : 'Start Investigation'}</span>
          </button>

          {/* SELECT CHARACTER */}
          <button
            type="button"
            id="btn-menu-character"
            onClick={onOpenCharacterSelect}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 shadow-xl active:scale-95 transition-all cursor-pointer font-bold text-sm uppercase tracking-wider"
          >
            <User className="w-4 h-4" />
            <span>Choose Character</span>
          </button>

          {/* SETTINGS */}
          <button
            type="button"
            id="btn-menu-settings"
            onClick={onOpenSettings}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 active:scale-95 transition-all cursor-pointer font-semibold text-xs uppercase tracking-wider"
          >
            <Settings className="w-4 h-4" />
            <span>Settings & Controls</span>
          </button>
        </div>
      </main>

      {/* FOOTER: Gameplay Lore & Fairness Guarantee */}
      <footer className="relative z-20 flex flex-wrap items-center justify-between gap-4 text-slate-500 text-xs border-t border-slate-800/80 pt-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>Fair Horror AI • 3 Forgiveness Keys • Dynamic Spatial Audio</span>
        </div>
        <div>Controls: WASD / Arrows Walk • Shift Sprint • E Interact • F Flashlight</div>
      </footer>
    </div>
  );
}
