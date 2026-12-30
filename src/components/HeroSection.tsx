import { useEffect, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/catalog';
import { CatalogFilter } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onExplore: (filter: CatalogFilter) => void;
  onWatchStory: () => void;
}

export function HeroSection({ onExplore, onWatchStory }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPaused || prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section
      id="top"
      className="relative w-full min-h-[680px] lg:h-[90vh] max-h-[880px] bg-[#141210] overflow-hidden flex items-end lg:items-center"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured Campaigns"
    >
      {/* Background Media Layer */}
      {HERO_SLIDES.map((item, idx) => {
        const isActive = idx === activeSlide;
        return (
          <div
            key={item.index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={!isActive}
          >
            {item.type === 'single' ? (
              <ResilientImage
                src={item.image}
                alt={`${item.titleStart} ${item.titleAccent}`}
                darkFallback
                loading={idx === 0 ? 'eager' : 'lazy'}
                category={item.targetFilter === 'footwear' ? 'footwear' : 'fragrance'}
                className={`w-full h-full object-cover object-[72%_45%] transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-[1.03]' : 'scale-100'
                }`}
              />
            ) : (
              <div className="w-full h-full grid grid-cols-1 md:grid-cols-12">
                <div className="hidden md:block md:col-span-5 bg-[#141210]" />
                <div className="col-span-1 md:col-span-7 grid grid-cols-2 h-full">
                  <div className="relative h-full overflow-hidden">
                    <ResilientImage
                      src={item.image}
                      alt="MDV Nocturne Oud extrait bottle"
                      darkFallback
                      category="fragrance"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="relative h-full overflow-hidden">
                    <ResilientImage
                      src={item.secondaryImage || item.image}
                      alt="MDV Sovereign Chelsea Boot"
                      darkFallback
                      category="footwear"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Measured contrast scrims so left editorial copy is always WCAG AA+ */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/95 via-[#141210]/65 to-[#141210]/15" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-transparent to-[#141210]/35" />
          </div>
        );
      })}

      {/* Content Layer */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-6 md:px-12 lg:px-16 pt-28 pb-16 lg:py-24 flex flex-col justify-between min-h-[580px] lg:min-h-0">
        <div className="max-w-[540px] animate-fade-up" key={slide.index}>
          <p className="text-[12px] tracking-[0.14em] uppercase text-[#C9A77C] mb-5">
            {slide.kicker}
          </p>

          <h1 className="font-serif text-[clamp(3rem,6vw,5.4rem)] leading-[0.98] font-normal text-[#F4EFE7] tracking-[-0.015em] mb-6">
            {slide.titleStart}{' '}
            <span className="italic text-[#E4C9A1]">{slide.titleAccent}</span>
            {slide.titleEnd ? ` ${slide.titleEnd}` : ''}
          </h1>

          <p className="text-[15px] md:text-[16px] leading-[1.65] text-[#D8D0C3] max-w-[400px] mb-10">
            {slide.description}
          </p>

          <button
            type="button"
            onClick={() => onExplore(slide.targetFilter)}
            className="group inline-flex items-center gap-4 px-7 py-3.5 border border-[#F4EFE7]/45 text-[12px] tracking-[0.14em] uppercase text-[#F4EFE7] hover:bg-[#F4EFE7] hover:text-[#141210] transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
          >
            <span>{slide.ctaLabel}</span>
            <ArrowRight className="w-4 h-4 stroke-[1.5] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Bottom Controls Row: Slide Number Indicators & Watch Story Trigger */}
        <div className="mt-16 lg:mt-24 flex flex-wrap items-end justify-between gap-8">
          <div className="flex items-center gap-8" role="tablist" aria-label="Hero slides">
            {HERO_SLIDES.map((item, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={item.index}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View slide ${item.index}`}
                  onClick={() => setActiveSlide(idx)}
                  className="group flex flex-col items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
                >
                  <span
                    className={`text-[12px] tabular-nums tracking-[0.08em] transition-colors ${
                      isActive
                        ? 'text-[#F4EFE7]'
                        : 'text-[#F4EFE7]/45 group-hover:text-[#F4EFE7]/75'
                    }`}
                  >
                    {item.index}
                  </span>
                  <span className="relative w-12 h-[1px] bg-[#F4EFE7]/25 overflow-hidden">
                    {isActive && (
                      <span
                        key={`${activeSlide}-${isPaused}`}
                        className={`block h-full w-full bg-[#C9A77C] ${
                          isPaused ? '' : 'animate-progress-line'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onWatchStory}
            className="group inline-flex items-center gap-3.5 text-[12px] tracking-[0.14em] uppercase text-[#F4EFE7]/90 hover:text-[#C9A77C] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
          >
            <span className="w-12 h-12 rounded-full border border-[#F4EFE7]/45 group-hover:border-[#C9A77C] flex items-center justify-center transition-colors">
              <Play className="w-4 h-4 fill-[#F4EFE7] text-[#F4EFE7] group-hover:fill-[#C9A77C] group-hover:text-[#C9A77C] ml-0.5 transition-colors" />
            </span>
            <span>Watch the Story</span>
          </button>
        </div>
      </div>
    </section>
  );
}
