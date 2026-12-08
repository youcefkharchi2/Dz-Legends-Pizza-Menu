import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.resolve('data');
const DB_PATH = path.join(DATA_DIR, 'menu.db');

if (!fs.existsSync(DB_PATH)) {
  console.error('Database not found:', DB_PATH);
  process.exit(1);
}

const ts = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(DATA_DIR, 'backups', ts);
fs.mkdirSync(backupDir, { recursive: true });
for (const name of ['menu.db', 'menu.db-wal', 'menu.db-shm']) {
  const src = path.join(DATA_DIR, name);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(backupDir, name));
}

const db = new DatabaseSync(DB_PATH);
const before = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
const result = db.prepare('DELETE FROM products').run();
// Prevent demo reseed after intentional cleanup
db.prepare("INSERT INTO settings (key,value) VALUES ('__initial_seed_done__','true') ON CONFLICT(key) DO UPDATE SET value='true'").run();
const after = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
const cats = db.prepare('SELECT COUNT(*) as c FROM categories').get().c;
db.close();

console.log(JSON.stringify({ backupDir, before, deleted: result.changes, after, categoriesKept: cats }, null, 2));