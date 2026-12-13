import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAINT_COLORS, PLAYER_CARS } from '../../data/gameConfig';

interface LobbyCarProps {
  carIndex: number;
  colorIndex: number;
  launching: boolean;
  headlightFlashKey: number;
  onPrevCar: () => void;
  onNextCar: () => void;
  onSelectCar: (idx: number) => void;
}

export const LobbyCar: React.FC<LobbyCarProps> = ({
  carIndex,
  colorIndex,
  launching,
  headlightFlashKey,
  onPrevCar,
  onNextCar,
  onSelectCar,
}) => {
  const car = PLAYER_CARS[carIndex] || PLAYER_CARS[0];
  const paint = PAINT_COLORS[colorIndex] || PAINT_COLORS[0];
  const filterCss = paint.gray
    ? 'grayscale(1) brightness(1.22) contrast(1.06)'
    : paint.hue
      ? `hue-rotate(${paint.hue}deg)`
      : '';

  const dragStartX = useRef<number | null>(null);
  const prevCarRef = useRef(carIndex);
  const [slideDir, setSlideDir] = useState<'left' | 'right' | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prevCarRef.current === carIndex) return;
    const total = PLAYER_CARS.length;
    const diff = (carIndex - prevCarRef.current + total) % total;
    setSlideDir(diff <= total / 2 ? 'left' : 'right');
    setVisible(false);
    const id = window.requestAnimationFrame(() => {
      setVisible(true);
    });
    prevCarRef.current = carIndex;
    return () => window.cancelAnimationFrame(id);
  }, [carIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (launching) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartX.current = e.clientX;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture unsupported
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || launching) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    if (dx <= -32) onNextCar();
    else if (dx >= 32) onPrevCar();
  };

  const handlePointerCancel = () => {
    dragStartX.current = null;
  };

  const slideTransform = visible
    ? 'translate-x-0 opacity-100'
    : slideDir === 'left'
      ? 'translate-x-6 opacity-0'
      : '-translate-x-6 opacity-0';

  return (
    <div
      className="relative flex flex-col items-center select-none touch-none w-full max-w-[340px] sm:max-w-[400px]"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      {/* Car Stage with Left/Right Arrows */}
      <div className="relative flex items-center justify-center w-full py-1">
        {!launching && (
          <button
            type="button"
            onClick={onPrevCar}
            aria-label="Previous vehicle"
            className="z-10 w-11 h-11 rounded-full bg-slate-950/65 border border-white/15 text-slate-100 hover:bg-slate-900/90 hover:border-amber-400/60 active:scale-95 flex items-center justify-center backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div
          className={`relative mx-2 sm:mx-4 flex items-center justify-center transition-all duration-200 ease-out ${slideTransform}`}
        >
          {/* Glowing Headlights */}
          <div
            key={headlightFlashKey}
            aria-hidden="true"
            className={`pointer-events-none absolute -top-8 sm:-top-11 inset-x-0 flex justify-center gap-6 ${
              headlightFlashKey > 0 ? 'animate-headlight-flash' : 'opacity-55'
            } ${launching ? 'opacity-95 scale-110' : ''} transition-all duration-300`}
          >
            <div
              className="w-10 sm:w-12 h-16 sm:h-22 -rotate-6 rounded-t-full blur-md"
              style={{
                background:
                  'linear-gradient(to top, rgba(255,244,195,0.75), rgba(255,244,195,0.12) 60%, rgba(255,244,195,0))',
              }}
            />
            <div
              className="w-10 sm:w-12 h-16 sm:h-22 rotate-6 rounded-t-full blur-md"
              style={{
                background:
                  'linear-gradient(to top, rgba(255,244,195,0.75), rgba(255,244,195,0.12) 60%, rgba(255,244,195,0))',
              }}
            />
          </div>

          {/* Soft Ground Shadow */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 w-24 sm:w-28 h-7 rounded-full bg-black/70 blur-md transition-transform duration-300 ${
              launching ? 'scale-75 opacity-45' : 'scale-100'
            }`}
          />

          {/* Exhaust Puffs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 flex gap-4 sm:gap-5"
          >
            {[0, 1].map(pipe => (
              <span
                key={pipe}
                style={{ animationDelay: pipe === 1 ? '0.45s' : '0s' }}
                className={`block rounded-full animate-exhaust ${
                  launching
                    ? 'w-4 h-4 bg-gradient-to-b from-yellow-200 via-amber-400 to-orange-600 blur-[1px]'
                    : 'w-2.5 h-2.5 bg-slate-300/60 blur-[2px]'
                }`}
              />
            ))}
          </div>

          {/* Hero Vehicle Image */}
          <div
            className={`relative z-[2] transition-transform duration-300 ease-out ${
              launching ? 'scale-110 -translate-y-4' : 'animate-lobby-bob'
            }`}
          >
            <img
              src={car.src}
              alt={car.name}
              draggable={false}
              className="h-28 sm:h-40 md:h-44 w-auto object-contain transition-[filter] duration-200 cursor-grab active:cursor-grabbing"
              style={{
                filter: `${filterCss ? `${filterCss} ` : ''}drop-shadow(0 16px 14px rgba(0,0,0,0.7))${
                  launching ? ' drop-shadow(0 0 20px rgba(255,145,25,0.85))' : ''
                }`,
              }}
            />
          </div>
        </div>

        {!launching && (
          <button
            type="button"
            onClick={onNextCar}
            aria-label="Next vehicle"
            className="z-10 w-11 h-11 rounded-full bg-slate-950/65 border border-white/15 text-slate-100 hover:bg-slate-900/90 hover:border-amber-400/60 active:scale-95 flex items-center justify-center backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Car Name, Tagline, Dot Indicators */}
      {!launching && (
        <div className="mt-1 flex flex-col items-center text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-black italic tracking-wide leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {car.name}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-300 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            {car.tagline}
          </p>

          <div className="mt-1.5 flex items-center justify-center gap-1" role="tablist" aria-label="Select vehicle">
            {PLAYER_CARS.map((item, idx) => {
              const active = idx === carIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Select ${item.name}`}
                  onClick={() => onSelectCar(idx)}
                  className="p-2 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-400 rounded-full"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      active
                        ? 'w-5 h-2 bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]'
                        : 'w-2 h-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
