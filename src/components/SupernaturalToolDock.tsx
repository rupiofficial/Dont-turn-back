import React from 'react';
import {
  DefenseToolType,
  DefenseToolInfo,
  DEFENSE_TOOLS_CATALOG,
  DefenseToolRuntimeState,
} from '../types';
import {
  Zap,
  Radar,
  Shield,
  Sun,
  CircleDot,
  Bell,
  Navigation,
} from 'lucide-react';

interface SupernaturalToolDockProps {
  currentLevel: number;
  toolStates: Record<DefenseToolType, DefenseToolRuntimeState>;
  onUseTool: (toolId: DefenseToolType) => void;
  detectorBearingAngle: number; // in degrees relative to player facing direction (-180 to 180)
  ghostDistance: number;
  isGhostHunting: boolean;
}

export function SupernaturalToolDock({
  currentLevel,
  toolStates,
  onUseTool,
  detectorBearingAngle,
  ghostDistance,
  isGhostHunting,
}: SupernaturalToolDockProps) {
  // Get icon component based on iconName
  const getToolIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap className={className} />;
      case 'Radar':
        return <Radar className={className} />;
      case 'Shield':
        return <Shield className={className} />;
      case 'Sun':
        return <Sun className={className} />;
      case 'CircleDot':
        return <CircleDot className={className} />;
      case 'Bell':
        return <Bell className={className} />;
      default:
        return <Zap className={className} />;
    }
  };

  const allToolKeys: DefenseToolType[] = [
    'spirit_flashlight',
    'spirit_detector',
    'protection_talisman',
    'holy_light',
    'barrier_orb',
    'spirit_bell',
  ];

  // Only render unlocked tools
  const unlockedTools = allToolKeys.filter((id) => toolStates[id]?.isUnlocked);

  return (
    <div className="flex flex-col items-center gap-2 pointer-events-none">
      {/* SPIRIT DETECTOR DIRECTIONAL RADAR WIDGET */}
      {toolStates.spirit_detector?.isUnlocked && (
        <div className="flex items-center gap-2.5 p-2 px-3.5 rounded-2xl bg-slate-950/95 border border-emerald-500/40 backdrop-blur-md shadow-2xl pointer-events-auto">
          {/* Compass Radar Reticle */}
          <div className="relative w-8 h-8 rounded-full bg-slate-900 border border-emerald-500/40 flex items-center justify-center overflow-hidden shadow-[inset_0_0_8px_rgba(16,185,129,0.3)]">
            {/* Concentric rings */}
            <div className="absolute inset-1.5 rounded-full border border-emerald-500/20" />
            <div className="absolute w-full h-px bg-emerald-500/20" />
            <div className="absolute h-full w-px bg-emerald-500/20" />

            {/* Directional Stalker Arrow Needle */}
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-200"
              style={{
                transform: `rotate(${detectorBearingAngle}deg)`,
              }}
            >
              <Navigation
                className={`w-4 h-4 fill-current transition-colors ${
                  ghostDistance < 12
                    ? 'text-red-500 animate-ping'
                    : ghostDistance < 22
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] uppercase tracking-widest font-black text-emerald-400">
                SPIRIT DETECTOR
              </span>
              {isGhostHunting && (
                <span className="text-[8px] px-1 rounded bg-red-500/30 text-red-300 border border-red-500/50 font-bold animate-pulse">
                  HOSTILE
                </span>
              )}
            </div>
            <div className="text-[11px] font-bold text-slate-200">
              {ghostDistance < 10
                ? 'CRITICAL PROXIMITY'
                : ghostDistance < 20
                ? 'APPROACHING STALKER'
                : 'FAINT ESSENCE DETECTED'}
            </div>
          </div>
        </div>
      )}

      {/* DEFENSE TOOLS DOCK */}
      <div className="flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-slate-950/90 border border-slate-700/80 backdrop-blur-md shadow-2xl pointer-events-auto">
        <div className="hidden sm:flex items-center px-1.5 text-[10px] uppercase tracking-widest font-black text-slate-400 border-r border-slate-800 pr-2">
          TOOLS
        </div>

        {unlockedTools.map((toolId) => {
          const info: DefenseToolInfo = DEFENSE_TOOLS_CATALOG[toolId];
          const runtime: DefenseToolRuntimeState = toolStates[toolId];

          const isPassive = toolId === 'spirit_detector';
          const isOnCooldown = runtime.currentCooldown > 0;
          const isOutOfCharges = runtime.remainingCharges === 0;
          const isDisabled = isPassive || isOnCooldown || isOutOfCharges;
          const isActiveEffect = runtime.isActive;

          return (
            <button
              key={toolId}
              type="button"
              id={`tool-btn-${toolId}`}
              onClick={() => onUseTool(toolId)}
              disabled={isDisabled}
              title={`${info.name}: ${info.description}`}
              className={`relative flex flex-col items-center justify-between p-2 px-2.5 min-w-[70px] sm:min-w-[80px] h-16 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
                isActiveEffect
                  ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.5)] animate-pulse'
                  : isPassive
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : isDisabled
                  ? 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed opacity-75'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-200 hover:text-white shadow-lg active:scale-95'
              }`}
            >
              {/* Cooldown Overlay Progress / Countdown */}
              {isOnCooldown && (
                <div className="absolute inset-0 rounded-xl bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center z-10">
                  <span className="text-xs font-mono font-black text-amber-400">
                    {Math.ceil(runtime.currentCooldown)}s
                  </span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold">
                    RECHARGE
                  </span>
                </div>
              )}

              {/* Active Effect Duration Overlay */}
              {isActiveEffect && runtime.activeDurationRemaining > 0 && (
                <div className="absolute -top-2 right-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[8px] font-black tracking-wider uppercase shadow-md animate-bounce">
                  {Math.ceil(runtime.activeDurationRemaining)}s
                </div>
              )}

              {/* Top Header: Hotkey & Charge Count */}
              <div className="w-full flex items-center justify-between gap-1 text-[9px]">
                <span className="px-1 py-0.2 rounded bg-black/50 text-slate-400 font-mono font-bold">
                  [{info.hotkey}]
                </span>

                {info.maxCharges > 0 && (
                  <span
                    className={`font-mono font-bold ${
                      runtime.remainingCharges > 0 ? 'text-amber-400' : 'text-red-400'
                    }`}
                  >
                    {runtime.remainingCharges}x
                  </span>
                )}
              </div>

              {/* Icon */}
              <div className="my-0.5">
                {getToolIcon(
                  info.iconName,
                  `w-5 h-5 ${
                    isActiveEffect
                      ? 'text-amber-300 stroke-[2.5]'
                      : isPassive
                      ? 'text-emerald-400'
                      : isDisabled
                      ? 'text-slate-500'
                      : 'text-slate-200 stroke-[2]'
                  }`
                )}
              </div>

              {/* Short Label */}
              <span className="text-[9px] font-black uppercase tracking-wider truncate max-w-full">
                {info.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
