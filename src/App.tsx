import { useEffect, useState } from 'react';
import { BestsellersSection } from './components/BestsellersSection';
import { CartDrawer } from './components/CartDrawer';
import { CollectionsSection } from './components/CollectionsSection';
import { FooterNewsletter } from './components/FooterNewsletter';
import { HeroSection } from './components/HeroSection';
import { JournalDrawer } from './components/JournalDrawer';
import { Navbar } from './components/Navbar';
import { PhilosophySection } from './components/PhilosophySection';
import { ProductModal } from './components/ProductModal';
import { SearchOverlay } from './components/SearchOverlay';
import { StoryModal } from './components/StoryModal';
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

export default function App() {
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );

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
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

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
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id && item.variantLabel === variantLabel
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantLabel,
          unitPrice,
          quantity: 1,
          name: product.name,
          subtitle: product.subtitle,
          category: product.category,
          image: product.image,
        },
      ];
    });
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
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantLabel === variantLabel
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantLabel: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.variantLabel === variantLabel)
      )
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      setToastMessage(exists ? 'Removed from saved items' : 'Saved to your list');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setCartItems([]);
    try {
      const existing = readStorage<OrderRecord[]>(ORDERS_STORAGE_KEY, []);
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...existing]));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen bg-[#141210] text-[#F4EFE7] flex flex-col">
      <Navbar
        cartCount={totalBagCount}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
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
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onOrderConfirmed={handleOrderConfirmed}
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
