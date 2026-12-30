// Servidor de Ritmo: sirve la app (carpeta public/) y guarda los cambios de los dueños.
// Sin dependencias: solo Node 24.  Arranque: node server/server.js
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { users, sessions, ops, backup, getMeta } = require('./db');

const PORT = +process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, '..', 'public');
const COOKIE = 'ritmo_s';
const MAX_BODY = 5 * 1024 * 1024;
const PAGE = 3000;
const MAX_USERS = 5; // sin contar la cuenta de soporte

// Tipos de operación que acepta el servidor (la app hace el resto)
const OP_TYPES = new Set([
  'settings', 'meta',
  'student.add', 'student.edit', 'student.del',
  'att.add', 'att.edit',
  'buy.add', 'pay.add',
  'inst.add', 'inst.edit', 'inst.del',
  'slot.add', 'slot.edit', 'slot.del',
  'item.add', 'item.edit', 'item.del', 'stock.add', 'sale.add',
  'exp.add', 'void', 'cat.add', 'cat.del'
]);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

const log = (...a) => console.log(new Date().toISOString(), ...a);

function send(res, status, body, headers = {}) {
  const isObj = body !== null && typeof body === 'object' && !Buffer.isBuffer(body);
  const data = isObj ? JSON.stringify(body) : body;
  res.writeHead(status, { ...SECURITY, 'Cache-Control': 'no-store', ...(isObj ? { 'Content-Type': 'application/json; charset=utf-8' } : {}), ...headers });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('too big'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch (e) { reject(Object.assign(new Error('bad json'), { status: 400 })); } });
    req.on('error', reject);
  });
}

const cookies = (req) => Object.fromEntries(String(req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((p) => p.length === 2));
const isHttps = (req) => req.headers['x-forwarded-proto'] === 'https' || !!req.socket.encrypted;
const sessionCookie = (req, token, maxAge) => `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isHttps(req) ? '; Secure' : ''}`;
const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

// Freno a quien prueba contraseñas: 8 intentos fallidos en 15 min por IP
const fails = new Map();
function tooManyFails(ip) {
  const f = fails.get(ip);
  if (!f) return false;
  if (Date.now() - f.first > 15 * 60e3) { fails.delete(ip); return false; }
  return f.n >= 8;
}
function addFail(ip) { const f = fails.get(ip); if (!f || Date.now() - f.first > 15 * 60e3) fails.set(ip, { n: 1, first: Date.now() }); else f.n++; }

function validOp(o) {
  return o && typeof o.id === 'string' && /^[\w:.-]{4,60}$/.test(o.id) && OP_TYPES.has(o.t) &&
    o.d && typeof o.d === 'object' && !Array.isArray(o.d) && JSON.stringify(o.d).length <= 8000 &&
    typeof o.ts === 'string' && o.ts.length <= 40;
}

async function api(req, res, url) {
  const p = url.pathname;
  // Toda petición que cambia algo debe venir de la app (cabecera propia + JSON): evita CSRF
  if (req.method === 'POST' && (req.headers['x-ritmo'] !== '1' || !String(req.headers['content-type'] || '').startsWith('application/json'))) {
    return send(res, 403, { error: 'forbidden' });
  }

  if (p === '/api/login' && req.method === 'POST') {
    const ip = clientIp(req);
    if (tooManyFails(ip)) return send(res, 429, { error: 'Demasiados intentos. Espera 15 minutos.' });
    const { username, password } = await readBody(req);
    const u = username && password ? users.verify(String(username), String(password)) : null;
    if (!u) { addFail(ip); log('login fallido', ip, String(username || '').slice(0, 40)); return send(res, 401, { error: 'Usuario o contraseña incorrectos' }); }
    fails.delete(ip);
    const token = sessions.create(u.id);
    log('login', u.username, ip);
    return send(res, 200, { user: { username: u.username, name: u.name, role: u.role }, epoch: getMeta('epoch') }, { 'Set-Cookie': sessionCookie(req, token, 365 * 86400) });
  }

  const token = cookies(req)[COOKIE];
  const me = sessions.user(token);
  if (!me) return send(res, 401, { error: 'auth' });

  if (p === '/api/logout' && req.method === 'POST') {
    sessions.destroy(token);
    return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
  }

  if (p === '/api/me' && req.method === 'GET') return send(res, 200, { user: { username: me.username, name: me.name, role: me.role }, epoch: getMeta('epoch') });

  // Cambiar mi propia contraseña
  if (p === '/api/password' && req.method === 'POST') {
    const ip = clientIp(req);
    if (tooManyFails(ip)) return send(res, 429, { error: 'Demasiados intentos. Espera 15 minutos.' });
    const { current, password } = await readBody(req);
    if (!users.verify(me.username, String(current || ''))) { addFail(ip); return send(res, 400, { error: 'La contraseña actual no es correcta' }); }
    if (typeof password !== 'string' || password.length < 8 || password.length > 100) return send(res, 400, { error: 'La contraseña nueva debe tener al menos 8 caracteres' });
    users.changeOwnPassword(me.id, password, me.hash);
    log('contraseña cambiada', me.username);
    return send(res, 200, { ok: true });
  }

  // Usuarios: solo el dueño (y soporte). La cuenta de soporte nunca sale ni se puede tocar desde aquí.
  if (p === '/api/users' || p === '/api/users/remove') {
    if (me.role !== 'owner' && me.role !== 'support') return send(res, 403, { error: 'Solo el dueño puede administrar usuarios' });
    const visible = () => users.list().filter((u) => u.role !== 'support').map((u) => ({ username: u.username, name: u.name, role: u.role }));
    if (p === '/api/users' && req.method === 'GET') return send(res, 200, { users: visible(), max: MAX_USERS });
    if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
    const body = await readBody(req);
    const username = String(body.username || '').toLowerCase().trim();
    if (p === '/api/users') {
      const name = String(body.name || '').trim().slice(0, 40);
      const pw = typeof body.password === 'string' ? body.password : '';
      if (visible().length >= MAX_USERS) return send(res, 400, { error: `Ya hay ${MAX_USERS} usuarios. Quita uno para agregar otro.` });
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) return send(res, 400, { error: 'Usuario: de 3 a 30 letras o números, sin espacios ni acentos' });
      if (!name) return send(res, 400, { error: 'Escribe su nombre' });
      if (pw.length < 8 || pw.length > 100) return send(res, 400, { error: 'La contraseña debe tener al menos 8 caracteres' });
      if (users.byName(username)) return send(res, 400, { error: 'Ese usuario ya existe' });
      users.add(username, name, pw);
      log('usuario agregado', username, 'por', me.username);
    } else {
      const u = users.byName(username);
      if (!u || u.role !== 'user') return send(res, 400, { error: 'Ese usuario no se puede quitar' });
      users.remove(username);
      log('usuario quitado', username, 'por', me.username);
    }
    return send(res, 200, { users: visible(), max: MAX_USERS });
  }

  // Sincronizar: el celular manda sus cambios pendientes y recibe los que le faltan
  if (p === '/api/sync' && req.method === 'POST') {
    const body = await readBody(req);
    const epoch = getMeta('epoch');
    if (body.epoch && body.epoch !== epoch) return send(res, 200, { reset: true, epoch });
    const list = Array.isArray(body.ops) ? body.ops : [];
    if (list.length > 5000) return send(res, 413, { error: 'Demasiados cambios en un envío' });
    const bad = list.find((o) => !validOp(o));
    if (bad) return send(res, 400, { error: 'Cambio inválido', id: bad && bad.id });
    if (list.length) ops.add(list, me.name);
    const since = Math.max(0, +body.since || 0);
    const out = ops.since(since, PAGE);
    return send(res, 200, { epoch, ops: out, more: out.length === PAGE });
  }

  // Borrar todo (pasar de ejemplo a datos reales). Pide escribir BORRAR.
  if (p === '/api/reset' && req.method === 'POST') {
    if (me.role !== 'owner' && me.role !== 'support') return send(res, 403, { error: 'Solo el dueño puede borrar los datos' });
    const body = await readBody(req);
    if (body.confirm !== 'BORRAR') return send(res, 400, { error: 'Falta confirmar' });
    try { backup(); } catch (e) { log('respaldo antes de borrar falló', e.message); }
    ops.reset();
    log('reset por', me.username);
    return send(res, 200, { epoch: getMeta('epoch') });
  }

  // Respaldo descargable (todo lo que se ha hecho, en JSON)
  if (p === '/api/respaldo' && req.method === 'GET') {
    const name = `OnlyDance_respaldo_${new Date().toLocaleDateString('sv-SE')}.json`;
    return send(res, 200, JSON.stringify({ app: 'ritmo', exported: new Date().toISOString(), epoch: getMeta('epoch'), ops: ops.all() }), {
      'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`
    });
  }

  return send(res, 404, { error: 'not found' });
}

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep) || path.basename(file).startsWith('_')) return send(res, 404, 'No encontrado', { 'Content-Type': 'text/plain; charset=utf-8' });
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'No encontrado', { 'Content-Type': 'text/plain; charset=utf-8' });
    const headers = {
      ...SECURITY,
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Content-Length': st.size,
      // la app se guarda en el celular con el service worker; aquí siempre se revisa si hay versión nueva
      'Cache-Control': 'no-cache'
    };
    if (req.method === 'HEAD') { res.writeHead(200, headers); return res.end(); }
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Método no permitido');
    if (url.pathname === '/salud') return send(res, 200, { ok: true, ops: ops.count() });
    serveStatic(req, res, url);
  } catch (e) {
    if (!res.headersSent) send(res, e.status || 500, { error: e.status ? e.message : 'Error del servidor' });
    if (!e.status) log('error', e.stack || e);
  }
});

server.listen(PORT, () => log(`OnlyDance escuchando en el puerto ${PORT} · ${users.list().length} usuario(s) · ${ops.count()} cambios`));

// Respaldo al arrancar y cada 24 h; limpieza de sesiones viejas
const daily = () => { try { log('respaldo', backup()); sessions.prune(); } catch (e) { log('respaldo falló', e.message); } };
setTimeout(daily, 5000);
setInterval(daily, 24 * 3600e3);

const stop = () => server.close(() => process.exit(0));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
