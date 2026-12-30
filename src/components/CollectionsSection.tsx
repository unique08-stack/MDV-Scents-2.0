import { ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '../data/catalog';
import { CatalogFilter } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface CollectionsSectionProps {
  onSelectCollection: (filter: CatalogFilter) => void;
}

export function CollectionsSection({ onSelectCollection }: CollectionsSectionProps) {
  return (
    <section
      id="collections"
      className="bg-[#F1ECE4] text-[#171412] py-20 md:py-28 lg:py-32"
      aria-labelledby="collections-heading"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Left Editorial Rail */}
          <div className="lg:col-span-3 flex flex-col justify-between lg:pt-2">
            <div>
              <p className="text-[12px] tracking-[0.16em] uppercase text-[#5A5248] mb-5">
                Our Collections
              </p>
              <h2
                id="collections-heading"
                className="font-serif text-[clamp(2.2rem,3.4vw,3.1rem)] leading-[1.06] font-normal text-[#171412] tracking-[-0.01em] mb-8"
              >
                A Signature for Every Side of You.
              </h2>
              <button
                type="button"
                onClick={() => onSelectCollection('all')}
                className="group inline-flex items-center gap-3 text-[12px] tracking-[0.14em] uppercase text-[#171412] border-b border-[#171412]/25 hover:border-[#171412] pb-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171412]"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.6] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* Right 4-Column Portrait Collection Grid */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5">
            {COLLECTIONS.map((col) => (
              <button
                key={col.slug}
                type="button"
                onClick={() => onSelectCollection(col.slug)}
                className="group text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171412]"
              >
                <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#E6DFD4] mb-4">
                  <ResilientImage
                    src={col.image}
                    alt={`${col.title} — ${col.subtitle}`}
                    category={col.category}
                    darkFallback={col.slug === 'evening-oud' || col.slug === 'signature-boots'}
                    className={`w-full h-full object-cover ${
                      col.imagePosition || 'object-center'
                    } transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                  />
                </div>
                <span className="text-[12px] font-medium tracking-[0.12em] uppercase text-[#171412] group-hover:text-[#7A5D3A] transition-colors">
                  {col.title}
                </span>
                <span className="text-[13px] text-[#5A5248] mt-1">
                  {col.subtitle}
                </span>
                <span className="text-[12px] tabular-nums text-[#5A5248] mt-0.5">
                  {col.countLabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
