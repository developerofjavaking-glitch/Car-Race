import React from 'react';
import { Award, Medal, X } from 'lucide-react';
import { PLAYER_CARS } from '../../data/gameConfig';
import type { TopRun } from '../../types/game';

interface LeaderboardModalProps {
  open: boolean;
  topRuns: TopRun[];
  bestScore: number;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  open,
  topRuns,
  bestScore,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md scroll-panel"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="leaderboard-modal-title"
        className="w-full max-w-[460px] max-h-[85dvh] overflow-auto rounded-2xl p-5 bg-[#101728] border border-white/15 shadow-2xl scroll-panel"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-400" />
            <h3
              id="leaderboard-modal-title"
              className="font-display text-3xl font-black italic tracking-wide text-white"
            >
              TOP RUNS
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close leaderboard"
            className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between px-3 py-2 rounded-xl bg-amber-400/10 border border-amber-400/25 text-xs font-bold text-amber-200 tabular-nums">
          <span>All-Time High Score</span>
          <span className="font-display text-xl font-black text-amber-300">{bestScore}</span>
        </div>

        {topRuns.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-xl bg-white/5 border border-white/10">
            <Medal className="w-9 h-9 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-white">No Runs Recorded Yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Complete your first race to place your score on the local leaderboard.
            </p>
          </div>
        ) : (
          <ol className="flex flex-col gap-2">
            {topRuns.map((run, idx) => {
              const carName = (PLAYER_CARS[run.car] || PLAYER_CARS[0]).name;
              const rankColor =
                idx === 0
                  ? 'text-amber-300 border-amber-400/50 bg-amber-400/10'
                  : idx === 1
                    ? 'text-slate-200 border-slate-300/30 bg-white/8'
                    : idx === 2
                      ? 'text-orange-300 border-orange-400/30 bg-orange-400/8'
                      : 'text-slate-300 border-white/10 bg-white/5';
              return (
                <li
                  key={`${run.at}-${idx}`}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border ${rankColor}`}
                >
                  <span className="font-display text-2xl font-black w-7 text-center tabular-nums">
                    #{idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate">{carName}</div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      {run.meters} m · {run.coins} coins
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-display text-2xl font-black text-amber-300 leading-none">
                      {run.score}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">pts</div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
};
