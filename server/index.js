import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  initDb, getDb, getSettings, updateSettings, getPublicMenu,
  listCategories, listProducts, getCategory, createCategory, updateCategory, deleteCategory, reorderCategories,
  getProduct, createProduct, updateProduct, deleteProduct, reorderProducts,
  findAdminByEmail, findAdminById, createSession, getSession, deleteSession,
  verifyPassword, hashPassword, updateAdminPassword, stats,
  getUploadsDir, getDataDir,
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

initDb();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Static uploads (persistent disk)
app.use('/uploads', express.static(getUploadsDir(), {
  maxAge: '7d',
  etag: true,
  setHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
}));

// --- helpers ---
function getToken(req) {
  const cookie = req.cookies?.admin_session;
  if (cookie) return cookie;
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return null;
}

function requireAdmin(req, res, next) {
  const token = getToken(req);
  const session = getSession(token);
  if (!session) return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentification requise.' });
  req.admin = session;
  req.sessionToken = token;
  next();
}

function cookieOptions(req) {
  const secure = IS_PROD || req.secure || (req.headers['x-forwarded-proto'] === 'https');
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 7 * 24 * 3600 * 1000,
  };
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function sanitizeString(v, max = 500) {
  return String(v ?? '').trim().slice(0, max);
}
function sanitizeOptionalString(v, max = 500) {
  const s = sanitizeString(v, max);
  return s;
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function normalizeOpeningHours(input) {
  if (!Array.isArray(input)) return null;
  const out = [];
  for (const d of input) {
    const day = Number(d.day);
    if (!Number.isInteger(day) || day < 0 || day > 6) continue;
    const label = sanitizeString(d.label, 20) || ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'][day];
    const open = d.open ? sanitizeString(d.open, 5) : null;
    const close = d.close ? sanitizeString(d.close, 5) : null;
    const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;
    out.push({
      day,
      label,
      open: open && timeRe.test(open) ? open : null,
      close: close && timeRe.test(close) ? close : null,
    });
  }
  return out.length === 7 ? out : null;
}

// --- uploads ---
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, getUploadsDir()),
  filename: (_req, file, cb) => {
    const ext = (path.extname(file.originalname || '').toLowerCase() || '.jpg').replace(/[^a-z0-9.]/g, '');
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'].includes(ext) ? ext : '.jpg';
    const name = `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${safeExt}`;
    cb(null, name);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|gif|avif)$/.test(file.mimetype);
    cb(ok ? null : new Error('INVALID_IMAGE_TYPE'), ok);
  },
});

// --- Public API ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, storage: 'sqlite', dataDir: getDataDir() });
});

app.get('/api/public/menu', (_req, res) => {
  res.json(getPublicMenu());
});

// --- Admin auth ---
app.post('/api/admin/login', asyncHandler(async (req, res) => {
  const email = sanitizeString(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Email et mot de passe requis.' });
  const user = findAdminByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Email ou mot de passe incorrect.' });
  }
  const session = createSession(user.id);
  res.cookie('admin_session', session.token, cookieOptions(req));
  res.json({ ok: true, user: { id: user.id, email: user.email } });
}));

app.post('/api/admin/logout', asyncHandler(async (req, res) => {
  const token = getToken(req);
  if (token) deleteSession(token);
  res.clearCookie('admin_session', { path: '/' });
  res.json({ ok: true });
}));

app.get('/api/admin/me', requireAdmin, (req, res) => {
  const user = findAdminById(req.admin.userId);
  res.json({ user: user ? { id: user.id, email: user.email } : null });
});

app.post('/api/admin/change-password', requireAdmin, asyncHandler(async (req, res) => {
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');
  if (newPassword.length < 8) return res.status(400).json({ error: 'WEAK_PASSWORD', message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
  const user = findAdminByEmail(req.admin.email);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Mot de passe actuel incorrect.' });
  }
  updateAdminPassword(user.id, hashPassword(newPassword));
  res.json({ ok: true });
}));

// --- Admin stats / settings ---
app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  res.json({ stats: stats(), settings: getSettings() });
});

app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  res.json({ settings: getSettings() });
});

app.put('/api/admin/settings', requireAdmin, asyncHandler(async (req, res) => {
  const body = req.body || {};
  const patch = {};
  const str = (key, max = 500) => { if (key in body) patch[key] = sanitizeString(body[key], max); };
  const bool = (key) => { if (key in body) patch[key] = !!body[key]; };
  const num = (key) => { if (key in body) { const n = Number(body[key]); patch[key] = Number.isFinite(n) && n >= 0 ? n : 0; } };

  str('storeName', 100); str('shortName', 60); str('tagline', 160); str('description', 1000);
  str('logo', 500); str('currency', 10);
  str('whatsappNumber', 30); str('phoneDisplay', 40); str('phoneHref', 40); str('contactNumber2', 40);
  str('email', 120); str('address', 300); str('cityWilaya', 120); str('mapsUrl', 1000);
  str('lat', 40); str('lng', 40);
  str('instagramUrl', 500); str('facebookUrl', 500); str('tiktokUrl', 500);
  str('timezone', 80); str('storeStatus', 20);
  bool('deliveryEnabled'); bool('pickupEnabled'); num('deliveryFee');
  str('deliveryInfo', 1000); str('deliveryAreas', 1000);
  str('announcement', 500); str('promoBanner', 1000); str('welcomeMessage', 500);
  str('aboutText', 2000); str('footerText', 500);

  if ('openingHours' in body) {
    const normalized = normalizeOpeningHours(body.openingHours);
    if (!normalized) return res.status(400).json({ error: 'INVALID_HOURS', message: 'Horaires invalides.' });
    patch.openingHours = normalized;
  }

  // basic validation
  if ('email' in patch && patch.email && !isValidEmail(patch.email)) {
    return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Email invalide.' });
  }
  if ('whatsappNumber' in patch) patch.whatsappNumber = patch.whatsappNumber.replace(/[^0-9]/g, '');
  if ('phoneHref' in patch) patch.phoneHref = patch.phoneHref.replace(/[^+0-9]/g, '');
  if ('storeStatus' in patch && !['auto','open','closed'].includes(patch.storeStatus)) patch.storeStatus = 'auto';
  if ('mapsUrl' in patch && patch.mapsUrl && !/^https?:\/\//i.test(patch.mapsUrl)) {
    // allow empty or valid http(s)
    return res.status(400).json({ error: 'INVALID_URL', message: 'Le lien Google Maps doit commencer par http:// ou https://.' });
  }

  const settings = updateSettings(patch);
  res.json({ ok: true, settings });
}));

// --- Categories ---
app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  res.json({ categories: listCategories() });
});

app.post('/api/admin/categories', requireAdmin, asyncHandler(async (req, res) => {
  const body = req.body || {};
  const name = sanitizeString(body.name, 80);
  if (!name) return res.status(400).json({ error: 'NAME_REQUIRED', message: 'Le nom de la catégorie est requis.' });
  const category = createCategory({
    name,
    description: sanitizeString(body.description, 300),
    image: sanitizeString(body.image, 500),
    sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : undefined,
    visible: body.visible !== false,
  });
  res.status(201).json({ category });
}));

app.put('/api/admin/categories/reorder', requireAdmin, asyncHandler(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
  reorderCategories(ids);
  res.json({ ok: true, categories: listCategories() });
}));

app.put('/api/admin/categories/:id', requireAdmin, asyncHandler(async (req, res) => {
  const body = req.body || {};
  const patch = {};
  if ('name' in body) {
    patch.name = sanitizeString(body.name, 80);
    if (!patch.name) return res.status(400).json({ error: 'NAME_REQUIRED', message: 'Le nom de la catégorie est requis.' });
  }
  if ('description' in body) patch.description = sanitizeString(body.description, 300);
  if ('image' in body) patch.image = sanitizeString(body.image, 500);
  if ('sortOrder' in body) patch.sortOrder = Number(body.sortOrder) || 0;
  if ('visible' in body) patch.visible = !!body.visible;
  const category = updateCategory(req.params.id, patch);
  if (!category) return res.status(404).json({ error: 'NOT_FOUND', message: 'Catégorie introuvable.' });
  res.json({ category });
}));

app.delete('/api/admin/categories/:id', requireAdmin, asyncHandler(async (req, res) => {
  try {
    const ok = deleteCategory(req.params.id);
    if (!ok) return res.status(404).json({ error: 'NOT_FOUND', message: 'Catégorie introuvable.' });
    res.json({ ok: true });
  } catch (err) {
    if (err.code === 'CATEGORY_NOT_EMPTY') {
      return res.status(409).json({ error: 'CATEGORY_NOT_EMPTY', message: `Impossible de supprimer cette catégorie : elle contient encore ${err.count} produit(s). Déplacez ou supprimez les produits d'abord.` });
    }
    throw err;
  }
}));

// --- Products ---
app.get('/api/admin/products', requireAdmin, (_req, res) => {
  res.json({ products: listProducts() });
});

function validateProductPayload(body, { partial = false } = {}) {
  const data = {};
  if (!partial || 'name' in body) {
    data.name = sanitizeString(body.name, 120);
    if (!data.name) return { error: 'Le nom du produit est requis.' };
  }
  if (!partial || 'description' in body) data.description = sanitizeString(body.description, 1000);
  if (!partial || 'category' in body) {
    data.category = sanitizeString(body.category, 80);
    if (!data.category) return { error: 'La catégorie est requise.' };
  }
  if (!partial || 'image' in body) data.image = sanitizeString(body.image, 500);
  if (!partial || 'badge' in body) data.badge = sanitizeString(body.badge, 40);
  if (!partial || 'available' in body) data.available = body.available !== false && body.available !== 'false';
  if (!partial || 'featured' in body) data.featured = body.featured === true || body.featured === 'true';
  if (!partial || 'active' in body) data.active = !(body.active === false || body.active === 'false');
  if (!partial || 'sortOrder' in body) if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder) || 0;

  const hasSizes = 'sizes' in body;
  const hasPrice = 'price' in body;
  if (!partial || hasSizes || hasPrice) {
    const sizes = Array.isArray(body.sizes) ? body.sizes : [];
    const normalizedSizes = sizes
      .map(s => ({ label: sanitizeString(s.label, 40), price: Number(s.price) }))
      .filter(s => s.label && Number.isFinite(s.price) && s.price >= 0)
      .map(s => ({ label: s.label, price: Math.round(s.price * 100) / 100 }));
    const priceRaw = body.price;
    const price = (priceRaw === '' || priceRaw === null || priceRaw === undefined) ? null : Number(priceRaw);
    if (normalizedSizes.length > 0) {
      data.sizes = normalizedSizes;
      data.price = null;
    } else {
      if (price === null || !Number.isFinite(price) || price < 0) {
        if (!partial) return { error: 'Indiquez un prix ou au moins une taille avec un prix valide.' };
        // partial update: allow price/sizes omission
        if (hasSizes) data.sizes = [];
        if (hasPrice) {
          if (priceRaw === '' || priceRaw === null) data.price = null;
          else if (Number.isFinite(price) && price >= 0) data.price = Math.round(price * 100) / 100;
          else return { error: 'Prix invalide.' };
        }
      } else {
        data.price = Math.round(price * 100) / 100;
        data.sizes = [];
      }
    }
  }
  return { data };
}

app.post('/api/admin/products', requireAdmin, asyncHandler(async (req, res) => {
  const { data, error } = validateProductPayload(req.body || {}, { partial: false });
  if (error) return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
  try {
    const product = createProduct(data);
    res.status(201).json({ product });
  } catch (err) {
    if (err.code === 'INVALID_CATEGORY') return res.status(400).json({ error: 'INVALID_CATEGORY', message: 'Catégorie invalide.' });
    throw err;
  }
}));

app.put('/api/admin/products/reorder', requireAdmin, asyncHandler(async (req, res) => {
  const categoryId = sanitizeString(req.body?.categoryId, 80);
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
  if (!categoryId) return res.status(400).json({ error: 'CATEGORY_REQUIRED', message: 'Catégorie requise.' });
  reorderProducts(categoryId, ids);
  res.json({ ok: true });
}));

app.put('/api/admin/products/:id', requireAdmin, asyncHandler(async (req, res) => {
  const { data, error } = validateProductPayload(req.body || {}, { partial: true });
  if (error) return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
  try {
    const product = updateProduct(req.params.id, data);
    if (!product) return res.status(404).json({ error: 'NOT_FOUND', message: 'Produit introuvable.' });
    res.json({ product });
  } catch (err) {
    if (err.code === 'INVALID_CATEGORY') return res.status(400).json({ error: 'INVALID_CATEGORY', message: 'Catégorie invalide.' });
    throw err;
  }
}));

app.delete('/api/admin/products/:id', requireAdmin, asyncHandler(async (req, res) => {
  const ok = deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ error: 'NOT_FOUND', message: 'Produit introuvable.' });
  res.json({ ok: true });
}));

// --- Upload ---
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.message === 'INVALID_IMAGE_TYPE') {
        return res.status(400).json({ error: 'INVALID_IMAGE_TYPE', message: 'Format d’image non supporté. Utilisez JPG, PNG, WEBP, GIF ou AVIF.' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'FILE_TOO_LARGE', message: 'Image trop volumineuse (max 5 Mo).' });
      }
      return res.status(400).json({ error: 'UPLOAD_ERROR', message: 'Échec de l’upload.' });
    }
    if (!req.file) return res.status(400).json({ error: 'NO_FILE', message: 'Aucun fichier reçu.' });
    const url = `/uploads/${req.file.filename}`;
    res.status(201).json({ ok: true, url, filename: req.file.filename });
  });
});

// --- Static frontend + SPA fallback ---
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, {
    index: false,
    maxAge: IS_PROD ? '1h' : 0,
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    },
  }));
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
  const indexPath = path.join(DIST, 'index.html');
  if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
  return res.status(503).send('Frontend not built. Run npm run build first.');
});

// --- Error handler ---
app.use((err, _req, res, _next) => {
  console.error(err);
  if (res.headersSent) return;
  res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Erreur serveur.' });
});

app.listen(PORT, () => {
  console.log(`DZ Legends server running on http://localhost:${PORT}`);
  console.log(`Data dir: ${getDataDir()}`);
});


