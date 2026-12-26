// Utilidades: fechas, dinero, texto.
const U = (() => {
  const pad = (n) => String(n).padStart(2, '0');

  // ---------- Fechas (claves 'AAAA-MM-DD' en hora local) ----------
  const key = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const toDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return key(d); };
  const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
  const weekStart = (k) => { const d = toDate(k); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return key(d); }; // lunes
  const monthStart = (k) => k.slice(0, 8) + '01';
  const monthEnd = (k) => { const d = toDate(monthStart(k)); d.setMonth(d.getMonth() + 1); d.setDate(0); return key(d); };
  const addMonths = (k, n) => { const d = toDate(monthStart(k)); d.setMonth(d.getMonth() + n); return key(d); };
  const time = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const dmy = (k) => { const [y, m, d] = k.split('-'); return `${d}/${m}/${y}`; };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fmt = (k, opts) => toDate(k).toLocaleDateString('es-MX', opts);
  const longDate = (k) => cap(fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }));
  const shortDate = (k) => fmt(k, { day: 'numeric', month: 'short' }).replace('.', '');
  const monthName = (k) => cap(fmt(k, { month: 'long', year: 'numeric' }));
  const weekdayShort = (k) => cap(fmt(k, { weekday: 'short' }).replace('.', ''));

  function ago(k, today = key()) {
    const n = diffDays(k, today);
    if (n <= 0) return 'hoy';
    if (n === 1) return 'ayer';
    if (n < 7) return `hace ${n} días`;
    if (n < 14) return 'hace 1 semana';
    if (n < 31) return `hace ${Math.floor(n / 7)} semanas`;
    return `desde el ${shortDate(k)}`;
  }

  // ---------- Dinero ----------
  const nf0 = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });
  const money = (n) => (Math.round(n) === n ? nf0 : nf2).format(n).replace('MXN', '').trim();
  const moneyShort = (n) => (n >= 1000 ? '$' + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + 'k' : '$' + Math.round(n));

  // ---------- Texto ----------
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e']);
  // "maría de los ángeles" → "María de los Ángeles"
  const cleanName = (s) => String(s || '').replace(/\s+/g, ' ').trim().split(' ')
    .map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
  const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const AVATAR = ['#f472b6', '#c084fc', '#fb923c', '#38bdf8', '#34d399', '#f87171', '#a78bfa', '#facc15', '#2dd4bf', '#fb7185'];
  const avatarColor = (name, skip = 0) => { let h = 0; for (const c of norm(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return AVATAR[(h + skip) % AVATAR.length]; };
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  return { pad, key, toDate, addDays, diffDays, weekStart, monthStart, monthEnd, addMonths, time, dmy, longDate, shortDate, monthName, weekdayShort, ago, cap, money, moneyShort, norm, esc, cleanName, initials, avatarColor, plural };
})();
