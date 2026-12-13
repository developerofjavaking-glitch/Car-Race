import React from 'react';
import { Check, Target, X } from 'lucide-react';
import { IMG_FILES } from '../../data/gameConfig';
import type { DailyMission } from '../../types/game';

interface MissionsModalProps {
  open: boolean;
  missions: DailyMission[];
  onClaimMission: (id: string) => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  open,
  missions,
  onClaimMission,
  onClose,
}) => {
  if (!open) return null;

  const doneCount = missions.filter(m => m.claimed || m.progress >= m.target).length;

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
        aria-labelledby="missions-modal-title"
        className="w-full max-w-[460px] max-h-[85dvh] overflow-auto rounded-2xl p-5 bg-[#101728] border border-white/15 shadow-2xl scroll-panel"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-emerald-300" />
            <h3
              id="missions-modal-title"
              className="font-display text-3xl font-black italic tracking-wide text-white"
            >
              DAILY MISSIONS ({doneCount}/{missions.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close missions"
            className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-300 mb-4">
          Complete missions during any race to earn bonus Star Coins. New missions arrive daily.
        </p>

        <div className="flex flex-col gap-2.5">
          {missions.map(m => {
            const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
            const ready = m.progress >= m.target && !m.claimed;
            return (
              <div
                key={m.id}
                className={`p-3.5 rounded-xl border ${
                  ready
                    ? 'bg-emerald-500/12 border-emerald-400/50'
                    : m.claimed
                      ? 'bg-white/5 border-white/10 opacity-75'
                      : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{m.text}</span>
                  <span className="text-xs font-extrabold text-slate-300 tabular-nums">
                    {Math.min(m.progress, m.target)}/{m.target}
                  </span>
                </div>

                <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      m.claimed || ready ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 tabular-nums">
                    <img src={IMG_FILES.coin} alt="" className="w-4 h-4 object-contain" />
                    Reward: +{m.reward}
                  </span>

                  {m.claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300">
                      <Check className="w-4 h-4 stroke-[3]" />
                      Claimed
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => onClaimMission(m.id)}
                      className="px-4 min-h-9 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-500 text-xs font-black text-slate-950 shadow hover:brightness-105 active:scale-95 transition-all"
                    >
                      Claim +{m.reward}
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">In Progress</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
