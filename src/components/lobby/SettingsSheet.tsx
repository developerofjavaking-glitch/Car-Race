import React, { useEffect, useState } from 'react';
import { RotateCcw, Settings, Smartphone, X } from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../../data/gameConfig';
import type { Difficulty } from '../../types/game';
import { SoundBar } from '../SoundBar';

interface SettingsSheetProps {
  open: boolean;
  muted: boolean;
  volume: number;
  difficulty: Difficulty;
  vibration: boolean;
  onToggleMute: () => void;
  onChangeVolume: (pct: number) => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onToggleVibration: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  open,
  muted,
  volume,
  difficulty,
  vibration,
  onToggleMute,
  onChangeVolume,
  onSelectDifficulty,
  onToggleVibration,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmReset(false);
  }, [open]);

  if (!open) return null;

  const difficulties: Difficulty[] = ['easy', 'normal', 'hard'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md scroll-panel"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-sheet-title"
        className="w-full sm:max-w-[440px] max-h-[88dvh] overflow-auto rounded-t-3xl sm:rounded-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-[#101728] border-t sm:border border-white/15 shadow-2xl scroll-panel"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-amber-400" />
            <h3
              id="settings-sheet-title"
              className="font-display text-3xl font-black italic tracking-wide text-white"
            >
              SETTINGS
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio Section */}
        <div className="mb-4">
          <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mb-2">
            AUDIO
          </div>
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-xs sm:text-sm font-bold text-slate-200">Sound &amp; Volume</span>
            <SoundBar
              muted={muted}
              volume={volume}
              onToggleMute={onToggleMute}
              onChangeVolume={onChangeVolume}
              ariaLabel="Settings sound controls"
            />
          </div>
        </div>

        {/* Difficulty Section */}
        <div className="mb-4">
          <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mb-2">
            DIFFICULTY
          </div>
          <div
            role="group"
            aria-label="Difficulty"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10"
          >
            {difficulties.map(d => {
              const active = difficulty === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSelectDifficulty(d)}
                  className={`min-h-11 rounded-lg text-xs sm:text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    active
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {DIFFICULTY_CONFIG[d].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Haptics / Vibration Toggle */}
        <div className="mb-5">
          <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mb-2">
            CONTROLS &amp; HAPTICS
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={vibration}
            onClick={onToggleVibration}
            className="w-full flex items-center justify-between px-3.5 min-h-12 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-200">
              <Smartphone className="w-4 h-4 text-amber-300" />
              Vibration Feedback
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase ${
                vibration
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-white/10 text-slate-400 border border-white/10'
              }`}
            >
              {vibration ? 'On' : 'Off'}
            </span>
          </button>
        </div>

        {/* Reset Progress with Confirmation */}
        <div className="pt-3 border-t border-white/10">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-2 min-h-11 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs sm:text-sm font-bold text-rose-300 hover:bg-rose-500/20 transition-colors focus-visible:outline-2 focus-visible:outline-rose-400"
            >
              <RotateCcw className="w-4 h-4" />
              Reset progress
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 flex flex-col gap-2.5">
              <p className="text-xs font-semibold text-rose-100 text-center">
                Clear all high scores, coins, XP, missions, and awards?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-10 rounded-lg bg-white/10 text-xs font-bold text-slate-200 hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="min-h-10 rounded-lg bg-rose-500 text-xs font-extrabold text-white hover:bg-rose-600"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
