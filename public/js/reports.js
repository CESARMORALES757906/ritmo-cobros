// Cálculos de dinero para reportes, Excel y PDF.
// Ingresos = dinero que de verdad entró: clases/semanas compradas, deudas pagadas y ventas del inventario.
// Asistencias = alumnas que vinieron (hayan pagado o no).
const Reports = (() => {
  function period(kind, anchor) {
    if (kind === 'dia') {
      return { kind, start: anchor, end: anchor, label: U.longDate(anchor), prev: U.addDays(anchor, -1), next: U.addDays(anchor, 1), prevLabel: 'ayer' };
    }
    if (kind === 'semana') {
      const s = U.weekStart(anchor), e = U.addDays(s, 6);
      const label = s.slice(0, 7) === e.slice(0, 7) ? `${+s.slice(8)} al ${U.shortDate(e)}` : `${U.shortDate(s)} al ${U.shortDate(e)}`;
      return { kind, start: s, end: e, label: 'Semana del ' + label, prev: U.addDays(s, -7), next: U.addDays(s, 7), prevLabel: 'semana pasada' };
    }
    const s = U.monthStart(anchor);
    return { kind, start: s, end: U.monthEnd(s), label: U.monthName(s), prev: U.addMonths(s, -1), next: U.addMonths(s, 1), prevLabel: 'mes pasado' };
  }

  const inR = (d, a, b) => d && d >= a && d <= b;
  const sum = (a, f = (x) => x.amount) => a.reduce((t, x) => t + f(x), 0);

  // Todo el dinero que entró, como una sola lista de movimientos
  function incomeList(start, end, st = Store.state) {
    const out = [];
    st.buys.forEach((b) => inR(b.date, start, end) && out.push({ kind: 'clases', sub: b.kind === 'semana' ? 'Semana' : (b.classes > 1 ? b.classes + ' clases' : 'Clase'), ref: b, sid: b.sid, date: b.date, time: b.time, amount: b.amount, by: b.by }));
    // un pago de deuda puede ser de clases y de productos: se reparte en su categoría
    st.pays.forEach((p) => { if (inR(p.date, start, end)) p.parts.forEach((x) => x.amount && out.push({ kind: x.cat, sub: p.abono ? 'Anticipo' : 'Pago de deuda', ref: p, sid: p.sid, date: p.date, time: p.time, amount: x.amount, by: p.by })); });
    // las ventas cuentan cuando se pagan (si quedó a deber, cuenta hasta el pago)
    st.sales.forEach((s) => s.paid && inR(s.date, start, end) && out.push({ kind: s.cat, sub: s.name, ref: s, sid: s.sid, date: s.date, time: s.time, amount: s.amount, by: s.by, qty: s.qty }));
    return out.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }

  function summary(start, end, st = Store.state) {
    const inc = incomeList(start, end, st);
    const visits = st.atts.filter((a) => inR(a.date, start, end));
    const exp = st.exps.filter((e) => inR(e.date, start, end));
    const income = sum(inc);
    const expenses = sum(exp);
    const sessions = new Set(visits.map((a) => a.date + '|' + (a.slot || ''))).size;
    const classDays = new Set(visits.map((a) => a.date)).size;
    return {
      income, expenses, profit: income - expenses,
      classesIncome: sum(inc.filter((x) => x.kind === 'clases')),
      drinksIncome: sum(inc.filter((x) => x.kind === 'bebidas')),
      productsIncome: sum(inc.filter((x) => x.kind === 'productos')),
      packs: st.buys.filter((b) => inR(b.date, start, end) && b.kind === 'semana').length,
      singles: st.buys.filter((b) => inR(b.date, start, end) && b.kind === 'clase').length,
      itemsSold: sum(st.sales.filter((s) => inR(s.date, start, end)), (s) => s.qty),
      visits: visits.length, units: sum(visits, (a) => a.units), classDays, sessions,
      students: new Set(visits.map((a) => a.sid)).size,
      avgPerClass: sessions ? visits.length / sessions : 0,
      owedInPeriod: owedIn(start, end, st),
      incomeList: inc,
      expenseList: exp.sort((a, b) => b.date.localeCompare(a.date))
    };
  }

  // Deuda pendiente hoy de clases tomadas dentro del rango
  function owedIn(start, end) {
    let t = 0;
    Store.state.students.forEach((s) => Store.stats(s.id).owedList.forEach((o) => { if (inR(o.date, start, end)) t += o.due; }));
    return t;
  }

  // Ingresos por día dentro de un rango (para la gráfica)
  function daily(start, end, st = Store.state) {
    const out = [];
    for (let d = start; d <= end; d = U.addDays(d, 1)) out.push({ key: d, income: 0, visits: 0 });
    const idx = Object.fromEntries(out.map((x, i) => [x.key, i]));
    incomeList(start, end, st).forEach((x) => { out[idx[x.date]].income += x.amount; });
    st.atts.forEach((a) => { if (idx[a.date] !== undefined) out[idx[a.date]].visits++; });
    return out;
  }

  function top(start, end, n = 5, st = Store.state) {
    const m = {};
    st.atts.forEach((a) => { if (inR(a.date, start, end)) m[a.sid] = (m[a.sid] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([sid, visits]) => ({ s: Store.student(sid), visits })).filter((x) => x.s);
  }

  // Ropa: qué categoría se vende más (piezas y dinero, se haya pagado o no)
  function byCategory(start, end, st = Store.state) {
    const m = new Map();
    st.sales.forEach((s) => {
      if (s.cat !== 'productos' || !inR(s.date, start, end)) return;
      const tag = (Store.item(s.item) || {}).tag || 'Sin categoría';
      const r = m.get(tag) || { tag, qty: 0, amount: 0 };
      r.qty += s.qty; r.amount += s.amount; m.set(tag, r);
    });
    return [...m.values()].sort((a, b) => b.qty - a.qty || b.amount - a.amount);
  }

  // Por instructor: asistencias, alumnas distintas y clases dadas
  function byInstructor(start, end, st = Store.state) {
    const m = new Map();
    st.atts.forEach((a) => {
      if (!inR(a.date, start, end)) return;
      const k = a.iid || '';
      let r = m.get(k);
      if (!r) m.set(k, (r = { iid: k, visits: 0, students: new Set(), sessions: new Set() }));
      r.visits++; r.students.add(a.sid); r.sessions.add(a.date + '|' + (a.slot || ''));
    });
    // los instructores activos aparecen aunque no hayan tenido alumnas
    st.insts.filter((i) => i.active).forEach((i) => { if (!m.has(i.id)) m.set(i.id, { iid: i.id, visits: 0, students: new Set(), sessions: new Set() }); });
    return [...m.values()].map((r) => {
      const i = Store.inst(r.iid);
      return { iid: r.iid, name: i ? i.name : 'Sin instructor', active: i ? i.active : true, visits: r.visits, students: r.students.size, sessions: r.sessions.size, avg: r.sessions.size ? r.visits / r.sessions.size : 0 };
    }).sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name));
  }

  // Deudas de todas: hoy y de antes
  function debts(today = U.key(), st = Store.state) {
    const out = [];
    st.students.forEach((s) => { const x = Store.stats(s.id, today); if (x.debt > 0) out.push({ s, st: x }); });
    return out;
  }
  const owedTotal = () => debts().reduce((t, d) => t + d.st.debt, 0);

  // Rango de fechas con datos (para Excel)
  function span(st = Store.state) {
    const all = [...st.atts, ...st.buys, ...st.pays, ...st.sales, ...st.exps].map((x) => x.date).filter(Boolean).sort();
    return all.length ? { start: all[0], end: all[all.length - 1] } : null;
  }

  return { period, summary, incomeList, daily, top, byCategory, byInstructor, debts, owedTotal, span };
})();
