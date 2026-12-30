// Base de datos (SQLite integrado en Node 24). Un solo archivo: DATA_DIR/ritmo.db
'use strict';
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const FILE = path.join(DATA_DIR, 'ritmo.db');

const db = new DatabaseSync(FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    pass TEXT NOT NULL,
    created TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created TEXT NOT NULL,
    seen TEXT NOT NULL
  );
  -- Cada cambio que hacen en la app es una "operación". El estado se arma repasándolas en orden.
  CREATE TABLE IF NOT EXISTS ops (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    id TEXT NOT NULL UNIQUE,
    t TEXT NOT NULL,
    d TEXT NOT NULL,
    u TEXT NOT NULL,
    ts TEXT NOT NULL,
    at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
`);
// role: 'owner' (dueño, administra usuarios) · 'support' (no sale en la lista ni cuenta) · 'user'
if (!db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'role')) db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");

const now = () => new Date().toISOString();
const getMeta = (k) => { const r = db.prepare('SELECT v FROM meta WHERE k = ?').get(k); return r ? r.v : null; };
const setMeta = (k, v) => db.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').run(k, String(v));
if (!getMeta('epoch')) setMeta('epoch', crypto.randomBytes(6).toString('hex'));

// ---------- Contraseñas (scrypt) ----------
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 32, { N: 16384, r: 8, p: 1 });
  return `s1$${salt.toString('base64')}$${key.toString('base64')}`;
}
function checkPassword(pw, stored) {
  const [v, s, k] = String(stored).split('$');
  if (v !== 's1') return false;
  const key = crypto.scryptSync(pw, Buffer.from(s, 'base64'), 32, { N: 16384, r: 8, p: 1 });
  const want = Buffer.from(k, 'base64');
  return want.length === key.length && crypto.timingSafeEqual(want, key);
}
const DUMMY = hashPassword(crypto.randomBytes(8).toString('hex'));

const users = {
  byName: (username) => db.prepare('SELECT * FROM users WHERE username = ?').get(String(username).toLowerCase().trim()),
  list: () => db.prepare('SELECT id, username, name, role, created FROM users ORDER BY id').all(),
  setRole: (username, role) => db.prepare('UPDATE users SET role = ? WHERE username = ?').run(role, username.toLowerCase().trim()).changes > 0,
  add(username, name, pw) {
    db.prepare('INSERT INTO users (username, name, pass, created) VALUES (?, ?, ?, ?)').run(username.toLowerCase().trim(), name.trim(), hashPassword(pw), now());
  },
  setPassword(username, pw) {
    const r = db.prepare('UPDATE users SET pass = ? WHERE username = ?').run(hashPassword(pw), username.toLowerCase().trim());
    if (r.changes) db.prepare('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE username = ?)').run(username.toLowerCase().trim());
    return r.changes > 0;
  },
  // quien cambia su propia contraseña se queda dentro; sus otros celulares salen
  changeOwnPassword(id, pw, keepHash) {
    db.prepare('UPDATE users SET pass = ? WHERE id = ?').run(hashPassword(pw), id);
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND hash <> ?').run(id, keepHash);
  },
  remove: (username) => db.prepare('DELETE FROM users WHERE username = ?').run(username.toLowerCase().trim()).changes > 0,
  // Siempre corre scrypt (aunque el usuario no exista) para no revelar qué usuarios existen
  verify(username, pw) {
    const u = users.byName(username);
    const ok = checkPassword(String(pw), u ? u.pass : DUMMY);
    return ok && u ? u : null;
  }
};

// ---------- Sesiones ----------
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const sessions = {
  create(userId) {
    const token = crypto.randomBytes(32).toString('base64url');
    db.prepare('INSERT INTO sessions (hash, user_id, created, seen) VALUES (?, ?, ?, ?)').run(sha(token), userId, now(), now());
    return token;
  },
  user(token) {
    if (!token) return null;
    const r = db.prepare('SELECT u.id, u.username, u.name, u.role, s.seen FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ?').get(sha(token));
    if (!r) return null;
    if (Date.now() - Date.parse(r.seen) > 3600e3) db.prepare('UPDATE sessions SET seen = ? WHERE hash = ?').run(now(), sha(token));
    return { id: r.id, username: r.username, name: r.name, role: r.role, hash: sha(token) };
  },
  destroy: (token) => token && db.prepare('DELETE FROM sessions WHERE hash = ?').run(sha(token)),
  // las que no se usan en 1 año se borran
  prune: () => db.prepare('DELETE FROM sessions WHERE seen < ?').run(new Date(Date.now() - 365 * 86400e3).toISOString())
};

// ---------- Operaciones ----------
const insertOp = db.prepare('INSERT OR IGNORE INTO ops (id, t, d, u, ts, at) VALUES (?, ?, ?, ?, ?, ?)');
const selectOps = db.prepare('SELECT seq, id, t, d, u, ts FROM ops WHERE seq > ? ORDER BY seq LIMIT ?');
const ops = {
  add(list, userName) {
    const at = now();
    db.exec('BEGIN');
    try {
      for (const o of list) insertOp.run(o.id, o.t, JSON.stringify(o.d), userName, o.ts, at);
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  },
  since(seq, limit) {
    return selectOps.all(seq, limit).map((r) => ({ seq: r.seq, id: r.id, t: r.t, d: JSON.parse(r.d), u: r.u, ts: r.ts }));
  },
  count: () => db.prepare('SELECT COUNT(*) AS n FROM ops').get().n,
  all: () => db.prepare('SELECT seq, id, t, d, u, ts, at FROM ops ORDER BY seq').all().map((r) => ({ ...r, d: JSON.parse(r.d) })),
  // Borra todo (para pasar de datos de ejemplo a datos reales). Cambia la "época" para que los celulares se enteren.
  reset() {
    db.exec('BEGIN');
    try {
      db.exec('DELETE FROM ops');
      setMeta('epoch', crypto.randomBytes(6).toString('hex'));
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
};

// ---------- Respaldos: copia diaria de la base, se guardan 14 días ----------
function backup() {
  const dir = path.join(DATA_DIR, 'respaldos');
  fs.mkdirSync(dir, { recursive: true });
  const name = `ritmo-${new Date().toLocaleDateString('sv-SE')}.db`;
  const target = path.join(dir, name);
  if (fs.existsSync(target)) fs.unlinkSync(target);
  db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
  const old = fs.readdirSync(dir).filter((f) => /^ritmo-\d{4}-\d\d-\d\d\.db$/.test(f)).sort().slice(0, -14);
  old.forEach((f) => fs.unlinkSync(path.join(dir, f)));
  return name;
}

module.exports = { db, DATA_DIR, users, sessions, ops, backup, getMeta, setMeta };
