import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowRight, Heart, LogOut, Package, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { CloudOrderSummary } from '../lib/storeSync';
import { Product } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface AccountDrawerProps {
  open: boolean;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  orders: CloudOrderSummary[];
  ordersLoading: boolean;
  wishlist: string[];
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

type AccountTab = 'orders' | 'saved';

export function AccountDrawer({
  open,
  user,
  authLoading,
  authError,
  orders,
  ordersLoading,
  wishlist,
  onClose,
  onSignIn,
  onSignOut,
  onSelectProduct,
  onToggleWishlist,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<AccountTab>('orders');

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

  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));
  const initials = (user?.displayName || user?.email || 'M')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141210]/72 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Account"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] h-full bg-[#F1ECE4] text-[#171412] flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#171412]/12 flex items-center justify-between">
          <h2 className="font-serif text-[26px] font-normal text-[#171412]">
            {user ? 'Your Account' : 'Sign In'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account drawer"
            className="w-9 h-9 flex items-center justify-center text-[#5A5248] hover:text-[#171412] cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {!user ? (
          <div className="flex-1 px-6 md:px-8 py-12 flex flex-col justify-between">
            <div>
              <p className="text-[12px] tracking-[0.16em] uppercase text-[#7A5D3A] mb-3">
                MDV Scents And Footwears
              </p>
              <h3 className="font-serif text-[34px] leading-[1.08] font-normal text-[#171412] mb-4">
                Keep your bag, saved pieces, and orders together.
              </h3>
              <p className="text-[14px] leading-[1.68] text-[#5A5248] mb-9">
                Sign in securely with Google to save your shopping bag across devices
                and review your past orders anytime.
              </p>

              <button
                type="button"
                onClick={onSignIn}
                disabled={authLoading}
                className="w-full h-12 bg-[#171412] text-[#F4EFE7] text-[12px] tracking-[0.12em] uppercase inline-flex items-center justify-center gap-3 hover:bg-[#2F2821] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#F4EFE7"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.97 2.99v2.48h3.18c1.86-1.71 2.94-4.23 2.94-7.24 0-.41-.04-.82-.11-1.21h-.13z"
                  />
                  <path
                    fill="#D5B58B"
                    d="M12.17 21.5c2.66 0 4.89-.88 6.52-2.38l-3.18-2.48c-.88.59-2.01.94-3.34.94-2.57 0-4.74-1.73-5.52-4.06H3.36v2.56c1.62 3.22 4.96 5.42 8.81 5.42z"
                  />
                  <path
                    fill="#F4EFE7"
                    opacity="0.7"
                    d="M6.65 13.52a5.88 5.88 0 0 1 0-3.74V7.22H3.36a9.83 9.83 0 0 0 0 8.86l3.29-2.56z"
                  />
                  <path
                    fill="#F4EFE7"
                    d="M12.17 5.72c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.05 2.77 14.82 1.8 12.17 1.8 8.32 1.8 4.98 4 3.36 7.22l3.29 2.56c.78-2.33 2.95-4.06 5.52-4.06z"
                  />
                </svg>
                <span>{authLoading ? 'Connecting...' : 'Continue with Google'}</span>
              </button>

              {authError && (
                <p className="text-[13px] text-[#8E3B2E] mt-4" role="alert">
                  {authError}
                </p>
              )}
            </div>

            <p className="text-[12px] leading-[1.6] text-[#5A5248] border-t border-[#171412]/10 pt-5">
              Guests can still browse and place orders without signing in. Your local bag
              and saved list will sync automatically once you sign in.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Profile Summary */}
            <div className="px-6 py-5 bg-[#FAF7F2] border-b border-[#171412]/10 flex items-center gap-4">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Customer avatar'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-[#171412]/12 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#171412] text-[#E4C9A1] font-serif text-lg flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-serif text-[22px] leading-[1.15] text-[#171412] truncate">
                  {user.displayName || 'Customer'}
                </p>
                <p className="text-[12px] text-[#5A5248] truncate">{user.email}</p>
              </div>
            </div>

            {/* Tabs */}
            <div
              className="px-6 flex items-center gap-7 border-b border-[#171412]/12"
              role="tablist"
              aria-label="Account sections"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'orders'}
                onClick={() => setTab('orders')}
                className={`py-3.5 text-[12px] tracking-[0.12em] uppercase border-b transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'orders'
                    ? 'text-[#171412] border-[#171412] font-medium'
                    : 'text-[#5A5248] border-transparent hover:text-[#171412]'
                }`}
              >
                Orders ({orders.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'saved'}
                onClick={() => setTab('saved')}
                className={`py-3.5 text-[12px] tracking-[0.12em] uppercase border-b transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'saved'
                    ? 'text-[#171412] border-[#171412] font-medium'
                    : 'text-[#5A5248] border-transparent hover:text-[#171412]'
                }`}
              >
                Saved ({savedProducts.length})
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {tab === 'orders' ? (
                ordersLoading ? (
                  <p className="text-[14px] text-[#5A5248] py-8">Loading orders...</p>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center">
                    <Package className="w-8 h-8 text-[#5A5248]/50 stroke-[1.2] mx-auto mb-3" />
                    <p className="font-serif text-[22px] text-[#171412] mb-1">
                      No orders yet
                    </p>
                    <p className="text-[13px] text-[#5A5248]">
                      Confirmed orders will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {orders.map((order) => (
                      <li
                        key={order.id}
                        className="p-4 bg-[#FAF7F2] border border-[#171412]/10 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-medium tracking-[0.08em] uppercase text-[#171412] tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span className="text-[12px] text-[#7A5D3A]">
                            Confirmed
                          </span>
                        </div>
                        <p className="text-[12px] text-[#5A5248]">
                          {order.date} · {order.itemCount}{' '}
                          {order.itemCount === 1 ? 'item' : 'items'}
                        </p>
                        <p className="text-[13px] leading-[1.5] text-[#3B352E]">
                          {order.itemsSummary}
                        </p>
                        <div className="pt-2 border-t border-[#171412]/8 flex items-center justify-between text-[13px]">
                          <span className="text-[#5A5248]">
                            {order.city} ·{' '}
                            {order.paymentMethod === 'cod'
                              ? 'Pay on Delivery'
                              : 'Card / Transfer'}
                          </span>
                          <span className="font-medium tabular-nums text-[#171412]">
                            ${order.total}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : savedProducts.length === 0 ? (
                <div className="py-12 text-center">
                  <Heart className="w-8 h-8 text-[#5A5248]/50 stroke-[1.2] mx-auto mb-3" />
                  <p className="font-serif text-[22px] text-[#171412] mb-1">
                    No saved pieces yet
                  </p>
                  <p className="text-[13px] text-[#5A5248]">
                    Tap the heart on any fragrance or shoe to save it here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#171412]/10">
                  {savedProducts.map((product) => (
                    <li key={product.id} className="py-4 first:pt-0 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        className="w-16 h-20 bg-[#E6DFD4] overflow-hidden shrink-0 cursor-pointer"
                      >
                        <ResilientImage
                          src={product.image}
                          alt={product.name}
                          category={product.category}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-left group cursor-pointer"
                        >
                          <p className="font-serif text-[19px] leading-[1.2] text-[#171412] group-hover:text-[#7A5D3A] truncate">
                            {product.name}
                          </p>
                        </button>
                        <p className="text-[12px] text-[#5A5248] tabular-nums mt-0.5">
                          {product.subtitle} · ${product.price}
                        </p>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          className="text-[11px] text-[#5A5248] hover:text-[#171412] underline underline-offset-4 mt-2 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        aria-label={`View ${product.name}`}
                        className="text-[#5A5248] hover:text-[#171412] cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Sign Out Footer */}
            <div className="p-6 border-t border-[#171412]/12 bg-[#FAF7F2]">
              <button
                type="button"
                onClick={onSignOut}
                disabled={authLoading}
                className="w-full h-11 border border-[#171412]/25 text-[#171412] text-[12px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2.5 hover:bg-[#171412] hover:text-[#F4EFE7] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 stroke-[1.5]" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
