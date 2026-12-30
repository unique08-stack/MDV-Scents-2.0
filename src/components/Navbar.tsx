import { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { Menu, Search, User, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  user: FirebaseUser | null;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenJournal: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({
  cartCount,
  user,
  onOpenSearch,
  onOpenCart,
  onOpenAccount,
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
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 h-[72px] flex items-center justify-between gap-2 sm:gap-6 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-[15px] sm:text-[19px] md:text-[21px] font-medium tracking-[0.04em] sm:tracking-[0.06em] md:tracking-[0.08em] text-[#F4EFE7] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            aria-label="MDV Scents And Footwears Home"
          >
            MDV Scents And Footwears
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
          <div className="flex items-center gap-1 sm:gap-4 shrink-0">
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
              onClick={onOpenAccount}
              aria-label={user ? `Open account for ${user.displayName || user.email}` : 'Sign in'}
              className="w-9 h-9 flex items-center justify-center text-[#F4EFE7]/90 hover:text-[#C9A77C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover border border-[#C9A77C]/60"
                />
              ) : user ? (
                <span className="w-6 h-6 rounded-full border border-[#C9A77C]/70 text-[#E4C9A1] text-[10px] font-medium flex items-center justify-center">
                  {(user.displayName || user.email || 'M')[0].toUpperCase()}
                </span>
              ) : (
                <User className="w-[18px] h-[18px] stroke-[1.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="relative w-10 h-10 flex items-center justify-center text-[#F4EFE7] hover:text-[#E4C9A1] transition-colors cursor-pointer shrink-0 bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
            >
              <span className="relative inline-flex items-center justify-center w-[26px] h-[26px]">
                <svg
                  viewBox="0 0 26 26"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[24px] h-[24px]"
                  aria-hidden="true"
                >
                  {/* Perspective top flap */}
                  <path
                    d="M5 9.5L7.6 6.2H18.4L21 9.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Main rounded bag outline */}
                  <path
                    d="M5 9.5H21V19.6C21 20.9255 19.9255 22 18.6 22H7.4C6.07452 22 5 20.9255 5 19.6V9.5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  {/* Curved front handle */}
                  <path
                    d="M9.4 12.6C9.4 14.5882 11.0118 16.2 13 16.2C14.9882 16.2 16.6 14.5882 16.6 12.6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                {cartCount === 0 ? (
                  <span
                    aria-hidden="true"
                    className={`absolute top-[1px] right-[0px] w-[10px] h-[10px] rounded-full bg-[#D5B58B] ring-[2.5px] transition-all ${
                      scrolled ? 'ring-[#141210]' : 'ring-[#141210]/90'
                    }`}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`absolute -top-[1px] -right-[2px] min-w-[15px] h-[15px] px-[3px] rounded-full bg-[#D5B58B] text-[#141210] ring-[2px] flex items-center justify-center text-[9px] font-semibold leading-none tabular-nums transition-all ${
                      scrolled ? 'ring-[#141210]' : 'ring-[#141210]/90'
                    }`}
                  >
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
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
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount();
              }}
              className="py-5 text-left font-serif text-3xl text-[#E4C9A1] border-b border-[#F4EFE7]/12 hover:text-[#F4EFE7] transition-colors cursor-pointer"
            >
              {user ? 'Your Account' : 'Sign In'}
            </button>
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
