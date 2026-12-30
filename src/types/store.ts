export type ProductCategory = 'fragrance' | 'footwear';

export type CollectionSlug = 'day-scents' | 'evening-oud' | 'classic-loafers' | 'signature-boots';

export type CatalogFilter = 'all' | ProductCategory | CollectionSlug;

export interface ProductVariant {
  label: string;
  priceDelta: number;
  inStock: boolean;
}

export interface OlfactoryNotes {
  top: string;
  heart: string;
  base: string;
  concentration: string;
  longevity: string;
}

export interface FootwearSpecs {
  upper: string;
  construction: string;
  sole: string;
  origin: string;
  fit: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  collection: CollectionSlug;
  price: number;
  image: string;
  imagePosition?: string;
  imageTone?: string;
  description: string;
  bestseller: boolean;
  tag?: string;
  variants: ProductVariant[];
  defaultVariantIndex: number;
  notes?: OlfactoryNotes;
  specs?: FootwearSpecs;
  careTip: string;
  pairingId?: string;
}

export interface CollectionItem {
  slug: CollectionSlug;
  title: string;
  subtitle: string;
  category: ProductCategory;
  image: string;
  imagePosition?: string;
  countLabel: string;
}

export interface CartItem {
  productId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  name: string;
  subtitle: string;
  category: ProductCategory;
  image: string;
}

export interface OrderRecord {
  orderNumber: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'card' | 'cod';
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

export interface HeroSlide {
  index: string;
  kicker: string;
  titleStart: string;
  titleAccent: string;
  titleEnd: string;
  description: string;
  ctaLabel: string;
  targetFilter: CatalogFilter;
  type: 'single' | 'split';
  image: string;
  secondaryImage?: string;
}

export interface JournalArticle {
  id: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  body: string[];
  image: string;
  featuredProductId: string;
}

export interface StoryChapter {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  secondaryImage?: string;
}
