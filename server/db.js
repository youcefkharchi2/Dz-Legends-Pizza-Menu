import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.resolve('data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'menu.db');

export function getDataDir() { return DATA_DIR; }
export function getUploadsDir() { return UPLOADS_DIR; }
export function getDbPath() { return DB_PATH; }

export function ensureDataDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

let db;
export function getDb() {
  if (!db) throw new Error('Database not initialized');
  return db;
}

function nowIso() { return new Date().toISOString(); }

export function uid(prefix = '') {
  return prefix + crypto.randomBytes(8).toString('hex');
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('scrypt:')) return false;
  const [, salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const hashBuf = Buffer.from(hash, 'hex');
  if (hashBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(hashBuf, derived);
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

function parseJson(value, fallback) {
  if (value == null) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

const DEFAULT_OPENING_HOURS = [
  { day: 6, label: 'Samedi', open: '11:00', close: '23:00' },
  { day: 0, label: 'Dimanche', open: '11:00', close: '23:00' },
  { day: 1, label: 'Lundi', open: '11:00', close: '23:00' },
  { day: 2, label: 'Mardi', open: '11:00', close: '23:00' },
  { day: 3, label: 'Mercredi', open: '11:00', close: '23:00' },
  { day: 4, label: 'Jeudi', open: '11:00', close: '23:30' },
  { day: 5, label: 'Vendredi', open: '14:00', close: '23:30' },
];

const DEFAULT_SETTINGS = {
  storeName: 'DZ LEGENDS PIZZA',
  shortName: 'DZ LEGENDS',
  tagline: 'La pizza, version légende',
  description: 'Pizzas généreuses, pâte travaillée avec soin et ingrédients choisis. Commandez en un clic et savourez.',
  logo: '/images/dz-logo.jpg',
  currency: 'DA',
  whatsappNumber: '213555000000',
  phoneDisplay: '+213 555 00 00 00',
  phoneHref: '+213555000000',
  contactNumber2: '',
  email: 'contact@example.com',
  address: 'Adresse du restaurant à compléter, Algérie',
  cityWilaya: '',
  mapsUrl: 'https://www.google.com/maps',
  lat: '',
  lng: '',
  instagramUrl: 'https://www.instagram.com/',
  facebookUrl: 'https://www.facebook.com/',
  tiktokUrl: '',
  timezone: 'Africa/Algiers',
  openingHours: DEFAULT_OPENING_HOURS,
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

const SEED_CATEGORIES = [
  { id: 'pizzas', name: 'Pizzas', description: 'Nos classiques, pâte maison et sauce tomate signature.', image: '', sort_order: 1, visible: 1 },
  { id: 'pizzas-speciales', name: 'Pizzas Spéciales', description: 'Les créations de la maison pour les vrais amateurs.', image: '', sort_order: 2, visible: 1 },
  { id: 'sandwichs', name: 'Sandwichs', description: 'Sandwichs bien garnis, préparés à la commande.', image: '', sort_order: 3, visible: 1 },
  { id: 'tacos', name: 'Tacos', description: 'Tacos généreux et sauces maison.', image: '', sort_order: 4, visible: 1 },
  { id: 'burgers', name: 'Burgers', description: 'Steaks juteux, pains briochés et garnitures fraîches.', image: '', sort_order: 5, visible: 1 },
  { id: 'boissons', name: 'Boissons', description: 'Rafraîchissements, limonades et jus.', image: '', sort_order: 6, visible: 1 },
  { id: 'desserts', name: 'Desserts', description: 'Une fin de repas à la hauteur de la légende.', image: '', sort_order: 7, visible: 1 },
];

const PIZZA_SIZES = [
  { label: 'Petite', price: 800 },
  { label: 'Moyenne', price: 1200 },
  { label: 'Grande', price: 1500 },
  { label: 'Familiale', price: 1900 },
];
const SPECIAL_PIZZA_SIZES = [
  { label: 'Moyenne', price: 1500 },
  { label: 'Grande', price: 1900 },
  { label: 'Familiale', price: 2400 },
];

const SEED_PRODUCTS = [
  { id: 'pizza-margherita', name: 'Pizza Margherita', description: 'Sauce tomate maison, mozzarella fraîche, tomates cerises et basilic.', category_id: 'pizzas', image: '/images/products/margherita.jpg', price: null, sizes: PIZZA_SIZES, badge: 'Classique', available: 1, featured: 0, sort_order: 1 },
  { id: 'pizza-pepperoni', name: 'Pizza Pepperoni', description: 'Double pepperoni croustillant, mozzarella filante et sauce tomate maison.', category_id: 'pizzas', image: '/images/products/pepperoni.jpg', price: null, sizes: PIZZA_SIZES, badge: 'Best-seller', available: 1, featured: 1, sort_order: 2 },
  { id: 'pizza-vegetarienne', name: 'Pizza Végétarienne', description: 'Poivrons, olives noires, oignons rouges, champignons et origan.', category_id: 'pizzas', image: '/images/products/vegetarienne.jpg', price: null, sizes: PIZZA_SIZES, badge: 'Végétarien', available: 1, featured: 0, sort_order: 3 },
  { id: 'pizza-jambon-fromage', name: 'Pizza Jambon Fromage', description: 'Jambon de dinde, double mozzarella, emmental et crème légère.', category_id: 'pizzas', image: '/images/products/jambon-fromage.jpg', price: null, sizes: PIZZA_SIZES, badge: '', available: 1, featured: 0, sort_order: 4 },
  { id: 'special-dz-legend', name: 'Pizza DZ Legend', description: 'La signature de la maison : pepperoni, poivrons verts, olives noires et mozzarella fondante.', category_id: 'pizzas-speciales', image: '/images/products/dz-legend.jpg', price: null, sizes: SPECIAL_PIZZA_SIZES, badge: 'Signature', available: 1, featured: 1, sort_order: 1 },
  { id: 'special-royale', name: 'Pizza Royale', description: 'Viande fumée, champignons, poivrons, olives et double fromage gratiné.', category_id: 'pizzas-speciales', image: '/images/products/royale.jpg', price: null, sizes: SPECIAL_PIZZA_SIZES, badge: '', available: 1, featured: 0, sort_order: 2 },
  { id: 'special-poulet-bbq', name: 'Pizza Poulet BBQ', description: 'Poulet mariné façon BBQ, oignons caramélisés, sauce BBQ et cheddar.', category_id: 'pizzas-speciales', image: '/images/products/poulet-bbq.jpg', price: null, sizes: SPECIAL_PIZZA_SIZES, badge: '', available: 1, featured: 0, sort_order: 3 },
  { id: 'sandwich-poulet', name: 'Sandwich Poulet Grillé', description: 'Poulet grillé, crudités fraîches, fromage fondu et sauce maison.', category_id: 'sandwichs', image: '/images/products/sandwich-poulet.jpg', price: 500, sizes: [], badge: '', available: 1, featured: 0, sort_order: 1 },
  { id: 'sandwich-jambon', name: 'Sandwich Jambon Fromage', description: 'Jambon, emmental fondu, tomate et une touche de beurre.', category_id: 'sandwichs', image: '/images/products/sandwich-jambon.jpg', price: 450, sizes: [], badge: '', available: 1, featured: 0, sort_order: 2 },
  { id: 'sandwich-club', name: 'Club Sandwich', description: 'Triple étage : poulet, bacon croustillant, œuf, salade et tomate.', category_id: 'sandwichs', image: '/images/products/club-sandwich.jpg', price: 800, sizes: [], badge: 'Gourmand', available: 1, featured: 0, sort_order: 3 },
  { id: 'tacos-viande', name: 'Tacos Viande Hachée', description: 'Viande hachée épicée, fromage fondu, frites et sauces au choix.', category_id: 'tacos', image: '/images/products/tacos-viande.jpg', price: null, sizes: [{ label: 'Simple', price: 600 }, { label: 'Double', price: 900 }], badge: '', available: 1, featured: 0, sort_order: 1 },
  { id: 'tacos-poulet', name: 'Tacos Poulet Grillé', description: 'Poulet grillé mariné, poivrons, salade croquante et sauce fromagère.', category_id: 'tacos', image: '/images/products/tacos-poulet.jpg', price: null, sizes: [{ label: 'Simple', price: 600 }, { label: 'Double', price: 900 }], badge: '', available: 1, featured: 0, sort_order: 2 },
  { id: 'burger-dz', name: 'DZ Burger', description: 'Steak haché, cheddar, oignons caramélisés et sauce DZ maison.', category_id: 'burgers', image: '/images/products/burger-dz.jpg', price: null, sizes: [{ label: 'Simple', price: 700 }, { label: 'Double', price: 1000 }], badge: 'Signature', available: 1, featured: 1, sort_order: 1 },
  { id: 'burger-cheese', name: 'Cheese Burger', description: 'Steak juteux, cheddar fondu, salade, tomate et sauce burger.', category_id: 'burgers', image: '/images/products/burger-cheese.jpg', price: 800, sizes: [], badge: '', available: 1, featured: 0, sort_order: 2 },
  { id: 'burger-double', name: 'Double Burger Bacon', description: 'Deux steaks, bacon croustillant, double fromage et oignons frais.', category_id: 'burgers', image: '/images/products/burger-double.jpg', price: 1100, sizes: [], badge: '', available: 1, featured: 0, sort_order: 3 },
  { id: 'drink-canette', name: 'Canette Soda', description: 'Soda au choix selon disponibilité, bien frais.', category_id: 'boissons', image: '/images/products/canette.jpg', price: 150, sizes: [], badge: '', available: 1, featured: 0, sort_order: 1 },
  { id: 'drink-limonade', name: 'Limonade Menthe', description: 'Citron pressé, menthe fraîche et glace pilée.', category_id: 'boissons', image: '/images/products/limonade.jpg', price: null, sizes: [{ label: '30 cl', price: 250 }, { label: '50 cl', price: 400 }], badge: '', available: 1, featured: 0, sort_order: 2 },
  { id: 'drink-jus-orange', name: "Jus d'Orange Frais", description: 'Orange pressée à la minute.', category_id: 'boissons', image: '/images/products/jus-orange.jpg', price: null, sizes: [{ label: '30 cl', price: 300 }, { label: '50 cl', price: 450 }], badge: '', available: 1, featured: 0, sort_order: 3 },
  { id: 'dessert-fondant', name: 'Fondant au Chocolat', description: 'Cœur coulant au chocolat noir, servi tiède.', category_id: 'desserts', image: '/images/products/dessert-fondant.jpg', price: 500, sizes: [], badge: 'Gourmand', available: 1, featured: 0, sort_order: 1 },
  { id: 'dessert-coupe-glacee', name: 'Coupe Glacée Chocolat', description: 'Glace au chocolat, fruits rouges frais et sauce chocolat.', category_id: 'desserts', image: '/images/products/dessert-glace.jpg', price: 600, sizes: [], badge: '', available: 1, featured: 0, sort_order: 2 },
  { id: 'dessert-gateau', name: 'Gâteau au Chocolat', description: 'Gâteau moelleux au chocolat et ganache onctueuse.', category_id: 'desserts', image: '/images/products/dessert-gateau.jpg', price: 450, sizes: [], badge: '', available: 1, featured: 0, sort_order: 3 },
];

function migrate(database) {
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      visible INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price REAL,
      sizes_json TEXT NOT NULL DEFAULT '[]',
      image TEXT NOT NULL DEFAULT '',
      category_id TEXT NOT NULL,
      available INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      badge TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);
  try { database.exec(`ALTER TABLE products ADD COLUMN active INTEGER NOT NULL DEFAULT 1`); } catch { /* exists */ }
}

function seedIfNeeded(database) {
  const catCount = database.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  if (catCount === 0) {
    const insertCat = database.prepare('INSERT INTO categories (id,name,description,image,sort_order,visible) VALUES (?,?,?,?,?,?)');
    for (const c of SEED_CATEGORIES) insertCat.run(c.id, c.name, c.description, c.image, c.sort_order, c.visible);
  }
  const prodCount = database.prepare('SELECT COUNT(*) as c FROM products').get().c;
  if (prodCount === 0) {
    const insertProd = database.prepare(`INSERT INTO products (id,name,description,price,sizes_json,image,category_id,available,featured,active,badge,sort_order,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const p of SEED_PRODUCTS) {
      insertProd.run(p.id, p.name, p.description, p.price, JSON.stringify(p.sizes || []), p.image, p.category_id, p.available ? 1 : 0, p.featured ? 1 : 0, p.active === false ? 0 : 1, p.badge || '', p.sort_order, nowIso());
    }
  }
  const settingsCount = database.prepare('SELECT COUNT(*) as c FROM settings').get().c;
  if (settingsCount === 0) {
    const insert = database.prepare('INSERT INTO settings (key,value) VALUES (?,?)');
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) insert.run(k, JSON.stringify(v));
  }
}

function seedAdminIfNeeded(database) {
  const count = database.prepare('SELECT COUNT(*) as c FROM admin_users').get().c;
  if (count > 0) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@dzlegends.dz').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin123!';
  const id = uid('usr_');
  database.prepare('INSERT INTO admin_users (id,email,password_hash,created_at) VALUES (?,?,?,?)')
    .run(id, email, hashPassword(password), nowIso());
  console.log(`[admin] Default admin created: ${email} (change the password after first login).`);
}

export function initDb() {
  ensureDataDirs();
  db = new DatabaseSync(DB_PATH);
  migrate(db);
  seedIfNeeded(db);
  seedAdminIfNeeded(db);
  // clean expired sessions occasionally
  try { db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(nowIso()); } catch { /* ignore */ }
  return db;
}

export function getSettings() {
  const rows = getDb().prepare('SELECT key, value FROM settings').all();
  const out = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    out[row.key] = parseJson(row.value, out[row.key]);
  }
  return out;
}

export function updateSettings(patch) {
  const database = getDb();
  const upsert = database.prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
  const allowed = new Set(Object.keys(DEFAULT_SETTINGS));
  for (const [k, v] of Object.entries(patch)) {
    if (!allowed.has(k)) continue;
    upsert.run(k, JSON.stringify(v));
  }
  return getSettings();
}

function mapCategory(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    image: row.image || '',
    sortOrder: row.sort_order ?? 0,
    visible: !!row.visible,
  };
}

function mapProduct(row) {
  const sizes = parseJson(row.sizes_json, []);
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    price: row.price == null ? null : Number(row.price),
    sizes: Array.isArray(sizes) ? sizes : [],
    image: row.image || '',
    category: row.category_id,
    available: !!row.available,
    featured: !!row.featured,
    active: row.active === undefined ? true : !!row.active,
    badge: row.badge || '',
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at,
  };
}

export function listCategories() {
  return getDb().prepare('SELECT * FROM categories ORDER BY sort_order ASC, name ASC').all().map(mapCategory);
}

export function listProducts() {
  return getDb().prepare('SELECT * FROM products ORDER BY sort_order ASC, created_at ASC').all().map(mapProduct);
}

export function getPublicMenu() {
  const settings = getSettings();
  const categories = listCategories().filter(c => c.visible);
  const visibleCatIds = new Set(categories.map(c => c.id));
  const products = listProducts().filter(p => visibleCatIds.has(p.category) && p.active !== false);
  return { settings, categories, products };
}

export function getCategory(id) {
  const row = getDb().prepare('SELECT * FROM categories WHERE id=?').get(id);
  return row ? mapCategory(row) : null;
}

export function createCategory(data) {
  const database = getDb();
  const id = data.id && /^[a-z0-9-]+$/.test(data.id) ? data.id : slugify(data.name || 'categorie');
  const uniqueId = ensureUniqueCategoryId(id);
  const maxOrder = database.prepare('SELECT COALESCE(MAX(sort_order),0) as m FROM categories').get().m;
  database.prepare('INSERT INTO categories (id,name,description,image,sort_order,visible) VALUES (?,?,?,?,?,?)')
    .run(uniqueId, data.name || 'Nouvelle catégorie', data.description || '', data.image || '', Number.isFinite(data.sortOrder) ? data.sortOrder : maxOrder + 1, data.visible === false ? 0 : 1);
  return getCategory(uniqueId);
}

export function updateCategory(id, data) {
  const existing = getCategory(id);
  if (!existing) return null;
  const next = {
    name: data.name ?? existing.name,
    description: data.description ?? existing.description,
    image: data.image ?? existing.image,
    sort_order: data.sortOrder ?? existing.sortOrder,
    visible: data.visible ?? existing.visible,
  };
  getDb().prepare('UPDATE categories SET name=?, description=?, image=?, sort_order=?, visible=? WHERE id=?')
    .run(next.name, next.description, next.image, Number(next.sort_order) || 0, next.visible ? 1 : 0, id);
  return getCategory(id);
}

export function deleteCategory(id) {
  const database = getDb();
  const productCount = database.prepare('SELECT COUNT(*) as c FROM products WHERE category_id=?').get(id).c;
  if (productCount > 0) {
    // move safety: don't delete category with products unless forced? We'll require empty or reassign.
    const err = new Error('CATEGORY_NOT_EMPTY');
    err.code = 'CATEGORY_NOT_EMPTY';
    err.count = productCount;
    throw err;
  }
  const info = database.prepare('DELETE FROM categories WHERE id=?').run(id);
  return info.changes > 0;
}

export function reorderCategories(orderedIds) {
  const database = getDb();
  const stmt = database.prepare('UPDATE categories SET sort_order=? WHERE id=?');
  orderedIds.forEach((id, idx) => stmt.run(idx + 1, id));
}

export function getProduct(id) {
  const row = getDb().prepare('SELECT * FROM products WHERE id=?').get(id);
  return row ? mapProduct(row) : null;
}

export function createProduct(data) {
  const database = getDb();
  const id = data.id && /^[a-z0-9-]+$/.test(data.id) ? data.id : slugify(data.name || 'produit');
  const uniqueId = ensureUniqueProductId(id);
  const maxOrder = database.prepare('SELECT COALESCE(MAX(sort_order),0) as m FROM products WHERE category_id=?').get(data.category || '').m;
  const sizes = normalizeSizes(data.sizes);
  const price = normalizePrice(data.price);
  database.prepare(`INSERT INTO products (id,name,description,price,sizes_json,image,category_id,available,featured,active,badge,sort_order,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(uniqueId, data.name || 'Nouveau produit', data.description || '', sizes.length ? null : price, JSON.stringify(sizes), data.image || '', data.category, data.available === false ? 0 : 1, data.featured ? 1 : 0, data.active === false ? 0 : 1, data.badge || '', Number.isFinite(data.sortOrder) ? data.sortOrder : maxOrder + 1, nowIso());
  return getProduct(uniqueId);
}

export function updateProduct(id, data) {
  const existing = getProduct(id);
  if (!existing) return null;
  const sizes = data.sizes !== undefined ? normalizeSizes(data.sizes) : existing.sizes;
  let price = data.price !== undefined ? normalizePrice(data.price) : existing.price;
  if (sizes.length > 0) price = null;
  const next = {
    name: data.name ?? existing.name,
    description: data.description ?? existing.description,
    price,
    sizes_json: JSON.stringify(sizes),
    image: data.image ?? existing.image,
    category_id: data.category ?? existing.category,
    available: data.available ?? existing.available,
    featured: data.featured ?? existing.featured,
    active: data.active ?? existing.active,
    badge: data.badge ?? existing.badge,
    sort_order: data.sortOrder ?? existing.sortOrder,
  };
  // validate category exists
  const cat = getDb().prepare('SELECT id FROM categories WHERE id=?').get(next.category_id);
  if (!cat) throw Object.assign(new Error('INVALID_CATEGORY'), { code: 'INVALID_CATEGORY' });
  getDb().prepare(`UPDATE products SET name=?,description=?,price=?,sizes_json=?,image=?,category_id=?,available=?,featured=?,active=?,badge=?,sort_order=? WHERE id=?`)
    .run(next.name, next.description, next.price, next.sizes_json, next.image, next.category_id, next.available ? 1 : 0, next.featured ? 1 : 0, next.active ? 1 : 0, next.badge || '', Number(next.sort_order) || 0, id);
  return getProduct(id);
}

export function deleteProduct(id) {
  const info = getDb().prepare('DELETE FROM products WHERE id=?').run(id);
  return info.changes > 0;
}

export function reorderProducts(categoryId, orderedIds) {
  const database = getDb();
  const stmt = database.prepare('UPDATE products SET sort_order=? WHERE id=? AND category_id=?');
  orderedIds.forEach((id, idx) => stmt.run(idx + 1, id, categoryId));
}

function normalizeSizes(sizes) {
  if (!Array.isArray(sizes)) return [];
  return sizes
    .map(s => ({ label: String(s.label || '').trim(), price: normalizePrice(s.price) }))
    .filter(s => s.label && s.price != null && s.price >= 0);
}

function normalizePrice(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

export function slugify(text) {
  return String(text || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';
}

function ensureUniqueCategoryId(base) {
  let id = base || 'categorie';
  let i = 2;
  while (getDb().prepare('SELECT 1 FROM categories WHERE id=?').get(id)) { id = `${base}-${i++}`; }
  return id;
}
function ensureUniqueProductId(base) {
  let id = base || 'produit';
  let i = 2;
  while (getDb().prepare('SELECT 1 FROM products WHERE id=?').get(id)) { id = `${base}-${i++}`; }
  return id;
}

// Auth
export function findAdminByEmail(email) {
  return getDb().prepare('SELECT * FROM admin_users WHERE email=?').get(String(email).toLowerCase().trim());
}
export function findAdminById(id) {
  return getDb().prepare('SELECT id,email,created_at FROM admin_users WHERE id=?').get(id);
}
export function createSession(userId, ttlHours = 24 * 7) {
  const token = createSessionToken();
  const expires = new Date(Date.now() + ttlHours * 3600 * 1000).toISOString();
  getDb().prepare('INSERT INTO sessions (token,user_id,expires_at,created_at) VALUES (?,?,?,?)')
    .run(token, userId, expires, nowIso());
  return { token, expiresAt: expires };
}
export function getSession(token) {
  if (!token) return null;
  const row = getDb().prepare(`SELECT s.token, s.expires_at, s.user_id, u.email
    FROM sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.token=?`).get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    getDb().prepare('DELETE FROM sessions WHERE token=?').run(token);
    return null;
  }
  return { token: row.token, userId: row.user_id, email: row.email, expiresAt: row.expires_at };
}
export function deleteSession(token) {
  if (!token) return;
  getDb().prepare('DELETE FROM sessions WHERE token=?').run(token);
}

export function updateAdminPassword(userId, passwordHash) {
  getDb().prepare('UPDATE admin_users SET password_hash=? WHERE id=?').run(passwordHash, userId);
}

export function stats() {
  const database = getDb();
  const totalProducts = database.prepare('SELECT COUNT(*) as c FROM products').get().c;
  const totalCategories = database.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  const availableProducts = database.prepare('SELECT COUNT(*) as c FROM products WHERE available=1').get().c;
  const unavailableProducts = database.prepare('SELECT COUNT(*) as c FROM products WHERE available=0').get().c;
  return { totalProducts, totalCategories, availableProducts, unavailableProducts };
}

export { DEFAULT_SETTINGS };


