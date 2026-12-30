import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MC_SLIDER_PHOTOS } from '../data/defaultData';
import { SafeImage } from './SafeImage';

export interface McSlideItem {
  src: string;
  alt: string;
  caption?: string;
}

interface McPhotoSliderProps {
  baseSlides?: readonly McSlideItem[];
  extraSlides?: McSlideItem[];
  aspectClassName?: string;
  showCaption?: boolean;
  autoPlayMs?: number;
  ariaLabel?: string;
  itemLabel?: string;
  fallbackTitle?: string;
  fallbackVariant?: 'event' | 'connect';
}

export const McPhotoSlider: React.FC<McPhotoSliderProps> = ({
  baseSlides = MC_SLIDER_PHOTOS,
  extraSlides = [],
  aspectClassName = 'aspect-[4/3]',
  showCaption = true,
  autoPlayMs = 5500,
  ariaLabel = 'Master of Ceremonies photo showcase',
  itemLabel = 'MC photo',
  fallbackTitle = 'Master of Ceremonies',
  fallbackVariant = 'event',
}) => {
  const slides: McSlideItem[] = [];
  const seen = new Set<string>();

  for (const item of [...baseSlides, ...extraSlides]) {
    const cleanSrc = item.src?.trim();
    if (
      !cleanSrc ||
      cleanSrc.startsWith('/src/assets/images/') ||
      seen.has(cleanSrc)
    ) {
      continue;
    }
    seen.add(cleanSrc);
    slides.push({
      src: cleanSrc,
      alt: item.alt || fallbackTitle,
      caption: item.caption,
    });
  }

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const activeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count <= 1 || paused || autoPlayMs <= 0) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [count, paused, autoPlayMs]);

  const goPrev = () => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goPrev();
    if (e.key === 'ArrowRight') goNext();
  };

  const current = slides[activeIndex];

  if (!current) {
    return (
      <div className={`${aspectClassName} w-full bg-[#FDF5F6] border border-[#EDE4E5]`}>
        <SafeImage
          src=""
          alt={fallbackTitle}
          fallbackVariant={fallbackVariant}
          fallbackTitle={fallbackTitle}
        />
      </div>
    );
  }

  return (
    <figure
      className="w-full focus:outline-none"
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div
        className={`relative ${aspectClassName} w-full overflow-hidden bg-[#171414] border border-[#EDE4E5] select-none`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Sliding track */}
        <div
          className="flex w-full h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div key={slide.src} className="w-full h-full shrink-0">
              <img
                src={slide.src}
                alt={slide.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                draggable={false}
                className="w-full h-full object-cover object-top"
              />
            </div>
          ))}
        </div>

        {/* Subtle bottom gradient for control legibility */}
        {count > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent"
          />
        )}

        {/* Prev / Next Controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={`Previous ${itemLabel}`}
              className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-[#C81E2B] text-[#171414] hover:text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={`Next ${itemLabel}`}
              className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-[#C81E2B] text-[#171414] hover:text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Bottom indicators + slide counter */}
            <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" role="tablist" aria-label={`Select ${itemLabel}`}>
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.src}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View ${itemLabel} ${idx + 1} of ${count}`}
                      onClick={() => setIndex(idx)}
                      className={`h-1.5 transition-all cursor-pointer ${
                        isActive ? 'w-7 bg-[#C81E2B]' : 'w-2.5 bg-white/70 hover:bg-white'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-[11px] font-medium text-white tabular-nums tracking-wider bg-black/45 px-2 py-0.5">
                {activeIndex + 1} / {count}
              </span>
            </div>
          </>
        )}
      </div>

      {showCaption && current.caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-[#5C5454] flex items-center justify-between gap-3">
          <span>{current.caption}</span>
          {count > 1 && (
            <span className="font-sans not-italic text-[11px] text-[#8A8080] shrink-0">
              Swipe or use arrows
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
};
