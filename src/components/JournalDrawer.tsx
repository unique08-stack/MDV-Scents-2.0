import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { JOURNAL_ARTICLES, PRODUCTS } from '../data/catalog';
import { JournalArticle, Product } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface JournalDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function JournalDrawer({
  open,
  onClose,
  onSelectProduct,
}: JournalDrawerProps) {
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(null);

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

  useEffect(() => {
    if (!open) {
      setActiveArticle(null);
    }
  }, [open]);

  if (!open) return null;

  const featuredProduct = activeArticle
    ? PRODUCTS.find((p) => p.id === activeArticle.featuredProductId)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141210]/72 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="MDV Atelier Journal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] h-full bg-[#F1ECE4] text-[#171412] flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 md:px-8 py-5 border-b border-[#171412]/12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {activeArticle && (
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Back to journal list"
                className="text-[#5A5248] hover:text-[#171412] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
              </button>
            )}
            <h2 className="font-serif text-[26px] font-normal">
              {activeArticle ? 'Essay' : 'The Journal'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal"
            className="w-9 h-9 flex items-center justify-center text-[#5A5248] hover:text-[#171412] cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-8">
          {!activeArticle ? (
            <div className="space-y-8">
              <p className="text-[14px] leading-[1.65] text-[#5A5248]">
                Essays on botanical perfumery, Italian leather care, and pairing scent
                with daily silhouettes.
              </p>
              <div className="divide-y divide-[#171412]/12">
                {JOURNAL_ARTICLES.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="group w-full text-left py-7 first:pt-2 flex flex-col sm:flex-row gap-5 cursor-pointer"
                  >
                    <div className="sm:w-32 aspect-[4/3] sm:aspect-[3/4] overflow-hidden bg-[#E6DFD4] shrink-0">
                      <ResilientImage
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-2">
                          {article.category} · {article.readTime}
                        </p>
                        <h3 className="font-serif text-[24px] leading-[1.15] text-[#171412] group-hover:text-[#7A5D3A] transition-colors mb-2">
                          {article.title}
                        </h3>
                        <p className="text-[13px] leading-[1.6] text-[#5A5248]">
                          {article.excerpt}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 text-[12px] tracking-[0.12em] uppercase text-[#171412] mt-4">
                        <span>Read Essay</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <article className="animate-fade-up">
              <div className="w-full aspect-[4/3] overflow-hidden bg-[#E6DFD4] mb-6">
                <ResilientImage
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#5A5248] mb-2">
                {activeArticle.category} · {activeArticle.readTime}
              </p>
              <h3 className="font-serif text-[32px] leading-[1.1] text-[#171412] mb-6">
                {activeArticle.title}
              </h3>
              <div className="space-y-4 text-[15px] leading-[1.78] text-[#3B352E]">
                {activeArticle.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {featuredProduct && (
                <div className="mt-10 pt-6 border-t border-[#171412]/12">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#5A5248] mb-3">
                    Featured in This Essay
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(featuredProduct);
                    }}
                    className="w-full flex items-center gap-4 text-left bg-[#FAF7F2] border border-[#171412]/10 p-3 hover:border-[#171412]/35 transition-colors cursor-pointer group"
                  >
                    <div className="w-16 h-20 overflow-hidden bg-[#E6DFD4] shrink-0">
                      <ResilientImage
                        src={featuredProduct.image}
                        alt={featuredProduct.name}
                        category={featuredProduct.category}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-[21px] text-[#171412] truncate">
                        {featuredProduct.name}
                      </p>
                      <p className="text-[12px] text-[#5A5248] tabular-nums">
                        {featuredProduct.subtitle} · ${featuredProduct.price}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 mr-2 text-[#5A5248] group-hover:text-[#171412] group-hover:translate-x-0.5 transition-all" />
                  </button>
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
