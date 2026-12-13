import React from 'react';

interface CountdownOverlayProps {
  stepText: string | null;
  onSkip: () => void;
}

export const CountdownOverlay: React.FC<CountdownOverlayProps> = ({ stepText, onSkip }) => {
  if (!stepText) return null;

  const isGo = stepText === 'GO!';

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Countdown in progress. Tap or press Enter to skip."
      onClick={onSkip}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSkip();
        }
      }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/35 backdrop-blur-[2px] cursor-pointer select-none focus:outline-none"
    >
      <div
        key={stepText}
        className={`animate-countdown font-display font-black italic leading-none tracking-wider drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)] ${
          isGo
            ? 'text-7xl sm:text-9xl text-emerald-300 drop-shadow-[0_0_28px_rgba(52,211,153,0.75)]'
            : 'text-8xl sm:text-[10rem] text-amber-300 drop-shadow-[0_0_24px_rgba(251,191,36,0.75)]'
        }`}
      >
        {stepText}
      </div>
      <span className="mt-6 px-3 py-1 rounded-full bg-slate-950/70 border border-white/15 text-[11px] font-bold tracking-wide text-slate-300">
        Tap anywhere to skip
      </span>
    </div>
  );
};
