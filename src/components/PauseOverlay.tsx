import React from 'react';
import { Home, Play } from 'lucide-react';

interface PauseOverlayProps {
  visible: boolean;
  onResume: () => void;
  onQuit: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({ visible, onResume, onQuit }) => {
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 p-4 bg-slate-950/75 backdrop-blur-md"
    >
      <h2
        id="pause-title"
        className="font-display text-5xl sm:text-6xl font-black italic tracking-widest text-white"
      >
        PAUSED
      </h2>
      <button
        type="button"
        onClick={onResume}
        className="inline-flex items-center gap-2 px-9 py-3 rounded-2xl font-display text-2xl font-extrabold italic tracking-wide text-amber-950 bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-500 border-2 border-yellow-100 shadow-[0_6px_0_#b45309] active:translate-y-1 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
      >
        <Play className="w-5 h-5 fill-amber-950" />
        Resume Race
      </button>
      <button
        type="button"
        onClick={onQuit}
        className="inline-flex items-center gap-2 px-5 min-h-11 rounded-xl text-sm font-bold bg-white/10 border border-white/15 text-slate-100 hover:bg-white/15 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-400"
      >
        <Home className="w-4 h-4" />
        Quit to Menu
      </button>
    </div>
  );
};
