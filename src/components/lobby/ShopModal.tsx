import React, { useEffect, useState } from 'react';
import { Check, Lock, Palette, Sparkles, X } from 'lucide-react';
import {
  IMG_FILES,
  PAINT_COLORS,
  PLAYER_CARS,
  getPaintFilter,
  isPaintUnlocked,
} from '../../data/gameConfig';

interface ShopModalProps {
  open: boolean;
  coins: number;
  selectedCar: number;
  selectedColor: number;
  unlockedColors: string[];
  onSelectCar: (idx: number) => void;
  onSelectColor: (idx: number) => void;
  onBuyColor?: (idx: number) => boolean;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  open,
  coins,
  selectedCar,
  selectedColor,
  unlockedColors,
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
  const displayPaint = PAINT_COLORS[displayColorIdx] || PAINT_COLORS[0];
  const filterCss = getPaintFilter(displayPaint);
  const displayUnlocked = isPaintUnlocked(displayPaint, unlockedColors);
  const displayPrice = displayPaint.price ?? 0;
  const canAfford = coins >= displayPrice;

  const freeColors = PAINT_COLORS.map((c, idx) => ({ c, idx })).filter(
    ({ c }) => !c.price || c.price <= 0
  );
  const paidColors = PAINT_COLORS.map((c, idx) => ({ c, idx })).filter(
    ({ c }) => Boolean(c.price && c.price > 0)
  );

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
        aria-labelledby="shop-modal-title"
        className="w-full max-w-[560px] max-h-[90dvh] overflow-auto rounded-2xl p-5 bg-[#101728] border border-white/15 shadow-2xl scroll-panel"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-amber-400" />
            <h3 id="shop-modal-title" className="font-display text-3xl font-black italic tracking-wide text-white">
              CUSTOM SHOP
            </h3>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-amber-400/35 text-xs font-extrabold text-amber-300 tabular-nums">
              <img src={IMG_FILES.coin} alt="" draggable={false} className="w-4 h-4 object-contain" />
              {coins.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Car Showcase */}
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[radial-gradient(circle_at_35%_45%,#1f2c4d,#0c1220)] border border-white/10 mb-5">
          <img
            src={activeCar.src}
            alt={activeCar.name}
            className="h-32 w-auto object-contain transition-[filter] duration-200"
            style={{
              filter: `${filterCss ? `${filterCss} ` : ''}drop-shadow(0 12px 10px rgba(0,0,0,0.68))`,
            }}
          />
          <div className="flex-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-amber-300 uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              {displayUnlocked ? 'Ready to Race' : 'Live Paint Preview'}
            </div>
            <h4 className="font-display text-2xl font-black italic text-white mt-0.5">
              {activeCar.name}
            </h4>
            <p className="text-xs text-slate-300 mt-0.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span>
                Finish: <strong className="text-white">{displayPaint.name}</strong>
              </span>
              {displayPrice <= 0 ? (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-300 uppercase">
                  Free
                </span>
              ) : displayUnlocked ? (
                <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/35 text-[10px] font-bold text-amber-300 uppercase">
                  Owned
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/35 text-[10px] font-bold text-rose-200 uppercase">
                  Locked · 1,000 Coins
                </span>
              )}
            </p>

            {!displayUnlocked && (
              <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  disabled={!canAfford || !onBuyColor}
                  onClick={() => {
                    if (onBuyColor?.(displayColorIdx)) {
                      setPreviewColorIdx(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    canAfford
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 hover:brightness-105 active:scale-95 shadow-lg'
                      : 'bg-white/10 text-slate-400 border border-white/10 cursor-not-allowed'
                  }`}
                >
                  <img src={IMG_FILES.coin} alt="" draggable={false} className="w-4 h-4 object-contain" />
                  {canAfford
                    ? `Unlock & Equip (${displayPrice.toLocaleString()})`
                    : `Need ${displayPrice.toLocaleString()} Coins`}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Free Classic Wraps */}
        <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mb-2">
          CLASSIC PAINT WRAPS (FREE)
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-5">
          {freeColors.map(({ c, idx }) => {
            const active = idx === selectedColor && previewColorIdx === null;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setPreviewColorIdx(null);
                  onSelectColor(idx);
                }}
                aria-label={`${c.name} free paint finish`}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-400/15 border-amber-400 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span
                  style={{ backgroundColor: c.css }}
                  className="w-8 h-8 rounded-full border-2 border-white/80 flex items-center justify-center shadow-md"
                >
                  {active && <Check className="w-4 h-4 text-slate-950 stroke-[3]" />}
                </span>
                <span className="text-[11px] font-bold truncate max-w-full">{c.name}</span>
              </button>
            );
          })}
        </div>

        {/* 10 Paid 1K Metallic Wraps */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="text-[11px] font-bold tracking-[0.14em] text-amber-300 uppercase">
            PREMIUM METALLIC WRAPS (1K EACH)
          </div>
          <span className="text-[11px] font-bold text-slate-400 tabular-nums">
            {paidColors.filter(({ c }) => isPaintUnlocked(c, unlockedColors)).length}/{paidColors.length} Owned
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-5">
          {paidColors.map(({ c, idx }) => {
            const unlocked = isPaintUnlocked(c, unlockedColors);
            const active = idx === selectedColor && previewColorIdx === null;
            const previewing = idx === previewColorIdx;
            const lightSwatch = c.css.toLowerCase() === '#f8fafc';

            return (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    setPreviewColorIdx(null);
                    onSelectColor(idx);
                  } else {
                    setPreviewColorIdx(idx);
                  }
                }}
                aria-label={`${c.name} paint finish${unlocked ? '' : ', locked, 1000 coins'}`}
                className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-400/15 border-amber-400 text-white'
                    : previewing
                      ? 'bg-cyan-400/15 border-cyan-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span
                  style={{ backgroundColor: c.css }}
                  className="w-8 h-8 rounded-full border-2 border-white/80 flex items-center justify-center shadow-md"
                >
                  {active ? (
                    <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
                  ) : !unlocked ? (
                    <Lock
                      className={`w-3.5 h-3.5 stroke-[2.5] ${
                        lightSwatch ? 'text-slate-900' : 'text-white drop-shadow'
                      }`}
                    />
                  ) : null}
                </span>
                <span className="text-[11px] font-bold truncate max-w-full">{c.name}</span>
                {active ? (
                  <span className="text-[10px] font-extrabold text-amber-300 leading-none">
                    Equipped
                  </span>
                ) : unlocked ? (
                  <span className="text-[10px] font-bold text-emerald-300 leading-none">
                    Owned
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-300 leading-none">
                    <img src={IMG_FILES.coin} alt="" draggable={false} className="w-3 h-3 object-contain" />
                    1K
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mb-2">
          QUICK VEHICLE SWAP
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PLAYER_CARS.map((car, idx) => {
            const active = idx === selectedCar;
            return (
              <button
                key={car.key}
                type="button"
                onClick={() => onSelectCar(idx)}
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-400/15 border-amber-400'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <img
                  src={car.src}
                  alt={car.name}
                  className="h-12 w-10 object-contain shrink-0"
                  style={{
                    filter: `${filterCss ? `${filterCss} ` : ''}drop-shadow(0 4px 4px rgba(0,0,0,0.5))`,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">{car.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{car.tagline}</div>
                </div>
                {active && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
