import React, { useEffect, useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import {
  IMG_FILES,
  OBSTACLE_SPECS,
  PAINT_COLORS,
  PLAYER_CARS,
  POWER_UPS,
  getPaintFilter,
  isPaintUnlocked,
} from '../data/gameConfig';
import type { PowerUpKind } from '../types/game';

interface GarageModalProps {
  open: boolean;
  selectedCar: number;
  selectedColor: number;
  unlockedColors?: string[];
  coins?: number;
  onSelectCar: (idx: number) => void;
  onSelectColor: (idx: number) => void;
  onBuyColor?: (idx: number) => boolean;
  onClose: () => void;
}

export const GarageModal: React.FC<GarageModalProps> = ({
  open,
  selectedCar,
  selectedColor,
  unlockedColors = [],
  coins = 0,
  onSelectCar,
  onSelectColor,
  onBuyColor,
  onClose,
}) => {
  const [previewColorIdx, setPreviewColorIdx] = useState<number | null>(null);

  useEffect(() => {
    setPreviewColorIdx(null);
  }, [open, selectedColor]);

  if (!open) return null;

  const activeCar = PLAYER_CARS[selectedCar] || PLAYER_CARS[0];
  const displayColorIdx = previewColorIdx ?? selectedColor;
  const paint = PAINT_COLORS[displayColorIdx] || PAINT_COLORS[0];
  const filterCss = getPaintFilter(paint);
  const displayUnlocked = isPaintUnlocked(paint, unlockedColors);
  const displayPrice = paint.price ?? 0;
  const canAfford = coins >= displayPrice;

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
        aria-labelledby="garage-modal-title"
        className="w-full max-w-[600px] max-h-[90dvh] overflow-auto rounded-2xl p-5 bg-[#101728] border border-white/15 shadow-2xl scroll-panel"
      >
        <div className="flex items-center justify-between mb-3">
          <h3
            id="garage-modal-title"
            className="font-display text-3xl font-black italic tracking-wide text-white"
          >
            GARAGE
          </h3>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-amber-400/35 text-xs font-extrabold text-amber-300 tabular-nums">
              <img src={IMG_FILES.coin} alt="" draggable={false} className="w-4 h-4 object-contain" />
              {coins.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close garage"
              className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mt-2 mb-2">
          SELECT VEHICLE — {activeCar.name.toUpperCase()}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {PLAYER_CARS.map((car, idx) => {
            const active = idx === selectedCar;
            return (
              <button
                key={car.key}
                type="button"
                onClick={() => onSelectCar(idx)}
                className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-center transition-all ${
                  active
                    ? 'bg-amber-400/15 border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.22)]'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                {active && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
                <img
                  src={car.src}
                  alt={car.name}
                  className="h-20 w-auto object-contain transition-[filter] duration-200"
                  style={{
                    filter: `${filterCss ? `${filterCss} ` : ''}drop-shadow(0 6px 5px rgba(0,0,0,.6))`,
                  }}
                />
                <span className="text-xs font-bold text-white leading-tight">{car.name}</span>
                <span className="text-[10px] text-slate-400 leading-tight">{car.tagline}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 mt-2 mb-2">
          <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400">
            PAINT FINISH — {paint.name.toUpperCase()}
          </div>
          {!displayUnlocked && (
            <span className="text-[11px] font-bold text-amber-300">
              {displayPrice.toLocaleString()} Coins in Shop
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[radial-gradient(circle_at_30%_50%,#1f2c4d,#0c1220)] border border-white/10">
          <div className="flex flex-col items-center gap-2 shrink-0">
            <img
              src={activeCar.src}
              alt={activeCar.name}
              className="h-36 w-auto transition-[filter] duration-200"
              style={{
                filter: `${filterCss ? `${filterCss} ` : ''}drop-shadow(0 12px 10px rgba(0,0,0,.65))`,
              }}
            />
            {!displayUnlocked && (
              <button
                type="button"
                disabled={!canAfford || !onBuyColor}
                onClick={() => {
                  if (onBuyColor?.(displayColorIdx)) {
                    setPreviewColorIdx(null);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  canAfford && onBuyColor
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 hover:brightness-105 active:scale-95'
                    : 'bg-white/10 text-slate-400 border border-white/10 cursor-not-allowed'
                }`}
              >
                <img src={IMG_FILES.coin} alt="" draggable={false} className="w-3.5 h-3.5 object-contain" />
                {canAfford && onBuyColor
                  ? `Unlock (${displayPrice.toLocaleString()})`
                  : `Need ${displayPrice.toLocaleString()}`}
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5 flex-1 justify-center sm:justify-start">
            {PAINT_COLORS.map((c, idx) => {
              const unlocked = isPaintUnlocked(c, unlockedColors);
              const active = idx === selectedColor && previewColorIdx === null;
              const previewing = idx === previewColorIdx;
              const lightSwatch = c.css.toLowerCase() === '#f8fafc';

              return (
                <button
                  key={c.name}
                  type="button"
                  title={unlocked ? c.name : `${c.name} (${c.price ?? 1000} coins)`}
                  aria-label={`${c.name} paint${unlocked ? '' : ', locked, 1000 coins'}`}
                  onClick={() => {
                    if (unlocked) {
                      setPreviewColorIdx(null);
                      onSelectColor(idx);
                    } else {
                      setPreviewColorIdx(idx);
                    }
                  }}
                  style={{ backgroundColor: c.css }}
                  className={`relative w-10 h-10 rounded-full border-2 flex items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    active
                      ? 'border-white scale-110 shadow-[0_0_14px_rgba(255,255,255,0.75)]'
                      : previewing
                        ? 'border-cyan-300 scale-110 shadow-[0_0_14px_rgba(34,211,238,0.65)]'
                        : 'border-white/35 hover:scale-105'
                  }`}
                >
                  {!unlocked && (
                    <Lock
                      className={`w-3.5 h-3.5 stroke-[2.5] ${
                        lightSwatch ? 'text-slate-900' : 'text-white drop-shadow'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mt-5 mb-2">
          HIGHWAY TRAFFIC FLEET ({OBSTACLE_SPECS.length} VEHICLES)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {OBSTACLE_SPECS.map(spec => (
            <div
              key={spec.key}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl bg-white/5 border border-white/10 text-center"
            >
              <img
                src={spec.src}
                alt={spec.name}
                className="h-20 w-auto object-contain drop-shadow-[0_6px_5px_rgba(0,0,0,0.6)]"
              />
              <span className="text-xs font-semibold text-slate-200">{spec.name}</span>
            </div>
          ))}
        </div>

        <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mt-5 mb-2">
          COINS &amp; POWER-UPS
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-amber-400/15 flex items-center justify-center shrink-0">
              <img src={IMG_FILES.coin} alt="Star coin" className="w-7 h-7 object-contain" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Star Coin</div>
              <div className="text-xs text-slate-400">
                +5 points (+10 with Double active) — collect lines and arcs
              </div>
            </div>
          </div>

          {(Object.keys(POWER_UPS) as PowerUpKind[]).map(k => {
            const spec = POWER_UPS[k];
            return (
              <div
                key={k}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10"
              >
                <div
                  className="w-10 h-10 rounded-full bg-slate-900/80 flex items-center justify-center shrink-0"
                  style={{ boxShadow: `0 0 12px ${spec.color}` }}
                >
                  <img src={spec.icon} alt={spec.name} className="w-8 h-8 object-contain" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{spec.name}</div>
                  <div className="text-xs text-slate-400">{spec.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
