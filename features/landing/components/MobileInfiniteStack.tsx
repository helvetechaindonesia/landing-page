"use client";

import { useRef, useState } from "react";

interface MobileInfiniteStackProps<T> {
  items: T[];
  step?: number;
  onChangeStep?: (nextStep: number) => void;
  cardWidthClass?: string;
  stageHeightClass?: string;
  autoHeight?: boolean;
  renderCard: (item: T, meta: { isActive: boolean; index: number; offset: number }) => React.ReactNode;
}

const VISIBLE_OFFSETS = [-2, -1, 0, 1, 2];

export default function MobileInfiniteStack<T>({
  items,
  step: controlledStep,
  onChangeStep,
  cardWidthClass = "w-[76vw] max-w-[310px]",
  stageHeightClass = "h-[430px]",
  autoHeight = false,
  renderCard,
}: MobileInfiniteStackProps<T>) {
  const [internalStep, setInternalStep] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const axisLock = useRef<"x" | "y" | null>(null);

  const total = items.length;
  if (total === 0) return null;

  const currentStep = controlledStep ?? internalStep;
  const activeIndex = ((currentStep % total) + total) % total;

  const setStep = (next: number) => {
    if (onChangeStep) onChangeStep(next);
    else setInternalStep(next);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    axisLock.current = null;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;

    if (axisLock.current === null) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        axisLock.current = "x";
      } else if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
        axisLock.current = "y";
      }
    }

    if (axisLock.current === "x") {
      const clamped = Math.max(-135, Math.min(135, dx));
      setDragX(clamped);
    }
  };

  const handleTouchEnd = () => {
    if (axisLock.current === "x") {
      if (dragX <= -42) {
        setStep(currentStep + 1);
      } else if (dragX >= 42) {
        setStep(currentStep - 1);
      }
    }
    axisLock.current = null;
    setIsDragging(false);
    setDragX(0);
  };

  return (
    <div className="space-y-4">
      <div
        className={`relative -mx-6 sm:-mx-10 ${
          autoHeight ? "py-4" : stageHeightClass
        } flex items-center justify-center overflow-x-clip overflow-y-visible select-none touch-pan-y`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        {autoHeight && (
          <div
            aria-hidden="true"
            className={`grid grid-cols-1 invisible pointer-events-none select-none ${cardWidthClass}`}
          >
            {items.map((item, idx) => (
              <div key={idx} className="col-start-1 row-start-1 w-full">
                {renderCard(item, { isActive: false, index: idx, offset: 0 })}
              </div>
            ))}
          </div>
        )}

        {VISIBLE_OFFSETS.map((offset) => {
          const slot = currentStep + offset;
          const idx = ((slot % total) + total) % total;
          const item = items[idx];
          const isActive = offset === 0;
          const abs = Math.abs(offset);

          let baseShiftPercent = 0;
          let scale = 1;
          let zIndex = 40;
          let opacity = 1;
          let brightness = 1;
          let pointerEvents: "auto" | "none" = "auto";

          if (offset === -2) {
            baseShiftPercent = -95;
            scale = 0.74;
            zIndex = 20;
            opacity = 0.35;
            brightness = 0.88;
            pointerEvents = "none";
          } else if (offset === -1) {
            baseShiftPercent = -60;
            scale = 0.86;
            zIndex = 30;
            opacity = 0.94;
            brightness = 0.93;
          } else if (offset === 0) {
            baseShiftPercent = 0;
            scale = 1;
            zIndex = 40;
            opacity = 1;
            brightness = 1;
          } else if (offset === 1) {
            baseShiftPercent = 60;
            scale = 0.86;
            zIndex = 30;
            opacity = 0.94;
            brightness = 0.93;
          } else {
            baseShiftPercent = 95;
            scale = 0.74;
            zIndex = 20;
            opacity = 0.35;
            brightness = 0.88;
            pointerEvents = "none";
          }

          const dragFactor = isActive ? 1 : abs === 1 ? 0.42 : 0.2;
          const translateCss = `calc(${baseShiftPercent}% + ${Math.round(dragX * dragFactor)}px)`;

          return (
            <div
              key={slot}
              onClick={() => {
                if (!isActive && abs === 1) {
                  setStep(slot);
                }
              }}
              className={`will-change-transform absolute ${
                autoHeight ? "inset-y-4" : "h-full"
              } ${cardWidthClass} flex items-center justify-center ${
                isDragging
                  ? "transition-none"
                  : "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              } ${!isActive && abs === 1 ? "cursor-pointer" : ""}`}
              style={{
                transform: `translate3d(${translateCss}, 0, 0) scale(${scale})`,
                zIndex,
                opacity,
                filter: brightness < 1 ? `brightness(${brightness})` : undefined,
                pointerEvents,
              }}
            >
              <div className="w-full h-full">
                {renderCard(item, { isActive, index: idx, offset })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Indicator Dots */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {items.map((_, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Kartu ${idx + 1}`}
                onClick={() => {
                  const diff = idx - activeIndex;
                  setStep(currentStep + diff);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? "w-6 bg-emerald-600"
                    : "w-1.5 bg-zinc-300 hover:bg-zinc-400"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
