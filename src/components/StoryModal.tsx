import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { STORY_CHAPTERS } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface StoryModalProps {
  open: boolean;
  onClose: () => void;
  onExploreShop: () => void;
}

export function StoryModal({ open, onClose, onExploreShop }: StoryModalProps) {
  const [chapterIdx, setChapterIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setChapterIdx(0);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const chapter = STORY_CHAPTERS[chapterIdx];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141210]/92 backdrop-blur-md flex items-center justify-center p-0 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="The MDV Story"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full md:h-auto md:max-h-[88vh] max-w-[1060px] bg-[#191613] text-[#F4EFE7] grid grid-cols-1 md:grid-cols-12 overflow-hidden animate-fade-up border border-[#F4EFE7]/10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close brand story"
          className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-[#141210]/70 text-[#F4EFE7] flex items-center justify-center hover:bg-[#141210] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 stroke-[1.6]" />
        </button>

        <div className="md:col-span-7 relative min-h-[280px] md:min-h-[520px] bg-[#141210]">
          <ResilientImage
            key={chapter.number}
            src={chapter.image}
            alt={chapter.title}
            darkFallback
            className="w-full h-full object-cover object-center animate-fade-up"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#191613]/40" />
        </div>

        <div className="md:col-span-5 p-8 md:p-12 flex flex-col justify-between overflow-y-auto">
          <div>
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#C9A77C] mb-3">
              Chapter {chapter.number} · {chapter.subtitle}
            </p>
            <h2 className="font-serif text-[34px] md:text-[40px] leading-[1.06] font-normal text-[#F4EFE7] mb-6">
              {chapter.title}
            </h2>
            <p className="text-[15px] leading-[1.75] text-[#C8C0B4]">
              {chapter.description}
            </p>
          </div>

          <div className="pt-10 mt-8 border-t border-[#F4EFE7]/12 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setChapterIdx(
                      (prev) => (prev - 1 + STORY_CHAPTERS.length) % STORY_CHAPTERS.length
                    )
                  }
                  aria-label="Previous chapter"
                  className="w-10 h-10 rounded-full border border-[#F4EFE7]/25 flex items-center justify-center hover:border-[#C9A77C] hover:text-[#C9A77C] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setChapterIdx((prev) => (prev + 1) % STORY_CHAPTERS.length)
                  }
                  aria-label="Next chapter"
                  className="w-10 h-10 rounded-full border border-[#F4EFE7]/25 flex items-center justify-center hover:border-[#C9A77C] hover:text-[#C9A77C] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>
              <span className="text-[12px] tabular-nums text-[#B7AFA2]">
                {chapter.number} / 0{STORY_CHAPTERS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onExploreShop();
              }}
              className="w-full h-11 border border-[#F4EFE7]/35 text-[12px] tracking-[0.14em] uppercase hover:bg-[#F4EFE7] hover:text-[#141210] transition-colors cursor-pointer"
            >
              Explore the Collection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
