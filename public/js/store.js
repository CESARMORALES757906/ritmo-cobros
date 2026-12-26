// Datos de la app.
// Cada cambio es una "operación" {id, t (tipo), d (datos), u (quién), ts (cuándo)}.
// El estado se arma repasando las operaciones en orden: primero las que ya confirmó el servidor (base)
// y encima las que todavía no se suben (pendientes). Así la app funciona igual con o sin internet.
const Store = (() => {
  const SETTINGS = { priceClass: 30, pricePack: 130, packClasses: 5, archiveDays: 30, lowStock: 3 };
  const CATS = ['Blusas', 'Tops', 'Playeras', 'Mayones', 'Shorts', 'Faldas', 'Conjuntos', 'Sudaderas', 'Chamarras', 'Calcetas', 'Tenis', 'Accesorios'];
  const bday = (v) => (/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) ? v : '');
  const money2 = (v) => Math.round(v * 100) / 100;
  const blank = () => ({
    cats: CATS.slice(), // categorías de ropa
    lastNum: 0,         // último número de alumna dado (no se repite aunque borren)
    settings: { ...SETTINGS },
    meta: { demo: false },
    students: [],   // { id, name, created, bday 'MM-DD' }
    atts: [],       // asistencias { id, sid, date, time, slot, iid, units, price, by, n }
    buys: [],       // saldo comprado { id, sid, date, time, kind: 'clase'|'semana', classes, amount, method, cover: [attId], by, n }
    pays: [],       // pagos de deuda { id, sid, date, time, amount, items: [attId|saleId], parts: [{ cat, amount }], by, n }
    insts: [],      // instructores { id, name, active }
    slots: [],      // horario { id, day (0=dom..6=sáb), start 'HH:MM', end 'HH:MM', iid }
    items: [],      // inventario { id, cat: 'bebidas'|'productos', name, price, active }
    stock: [],      // entradas de mercancía { id, item, qty, date, time, by }
    sales: [],      // ventas { id, item, sid, paid, cat, name, qty, price, amount, date, time, by }
    exps: [],       // gastos { id, date, concept, amount, by }
    n: 0            // contador para saber el orden de las cosas
  });
  const LISTS = ['atts', 'buys', 'pays', 'stock', 'sales', 'exps'];

  // ---------- Aplicar una operación al estado ----------
  const find = (arr, id) => arr.find((x) => x.id === id);
  const str = (v, max = 80) => String(v == null ? '' : v).slice(0, max);
  const num = (v) => (Number.isFinite(+v) ? +v : 0);

  function apply(st, op) {
    const d = op.d || {}, by = op.u || '';
    st.n++;
    switch (op.t) {
      case 'settings': for (const k of Object.keys(SETTINGS)) if (d[k] !== undefined && num(d[k]) > 0) st.settings[k] = num(d[k]); break;
      case 'meta': if (d.demo !== undefined) st.meta.demo = !!d.demo; break;
      case 'student.add': if (!find(st.students, d.id)) st.students.push({ id: d.id, name: str(d.name), created: str(d.date, 10), bday: bday(d.bday), num: ++st.lastNum }); break;
      case 'student.edit': { const s = find(st.students, d.id); if (s) { if (d.name) s.name = str(d.name); if (d.bday !== undefined) s.bday = bday(d.bday); } break; }
      case 'cat.add': { const c = str(d.name, 30).trim(); if (c && !st.cats.some((x) => U.norm(x) === U.norm(c))) st.cats.push(c); break; }
      case 'cat.del': st.cats = st.cats.filter((x) => x !== d.name); break;
      case 'student.del':
        st.students = st.students.filter((s) => s.id !== d.id);
        st.atts = st.atts.filter((x) => x.sid !== d.id);
        st.buys = st.buys.filter((x) => x.sid !== d.id);
        st.pays = st.pays.filter((x) => x.sid !== d.id);
        break;
      case 'att.add':
        if (!find(st.atts, d.id)) st.atts.push({ id: d.id, sid: d.sid, date: str(d.date, 10), time: str(d.time, 5), slot: d.slot || null, iid: d.iid || null, units: Math.max(1, num(d.units) || 1), price: num(d.price), by, n: st.n });
        break;
      case 'att.edit': { const a = find(st.atts, d.id); if (a) { if ('slot' in d) a.slot = d.slot || null; if ('iid' in d) a.iid = d.iid || null; } break; }
      case 'buy.add':
        if (!find(st.buys, d.id)) st.buys.push({ id: d.id, sid: d.sid, date: str(d.date, 10), time: str(d.time, 5), kind: d.kind === 'semana' ? 'semana' : 'clase', classes: Math.max(0, num(d.classes)), amount: num(d.amount), method: d.method === 'transferencia' ? 'transferencia' : 'efectivo', cover: Array.isArray(d.cover) ? d.cover : [], by, n: st.n });
        break;
      case 'pay.add':
        if (!find(st.pays, d.id)) st.pays.push({ id: d.id, sid: d.sid, date: str(d.date, 10), time: str(d.time, 5), amount: num(d.amount), items: [...(Array.isArray(d.atts) ? d.atts : []), ...(Array.isArray(d.items) ? d.items : [])], parts: Array.isArray(d.parts) ? d.parts.map((p) => ({ cat: ['bebidas', 'productos'].includes(p.cat) ? p.cat : 'clases', amount: num(p.amount) })) : [{ cat: 'clases', amount: num(d.amount) }], by, abono: !!d.abono, n: st.n });
        break;
      case 'inst.add': if (!find(st.insts, d.id)) st.insts.push({ id: d.id, name: str(d.name), active: true }); break;
      case 'inst.edit': { const i = find(st.insts, d.id); if (i) { if (d.name) i.name = str(d.name); if ('active' in d) i.active = !!d.active; } break; }
      case 'inst.del': { const i = find(st.insts, d.id); if (i) i.active = false; st.slots = st.slots.filter((s) => s.iid !== d.id); break; }
      case 'slot.add': if (!find(st.slots, d.id)) st.slots.push({ id: d.id, day: num(d.day) % 7, start: str(d.start, 5), end: str(d.end, 5), iid: d.iid || null }); break;
      case 'slot.edit': { const s = find(st.slots, d.id); if (s) for (const k of ['day', 'start', 'end', 'iid']) if (k in d) s[k] = k === 'day' ? num(d.day) % 7 : d[k]; break; }
      case 'slot.del': st.slots = st.slots.filter((s) => s.id !== d.id); break;
      case 'item.add':
        if (!find(st.items, d.id)) {
          st.items.push({ id: d.id, cat: d.cat === 'productos' ? 'productos' : 'bebidas', name: str(d.name), price: num(d.price), tag: str(d.tag, 30), active: true });
          if (num(d.qty) > 0) st.stock.push({ id: d.id + ':ini', item: d.id, qty: num(d.qty), date: str(d.date, 10), time: str(d.time, 5), by, n: st.n });
        }
        break;
      case 'item.edit': { const i = find(st.items, d.id); if (i) { if (d.name) i.name = str(d.name); if (d.price !== undefined) i.price = num(d.price); if (d.tag !== undefined) i.tag = str(d.tag, 30); } break; }
      case 'item.del': { const i = find(st.items, d.id); if (i) i.active = false; break; }
      case 'stock.add': if (!find(st.stock, d.id)) st.stock.push({ id: d.id, item: d.item, qty: num(d.qty), date: str(d.date, 10), time: str(d.time, 5), by, n: st.n }); break;
      case 'sale.add': {
        if (find(st.sales, d.id)) break;
        const it = find(st.items, d.item) || {};
        const qty = Math.max(1, num(d.qty));
        st.sales.push({ id: d.id, item: d.item, sid: d.sid || null, paid: d.paid !== false || !d.sid, cat: it.cat || 'productos', name: it.name || str(d.name), qty, price: num(d.price), amount: num(d.amount), date: str(d.date, 10), time: str(d.time, 5), by, n: st.n });
        break;
      }
      case 'exp.add': if (!find(st.exps, d.id)) st.exps.push({ id: d.id, date: str(d.date, 10), concept: str(d.concept) || 'Gasto', amount: num(d.amount), by, n: st.n }); break;
      case 'void': for (const k of LISTS) st[k] = st[k].filter((x) => x.id !== d.id); break;
    }
    return st;
  }
  const applyAll = (st, list) => { list.forEach((o) => apply(st, o)); return st; };
  const clone = (x) => (typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x)));

  // ---------- Guardado en el celular (IndexedDB) ----------
  const IDB = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open('ritmo', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
      const t = db.transaction('kv', mode); const s = t.objectStore('kv'); const out = fn(s);
      t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    }));
    return {
      get: (k) => tx('readonly', (s) => s.get(k)),
      set: (k, v) => tx('readwrite', (s) => s.put(v, k)),
      clear: () => tx('readwrite', (s) => s.clear())
    };
  })();

  // ---------- Estado en memoria ----------
  let base = blank();          // lo confirmado por el servidor
  let cursor = 0;              // último número de operación que tenemos
  let epoch = null;            // "época" del servidor (cambia si borran todo)
  let pending = [];            // cambios hechos aquí que faltan subir
  let me = null;               // { username, name }
  let view = blank();          // base + pendientes (lo que se ve)
  let version = 0;
  const listeners = new Set();
  const changed = () => { version++; memo.clear(); listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };
  const rebuild = () => { view = applyAll(clone(base), pending); };

  // La copia guardada en el celular puede venir de una versión anterior: se pone al día aquí.
  // SCHEMA 3 = ventas con alumna/pagado y pagos con items/parts (0.3).
  // SCHEMA 4 = cumpleaños, categorías y anticipos (0.4): además se vuelve a bajar todo del servidor.
  // SCHEMA 5 = número de alumna.
  const SCHEMA = 5;
  function upgrade(st) {
    const arr = (k) => (Array.isArray(st[k]) ? st[k] : (st[k] = []));
    arr('pays').forEach((p) => {
      if (!Array.isArray(p.items)) p.items = Array.isArray(p.atts) ? p.atts.slice() : [];
      if (!Array.isArray(p.parts)) p.parts = [{ cat: 'clases', amount: +p.amount || 0 }];
    });
    arr('sales').forEach((s) => { if (s.sid === undefined) s.sid = null; if (s.paid === undefined) s.paid = true; });
    arr('buys').forEach((b) => { if (!Array.isArray(b.cover)) b.cover = []; });
    ['students', 'atts', 'insts', 'slots', 'items', 'stock', 'exps'].forEach(arr);
    st.students.forEach((s, i) => { if (!s.num) s.num = i + 1; });
    st.lastNum = st.students.reduce((m, s) => Math.max(m, s.num), st.lastNum || 0);
    if (!st.meta) st.meta = { demo: false };
    if (!Number.isFinite(st.n)) st.n = 0;
    return st;
  }

  async function load() {
    try {
      const [b, p, m] = await Promise.all([IDB.get('base'), IDB.get('pending'), IDB.get('me')]);
      if (b && b.state) { base = upgrade({ ...blank(), ...b.state, settings: { ...SETTINGS, ...(b.state.settings || {}) } }); cursor = b.cursor || 0; epoch = b.epoch || null; if (b.schema !== SCHEMA) { cursor = 0; saveBase(); } }
      pending = Array.isArray(p) ? p : [];
      me = m || null;
    } catch (e) { console.error('No se pudo leer el celular', e); }
    rebuild();
    version++;
  }
  function saveBase() { return IDB.set('base', { state: base, cursor, epoch, schema: SCHEMA }).catch((e) => console.error(e)); }
  const savePending = () => IDB.set('pending', pending).catch((e) => console.error(e));

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-5);
  const stamp = () => { const d = new Date(); return `${U.key(d)}T${U.time(d)}:${U.pad(d.getSeconds())}`; };

  // Hacer un cambio: se ve al instante, se guarda en el celular y se manda al servidor cuando se pueda
  function act(t, d) {
    const op = { id: uid(), t, d, u: me ? me.name : '', ts: stamp() };
    pending.push(op);
    apply(view, op);
    savePending();
    changed();
    if (Store.onLocalChange) Store.onLocalChange();
    return d;
  }

  // Muchos cambios de golpe (datos de ejemplo)
  function enqueue(list) {
    list.forEach((o) => { pending.push(o); apply(view, o); });
    savePending();
    changed();
    if (Store.onLocalChange) Store.onLocalChange();
  }

  // Llega respuesta del servidor
  function receive(resp) {
    if (resp.reset || (epoch && resp.epoch !== epoch)) {
      const lost = pending.length;
      base = blank(); cursor = 0; epoch = resp.epoch; pending = [];
      rebuild(); saveBase(); savePending(); changed();
      return { reset: true, lost };
    }
    epoch = resp.epoch;
    const got = resp.ops || [];
    if (!got.length) { if (!cursor) saveBase(); return { changed: false }; }
    if (!cursor) base = blank(); // bajada completa: se arma desde cero
    applyAll(base, got);
    cursor = got[got.length - 1].seq;
    const ids = new Set(got.map((o) => o.id));
    const before = pending.length;
    pending = pending.filter((o) => !ids.has(o.id));
    rebuild();
    saveBase();
    if (pending.length !== before) savePending();
    changed();
    return { changed: true, confirmed: before - pending.length };
  }

  async function setMe(user) { me = user; await IDB.set('me', user); }
  async function forget() { base = blank(); cursor = 0; epoch = null; pending = []; me = null; rebuild(); await IDB.clear(); changed(); }

  // ---------- Cálculos (se guardan en memoria hasta el siguiente cambio) ----------
  const memo = new Map();
  const cached = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
  const S = () => view;
  const byId = (k) => cached('idx:' + k, () => new Map(view[k].map((x) => [x.id, x])));
  const student = (id) => byId('students').get(id) || null;
  const inst = (id) => byId('insts').get(id) || null;
  const slot = (id) => byId('slots').get(id) || null;
  const item = (id) => byId('items').get(id) || null;
  const att = (id) => byId('atts').get(id) || null;

  // Cuenta de cada alumna: saldo de clases y qué clases debe.
  //  - Comprar clase/semana suma saldo (y puede cubrir clases que debía, ej. la de hoy).
  //  - Cada asistencia gasta saldo; lo que no alcanza queda como deuda (clases × precio de ese día).
  //  - Un pago de deuda salda clases específicas.
  //  - Un anticipo baja el total que debe (no es de ninguna cosa en particular).
  function ledgers() {
    return cached('ledgers', () => {
      const L = new Map();
      const get = (sid) => { let l = L.get(sid); if (!l) L.set(sid, (l = { credit: 0, owed: new Map(), atts: [], visits: 0, units: 0, last: '', paid: 0, buys: [], pays: [], sales: [], abono: 0, abonos: [], settled: new Set() })); return l; };
      const total = (l) => [...l.owed.values()].reduce((t, o) => t + o.amount, 0);
      // cuando los anticipos ya alcanzan para todo, la cuenta queda en cero
      const settle = (l) => {
        const t = money2(total(l));
        if (l.abono > 0 && t > 0 && l.abono >= t) { for (const id of l.owed.keys()) l.settled.add(id); l.owed.clear(); l.abono = money2(l.abono - t); l.abonos = []; }
        if (l.abono <= 0) { l.abono = 0; l.abonos = []; }
      };
      const ev = [];
      view.atts.forEach((a) => ev.push([a.n, 'a', a]));
      view.buys.forEach((b) => ev.push([b.n, 'b', b]));
      view.pays.forEach((p) => ev.push([p.n, 'p', p]));
      view.sales.forEach((s) => { if (s.sid) ev.push([s.n, 's', s]); });
      ev.sort((x, y) => x[0] - y[0]);
      for (const [, k, r] of ev) {
        const l = get(r.sid);
        if (k === 'a') {
          const use = Math.min(r.units, l.credit);
          l.credit -= use;
          if (r.units - use > 0) l.owed.set(r.id, { id: r.id, kind: 'clase', date: r.date, time: r.time, att: r, sale: null, units: r.units - use, amount: (r.units - use) * r.price });
          l.atts.push(r); l.visits++; l.units += r.units;
          if (r.date > l.last) l.last = r.date;
        } else if (k === 'b') {
          l.credit += r.classes; l.paid += r.amount; l.buys.push(r);
          for (const aid of r.cover) {
            const o = l.owed.get(aid);
            if (!o || o.kind !== 'clase') continue;
            const use = Math.min(o.units, l.credit);
            l.credit -= use; o.units -= use; o.amount = o.units * o.att.price;
            if (o.units <= 0) l.owed.delete(aid);
          }
        } else if (k === 's') {
          l.sales.push(r);
          if (r.paid) l.paid += r.amount;
          else l.owed.set(r.id, { id: r.id, kind: 'producto', cat: r.cat, date: r.date, time: r.time, att: null, sale: r, units: 0, amount: r.amount });
        } else if (r.abono) {
          l.paid += r.amount; l.pays.push(r);
          l.abono = money2(l.abono + r.amount); l.abonos.push(r);
        } else {
          l.paid += r.amount; l.pays.push(r);
          let gone = 0;
          for (const id of r.items || r.atts || []) { const o = l.owed.get(id); if (o) { gone += o.amount; l.owed.delete(id); } }
          // si se cobró menos que lo saldado, la diferencia ya la cubría un anticipo
          if (gone > r.amount) l.abono = money2(l.abono - Math.min(l.abono, gone - r.amount));
        }
        settle(l);
      }
      return L;
    });
  }
  const EMPTY = { credit: 0, owed: new Map(), atts: [], visits: 0, units: 0, last: '', paid: 0, buys: [], pays: [], sales: [], abono: 0, abonos: [], settled: new Set() };

  function stats(sid, today = U.key()) {
    const l = ledgers().get(sid) || EMPTY;
    // amount = lo que costó · due = lo que falta (los anticipos se descuentan empezando por lo más nuevo)
    const owedList = [...l.owed.values()].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((o) => ({ ...o, due: o.amount }));
    let left = l.abono;
    for (let i = owedList.length - 1; i >= 0 && left > 0; i--) { const use = Math.min(left, owedList[i].amount); owedList[i].due = money2(owedList[i].amount - use); left = money2(left - use); }
    const owedToday = owedList.filter((o) => o.date === today);
    const owedBefore = owedList.filter((o) => o.date < today);
    const sum = (a) => money2(a.reduce((t, o) => t + o.due, 0));
    const s = student(sid);
    return {
      credit: l.credit, visits: l.visits, units: l.units, paid: l.paid,
      last: l.last || (s ? s.created : ''),
      owedList, owedToday, owedBefore,
      debt: sum(owedList), debtToday: sum(owedToday), debtBefore: sum(owedBefore),
      atts: l.atts, buys: l.buys, pays: l.pays, sales: l.sales,
      abono: l.abono, abonos: l.abonos, settled: l.settled
    };
  }

  // ¿Esta venta sigue sin pagarse? (pudo pagarse después, completa o con anticipos)
  const saleOwed = (s) => !s.paid && !!student(s.sid) && stats(s.sid).owedList.some((o) => o.id === s.id && o.due > 0);

  // Cumpleaños que caen en la fecha dada (29 de febrero se avisa el 28 en años sin ese día)
  function birthdaysOn(date) {
    const md = date.slice(5);
    const also = md === '02-28' && U.addDays(date, 1).slice(5) === '03-01' ? '02-29' : md;
    return view.students.filter((s) => s.bday === md || s.bday === also);
  }

  // Archivada = lleva más de N días sin venir y no tiene saldo ni deuda (no se borra)
  function isArchived(sid, today = U.key()) {
    const st = stats(sid, today);
    return !!st.last && st.credit <= 0 && st.debt <= 0 && U.diffDays(st.last, today) > view.settings.archiveDays;
  }

  // Buscador: coincide con el inicio de cualquier palabra, sin importar acentos
  function search(q, limit = 6) {
    const nq = U.norm(q);
    if (!nq) return [];
    const today = U.key();
    const res = [];
    const num = /^#?(\d+)$/.exec(String(q).trim()); // también se puede buscar por número
    for (const s of view.students) {
      const n = U.norm(s.name);
      let score = -1;
      if (num) { if (s.num === +num[1]) score = 4; }
      else if (n.startsWith(nq)) score = 3;
      else if (n.split(' ').some((w) => w.startsWith(nq))) score = 2;
      else if (n.includes(nq)) score = 1;
      if (score < 0) continue;
      const st = stats(s.id, today);
      const archived = isArchived(s.id, today);
      res.push({ s, st, archived, score: score * 1000 + (archived ? 0 : 500) + Math.min(st.visits, 400) });
    }
    return res.sort((a, b) => b.score - a.score).slice(0, limit);
  }
  const label = (s) => (s ? `${s.name} #${s.num}` : '—');
  const exactName = (name) => view.students.find((s) => U.norm(s.name) === U.norm(name)) || null;

  const byTime = (a, b) => (b.date + b.time).localeCompare(a.date + a.time) || b.n - a.n;
  const attsOn = (date) => view.atts.filter((a) => a.date === date).sort(byTime);

  // Inventario: cantidad = entradas − ventas
  function stockOf(itemId) {
    const m = cached('stock', () => {
      const q = new Map();
      view.stock.forEach((s) => q.set(s.item, (q.get(s.item) || 0) + s.qty));
      view.sales.forEach((s) => q.set(s.item, (q.get(s.item) || 0) - s.qty));
      return q;
    });
    return m.get(itemId) || 0;
  }

  // Clase que corresponde a una fecha/hora según el horario (la más cercana de ese día)
  const mins = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const slotsOfDay = (date) => view.slots.filter((s) => s.day === U.toDate(date).getDay()).sort((a, b) => a.start.localeCompare(b.start));
  function slotFor(date, time) {
    const list = slotsOfDay(date);
    if (!list.length) return null;
    const t = mins(time);
    const inside = list.find((s) => t >= mins(s.start) - 45 && t <= mins(s.end) + 30);
    if (inside) return inside;
    return list.reduce((best, s) => (Math.abs(mins(s.start) - t) < Math.abs(mins(best.start) - t) ? s : best));
  }

  return {
    load, act, enqueue, receive, setMe, forget, uid, blank, apply, applyAll,
    get state() { return view; }, get version() { return version; },
    get me() { return me; }, get pending() { return pending; }, get cursor() { return cursor; }, get epoch() { return epoch; },
    get totalOps() { return view.n; },
    on: (f) => listeners.add(f), off: (f) => listeners.delete(f),
    student, inst, slot, item, att, stats, saleOwed, birthdaysOn, isArchived, search, exactName, label, attsOn, stockOf, slotsOfDay, slotFor, mins,
    onLocalChange: null
  };
})();
