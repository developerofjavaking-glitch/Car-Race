import React from 'react';
import { Volume1, Volume2, VolumeX } from 'lucide-react';

interface SoundBarProps {
  muted: boolean;
  volume: number;
  onToggleMute: () => void;
  onChangeVolume: (pct: number) => void;
  compactMobile?: boolean;
  ariaLabel?: string;
}

export const SoundBar: React.FC<SoundBarProps> = ({
  muted,
  volume,
  onToggleMute,
  onChangeVolume,
  compactMobile = false,
  ariaLabel = 'Sound controls',
}) => {
  const effectiveMuted = muted || volume <= 0;
  const pct = Math.round((effectiveMuted ? 0 : volume) * 100);

  return (
    <div
      className="soundBar inline-flex items-center gap-2 h-11 px-3 pl-1.5 rounded-xl bg-slate-950/85 border border-white/15 shadow-lg backdrop-blur-md pointer-events-auto"
      role="group"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={effectiveMuted ? 'Unmute sound' : 'Mute sound'}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-100 hover:bg-white/10 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
      >
        {effectiveMuted ? (
          <VolumeX className="w-4 h-4 text-rose-400" />
        ) : volume < 0.4 ? (
          <Volume1 className="w-4 h-4 text-amber-300" />
        ) : (
          <Volume2 className="w-4 h-4 text-amber-300" />
        )}
      </button>

      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        onChange={e => onChangeVolume(Number(e.target.value))}
        aria-label="Master volume"
        style={{ '--vp': `${pct}%` } as React.CSSProperties}
        className={`vol-range ${compactMobile ? 'w-12 sm:w-20' : 'w-24'}`}
      />

      <span
        className={`text-[11px] font-bold tabular-nums text-slate-300 min-w-[32px] text-right ${
          compactMobile ? 'hidden sm:inline-block' : 'inline-block'
        }`}
      >
        {pct}%
      </span>
    </div>
  );
};
