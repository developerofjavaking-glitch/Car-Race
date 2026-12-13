import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/gameConfig';

interface AwardsModalProps {
  open: boolean;
  unlocked: Record<string, number>;
  onClose: () => void;
}

export const AwardsModal: React.FC<AwardsModalProps> = ({ open, unlocked, onClose }) => {
  if (!open) return null;

  const count = Object.keys(unlocked).length;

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
        aria-labelledby="awards-modal-title"
        className="w-full max-w-[520px] max-h-[90dvh] overflow-auto rounded-2xl p-5 bg-[#101728] border border-white/15 shadow-2xl scroll-panel"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3
              id="awards-modal-title"
              className="font-display text-3xl font-black italic tracking-wide text-white"
            >
              AWARDS
            </h3>
            <p className="text-xs font-semibold text-slate-400 tabular-nums">
              {count} of {ACHIEVEMENTS.length} unlocked
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close awards"
            className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {ACHIEVEMENTS.map(a => {
            const isUnlocked = Boolean(unlocked[a.id]);
            return (
              <div
                key={a.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-opacity ${
                  isUnlocked
                    ? 'bg-white/8 border-amber-400/35'
                    : 'bg-white/5 border-white/10 opacity-50 grayscale'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-center shrink-0">
                  <img
                    src={a.icon}
                    alt={a.name}
                    draggable={false}
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-white">{a.name}</div>
                  <div className="text-xs text-slate-400">{a.desc}</div>
                </div>
                {isUnlocked && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
