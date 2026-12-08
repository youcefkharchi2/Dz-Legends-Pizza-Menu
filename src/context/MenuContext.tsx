import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api';
import { CATEGORIES as DEFAULT_CATEGORIES, PRODUCTS as DEFAULT_PRODUCTS } from '../data/menu';
import { RESTAURANT as R, OPENING_HOURS } from '../config';
import type { Category, Product, StoreSettings } from '../types';

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: R.name,
  shortName: R.shortName,
  tagline: R.tagline,
  description: R.description,
  logo: R.logo,
  currency: R.currency,
  whatsappNumber: R.whatsappNumber,
  phoneDisplay: R.phoneDisplay,
  phoneHref: R.phoneHref,
  contactNumber2: '',
  email: R.email,
  address: R.address,
  cityWilaya: '',
  mapsUrl: R.mapsUrl,
  lat: '',
  lng: '',
  instagramUrl: R.instagramUrl,
  facebookUrl: R.facebookUrl,
  tiktokUrl: '',
  timezone: R.timezone,
  openingHours: OPENING_HOURS,
  storeStatus: 'auto',
  deliveryEnabled: true,
  pickupEnabled: true,
  deliveryFee: 0,
  deliveryInfo: '',
  deliveryAreas: '',
  announcement: '',
  promoBanner: '',
  welcomeMessage: '',
  aboutText: "Chez DZ LEGENDS PIZZA, chaque pizza est préparée avec soin : une pâte travaillée, des garnitures généreuses et des ingrédients sélectionnés. Commandez directement depuis votre table, à emporter ou en livraison.",
  footerText: '',
};

interface MenuContextValue {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export function MenuProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES as unknown as Category[]);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS as unknown as Product[]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getPublicMenu();
      if (data?.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      if (Array.isArray(data?.categories)) setCategories(data.categories);
      if (Array.isArray(data?.products)) setProducts(data.products);
      setError(null);
    } catch (e: any) {
      // Keep defaults/fallback; show no blocking error on public site
      console.warn('Menu load failed, using defaults', e);
      setError(e?.message || 'Chargement impossible');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const value = useMemo(() => ({ settings, categories, products, loading, error, refresh }), [settings, categories, products, loading, error, refresh]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used within MenuProvider');
  return ctx;
}
