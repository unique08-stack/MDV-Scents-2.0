import { useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { AccountDrawer } from './components/AccountDrawer';
import { BestsellersSection } from './components/BestsellersSection';
import { CartDrawer } from './components/CartDrawer';
import { CollectionsSection } from './components/CollectionsSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FooterNewsletter } from './components/FooterNewsletter';
import { HeroSection } from './components/HeroSection';
import { JournalDrawer } from './components/JournalDrawer';
import { Navbar } from './components/Navbar';
import { PhilosophySection } from './components/PhilosophySection';
import { ProductModal } from './components/ProductModal';
import { SearchOverlay } from './components/SearchOverlay';
import { StoryModal } from './components/StoryModal';
import { auth, googleProvider } from './lib/firebase';
import {
  addWishlistItem,
  clearUserBag,
  CloudOrderSummary,
  deleteBagItem,
  ensureUserProfile,
  fetchUserBag,
  fetchUserOrders,
  fetchUserWishlist,
  removeWishlistItem,
  saveUserOrder,
  upsertBagItem,
} from './lib/storeSync';
import { CartItem, CatalogFilter, OrderRecord, Product } from './types/store';

const CART_STORAGE_KEY = 'mdv_bag_v1';
const WISHLIST_STORAGE_KEY = 'mdv_wishlist_v1';
const ORDERS_STORAGE_KEY = 'mdv_orders_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function StorefrontApp() {
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Store state (localStorage for guests, synced with Firestore when signed in)
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<CloudOrderSummary[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const hydratedUidRef = useRef<string | null>(null);

  // Persist local guest backup
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Subscribe to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        hydratedUidRef.current = null;
        setOrders([]);
        setOrdersLoading(false);
        return;
      }

      if (hydratedUidRef.current === nextUser.uid) return;
      hydratedUidRef.current = nextUser.uid;
      setOrdersLoading(true);

      try {
        await ensureUserProfile(nextUser);

        const [remoteBag, remoteWishlist, remoteOrders] = await Promise.all([
          fetchUserBag(nextUser.uid),
          fetchUserWishlist(nextUser.uid),
          fetchUserOrders(nextUser.uid),
        ]);

        // Merge any local guest bag items into Firestore cleanly
        const localBag = readStorage<CartItem[]>(CART_STORAGE_KEY, []);
        const mergedBagMap = new Map<string, CartItem>();
        for (const item of remoteBag) {
          mergedBagMap.set(`${item.productId}__${item.variantLabel}`, item);
        }
        const newGuestItems: CartItem[] = [];
        for (const item of localBag) {
          const key = `${item.productId}__${item.variantLabel}`;
          if (!mergedBagMap.has(key)) {
            mergedBagMap.set(key, item);
            newGuestItems.push(item);
          }
        }
        if (newGuestItems.length > 0 && nextUser.emailVerified) {
          await Promise.all(
            newGuestItems.map((item) => upsertBagItem(nextUser.uid, item))
          );
        }
        setCartItems(Array.from(mergedBagMap.values()));

        // Merge guest wishlist items into Firestore cleanly
        const localWish = readStorage<string[]>(WISHLIST_STORAGE_KEY, []);
        const mergedWishSet = new Set<string>(remoteWishlist);
        const newGuestWish: string[] = [];
        for (const pid of localWish) {
          if (!mergedWishSet.has(pid)) {
            mergedWishSet.add(pid);
            newGuestWish.push(pid);
          }
        }
        if (newGuestWish.length > 0 && nextUser.emailVerified) {
          await Promise.all(
            newGuestWish.map((pid) => addWishlistItem(nextUser.uid, pid))
          );
        }
        setWishlist(Array.from(mergedWishSet));
        setOrders(remoteOrders);
      } catch (err) {
        console.error('Failed to sync account data:', err);
        setToastMessage('Signed in, but could not sync all data right now.');
      } finally {
        setOrdersLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setToastMessage(`Welcome back, ${cred.user.displayName || cred.user.email}`);
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in was cancelled before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the sign-in popup. Please allow popups and try again.');
      } else {
        setAuthError('Unable to sign in with Google right now. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setOrders([]);
      setAccountOpen(false);
      setToastMessage('You have signed out');
    } catch {
      setAuthError('Could not sign out right now. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExploreFilter = (filter: CatalogFilter) => {
    setActiveFilter(filter);
    scrollToSection('catalog');
  };

  const handleAddToCart = (
    product: Product,
    variantLabel: string,
    unitPrice: number
  ) => {
    let savedItem: CartItem | null = null;
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id && item.variantLabel === variantLabel
      );
      if (idx >= 0) {
        const updated = [...prev];
        const nextItem = {
          ...updated[idx],
          quantity: Math.min(99, updated[idx].quantity + 1),
        };
        updated[idx] = nextItem;
        savedItem = nextItem;
        return updated;
      }
      const newItem: CartItem = {
        productId: product.id,
        variantLabel,
        unitPrice,
        quantity: 1,
        name: product.name,
        subtitle: product.subtitle,
        category: product.category,
        image: product.image,
      };
      savedItem = newItem;
      return [...prev, newItem];
    });

    if (authReady && user?.emailVerified && savedItem) {
      const itemToSave = savedItem;
      void upsertBagItem(user.uid, itemToSave).catch((err) => {
        console.error('Bag sync failed:', err);
      });
    }

    setToastMessage(`Added ${product.name} (${variantLabel}) to bag`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant =
      product.variants[product.defaultVariantIndex] || product.variants[0];
    if (!defaultVariant || !defaultVariant.inStock) {
      setSelectedProduct(product);
      return;
    }
    const unitPrice = product.price + defaultVariant.priceDelta;
    handleAddToCart(product, defaultVariant.label, unitPrice);
  };

  const handleUpdateQuantity = (
    productId: string,
    variantLabel: string,
    delta: number
  ) => {
    let updatedItem: CartItem | null = null;
    let shouldDelete = false;

    setCartItems((prev) => {
      const next: CartItem[] = [];
      for (const item of prev) {
        if (item.productId === productId && item.variantLabel === variantLabel) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) {
            shouldDelete = true;
          } else {
            const clamped = { ...item, quantity: Math.min(99, newQty) };
            updatedItem = clamped;
            next.push(clamped);
          }
        } else {
          next.push(item);
        }
      }
      return next;
    });

    if (authReady && user?.emailVerified) {
      if (shouldDelete) {
        void deleteBagItem(user.uid, productId, variantLabel).catch((err) => {
          console.error('Bag delete sync failed:', err);
        });
      } else if (updatedItem) {
        void upsertBagItem(user.uid, updatedItem).catch((err) => {
          console.error('Bag update sync failed:', err);
        });
      }
    }
  };

  const handleRemoveItem = (productId: string, variantLabel: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.variantLabel === variantLabel)
      )
    );
    if (authReady && user?.emailVerified) {
      void deleteBagItem(user.uid, productId, variantLabel).catch((err) => {
        console.error('Bag remove sync failed:', err);
      });
    }
  };

  const handleToggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    setToastMessage(exists ? 'Removed from saved items' : 'Saved to your list');

    if (authReady && user?.emailVerified) {
      if (exists) {
        void removeWishlistItem(user.uid, productId).catch((err) => {
          console.error('Wishlist remove failed:', err);
        });
      } else {
        void addWishlistItem(user.uid, productId).catch((err) => {
          console.error('Wishlist add failed:', err);
        });
      }
    }
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    const itemsToClear = [...cartItems];
    setCartItems([]);

    try {
      const existing = readStorage<OrderRecord[]>(ORDERS_STORAGE_KEY, []);
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...existing]));
    } catch {
      // Ignore storage errors
    }

    if (authReady && user?.emailVerified) {
      const newSummary: CloudOrderSummary = {
        id: order.orderNumber,
        orderNumber: order.orderNumber,
        date: order.date,
        customerName: order.customerName,
        email: order.email,
        phone: order.phone,
        address: order.address,
        city: order.city,
        postalCode: order.postalCode,
        paymentMethod: order.paymentMethod,
        status: 'confirmed',
        itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
        itemsSummary: order.items
          .map((i) => `${i.quantity}x ${i.name} (${i.variantLabel}) — $${i.unitPrice * i.quantity}`)
          .join(', ')
          .slice(0, 1500),
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
      };
      setOrders((prev) => [newSummary, ...prev]);

      void (async () => {
        try {
          await saveUserOrder(user.uid, order);
          await clearUserBag(user.uid, itemsToClear);
        } catch (err) {
          console.error('Order sync failed:', err);
        }
      })();
    }
  };

  return (
    <div className="min-h-screen bg-[#141210] text-[#F4EFE7] flex flex-col">
      <Navbar
        cartCount={totalBagCount}
        user={user}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => {
          setAuthError(null);
          setAccountOpen(true);
        }}
        onOpenJournal={() => setJournalOpen(true)}
        onNavigateSection={scrollToSection}
      />

      <main className="flex-1">
        <HeroSection
          onExplore={handleExploreFilter}
          onWatchStory={() => setStoryOpen(true)}
        />

        <CollectionsSection onSelectCollection={handleExploreFilter} />

        <PhilosophySection onOpenStory={() => setStoryOpen(true)} />

        <BestsellersSection
          activeFilter={activeFilter}
          onChangeFilter={setActiveFilter}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
          wishlist={wishlist}
          onToggleWishlist={handleToggleWishlist}
        />
      </main>

      <FooterNewsletter
        onNavigateSection={scrollToSection}
        onOpenJournal={() => setJournalOpen(true)}
        onOpenStory={() => setStoryOpen(true)}
      />

      {/* Interactive Overlays & Drawers */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onSelectProduct={setSelectedProduct}
        isSaved={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        defaultName={user?.displayName || ''}
        defaultEmail={user?.email || ''}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <AccountDrawer
        open={accountOpen}
        user={user}
        authLoading={authLoading}
        authError={authError}
        orders={orders}
        ordersLoading={ordersLoading}
        wishlist={wishlist}
        onClose={() => setAccountOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSelectProduct={setSelectedProduct}
        onToggleWishlist={handleToggleWishlist}
      />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      <StoryModal
        open={storyOpen}
        onClose={() => setStoryOpen(false)}
        onExploreShop={() => handleExploreFilter('all')}
      />

      <JournalDrawer
        open={journalOpen}
        onClose={() => setJournalOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      {/* Subtle Transient Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#141210] text-[#F4EFE7] border border-[#C9A77C]/40 text-[12px] tracking-[0.06em] shadow-lg flex items-center gap-4 animate-fade-up whitespace-nowrap"
        >
          <span>{toastMessage}</span>
          {toastMessage.includes('bag') && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setCartOpen(true);
              }}
              className="text-[#C9A77C] underline underline-offset-4 cursor-pointer"
            >
              View Bag
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
