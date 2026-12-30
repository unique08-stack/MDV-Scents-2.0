import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { Product } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchOverlay({ open, onClose, onSelectProduct }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter((p) => {
      const haystack = [
        p.name,
        p.subtitle,
        p.category,
        p.collection,
        p.description,
        p.notes?.top,
        p.notes?.heart,
        p.notes?.base,
        p.specs?.upper,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141210]/94 backdrop-blur-md text-[#F4EFE7] flex flex-col animate-fade-up"
      role="dialog"
      aria-modal="true"
      aria-label="Search MDV catalog"
    >
      <div className="max-w-[1000px] w-full mx-auto px-6 md:px-10 pt-10 md:pt-16 pb-12 flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center justify-between mb-10">
          <span className="text-[12px] tracking-[0.16em] uppercase text-[#C9A77C]">
            Search Atelier
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-10 h-10 flex items-center justify-center text-[#F4EFE7]/80 hover:text-[#F4EFE7] cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex items-center gap-4 border-b border-[#F4EFE7]/30 focus-within:border-[#C9A77C] pb-4 mb-6">
          <Search className="w-5 h-5 text-[#B7AFA2] stroke-[1.5] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search oud, bergamot, loafers, Chelsea boots..."
            className="w-full bg-transparent font-serif text-[26px] md:text-[34px] text-[#F4EFE7] placeholder:text-[#F4EFE7]/30 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[12px] tracking-[0.1em] uppercase text-[#B7AFA2] hover:text-[#F4EFE7] cursor-pointer whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-5 text-[12px] text-[#B7AFA2] mb-8">
          {['Oud', 'Amber', 'Loafer', 'Chelsea Boot', 'Vetiver'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="hover:text-[#C9A77C] underline-offset-4 hover:underline cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {results.length === 0 ? (
            <p className="text-[15px] text-[#B7AFA2] py-12">
              No pieces matched “{query}”. Try searching for a scent note like amber or a
              shoe style like loafer.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pb-8">
              {results.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="group text-left flex items-center gap-4 p-3 bg-[#1E1A16] border border-[#F4EFE7]/8 hover:border-[#C9A77C]/50 transition-colors cursor-pointer"
                >
                  <div className="w-16 h-20 overflow-hidden bg-[#141210] shrink-0">
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      category={product.category}
                      darkFallback
                      className={`w-full h-full object-cover ${
                        product.imagePosition || 'object-center'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-[20px] leading-[1.15] text-[#F4EFE7] truncate group-hover:text-[#E4C9A1] transition-colors">
                      {product.name}
                    </p>
                    <p className="text-[12px] text-[#B7AFA2] mt-1 truncate">
                      {product.subtitle}
                    </p>
                    <p className="text-[13px] tabular-nums text-[#C9A77C] mt-1.5 inline-flex items-center gap-1.5">
                      <span>${product.price}</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
