import React from 'react';
import { Check, Palette, Sparkles, X } from 'lucide-react';
import { IMG_FILES, PAINT_COLORS, PLAYER_CARS } from '../../data/gameConfig';

interface ShopModalProps {
  open: boolean;
  coins: number;
  selectedCar: number;
  selectedColor: number;
  onSelectCar: (idx: number) => void;
  onSelectColor: (idx: number) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  open,
  coins,
  selectedCar,
  selectedColor,
  onSelectCar,
  onSelectColor,
  onClose,
}) => {
  if (!open) return null;

  const activeCar = PLAYER_CARS[selectedCar] || PLAYER_CARS[0];
  const paint = PAINT_COLORS[selectedColor] || PAINT_COLORS[0];
  const filterCss = paint.gray
    ? 'grayscale(1) brightness(1.22) contrast(1.06)'
    : paint.hue
      ? `hue-rotate(${paint.hue}deg)`
      : '';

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
        className="w-full max-w-[520px] max-h-[88dvh] overflow-auto rounded-2xl p-5 bg-[#101728] border border-white/15 shadow-2xl scroll-panel"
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
              {coins}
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
              Pro Series Unlocked
            </div>
            <h4 className="font-display text-2xl font-black italic text-white mt-0.5">
              {activeCar.name}
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Finish: <strong className="text-white">{paint.name}</strong>
            </p>
          </div>
        </div>

        <div className="text-[11px] font-bold tracking-[0.14em] text-slate-400 mb-2">
          METALLIC PAINT WRAPS (FREE EQUIP)
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-5">
          {PAINT_COLORS.map((c, idx) => {
            const active = idx === selectedColor;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => onSelectColor(idx)}
                aria-label={`${c.name} paint finish`}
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
