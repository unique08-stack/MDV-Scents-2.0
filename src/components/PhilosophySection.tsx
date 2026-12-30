import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface PhilosophySectionProps {
  onOpenStory: () => void;
}

export function PhilosophySection({ onOpenStory }: PhilosophySectionProps) {
  return (
    <section
      id="philosophy"
      className="bg-[#141210] text-[#F4EFE7] py-20 md:py-24 lg:py-0 lg:min-h-[460px] overflow-hidden"
      aria-labelledby="philosophy-heading"
    >
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Atmospheric Quote + Craft Photo */}
        <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[460px] overflow-hidden">
          <ResilientImage
            src={IMAGES.heroFootwear}
            alt="Handcrafted MDV espresso calfskin boots in golden light"
            category="footwear"
            darkFallback
            className="w-full h-full object-cover object-[76%_60%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/90 via-[#141210]/35 to-[#141210]/70" />
          <div className="relative lg:absolute inset-0 p-8 md:p-12 lg:p-16 flex flex-col justify-between">
            <blockquote className="font-serif italic text-[21px] md:text-[25px] leading-[1.35] text-[#F4EFE7] max-w-[310px]">
              “Curated fragrances. Refined footwear. Effortless luxury. Because every detail tells a story.”
            </blockquote>
            <p className="text-[12px] tracking-[0.14em] uppercase text-[#C9A77C] mt-12 lg:mt-0">
              Grasse · Marche · Lagos
            </p>
          </div>
        </div>

        {/* Center Narrative */}
        <div className="lg:col-span-4 px-6 md:px-12 lg:px-12 py-14 lg:py-20 flex flex-col justify-center bg-[#141210]">
          <p className="text-[12px] tracking-[0.16em] uppercase text-[#B7AFA2] mb-5">
            Our Philosophy
          </p>
          <h2
            id="philosophy-heading"
            className="font-serif text-[clamp(2.3rem,3.6vw,3.3rem)] leading-[1.04] font-normal text-[#F4EFE7] mb-6"
          >
            Moments Made Deeper.
          </h2>
          <p className="text-[14px] md:text-[15px] leading-[1.7] text-[#B7AFA2] mb-9 max-w-[340px]">
            MDV Scents and Footwears pairs unhurried botanical maceration with
            traditional Italian leatherwork — crafting daily anchors designed to
            stay memorable and wear in beautifully over time.
          </p>
          <button
            type="button"
            onClick={onOpenStory}
            className="group self-start inline-flex items-center gap-3 text-[12px] tracking-[0.14em] uppercase text-[#F4EFE7] border-b border-[#F4EFE7]/30 hover:border-[#C9A77C] hover:text-[#C9A77C] pb-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
          >
            <span>Our Story</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.6] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Right Editorial Botanical / Shadow Panel */}
        <div className="hidden lg:flex lg:col-span-2 relative bg-[#1D1915] border-l border-[#F4EFE7]/8 overflow-hidden flex-col justify-between p-8">
          {/* Subtle architectural shadow-leaf inline SVG */}
          <svg
            viewBox="0 0 200 400"
            className="absolute inset-0 w-full h-full object-cover opacity-[0.14] text-[#C9A77C]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M170 -10 C 120 70, 90 150, 40 260 C 20 305, 10 350, -5 410"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M120 85 C 85 75, 55 90, 35 120 C 70 115, 100 108, 120 85 Z"
              fill="currentColor"
            />
            <path
              d="M95 140 C 135 128, 165 140, 185 170 C 145 168, 118 160, 95 140 Z"
              fill="currentColor"
            />
            <path
              d="M70 205 C 32 195, 10 212, -5 240 C 28 235, 54 226, 70 205 Z"
              fill="currentColor"
            />
            <path
              d="M48 270 C 90 258, 125 274, 145 305 C 102 300, 74 290, 48 270 Z"
              fill="currentColor"
            />
          </svg>
          <span className="relative text-[12px] tracking-[0.16em] uppercase text-[#C9A77C]">
            Atelier
          </span>
          <div className="relative space-y-3 text-[12px] leading-[1.6] text-[#B7AFA2]">
            <p className="font-serif italic text-[17px] text-[#F4EFE7]">
              Small batches. Honest materials.
            </p>
            <p className="tabular-nums">22%–30% fragrance oil · 48h hand lasting</p>
          </div>
        </div>
      </div>
    </section>
  );
}
