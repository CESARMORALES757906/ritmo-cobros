// Datos de la app: alumnas, cobros y gastos. Todo vive en el celular (localStorage).
const Store = (() => {
  const KEY = 'ritmo.v1';

  const blank = () => ({
    v: 1,
    students: [],   // { id, name, created }
    payments: [],   // { id, sid, date, time, amount, method: 'efectivo'|'transferencia', paid, paidDate }
    expenses: [],   // { id, date, concept, amount }
    settings: { price: 50, archiveDays: 30 },
    meta: { demo: false, welcomed: false, lastChange: 0 }
  });

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) {
        const b = blank();
        return { ...b, ...s, settings: { ...b.settings, ...s.settings }, meta: { ...b.meta, ...s.meta } };
      }
    } catch (e) {}
    return blank();
  }

  let state = load();
  const save = () => { state.meta.lastChange = Date.now(); localStorage.setItem(KEY, JSON.stringify(state)); };

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  // ---------- Alumnas ----------
  const student = (id) => state.students.find((s) => s.id === id) || null;

  function addStudent(name) {
    const s = { id: uid(), name: U.cleanName(name), created: U.key() };
    state.students.push(s);
    save();
    return s;
  }
  function renameStudent(id, name) { const s = student(id); if (s && U.cleanName(name)) { s.name = U.cleanName(name); save(); } }
  function deleteStudent(id) {
    state.students = state.students.filter((s) => s.id !== id);
    state.payments = state.payments.filter((p) => p.sid !== id);
    save();
  }

  // Estadísticas de una alumna (se calculan, no se guardan)
  function stats(id) {
    const ps = state.payments.filter((p) => p.sid === id);
    const last = ps.reduce((m, p) => (p.date > m ? p.date : m), '');
    const s = student(id);
    return {
      visits: ps.length,
      paid: ps.filter((p) => p.paid).reduce((a, p) => a + p.amount, 0),
      debt: ps.filter((p) => !p.paid).reduce((a, p) => a + p.amount, 0),
      last: last || (s ? s.created : ''),
      lastPrice: ps.length ? ps.reduce((a, p) => (p.date + p.time > a.date + a.time ? p : a)).amount : null
    };
  }

  // Archivada = lleva más de N días sin venir (no se borra: sus cobros siguen en los reportes)
  function isArchived(id, today = U.key()) {
    const st = stats(id);
    return !!st.last && U.diffDays(st.last, today) > state.settings.archiveDays;
  }

  // Buscador: coincide con el inicio de cualquier palabra, sin importar acentos
  function search(q, limit = 6) {
    const nq = U.norm(q);
    if (!nq) return [];
    const today = U.key();
    const res = [];
    for (const s of state.students) {
      const n = U.norm(s.name);
      let score = -1;
      if (n.startsWith(nq)) score = 3;
      else if (n.split(' ').some((w) => w.startsWith(nq))) score = 2;
      else if (n.includes(nq)) score = 1;
      if (score < 0) continue;
      const st = stats(s.id);
      const archived = isArchived(s.id, today);
      res.push({ s, st, archived, score: score * 1000 + (archived ? 0 : 500) + Math.min(st.visits, 400) });
    }
    return res.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  const exactName = (name) => state.students.find((s) => U.norm(s.name) === U.norm(name)) || null;

  // ---------- Cobros ----------
  function addPayment({ sid, amount, method, paid, date = U.key(), time = U.time() }) {
    const p = { id: uid(), sid, date, time, amount: +amount, method, paid: !!paid, paidDate: paid ? date : null };
    state.payments.push(p);
    save();
    return p;
  }
  const payment = (id) => state.payments.find((p) => p.id === id) || null;
  function updatePayment(id, changes) { const p = payment(id); if (p) { Object.assign(p, changes); save(); } }
  function markPaid(id, method) { const p = payment(id); if (p) { p.paid = true; p.paidDate = U.key(); if (method) p.method = method; save(); } }
  function deletePayment(id) { state.payments = state.payments.filter((p) => p.id !== id); save(); }
  // más reciente primero (si es el mismo minuto, el último que se anotó)
  const paymentsOn = (date) => state.payments.map((p, i) => [p, i]).filter(([p]) => p.date === date)
    .sort((a, b) => b[0].time.localeCompare(a[0].time) || b[1] - a[1]).map(([p]) => p);
  const debts = () => state.payments.filter((p) => !p.paid);

  // ---------- Gastos ----------
  function addExpense({ date = U.key(), concept, amount }) {
    const e = { id: uid(), date, concept: String(concept).trim() || 'Gasto', amount: +amount };
    state.expenses.push(e);
    save();
    return e;
  }
  function deleteExpense(id) { state.expenses = state.expenses.filter((e) => e.id !== id); save(); }

  // ---------- General ----------
  function setSetting(k, v) { state.settings[k] = v; save(); }
  function setMeta(k, v) { state.meta[k] = v; save(); }
  function replace(newState) { state = { ...blank(), ...newState }; save(); }
  function wipe() { const keep = { welcomed: true }; state = blank(); Object.assign(state.meta, keep); save(); }

  return {
    get state() { return state; },
    uid, student, addStudent, renameStudent, deleteStudent, stats, isArchived, search, exactName,
    addPayment, payment, updatePayment, markPaid, deletePayment, paymentsOn, debts,
    addExpense, deleteExpense, setSetting, setMeta, replace, wipe
  };
})();
