import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import { IMAGES, PRODUCTS } from '../data/catalog';
import { CatalogFilter, Product } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface BestsellersSectionProps {
  activeFilter: CatalogFilter;
  onChangeFilter: (filter: CatalogFilter) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
}

const FILTER_OPTIONS: { value: CatalogFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'fragrance', label: 'Fragrances' },
  { value: 'footwear', label: 'Footwear' },
  { value: 'day-scents', label: 'Day' },
  { value: 'evening-oud', label: 'Evening' },
  { value: 'classic-loafers', label: 'Loafers' },
  { value: 'signature-boots', label: 'Boots' },
];

const ITEMS_PER_PAGE = 3;

export function BestsellersSection({
  activeFilter,
  onChangeFilter,
  onSelectProduct,
  onQuickAdd,
  wishlist,
  onToggleWishlist,
}: BestsellersSectionProps) {
  const [page, setPage] = useState(0);

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'all') return PRODUCTS;
    if (activeFilter === 'fragrance' || activeFilter === 'footwear') {
      return PRODUCTS.filter((p) => p.category === activeFilter);
    }
    return PRODUCTS.filter((p) => p.collection === activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    setPage(0);
  }, [activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleProducts = filteredProducts.slice(
    safePage * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  const handlePrev = () => {
    setPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setPage((prev) => (prev + 1) % totalPages);
  };

  const sectionHeading =
    activeFilter === 'footwear'
      ? 'The Footwear Everyone Returns To.'
      : activeFilter === 'fragrance'
        ? 'The Fragrances Everyone Loves.'
        : activeFilter === 'day-scents'
          ? 'Bright Scents for Daily Rituals.'
          : activeFilter === 'evening-oud'
            ? 'Deep Extraits Built for Dusk.'
            : activeFilter === 'classic-loafers'
              ? 'Supple Loafers, Hand-Stitched.'
              : activeFilter === 'signature-boots'
                ? 'Structured Boots Built to Last.'
                : 'The Pieces Everyone Loves.';

  return (
    <section
      id="catalog"
      className="bg-[#F1ECE4] text-[#171412] py-20 md:py-28 lg:py-32"
      aria-labelledby="bestsellers-heading"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
          {/* Left Rail */}
          <div className="lg:col-span-3 flex flex-col justify-between">
            <div>
              <p className="text-[12px] tracking-[0.16em] uppercase text-[#5A5248] mb-5">
                {activeFilter === 'all' ? 'Bestsellers' : 'Curated Selection'}
              </p>
              <h2
                id="bestsellers-heading"
                className="font-serif text-[clamp(2.2rem,3.4vw,3.05rem)] leading-[1.06] font-normal text-[#171412] tracking-[-0.01em] mb-7"
              >
                {sectionHeading}
              </h2>

              {/* Interactive Filter Controls */}
              <div
                className="flex flex-wrap gap-x-5 gap-y-2.5 mb-8"
                role="tablist"
                aria-label="Filter catalog"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const isActive = activeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onChangeFilter(opt.value)}
                      className={`text-[13px] pb-1 border-b transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171412] ${
                        isActive
                          ? 'text-[#171412] border-[#171412] font-medium'
                          : 'text-[#5A5248] border-transparent hover:text-[#171412]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={totalPages <= 1}
                aria-label="Previous products"
                className="w-11 h-11 rounded-full border border-[#171412]/22 flex items-center justify-center text-[#171412] hover:bg-[#171412] hover:text-[#F4EFE7] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#171412] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171412]"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={totalPages <= 1}
                aria-label="Next products"
                className="w-11 h-11 rounded-full border border-[#171412]/22 flex items-center justify-center text-[#171412] hover:bg-[#171412] hover:text-[#F4EFE7] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#171412] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171412]"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.5]" />
              </button>
              <span className="text-[12px] tabular-nums text-[#5A5248] ml-1">
                {String(safePage + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Right Product Grid (3 Product Cards + 1 Editorial Quote Card) */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5 items-stretch">
            {visibleProducts.map((product) => {
              const isSaved = wishlist.includes(product.id);
              const defaultVariant = product.variants[product.defaultVariantIndex];
              const displayPrice = product.price + (defaultVariant?.priceDelta || 0);

              return (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between bg-[#FAF7F2] border border-[#171412]/8 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#E6DFD4]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A77C]"
                        aria-label={`View details for ${product.name}`}
                      >
                        <ResilientImage
                          src={product.image}
                          alt={`${product.name} — ${product.subtitle}`}
                          category={product.category}
                          darkFallback={
                            product.collection === 'evening-oud' ||
                            product.collection === 'signature-boots'
                          }
                          className={`w-full h-full object-cover ${
                            product.imagePosition || 'object-center'
                          } ${product.imageTone || ''} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                        />
                      </button>

                      {/* Quiet Wishlist Toggle */}
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${product.name} from saved items`
                            : `Save ${product.name}`
                        }
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#141210]/45 backdrop-blur-sm text-[#F4EFE7] flex items-center justify-center hover:bg-[#141210]/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 stroke-[1.6] ${
                            isSaved ? 'fill-[#C9A77C] text-[#C9A77C]' : ''
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-4 pb-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left w-full cursor-pointer group/title"
                      >
                        <h3 className="font-serif text-[21px] leading-[1.15] text-[#171412] group-hover/title:text-[#7A5D3A] transition-colors">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-[12px] text-[#5A5248] mt-1">
                        {product.subtitle}
                        {product.tag ? ` · ${product.tag}` : ''}
                      </p>
                      <p className="text-[14px] font-medium tabular-nums text-[#171412] mt-2">
                        ${displayPrice}
                        <span className="text-[12px] font-normal text-[#5A5248] ml-1.5">
                          · {defaultVariant?.label}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Card Footer CTA Row */}
                  <div className="px-4 pb-4 pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product)}
                      className="flex-1 h-10 bg-[#171412] text-[#F4EFE7] text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:bg-[#2F2821] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 stroke-[1.6]" />
                      <span>Add to Bag</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      aria-label={`Inspect ${product.name}`}
                      className="w-10 h-10 border border-[#171412]/16 flex items-center justify-center text-[#171412] hover:bg-[#171412] hover:text-[#F4EFE7] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171412]"
                    >
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Fill empty slots cleanly when last page has fewer than 3 products */}
            {visibleProducts.length < ITEMS_PER_PAGE &&
              Array.from({ length: ITEMS_PER_PAGE - visibleProducts.length }).map((_, i) => (
                <div
                  key={`spacer-${i}`}
                  className="hidden lg:block"
                  aria-hidden="true"
                />
              ))}

            {/* 4th Column: Tall Dark Editorial Quote Card (Signature Reference Element) */}
            <aside className="hidden lg:flex relative min-h-[340px] bg-[#141210] overflow-hidden flex-col justify-between p-7 text-[#F4EFE7]">
              <ResilientImage
                src={IMAGES.heroPerfume}
                alt="Warm architectural stone texture"
                darkFallback
                className="absolute inset-0 w-full h-full object-cover object-[22%_70%] opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/92 via-[#141210]/55 to-[#141210]/70" />
              <div className="relative z-10 flex flex-col h-full justify-between">
                <p className="font-serif text-[23px] leading-[1.3] tracking-[0.01em] text-[#F4EFE7]">
                  Some scents don’t fade, and fine leather carries you through
                  every chapter.
                </p>
                <div className="border-t border-[#F4EFE7]/20 pt-4 text-[12px] tracking-[0.12em] uppercase text-[#C9A77C]">
                  MDV Atelier Notes
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
