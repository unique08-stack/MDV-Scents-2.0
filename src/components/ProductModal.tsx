import { useEffect, useState } from 'react';
import { ArrowRight, Check, Heart, Ruler, ShoppingBag, X } from 'lucide-react';
import { PRODUCTS, SIZE_GUIDE_ROWS } from '../data/catalog';
import { Product } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variantLabel: string, unitPrice: number) => void;
  onSelectProduct: (product: Product) => void;
  isSaved: boolean;
  onToggleWishlist: (productId: string) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onSelectProduct,
  isSaved,
  onToggleWishlist,
}: ProductModalProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantIdx(product.defaultVariantIndex);
      setShowSizeGuide(false);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const unitPrice = product.price + (variant?.priceDelta || 0);
  const pairing = product.pairingId
    ? PRODUCTS.find((p) => p.id === product.pairingId)
    : undefined;

  const handleAdd = () => {
    if (!variant?.inStock) return;
    onAddToCart(product, variant.label, unitPrice);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 bg-[#141210]/78 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full md:h-auto md:max-h-[90vh] max-w-[1040px] bg-[#F1ECE4] text-[#171412] overflow-y-auto grid grid-cols-1 md:grid-cols-12 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="sticky md:absolute top-4 right-4 z-20 ml-auto w-10 h-10 rounded-full bg-[#141210]/80 text-[#F4EFE7] flex items-center justify-center hover:bg-[#141210] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 stroke-[1.6]" />
        </button>

        {/* Left Image Column */}
        <div className="md:col-span-6 bg-[#E6DFD4] relative min-h-[340px] md:min-h-[560px]">
          <ResilientImage
            src={product.image}
            alt={`${product.name} — ${product.subtitle}`}
            category={product.category}
            darkFallback={
              product.collection === 'evening-oud' || product.collection === 'signature-boots'
            }
            className={`w-full h-full object-cover ${product.imagePosition || 'object-center'} ${
              product.imageTone || ''
            }`}
          />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-6 p-7 md:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <p className="text-[12px] tracking-[0.15em] uppercase text-[#5A5248] mb-2">
              {product.category === 'fragrance' ? 'Fine Fragrance' : 'Handcrafted Footwear'}
              {product.tag ? ` · ${product.tag}` : ''}
            </p>
            <h2
              id="product-modal-title"
              className="font-serif text-[34px] md:text-[40px] leading-[1.06] font-normal text-[#171412]"
            >
              {product.name}
            </h2>
            <p className="text-[14px] text-[#5A5248] mt-1">{product.subtitle}</p>

            <p className="text-[22px] font-medium tabular-nums text-[#171412] mt-5 pb-5 border-b border-[#171412]/12">
              ${unitPrice}
            </p>

            <p className="text-[14px] md:text-[15px] leading-[1.68] text-[#3F3932] mt-5">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mt-7">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] tracking-[0.12em] uppercase text-[#5A5248]">
                  {product.category === 'fragrance' ? 'Select Volume' : 'Select EU Size'}
                </span>
                {product.category === 'footwear' && (
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[12px] text-[#171412] underline underline-offset-4 hover:text-[#7A5D3A] cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>{showSizeGuide ? 'Hide Size Guide' : 'Size Guide'}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => {
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      disabled={!v.inStock}
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`min-w-[68px] h-10 px-4 text-[13px] tabular-nums border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:line-through disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#171412] text-[#F4EFE7] border-[#171412]'
                          : 'bg-transparent text-[#171412] border-[#171412]/20 hover:border-[#171412]'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>

              {/* Optional Footwear Size Guide */}
              {showSizeGuide && product.category === 'footwear' && (
                <div className="mt-4 bg-[#FAF7F2] border border-[#171412]/10 p-4">
                  <table className="w-full text-[12px] tabular-nums">
                    <thead>
                      <tr className="text-left text-[#5A5248] border-b border-[#171412]/10">
                        <th className="pb-2 font-medium">EU</th>
                        <th className="pb-2 font-medium">UK</th>
                        <th className="pb-2 font-medium">US</th>
                        <th className="pb-2 font-medium">Foot (cm)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_GUIDE_ROWS.map((row) => (
                        <tr
                          key={row.eu}
                          className="border-b border-[#171412]/6 last:border-b-0"
                        >
                          <td className="py-1.5 font-medium">{row.eu}</td>
                          <td className="py-1.5 text-[#5A5248]">{row.uk}</td>
                          <td className="py-1.5 text-[#5A5248]">{row.us}</td>
                          <td className="py-1.5 text-[#5A5248]">{row.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Action Row */}
            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                disabled={!variant?.inStock}
                onClick={handleAdd}
                className="flex-1 h-12 bg-[#171412] text-[#F4EFE7] text-[12px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2.5 hover:bg-[#2F2821] disabled:opacity-45 transition-colors cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 stroke-[1.8]" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
                    <span>{variant?.inStock ? `Add to Bag · $${unitPrice}` : 'Sold Out'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from saved' : 'Save item'}
                className="w-12 h-12 border border-[#171412]/20 flex items-center justify-center hover:border-[#171412] transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 stroke-[1.6] ${
                    isSaved ? 'fill-[#9C794E] text-[#9C794E]' : 'text-[#171412]'
                  }`}
                />
              </button>
            </div>

            {/* Fragrance Notes OR Footwear Specifications */}
            <div className="mt-8 pt-6 border-t border-[#171412]/12 space-y-3 text-[13px]">
              {product.notes ? (
                <>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Top Notes</span>
                    <span className="col-span-8 text-[#171412]">{product.notes.top}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Heart Notes</span>
                    <span className="col-span-8 text-[#171412]">{product.notes.heart}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Base Notes</span>
                    <span className="col-span-8 text-[#171412]">{product.notes.base}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Profile</span>
                    <span className="col-span-8 text-[#171412] tabular-nums">
                      {product.notes.concentration} · {product.notes.longevity}
                    </span>
                  </div>
                </>
              ) : product.specs ? (
                <>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Leather</span>
                    <span className="col-span-8 text-[#171412]">{product.specs.upper}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Construction</span>
                    <span className="col-span-8 text-[#171412]">{product.specs.construction}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Sole</span>
                    <span className="col-span-8 text-[#171412]">{product.specs.sole}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <span className="col-span-4 text-[#5A5248]">Fit &amp; Origin</span>
                    <span className="col-span-8 text-[#171412]">
                      {product.specs.fit} · {product.specs.origin}
                    </span>
                  </div>
                </>
              ) : null}

              <p className="pt-2 text-[12px] leading-[1.6] text-[#5A5248]">
                {product.careTip}
              </p>
            </div>
          </div>

          {/* Complete the Ritual Cross-Pairing */}
          {pairing && (
            <div className="mt-8 pt-6 border-t border-[#171412]/12">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#5A5248] mb-3">
                Complete the Ritual
              </p>
              <button
                type="button"
                onClick={() => onSelectProduct(pairing)}
                className="w-full flex items-center gap-4 text-left bg-[#FAF7F2] border border-[#171412]/8 p-2.5 hover:border-[#171412]/30 transition-colors cursor-pointer group"
              >
                <div className="w-14 h-16 overflow-hidden bg-[#E6DFD4] shrink-0">
                  <ResilientImage
                    src={pairing.image}
                    alt={pairing.name}
                    category={pairing.category}
                    className={`w-full h-full object-cover ${pairing.imagePosition || 'object-center'}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-[18px] text-[#171412] truncate">
                    {pairing.name}
                  </p>
                  <p className="text-[12px] text-[#5A5248] tabular-nums">
                    {pairing.subtitle} · ${pairing.price}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5A5248] group-hover:text-[#171412] group-hover:translate-x-0.5 transition-all mr-2 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
