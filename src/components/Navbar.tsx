import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenJournal: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({
  cartCount,
  onOpenSearch,
  onOpenCart,
  onOpenJournal,
  onNavigateSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (sectionId === 'journal') {
      onOpenJournal();
      return;
    }
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#141210]/94 backdrop-blur-md border-b border-[#F4EFE7]/10'
            : 'bg-gradient-to-b from-[#141210]/75 via-[#141210]/30 to-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-[22px] md:text-[25px] font-medium tracking-[0.26em] text-[#F4EFE7] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            aria-label="MDV Scents and Footwears Home"
          >
            MDV
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-9 text-[13px] tracking-[0.04em] text-[#F4EFE7]/85"
          >
            <button
              type="button"
              onClick={() => handleNavClick('catalog')}
              className="hover:text-[#F4EFE7] relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#C9A77C] after:transition-all after:duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('collections')}
              className="hover:text-[#F4EFE7] relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#C9A77C] after:transition-all after:duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('philosophy')}
              className="hover:text-[#F4EFE7] relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#C9A77C] after:transition-all after:duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('journal')}
              className="hover:text-[#F4EFE7] relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#C9A77C] after:transition-all after:duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              Journal
            </button>
          </nav>

          {/* Zone 3: Search & Bag Action Zone */}
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search fragrances and footwear"
              className="w-9 h-9 flex items-center justify-center text-[#F4EFE7]/90 hover:text-[#C9A77C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="h-9 px-1 flex items-center gap-2 text-[#F4EFE7]/90 hover:text-[#C9A77C] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              <span className="text-[13px] tabular-nums tracking-[0.02em]">
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden w-9 h-9 flex items-center justify-center text-[#F4EFE7] hover:text-[#C9A77C] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 stroke-[1.5]" />
              ) : (
                <Menu className="w-5 h-5 stroke-[1.5]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#141210]/98 backdrop-blur-md pt-[96px] px-6 pb-10 flex flex-col justify-between md:hidden animate-fade-up"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="flex flex-col border-t border-[#F4EFE7]/12">
            {[
              { id: 'catalog', label: 'Shop All Pieces' },
              { id: 'collections', label: 'Collections' },
              { id: 'philosophy', label: 'Our Philosophy' },
              { id: 'journal', label: 'Atelier Journal' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="py-5 text-left font-serif text-3xl text-[#F4EFE7] border-b border-[#F4EFE7]/12 hover:text-[#C9A77C] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-8 text-[12px] tracking-[0.06em] text-[#B7AFA2]">
            <p className="text-[#F4EFE7] font-serif text-lg tracking-[0.12em] mb-1">
              MDV Scents and Footwears
            </p>
            <p>Small-batch extraits &amp; handcrafted calfskin shoes</p>
          </div>
        </div>
      )}
    </>
  );
}
