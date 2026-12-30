import { useEffect } from 'react';
import { X } from 'lucide-react';
import { STORY_CHAPTERS } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface StoryModalProps {
  open: boolean;
  onClose: () => void;
  onExploreShop: () => void;
}

export function StoryModal({ open, onClose, onExploreShop }: StoryModalProps) {
  useEffect(() => {
    if (!open) return;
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

  const chapter = STORY_CHAPTERS[0];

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
          {chapter.secondaryImage ? (
            <div className="w-full h-full grid grid-cols-2 gap-[1px] bg-[#141210]">
              <div className="relative h-full overflow-hidden bg-[#0B0A09]">
                <ResilientImage
                  src={chapter.image}
                  alt="MDV signature fragrances display"
                  darkFallback
                  category="fragrance"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="relative h-full overflow-hidden bg-[#141210]">
                <ResilientImage
                  src={chapter.secondaryImage}
                  alt="MDV curated footwear collection"
                  darkFallback
                  category="footwear"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          ) : (
            <ResilientImage
              src={chapter.image}
              alt={chapter.title}
              darkFallback
              className="w-full h-full object-cover object-center animate-fade-up"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/75 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#191613]/40 pointer-events-none" />
        </div>

        <div className="md:col-span-5 p-8 md:p-12 flex flex-col justify-between overflow-y-auto">
          <div>
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#C9A77C] mb-3">
              {chapter.subtitle}
            </p>
            <h2 className="font-serif text-[34px] md:text-[40px] leading-[1.06] font-normal text-[#F4EFE7] mb-6">
              {chapter.title}
            </h2>
            <p className="text-[15px] leading-[1.75] text-[#C8C0B4]">
              {chapter.description}
            </p>
          </div>

          <div className="pt-10 mt-8 border-t border-[#F4EFE7]/12">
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
