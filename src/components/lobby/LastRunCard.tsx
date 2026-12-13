import React from 'react';
import { Flag } from 'lucide-react';
import { IMG_FILES } from '../../data/gameConfig';
import type { RunSummary } from '../../types/game';

interface LastRunCardProps {
  lastRun: RunSummary | null;
  best: number;
}

export const LastRunCard: React.FC<LastRunCardProps> = ({ lastRun, best }) => {
  if (!lastRun) return null;

  const isNewBest = lastRun.score > 0 && lastRun.score >= best;
  const gap = Math.max(0, best - lastRun.score);
  const motive = isNewBest
    ? 'NEW BEST!'
    : gap > 0
      ? `${gap} pts away from best`
      : 'Set a new high score!';

  return (
    <div className="w-full max-w-[330px] md:w-64 px-3 py-1.5 sm:px-3.5 sm:py-2.5 rounded-2xl bg-slate-950/80 border border-white/15 backdrop-blur-md shadow-xl">
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Flag className="w-3 h-3 text-amber-300" />
          Last Run
        </span>
        <span className="tabular-nums text-slate-300">{lastRun.meters} m</span>
      </div>

      <div className="mt-0.5 sm:mt-1 flex items-baseline justify-between gap-2 tabular-nums">
        <div className="font-display text-xl sm:text-2xl font-black italic leading-none text-white">
          {lastRun.score}{' '}
          <span className="text-[11px] font-sans not-italic font-bold text-slate-400">pts</span>
        </div>
        <div className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-300">
          <img src={IMG_FILES.coin} alt="" draggable={false} className="w-3.5 h-3.5 object-contain" />
          +{lastRun.coins}
        </div>
      </div>

      <p
        className={`mt-0.5 sm:mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold leading-tight ${
          isNewBest ? 'text-emerald-300' : 'text-amber-200'
        }`}
      >
        {isNewBest && (
          <img src={IMG_FILES.awNewBest} alt="" draggable={false} className="w-3.5 h-3.5 object-contain shrink-0" />
        )}
        {motive}
      </p>
    </div>
  );
};
