export type CategoryId = string;

export interface Category {
  id: string;
  name: string;
  description: string;
  image?: string;
  sortOrder?: number;
  visible?: boolean;
}

export interface ProductSize {
  /** Label shown to the customer, e.g. "Grande" */
  label: string;
  /** Price in Algerian dinars (DA) */
  price: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  /** Path to an image (local or /uploads/...) */
  image: string;
  /** Single price in DA (used when there are no sizes) */
  price?: number | null;
  /** Several sizes, each with its own price in DA */
  sizes?: ProductSize[];
  /** Small highlight label, e.g. "Signature" */
  badge?: string;
  /** Set to false to show the product as temporarily unavailable */
  available?: boolean;
  featured?: boolean;
  sortOrder?: number;
}

export interface CartItem {
  /** Unique line key: productId + size */
  key: string;
  productId: string;
  name: string;
  image: string;
  categoryId: string;
  size?: string;
  /** Price per unit in DA */
  unitPrice: number;
  quantity: number;
}

export type OrderMode = "sur-place" | "emporter" | "livraison";

export interface OpeningDay {
  /** JavaScript weekday index: 0 = Dimanche ... 6 = Samedi */
  day: number;
  label: string;
  /** "HH:MM" (24h) or null when closed */
  open: string | null;
  /** "HH:MM" (24h). A closing time earlier than the opening time means it closes after midnight. */
  close: string | null;
}

export interface StoreSettings {
  storeName: string;
  shortName: string;
  tagline: string;
  description: string;
  logo: string;
  currency: string;
  whatsappNumber: string;
  phoneDisplay: string;
  phoneHref: string;
  contactNumber2: string;
  email: string;
  address: string;
  cityWilaya: string;
  mapsUrl: string;
  lat: string;
  lng: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  timezone: string;
  openingHours: OpeningDay[];
  storeStatus: 'auto' | 'open' | 'closed';
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  deliveryFee: number;
  deliveryInfo: string;
  deliveryAreas: string;
  announcement: string;
  promoBanner: string;
  welcomeMessage: string;
  aboutText: string;
  footerText: string;
}

export interface PublicMenuPayload {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
}
