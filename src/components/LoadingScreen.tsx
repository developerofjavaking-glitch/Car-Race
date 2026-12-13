import React from 'react';
import { IMG_FILES } from '../data/gameConfig';

interface LoadingScreenProps {
  progress: number;
  visible: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress, visible }) => {
  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_35%,#1a243d,#07090f)] transition-opacity duration-400 ${
        progress >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <img
        src={IMG_FILES.logo}
        alt="Apex Highway emblem"
        className="w-36 sm:w-44 aspect-square object-cover rounded-2xl border-2 border-amber-400/90 shadow-2xl"
        draggable={false}
      />
      <div className="w-64 sm:w-72 h-2.5 rounded-full bg-white/15 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-xs font-bold tracking-[0.16em] text-slate-400 tabular-nums">
        LOADING {progress}%
      </div>
    </div>
  );
};
