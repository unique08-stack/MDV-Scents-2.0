import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Lock, ShieldCheck, Truck } from 'lucide-react';
import { IMAGES } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface FooterNewsletterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenJournal: () => void;
  onOpenStory: () => void;
}

export function FooterNewsletter({
  onNavigateSection,
  onOpenJournal,
  onOpenStory,
}: FooterNewsletterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() => {
    try {
      return localStorage.getItem('mdv_newsletter_email') || '';
    } catch {
      return '';
    }
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(trimmed);
    setEmail('');
    try {
      localStorage.setItem('mdv_newsletter_email', trimmed);
    } catch {
      // Ignore storage quota issues
    }
  };

  return (
    <footer className="relative bg-[#12100E] text-[#F4EFE7] overflow-hidden">
      {/* Subtle dusk architectural backdrop */}
      <div className="relative min-h-[380px] flex items-center">
        <ResilientImage
          src={IMAGES.heroPerfume}
          alt="Warm sunset hills seen through an architectural stone arch"
          darkFallback
          className="absolute inset-0 w-full h-full object-cover object-[80%_62%] opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#12100E]/96 via-[#12100E]/82 to-[#12100E]/72" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12100E] via-transparent to-[#12100E]/60" />

        <div className="relative z-10 max-w-[1400px] w-full mx-auto px-6 md:px-12 lg:px-16 py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          {/* Left Callout */}
          <div className="lg:col-span-6">
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#C9A77C] mb-4">
              Join the Journey
            </p>
            <h2 className="font-serif text-[clamp(2.4rem,4.5vw,3.9rem)] leading-[1.03] font-normal text-[#F4EFE7] max-w-[460px]">
              A More Refined <span className="italic text-[#E4C9A1]">Ritual</span> Awaits.
            </h2>
          </div>

          {/* Right Email Form & Trust Markers */}
          <div className="lg:col-span-6 lg:max-w-[520px] lg:ml-auto w-full">
            {subscribed ? (
              <div className="pb-4 border-b border-[#C9A77C]/50 flex items-center gap-3 text-[15px] text-[#F4EFE7]">
                <span className="w-7 h-7 rounded-full border border-[#C9A77C] flex items-center justify-center text-[#C9A77C] shrink-0">
                  <Check className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span>
                  Welcome to the private list. Early release notes will be sent to{' '}
                  <strong className="font-medium text-[#E4C9A1]">{subscribed}</strong>.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex items-center gap-4 border-b border-[#F4EFE7]/40 focus-within:border-[#C9A77C] pb-3 transition-colors">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Your Email Address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Your Email Address"
                    className="w-full bg-transparent text-[15px] text-[#F4EFE7] placeholder:text-[#B7AFA2] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="w-11 h-11 rounded-full border border-[#F4EFE7]/45 hover:border-[#C9A77C] hover:bg-[#C9A77C] hover:text-[#141210] flex items-center justify-center text-[#F4EFE7] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A77C]"
                  >
                    <ArrowRight className="w-4 h-4 stroke-[1.6]" />
                  </button>
                </div>
                {error && (
                  <p className="text-[12px] text-[#E6A972] mt-2" role="alert">
                    {error}
                  </p>
                )}
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-9 text-[12px] leading-[1.45] text-[#D2C9BC]">
              <div className="flex items-center gap-3">
                <Truck className="w-4 h-4 text-[#C9A77C] stroke-[1.5] shrink-0" />
                <span>Free Shipping Over $200</span>
              </div>
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-[#C9A77C] stroke-[1.5] shrink-0" />
                <span>Secure Payments</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#C9A77C] stroke-[1.5] shrink-0" />
                <span>Exclusive Early Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Minimal Bottom Bar */}
      <div className="border-t border-[#F4EFE7]/10 bg-[#12100E]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[12px] text-[#B7AFA2]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-serif text-[17px] tracking-[0.22em] text-[#F4EFE7]">
              MDV
            </span>
            <span aria-hidden="true">·</span>
            <span>© 2026 MDV Scents and Footwears</span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-7 gap-y-2"
          >
            <button
              type="button"
              onClick={() => onNavigateSection('catalog')}
              className="hover:text-[#F4EFE7] transition-colors cursor-pointer"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('collections')}
              className="hover:text-[#F4EFE7] transition-colors cursor-pointer"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={onOpenStory}
              className="hover:text-[#F4EFE7] transition-colors cursor-pointer"
            >
              Philosophy
            </button>
            <button
              type="button"
              onClick={onOpenJournal}
              className="hover:text-[#F4EFE7] transition-colors cursor-pointer"
            >
              Journal
            </button>
          </nav>

          <p className="tracking-[0.06em]">Lagos · Milan · Grasse</p>
        </div>
      </div>
    </footer>
  );
}
