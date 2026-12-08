import { useEffect, useMemo, useState, type FormEvent, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import {
  LayoutDashboard, Package, FolderTree, Settings, LogOut, Plus, Pencil, Trash2, Save, X, Upload, Eye, EyeOff,
  MapPin, Phone, Clock, Truck, Store, ChevronUp, ChevronDown, Image as ImageIcon, RefreshCw, ExternalLink,
} from 'lucide-react';
import { api } from '../api';
import type { Category, Product, StoreSettings, OpeningDay } from '../types';

type Page = 'dashboard' | 'products' | 'categories' | 'settings';
type AdminUser = { id: string; email: string };

const emptySettings: StoreSettings = {
  storeName: 'DZ LEGENDS PIZZA', shortName: 'DZ LEGENDS', tagline: '', description: '', logo: '/images/dz-logo.jpg', currency: 'DA',
  whatsappNumber: '', phoneDisplay: '', phoneHref: '', contactNumber2: '', email: '', address: '', cityWilaya: '', mapsUrl: '', lat: '', lng: '',
  instagramUrl: '', facebookUrl: '', tiktokUrl: '', timezone: 'Africa/Algiers', openingHours: [
    { day: 6, label: 'Samedi', open: '11:00', close: '23:00' },
    { day: 0, label: 'Dimanche', open: '11:00', close: '23:00' },
    { day: 1, label: 'Lundi', open: '11:00', close: '23:00' },
    { day: 2, label: 'Mardi', open: '11:00', close: '23:00' },
    { day: 3, label: 'Mercredi', open: '11:00', close: '23:00' },
    { day: 4, label: 'Jeudi', open: '11:00', close: '23:30' },
    { day: 5, label: 'Vendredi', open: '14:00', close: '23:30' },
  ],
  storeStatus: 'auto', deliveryEnabled: true, pickupEnabled: true, deliveryFee: 0, deliveryInfo: '', deliveryAreas: '',
  announcement: '', promoBanner: '', welcomeMessage: '', aboutText: '', footerText: '',
};

function cls(...v: Array<string | false | null | undefined>) { return v.filter(Boolean).join(' '); }

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-white/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-white/45">{hint}</span>}
    </label>
  );
}

function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cls('w-full rounded-xl border border-white/10 bg-ink px-4 py-3 text-sm text-white outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/10 placeholder:text-white/30', props.className)} />;
}
function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cls('w-full rounded-xl border border-white/10 bg-ink px-4 py-3 text-sm text-white outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/10 placeholder:text-white/30', props.className)} />;
}
function Btn({ children, variant='primary', className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary'|'ghost'|'danger' }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 disabled:pointer-events-none';
  const styles = {
    primary: 'bg-brand text-ink hover:bg-brand-deep',
    ghost: 'border border-white/15 bg-white/5 text-white hover:border-brand/40 hover:text-brand',
    danger: 'border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20',
  }[variant];
  return <button {...props} className={cls(base, styles, className)}>{children}</button>;
}

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cls('rounded-2xl border border-white/10 bg-ink-2/80 p-5 sm:p-6', className)}>{children}</div>;
}

function Notice({ type, message }: { type: 'success'|'error'|'info'; message: string }) {
  const styles = { success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200', error: 'border-red-500/30 bg-red-500/10 text-red-200', info: 'border-brand/30 bg-brand/10 text-brand-soft' }[type];
  return <div className={cls('rounded-xl border px-4 py-3 text-sm', styles)}>{message}</div>;
}

export function AdminApp() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [page, setPage] = useState<Page>('dashboard');

  useEffect(() => {
    let mounted = true;
    api.me()
      .then((r) => { if (mounted) setUser(r.user); })
      .catch(() => { /* not logged in */ })
      .finally(() => { if (mounted) setAuthLoading(false); });
    return () => { mounted = false; };
  }, []);

  const logout = async () => {
    try { await api.logout(); } finally { setUser(null); }
  };

  if (authLoading) {
    return <div className="min-h-screen bg-ink text-white flex items-center justify-center"><div className="text-white/60">Chargement…</div></div>;
  }

  if (!user) {
    return <LoginPage onLoggedIn={setUser} />;
  }

  return <AdminShell user={user} page={page} setPage={setPage} onLogout={logout} />;
}

function LoginPage({ onLoggedIn }: { onLoggedIn: (u: AdminUser) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const r = await api.login(email, password);
      onLoggedIn(r.user);
    } catch (err: any) {
      setError(err?.message || 'Connexion impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink text-white flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,208,0,0.10),transparent_45%)]" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-ink-2/95 p-6 sm:p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-ink font-display text-2xl">DZ</div>
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-brand">DZ LEGENDS PIZZA</p>
          <h1 className="font-display mt-2 text-4xl uppercase">Administration</h1>
          <p className="mt-2 text-sm text-white/55">Connectez-vous pour gérer votre menu et vos informations.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email">
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@dzlegends.dz" autoComplete="username" required />
          </Field>
          <Field label="Mot de passe">
            <div className="relative">
              <Input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" required className="pr-12" />
              <button type="button" onClick={() => setShow(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white" aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          {error && <Notice type="error" message={error} />}
          <Btn type="submit" className="w-full h-12" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</Btn>
        </form>
        <p className="mt-5 text-center text-xs text-white/35">Accès réservé à l'administrateur.</p>
      </div>
    </div>
  );
}

function AdminShell({ user, page, setPage, onLogout }: { user: AdminUser; page: Page; setPage: (p: Page) => void; onLogout: () => void }) {
  const nav = [
    { id: 'dashboard' as Page, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'products' as Page, label: 'Produits', icon: Package },
    { id: 'categories' as Page, label: 'Catégories', icon: FolderTree },
    { id: 'settings' as Page, label: 'Paramètres', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-ink text-white">
      <div className="flex min-h-screen">
        <aside className="hidden md:flex w-72 shrink-0 flex-col border-r border-white/10 bg-ink-2/60 p-4">
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-ink font-display text-lg">DZ</div>
            <div>
              <p className="font-display text-xl uppercase leading-none">DZ Legends</p>
              <p className="text-xs text-white/45">Panneau d'administration</p>
            </div>
          </div>
          <nav className="space-y-1 flex-1">
            {nav.map(item => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button key={item.id} onClick={() => setPage(item.id)} className={cls('flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition', active ? 'bg-brand text-ink' : 'text-white/75 hover:bg-white/5 hover:text-white')}>
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="border-t border-white/10 pt-4 mt-4">
            <div className="px-2 mb-3">
              <p className="text-xs text-white/40">Connecté en tant que</p>
              <p className="text-sm font-medium truncate">{user.email}</p>
            </div>
            <a href="/" className="mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/5 hover:text-white">
              <ExternalLink className="h-4 w-4" /> Voir le site
            </a>
            <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/10">
              <LogOut className="h-4 w-4" /> Déconnexion
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/90 backdrop-blur-xl px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-ink font-display">DZ</div>
                <div className="min-w-0">
                  <p className="font-display text-xl uppercase leading-none truncate">{nav.find(n=>n.id===page)?.label}</p>
                  <p className="text-xs text-white/45 truncate">Gestion du menu et du magasin</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a href="/" className="hidden sm:inline-flex btn-ghost h-10 px-3 text-sm rounded-xl border border-white/15 items-center gap-2 text-white/80 hover:text-brand"><ExternalLink className="h-4 w-4" /> Site</a>
                <button onClick={onLogout} className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-semibold text-white/80 hover:text-red-300">
                  <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Déconnexion</span>
                </button>
              </div>
            </div>
            <div className="md:hidden mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {nav.map(item => {
                const Icon = item.icon; const active = page === item.id;
                return <button key={item.id} onClick={()=>setPage(item.id)} className={cls('inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold', active ? 'bg-brand text-ink' : 'bg-white/5 text-white/75 border border-white/10')}><Icon className="h-3.5 w-3.5" />{item.label}</button>;
              })}
            </div>
          </header>

          <main className="p-4 sm:p-6 lg:p-8">
            {page === 'dashboard' && <DashboardPage onNavigate={setPage} />}
            {page === 'products' && <ProductsPage />}
            {page === 'categories' && <CategoriesPage />}
            {page === 'settings' && <SettingsPage />}
          </main>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone='brand' }: { label: string; value: string | number; icon: any; tone?: 'brand'|'green'|'red'|'white' }) {
  const toneClass = { brand: 'bg-brand/15 text-brand', green: 'bg-emerald-500/15 text-emerald-300', red: 'bg-red-500/15 text-red-300', white: 'bg-white/10 text-white' }[tone];
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-white/55">{label}</p>
          <p className="mt-2 text-3xl font-extrabold">{value}</p>
        </div>
        <div className={cls('flex h-11 w-11 items-center justify-center rounded-xl', toneClass)}><Icon className="h-5 w-5" /></div>
      </div>
    </Card>
  );
}

function DashboardPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [stats, setStats] = useState<{ totalProducts: number; totalCategories: number; availableProducts: number; unavailableProducts: number } | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const r = await api.getStats();
      setStats(r.stats);
      setSettings(r.settings);
    } catch (e: any) { setError(e?.message || 'Erreur de chargement.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-brand">Vue d'ensemble</p>
          <h2 className="font-display mt-2 text-4xl uppercase">Tableau de bord</h2>
          <p className="mt-2 text-white/55">Gérez votre menu, vos catégories et les informations du magasin.</p>
        </div>
        <Btn variant="ghost" onClick={load}><RefreshCw className={cls('h-4 w-4', loading && 'animate-spin')} /> Actualiser</Btn>
      </div>

      {error && <Notice type="error" message={error} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Produits au total" value={stats?.totalProducts ?? '—'} icon={Package} tone="brand" />
        <StatCard label="Catégories" value={stats?.totalCategories ?? '—'} icon={FolderTree} tone="white" />
        <StatCard label="Produits disponibles" value={stats?.availableProducts ?? '—'} icon={Eye} tone="green" />
        <StatCard label="Produits indisponibles" value={stats?.unavailableProducts ?? '—'} icon={EyeOff} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-2xl uppercase">Accès rapide</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <button onClick={() => onNavigate('products')} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left hover:border-brand/40 transition">
              <Package className="h-5 w-5 text-brand mb-3" />
              <p className="font-bold">Gérer les produits</p>
              <p className="text-sm text-white/50 mt-1">Ajouter, modifier, supprimer des produits.</p>
            </button>
            <button onClick={() => onNavigate('categories')} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left hover:border-brand/40 transition">
              <FolderTree className="h-5 w-5 text-brand mb-3" />
              <p className="font-bold">Gérer les catégories</p>
              <p className="text-sm text-white/50 mt-1">Organiser et réordonner les catégories.</p>
            </button>
            <button onClick={() => onNavigate('settings')} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left hover:border-brand/40 transition sm:col-span-2">
              <Settings className="h-5 w-5 text-brand mb-3" />
              <p className="font-bold">Paramètres du magasin</p>
              <p className="text-sm text-white/50 mt-1">Nom, logo, téléphone, adresse, horaires, livraison et contenu du site.</p>
            </button>
          </div>
        </Card>

        <Card>
          <h3 className="font-display text-2xl uppercase mb-4">Informations du magasin</h3>
          {settings ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3"><Store className="h-4 w-4 text-brand mt-0.5" /><div><p className="text-white/45">Nom</p><p className="font-semibold">{settings.storeName}</p></div></div>
              <div className="flex items-start gap-3"><Phone className="h-4 w-4 text-brand mt-0.5" /><div><p className="text-white/45">Téléphone / WhatsApp</p><p className="font-semibold">{settings.phoneDisplay} <span className="text-white/40">(WA: {settings.whatsappNumber})</span></p></div></div>
              <div className="flex items-start gap-3"><MapPin className="h-4 w-4 text-brand mt-0.5" /><div><p className="text-white/45">Adresse</p><p className="font-semibold">{settings.address}{settings.cityWilaya ? `, ${settings.cityWilaya}` : ''}</p></div></div>
              <div className="flex items-start gap-3"><Truck className="h-4 w-4 text-brand mt-0.5" /><div><p className="text-white/45">Livraison</p><p className="font-semibold">{settings.deliveryEnabled ? `Activée (${Number(settings.deliveryFee) > 0 ? Number(settings.deliveryFee) + ' ' + settings.currency : 'frais à confirmer'})` : 'Désactivée'}</p></div></div>
              <div className="flex items-start gap-3"><Clock className="h-4 w-4 text-brand mt-0.5" /><div><p className="text-white/45">Statut</p><p className="font-semibold">{settings.storeStatus === 'auto' ? 'Automatique (selon horaires)' : settings.storeStatus === 'open' ? 'Ouvert (forcé)' : 'Fermé (forcé)'}</p></div></div>
            </div>
          ) : <p className="text-white/50 text-sm">Chargement…</p>}
        </Card>
      </div>
    </div>
  );
}

type ProductDraft = {
  id?: string;
  name: string;
  description: string;
  category: string;
  image: string;
  badge: string;
  available: boolean;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  pricingMode: 'single' | 'sizes';
  price: string;
  sizes: Array<{ label: string; price: string }>;
};

function emptyDraft(category: string): ProductDraft {
  return { name: '', description: '', category, image: '', badge: '', available: true, featured: false, active: true, sortOrder: 0, pricingMode: 'single', price: '', sizes: [{ label: 'Moyenne', price: '' }] };
}
function draftFromProduct(p: Product): ProductDraft {
  const sizes = (p.sizes || []).map(s => ({ label: s.label, price: String(s.price) }));
  return {
    id: p.id, name: p.name, description: p.description || '', category: p.category, image: p.image || '', badge: p.badge || '',
    available: p.available !== false, featured: !!p.featured, active: (p as any).active !== false, sortOrder: p.sortOrder || 0,
    pricingMode: sizes.length > 0 ? 'sizes' : 'single',
    price: p.price != null ? String(p.price) : '',
    sizes: sizes.length > 0 ? sizes : [{ label: 'Moyenne', price: '' }],
  };
}

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<ProductDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const [p, c] = await Promise.all([api.listProducts(), api.listCategories()]);
      setProducts(p.products);
      setCategories(c.categories);
    } catch (e: any) { setError(e?.message || 'Chargement impossible.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(p => (filterCat === 'all' || p.category === filterCat) && (!q || `${p.name} ${p.description}`.toLowerCase().includes(q)));
  }, [products, filterCat, search]);

  const openNew = () => { setNotice(null); setEditing(emptyDraft(categories[0]?.id || '')); };
  const openEdit = (p: Product) => { setNotice(null); setEditing(draftFromProduct(p)); };

  const remove = async (p: Product) => {
    if (!window.confirm(`Supprimer le produit « ${p.name} » ? Cette action est définitive.`)) return;
    try {
      await api.deleteProduct(p.id);
      setProducts(prev => prev.filter(x => x.id !== p.id));
      setNotice('Produit supprimé.');
    } catch (e: any) { setError(e?.message || 'Suppression impossible.'); }
  };

  const save = async (draft: ProductDraft) => {
    setSaving(true); setError(null);
    try {
      const payload: any = {
        name: draft.name,
        description: draft.description,
        category: draft.category,
        image: draft.image,
        badge: draft.badge,
        available: draft.available,
        featured: draft.featured,
        active: draft.active,
        sortOrder: Number(draft.sortOrder) || 0,
      };
      if (draft.pricingMode === 'sizes') {
        payload.sizes = draft.sizes.filter(s => s.label.trim() && s.price !== '').map(s => ({ label: s.label.trim(), price: Number(s.price) }));
        payload.price = null;
      } else {
        payload.price = draft.price === '' ? null : Number(draft.price);
        payload.sizes = [];
      }
      if (!payload.name) throw new Error('Le nom du produit est requis.');
      if (!payload.category) throw new Error('La catégorie est requise.');
      if ((payload.sizes || []).length === 0 && (payload.price === null || !Number.isFinite(payload.price))) throw new Error('Indiquez un prix ou des tailles.');

      if (draft.id) {
        const r = await api.updateProduct(draft.id, payload);
        setProducts(prev => prev.map(p => p.id === draft.id ? r.product : p));
        setNotice('Produit mis à jour.');
      } else {
        const r = await api.createProduct(payload);
        setProducts(prev => [...prev, r.product]);
        setNotice('Produit ajouté.');
      }
      setEditing(null);
    } catch (e: any) { setError(e?.message || 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  };

  const move = async (p: Product, dir: -1 | 1) => {
    const list = products.filter(x => x.category === p.category).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
    const idx = list.findIndex(x=>x.id===p.id);
    const swap = list[idx + dir];
    if (!swap) return;
    const reordered = [...list];
    reordered[idx] = swap; reordered[idx+dir] = p;
    const ids = reordered.map(x=>x.id);
    setProducts(prev => prev.map(x => {
      const pos = ids.indexOf(x.id);
      return pos >= 0 ? { ...x, sortOrder: pos + 1 } : x;
    }));
    try { await api.reorderProducts(p.category, ids); } catch { await load(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-brand">Menu</p>
          <h2 className="font-display mt-2 text-4xl uppercase">Produits</h2>
          <p className="mt-2 text-white/55">Ajoutez, modifiez, supprimez et organisez les produits affichés sur le menu public.</p>
        </div>
        <Btn onClick={openNew}><Plus className="h-4 w-4" /> Ajouter un produit</Btn>
      </div>

      {error && <Notice type="error" message={error} />}
      {notice && <Notice type="success" message={notice} />}

      <Card>
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <Input placeholder="Rechercher un produit…" value={search} onChange={e=>setSearch(e.target.value)} />
            <select value={filterCat} onChange={e=>setFilterCat(e.target.value)} className="rounded-xl border border-white/10 bg-ink px-4 py-3 text-sm text-white outline-none focus:border-brand/60">
              <option value="all">Toutes les catégories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="text-sm text-white/50">{filtered.length} produit(s)</div>
        </div>
      </Card>

      {loading ? <p className="text-white/50">Chargement…</p> : (
        <div className="grid gap-4">
          {filtered.sort((a,b)=> (a.category.localeCompare(b.category) || (a.sortOrder||0)-(b.sortOrder||0))).map(p => {
            const cat = categories.find(c=>c.id===p.category);
            return (
              <Card key={p.id} className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-ink-3 border border-white/10">
                    {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-white/30"><ImageIcon className="h-6 w-6" /></div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start gap-2 justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-lg">{p.name}</h3>
                          {p.featured && <span className="rounded-full bg-brand/15 text-brand px-2 py-0.5 text-[10px] font-extrabold uppercase">Spécial</span>}
                          {p.badge && <span className="rounded-full bg-white/10 text-white/70 px-2 py-0.5 text-[10px] font-bold uppercase">{p.badge}</span>}
                          {!p.active && <span className="rounded-full bg-red-500/15 text-red-300 px-2 py-0.5 text-[10px] font-bold uppercase">Désactivé</span>}
                          {p.active && !p.available && <span className="rounded-full bg-amber-500/15 text-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase">Indisponible</span>}
                          {p.active && p.available && <span className="rounded-full bg-emerald-500/15 text-emerald-300 px-2 py-0.5 text-[10px] font-bold uppercase">Disponible</span>}
                        </div>
                        <p className="text-sm text-white/50 mt-1">{cat?.name || p.category}</p>
                        <p className="text-sm text-white/60 mt-1 line-clamp-2">{p.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-brand">
                          {(p.sizes && p.sizes.length > 0) ? `${Math.min(...p.sizes.map(s=>s.price))} - ${Math.max(...p.sizes.map(s=>s.price))} DA` : (p.price != null ? `${p.price} DA` : '—')}
                        </p>
                        <p className="text-xs text-white/40 mt-1">{(p.sizes && p.sizes.length > 0) ? `${p.sizes.length} taille(s)` : 'Prix unique'}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Btn variant="ghost" onClick={() => openEdit(p)} className="px-3 py-2"><Pencil className="h-4 w-4" /> Modifier</Btn>
                      <Btn variant="danger" onClick={() => remove(p)} className="px-3 py-2"><Trash2 className="h-4 w-4" /> Supprimer</Btn>
                      <Btn variant="ghost" onClick={() => move(p, -1)} className="px-3 py-2"><ChevronUp className="h-4 w-4" /></Btn>
                      <Btn variant="ghost" onClick={() => move(p, 1)} className="px-3 py-2"><ChevronDown className="h-4 w-4" /></Btn>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
          {filtered.length === 0 && <Card><p className="text-white/50">Aucun produit trouvé.</p></Card>}
        </div>
      )}

      {editing && <ProductEditor draft={editing} categories={categories} saving={saving} onClose={()=>setEditing(null)} onSave={save} />}
    </div>
  );
}

function ProductEditor({ draft, categories, saving, onClose, onSave }: { draft: ProductDraft; categories: Category[]; saving: boolean; onClose: () => void; onSave: (d: ProductDraft) => void }) {
  const [d, setD] = useState<ProductDraft>(draft);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof ProductDraft>(k: K, v: ProductDraft[K]) => setD(prev => ({ ...prev, [k]: v }));

  const upload = async (file?: File | null) => {
    if (!file) return;
    setUploading(true); setErr(null);
    try {
      const r = await api.uploadImage(file);
      set('image', r.url);
    } catch (e: any) { setErr(e?.message || 'Upload impossible.'); }
    finally { setUploading(false); }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    onSave(d);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4">
      <div className="w-full sm:max-w-3xl max-h-[95dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/10 bg-ink-2 p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">{d.id ? 'Modifier' : 'Nouveau'}</p>
            <h3 className="font-display text-3xl uppercase">{d.id ? 'Modifier le produit' : 'Ajouter un produit'}</h3>
          </div>
          <button onClick={onClose} className="rounded-xl border border-white/10 p-2 text-white/70 hover:text-white"><X className="h-5 w-5" /></button>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom du produit *">
              <Input value={d.name} onChange={e=>set('name', e.target.value)} placeholder="Ex : Pizza Margherita" required />
            </Field>
            <Field label="Catégorie *">
              <select value={d.category} onChange={e=>set('category', e.target.value)} className="w-full rounded-xl border border-white/10 bg-ink px-4 py-3 text-sm text-white outline-none focus:border-brand/60">
                <option value="">Choisir…</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Description">
            <TextArea value={d.description} onChange={e=>set('description', e.target.value)} rows={3} placeholder="Description du produit" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Badge (optionnel)" hint="Ex: Signature, Best-seller, Nouveau">
              <Input value={d.badge} onChange={e=>set('badge', e.target.value)} placeholder="Signature" />
            </Field>
            <Field label="Ordre d'affichage">
              <Input type="number" value={d.sortOrder} onChange={e=>set('sortOrder', Number(e.target.value))} />
            </Field>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div>
                <p className="font-semibold">Prix</p>
                <p className="text-xs text-white/45">Choisissez un prix unique ou plusieurs tailles.</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={()=>set('pricingMode','single')} className={cls('rounded-lg px-3 py-2 text-sm font-semibold', d.pricingMode==='single'?'bg-brand text-ink':'bg-white/5 text-white/70 border border-white/10')}>Prix unique</button>
                <button type="button" onClick={()=>set('pricingMode','sizes')} className={cls('rounded-lg px-3 py-2 text-sm font-semibold', d.pricingMode==='sizes'?'bg-brand text-ink':'bg-white/5 text-white/70 border border-white/10')}>Tailles</button>
              </div>
            </div>

            {d.pricingMode === 'single' ? (
              <Field label="Prix (DA) *">
                <Input type="number" min="0" step="1" value={d.price} onChange={e=>set('price', e.target.value)} placeholder="Ex : 800" />
              </Field>
            ) : (
              <div className="space-y-3">
                {d.sizes.map((s, i) => (
                  <div key={i} className="grid gap-3 sm:grid-cols-[1fr_160px_auto] items-end">
                    <Field label={`Taille ${i+1}`}>
                      <Input value={s.label} onChange={e=>{ const sizes=[...d.sizes]; sizes[i]={...sizes[i], label:e.target.value}; set('sizes', sizes); }} placeholder="Ex : Moyenne" />
                    </Field>
                    <Field label="Prix (DA)">
                      <Input type="number" min="0" step="1" value={s.price} onChange={e=>{ const sizes=[...d.sizes]; sizes[i]={...sizes[i], price:e.target.value}; set('sizes', sizes); }} placeholder="1200" />
                    </Field>
                    <Btn type="button" variant="ghost" className="py-3" onClick={()=> set('sizes', d.sizes.filter((_,idx)=>idx!==i))} disabled={d.sizes.length===1}><Trash2 className="h-4 w-4" /></Btn>
                  </div>
                ))}
                <Btn type="button" variant="ghost" onClick={()=> set('sizes', [...d.sizes, { label: '', price: '' }])}><Plus className="h-4 w-4" /> Ajouter une taille</Btn>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-4">
            <p className="font-semibold">Image du produit</p>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="h-28 w-28 rounded-xl overflow-hidden bg-ink-3 border border-white/10 shrink-0">
                {d.image ? <img src={d.image} alt="Aperçu" className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-white/30"><ImageIcon className="h-7 w-7" /></div>}
              </div>
              <div className="flex-1 space-y-3">
                <Field label="URL / chemin de l'image">
                  <Input value={d.image} onChange={e=>set('image', e.target.value)} placeholder="/images/products/..." />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold cursor-pointer hover:border-brand/40">
                    <Upload className="h-4 w-4" /> {uploading ? 'Upload…' : 'Uploader une image'}
                    <input type="file" accept="image/*" className="hidden" onChange={e=>{ void upload(e.target.files?.[0]); e.currentTarget.value=''; }} />
                  </label>
                  {d.image && <Btn type="button" variant="ghost" onClick={()=>set('image','')}><X className="h-4 w-4" /> Retirer</Btn>}
                </div>
                <p className="text-xs text-white/45">Formats : JPG, PNG, WEBP, GIF, AVIF. Max 5 Mo. Les images uploadées sont stockées sur le serveur.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
              <input type="checkbox" checked={d.available} onChange={e=>set('available', e.target.checked)} className="h-4 w-4 accent-[#ffd000]" />
              Disponible (commandable)
            </label>
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
              <input type="checkbox" checked={d.active} onChange={e=>set('active', e.target.checked)} className="h-4 w-4 accent-[#ffd000]" />
              Actif (visible sur le menu)
            </label>
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
              <input type="checkbox" checked={d.featured} onChange={e=>set('featured', e.target.checked)} className="h-4 w-4 accent-[#ffd000]" />
              Offre spéciale / mis en avant
            </label>
          </div>

          {err && <Notice type="error" message={err} />}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
            <Btn type="button" variant="ghost" onClick={onClose}>Annuler</Btn>
            <Btn type="submit" disabled={saving || uploading}><Save className="h-4 w-4" /> {saving ? 'Enregistrement…' : 'Enregistrer'}</Btn>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<Partial<Category> & { _new?: boolean } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setError(null);
    try { const r = await api.listCategories(); setCategories(r.categories); }
    catch (e: any) { setError(e?.message || 'Chargement impossible.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true); setError(null);
    try {
      const payload = { name: editing.name || '', description: editing.description || '', image: editing.image || '', visible: editing.visible !== false, sortOrder: Number(editing.sortOrder) || 0 };
      if (!payload.name.trim()) throw new Error('Le nom de la catégorie est requis.');
      if (editing._new) {
        const r = await api.createCategory(payload);
        setCategories(prev => [...prev, r.category]);
        setNotice('Catégorie ajoutée.');
      } else if (editing.id) {
        const r = await api.updateCategory(editing.id, payload);
        setCategories(prev => prev.map(c => c.id === editing.id ? r.category : c));
        setNotice('Catégorie mise à jour.');
      }
      setEditing(null);
    } catch (e: any) { setError(e?.message || 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  };

  const remove = async (c: Category) => {
    if (!window.confirm(`Supprimer la catégorie « ${c.name} » ?`)) return;
    try {
      await api.deleteCategory(c.id);
      setCategories(prev => prev.filter(x => x.id !== c.id));
      setNotice('Catégorie supprimée.');
    } catch (e: any) { setError(e?.message || 'Suppression impossible.'); }
  };

  const move = async (id: string, dir: -1|1) => {
    const list = [...categories].sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
    const idx = list.findIndex(c=>c.id===id); const swap = list[idx+dir];
    if (!swap) return;
    [list[idx], list[idx+dir]] = [list[idx+dir], list[idx]];
    const ids = list.map(c=>c.id);
    setCategories(list.map((c,i)=>({ ...c, sortOrder: i+1 })));
    try { await api.reorderCategories(ids); } catch { await load(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-brand">Menu</p>
          <h2 className="font-display mt-2 text-4xl uppercase">Catégories</h2>
          <p className="mt-2 text-white/55">Organisez les catégories du menu public.</p>
        </div>
        <Btn onClick={() => { setNotice(null); setEditing({ _new: true, name: '', description: '', image: '', visible: true, sortOrder: categories.length + 1 }); }}><Plus className="h-4 w-4" /> Ajouter une catégorie</Btn>
      </div>
      {error && <Notice type="error" message={error} />}
      {notice && <Notice type="success" message={notice} />}

      {loading ? <p className="text-white/50">Chargement…</p> : (
        <div className="grid gap-4">
          {categories.sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)).map(c => (
            <Card key={c.id} className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-lg">{c.name}</h3>
                    {!c.visible && <span className="rounded-full bg-red-500/15 text-red-300 px-2 py-0.5 text-[10px] font-bold uppercase">Masquée</span>}
                    {c.visible && <span className="rounded-full bg-emerald-500/15 text-emerald-300 px-2 py-0.5 text-[10px] font-bold uppercase">Visible</span>}
                  </div>
                  <p className="text-sm text-white/55 mt-1">{c.description || '—'}</p>
                  <p className="text-xs text-white/35 mt-1">ID: {c.id} · Ordre: {c.sortOrder ?? 0}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Btn variant="ghost" className="px-3 py-2" onClick={()=>setEditing({ ...c })}><Pencil className="h-4 w-4" /> Modifier</Btn>
                  <Btn variant="ghost" className="px-3 py-2" onClick={()=>move(c.id, -1)}><ChevronUp className="h-4 w-4" /></Btn>
                  <Btn variant="ghost" className="px-3 py-2" onClick={()=>move(c.id, 1)}><ChevronDown className="h-4 w-4" /></Btn>
                  <Btn variant="danger" className="px-3 py-2" onClick={()=>remove(c)}><Trash2 className="h-4 w-4" /> Supprimer</Btn>
                </div>
              </div>
            </Card>
          ))}
          {categories.length === 0 && <Card><p className="text-white/50">Aucune catégorie.</p></Card>}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-ink-2 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">{editing._new ? 'Nouvelle' : 'Modifier'}</p>
                <h3 className="font-display text-3xl uppercase">Catégorie</h3>
              </div>
              <button onClick={()=>setEditing(null)} className="rounded-xl border border-white/10 p-2 text-white/70 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <Field label="Nom *"><Input value={editing.name || ''} onChange={e=>setEditing({...editing, name: e.target.value})} placeholder="Nom de la catégorie" /></Field>
              <Field label="Description"><TextArea value={editing.description || ''} onChange={e=>setEditing({...editing, description: e.target.value})} rows={3} /></Field>
              <Field label="Image (URL, optionnel)"><Input value={editing.image || ''} onChange={e=>setEditing({...editing, image: e.target.value})} placeholder="/images/... ou /uploads/..." /></Field>
              <Field label="Ordre d'affichage"><Input type="number" value={editing.sortOrder ?? 0} onChange={e=>setEditing({...editing, sortOrder: Number(e.target.value)})} /></Field>
              <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={editing.visible !== false} onChange={e=>setEditing({...editing, visible: e.target.checked})} className="h-4 w-4 accent-[#ffd000]" /> Visible sur le menu public</label>
              <div className="flex justify-end gap-3 pt-2">
                <Btn variant="ghost" onClick={()=>setEditing(null)}>Annuler</Btn>
                <Btn onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Enregistrement…' : 'Enregistrer'}</Btn>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsPage() {
  const [settings, setSettings] = useState<StoreSettings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true); setError(null);
      try { const r = await api.getSettings(); setSettings({ ...emptySettings, ...r.settings }); }
      catch (e: any) { setError(e?.message || 'Chargement impossible.'); }
      finally { setLoading(false); }
    })();
  }, []);

  const set = <K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) => setSettings(prev => ({ ...prev, [k]: v }));

  const save = async () => {
    setSaving(true); setError(null); setNotice(null);
    try {
      const r = await api.updateSettings(settings);
      setSettings({ ...emptySettings, ...r.settings });
      setNotice('Paramètres enregistrés. Les changements sont visibles sur le menu public.');
    } catch (e: any) { setError(e?.message || 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  };

  const uploadLogo = async (file?: File | null) => {
    if (!file) return;
    setUploadingLogo(true); setError(null);
    try { const r = await api.uploadImage(file); set('logo', r.url); setNotice('Logo uploadé. N’oubliez pas d’enregistrer.'); }
    catch (e: any) { setError(e?.message || 'Upload impossible.'); }
    finally { setUploadingLogo(false); }
  };

  const setHour = (day: number, patch: Partial<OpeningDay>) => {
    set('openingHours', settings.openingHours.map(h => h.day === day ? { ...h, ...patch } : h));
  };

  if (loading) return <p className="text-white/50">Chargement…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-brand">Magasin</p>
          <h2 className="font-display mt-2 text-4xl uppercase">Paramètres</h2>
          <p className="mt-2 text-white/55">Modifiez les informations du magasin affichées sur le menu public.</p>
        </div>
        <Btn onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}</Btn>
      </div>

      {error && <Notice type="error" message={error} />}
      {notice && <Notice type="success" message={notice} />}

      <Card>
        <h3 className="font-display text-2xl uppercase mb-4">Informations générales</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom du magasin"><Input value={settings.storeName} onChange={e=>set('storeName', e.target.value)} /></Field>
          <Field label="Nom court"><Input value={settings.shortName} onChange={e=>set('shortName', e.target.value)} /></Field>
          <Field label="Slogan / tagline"><Input value={settings.tagline} onChange={e=>set('tagline', e.target.value)} /></Field>
          <Field label="Devise"><Input value={settings.currency} onChange={e=>set('currency', e.target.value)} placeholder="DA" /></Field>
          <div className="sm:col-span-2"><Field label="Description"><TextArea value={settings.description} onChange={e=>set('description', e.target.value)} rows={3} /></Field></div>
          <div className="sm:col-span-2">
            <Field label="Logo (URL ou upload)">
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="h-20 w-20 rounded-xl overflow-hidden border border-white/10 bg-ink-3 shrink-0">
                  {settings.logo ? <img src={settings.logo} alt="Logo" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="flex-1 space-y-3">
                  <Input value={settings.logo} onChange={e=>set('logo', e.target.value)} placeholder="/images/dz-logo.jpg ou /uploads/..." />
                  <label className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold cursor-pointer hover:border-brand/40">
                    <Upload className="h-4 w-4" /> {uploadingLogo ? 'Upload…' : 'Uploader le logo'}
                    <input type="file" accept="image/*" className="hidden" onChange={e=>{ void uploadLogo(e.target.files?.[0]); e.currentTarget.value=''; }} />
                  </label>
                </div>
              </div>
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-2xl uppercase mb-4">Contact</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Téléphone principal (affiché)"><Input value={settings.phoneDisplay} onChange={e=>set('phoneDisplay', e.target.value)} placeholder="+213 555 00 00 00" /></Field>
          <Field label="Téléphone (lien tel:)"><Input value={settings.phoneHref} onChange={e=>set('phoneHref', e.target.value)} placeholder="+213555000000" /></Field>
          <Field label="Numéro WhatsApp (chiffres, format international)" hint="Ex: 213555000000"><Input value={settings.whatsappNumber} onChange={e=>set('whatsappNumber', e.target.value)} placeholder="213555000000" /></Field>
          <Field label="Numéro supplémentaire (optionnel)"><Input value={settings.contactNumber2} onChange={e=>set('contactNumber2', e.target.value)} /></Field>
          <Field label="Email"><Input type="email" value={settings.email} onChange={e=>set('email', e.target.value)} /></Field>
          <Field label="Facebook (URL)"><Input value={settings.facebookUrl} onChange={e=>set('facebookUrl', e.target.value)} placeholder="https://facebook.com/..." /></Field>
          <Field label="Instagram (URL)"><Input value={settings.instagramUrl} onChange={e=>set('instagramUrl', e.target.value)} placeholder="https://instagram.com/..." /></Field>
          <Field label="TikTok (URL)"><Input value={settings.tiktokUrl} onChange={e=>set('tiktokUrl', e.target.value)} placeholder="https://tiktok.com/@..." /></Field>
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-2xl uppercase mb-4">Adresse & localisation</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Adresse complète"><Input value={settings.address} onChange={e=>set('address', e.target.value)} /></Field></div>
          <Field label="Ville / Wilaya"><Input value={settings.cityWilaya} onChange={e=>set('cityWilaya', e.target.value)} /></Field>
          <Field label="Fuseau horaire"><Input value={settings.timezone} onChange={e=>set('timezone', e.target.value)} placeholder="Africa/Algiers" /></Field>
          <div className="sm:col-span-2"><Field label="Lien Google Maps" hint="Collez le lien de partage Google Maps du restaurant."><Input value={settings.mapsUrl} onChange={e=>set('mapsUrl', e.target.value)} placeholder="https://maps.google.com/..." /></Field></div>
          <Field label="Latitude (optionnel)"><Input value={settings.lat} onChange={e=>set('lat', e.target.value)} /></Field>
          <Field label="Longitude (optionnel)"><Input value={settings.lng} onChange={e=>set('lng', e.target.value)} /></Field>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-display text-2xl uppercase">Horaires</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-white/60">Statut du magasin :</span>
            <select value={settings.storeStatus} onChange={e=>set('storeStatus', e.target.value as any)} className="rounded-xl border border-white/10 bg-ink px-3 py-2 text-sm text-white">
              <option value="auto">Automatique (horaires)</option>
              <option value="open">Ouvert (forcé)</option>
              <option value="closed">Fermé (forcé)</option>
            </select>
          </div>
        </div>
        <div className="space-y-3">
          {settings.openingHours.map((h) => (
            <div key={h.day} className="grid gap-3 sm:grid-cols-[140px_1fr_1fr_auto] items-center rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="font-semibold">{h.label}</div>
              <Input type="time" value={h.open || ''} onChange={e=>setHour(h.day, { open: e.target.value || null })} />
              <Input type="time" value={h.close || ''} onChange={e=>setHour(h.day, { close: e.target.value || null })} />
              <button type="button" className="text-xs text-white/50 hover:text-brand px-2 py-2" onClick={()=>setHour(h.day, { open: null, close: null })}>Fermé</button>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/45">Laissez vide (ou cliquez "Fermé") pour un jour de fermeture.</p>
      </Card>

      <Card>
        <h3 className="font-display text-2xl uppercase mb-4">Livraison & commande</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
            <input type="checkbox" checked={settings.deliveryEnabled} onChange={e=>set('deliveryEnabled', e.target.checked)} className="h-4 w-4 accent-[#ffd000]" />
            Livraison activée
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
            <input type="checkbox" checked={settings.pickupEnabled} onChange={e=>set('pickupEnabled', e.target.checked)} className="h-4 w-4 accent-[#ffd000]" />
            À emporter / sur place activé
          </label>
          <Field label="Frais de livraison (DA)"><Input type="number" min="0" value={settings.deliveryFee} onChange={e=>set('deliveryFee', Number(e.target.value))} /></Field>
          <Field label="Zones de livraison"><Input value={settings.deliveryAreas} onChange={e=>set('deliveryAreas', e.target.value)} placeholder="Ex : Centre-ville, Bab Ezzouar..." /></Field>
          <div className="sm:col-span-2"><Field label="Informations livraison / conditions"><TextArea value={settings.deliveryInfo} onChange={e=>set('deliveryInfo', e.target.value)} rows={3} placeholder="Ex : Livraison gratuite à partir de 3000 DA..." /></Field></div>
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-2xl uppercase mb-4">Contenu du site</h3>
        <div className="grid gap-4">
          <Field label="Message d'annonce (affiché en haut du site)"><Input value={settings.announcement} onChange={e=>set('announcement', e.target.value)} placeholder="Ex : Promo Ramadan -20% sur toutes les pizzas !" /></Field>
          <Field label="Message d'accueil (petit texte hero)"><Input value={settings.welcomeMessage} onChange={e=>set('welcomeMessage', e.target.value)} placeholder="Menu en ligne — Commande rapide" /></Field>
          <Field label="Texte À propos / Notre histoire"><TextArea value={settings.aboutText} onChange={e=>set('aboutText', e.target.value)} rows={4} /></Field>
          <Field label="Texte pied de page (optionnel)"><Input value={settings.footerText} onChange={e=>set('footerText', e.target.value)} /></Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <Btn onClick={save} disabled={saving} className="h-12 px-6"><Save className="h-4 w-4" /> {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}</Btn>
      </div>
    </div>
  );
}

