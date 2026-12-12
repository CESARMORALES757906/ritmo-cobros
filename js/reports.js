// Cálculos de dinero para reportes y Excel.
// Ingresos = lo que de verdad entró (cobros pagados, por fecha de pago).
// Asistencias = alumnas que vinieron (por fecha de clase), hayan pagado o no.
const Reports = (() => {
  function period(kind, anchor) {
    if (kind === 'dia') {
      return { kind, start: anchor, end: anchor, label: U.longDate(anchor), prev: U.addDays(anchor, -1), next: U.addDays(anchor, 1), prevLabel: 'ayer' };
    }
    if (kind === 'semana') {
      const s = U.weekStart(anchor), e = U.addDays(s, 6);
      const label = s.slice(0, 7) === e.slice(0, 7)
        ? `${+s.slice(8)} al ${U.shortDate(e)}`
        : `${U.shortDate(s)} al ${U.shortDate(e)}`;
      return { kind, start: s, end: e, label: 'Semana del ' + label, prev: U.addDays(s, -7), next: U.addDays(s, 7), prevLabel: 'semana pasada' };
    }
    const s = U.monthStart(anchor);
    return { kind, start: s, end: U.monthEnd(s), label: U.monthName(s), prev: U.addMonths(s, -1), next: U.addMonths(s, 1), prevLabel: 'mes pasado' };
  }

  const inR = (d, a, b) => d && d >= a && d <= b;

  function summary(start, end, st = Store.state) {
    const paid = st.payments.filter((p) => p.paid && inR(p.paidDate, start, end));
    const visits = st.payments.filter((p) => inR(p.date, start, end));
    const exp = st.expenses.filter((e) => inR(e.date, start, end));
    const sum = (a, f = (x) => x.amount) => a.reduce((t, x) => t + f(x), 0);
    const income = sum(paid);
    const cash = sum(paid.filter((p) => p.method === 'efectivo'));
    const expenses = sum(exp);
    const classDays = new Set(visits.map((p) => p.date)).size;
    return {
      income, cash, transfer: income - cash, expenses, profit: income - expenses,
      visits: visits.length, classDays,
      students: new Set(visits.map((p) => p.sid)).size,
      avgPerClass: classDays ? visits.length / classDays : 0,
      incomePerClass: classDays ? income / classDays : 0,
      owedInPeriod: sum(visits.filter((p) => !p.paid)),
      expenseList: exp.sort((a, b) => b.date.localeCompare(a.date))
    };
  }

  // Ingresos por día dentro de un rango (para la gráfica)
  function daily(start, end, st = Store.state) {
    const out = [];
    for (let d = start; d <= end; d = U.addDays(d, 1)) out.push({ key: d, income: 0, visits: 0 });
    const idx = Object.fromEntries(out.map((x, i) => [x.key, i]));
    st.payments.forEach((p) => {
      if (p.paid && idx[p.paidDate] !== undefined) out[idx[p.paidDate]].income += p.amount;
      if (idx[p.date] !== undefined) out[idx[p.date]].visits++;
    });
    return out;
  }

  function top(start, end, n = 5, st = Store.state) {
    const m = {};
    st.payments.forEach((p) => { if (inR(p.date, start, end)) m[p.sid] = (m[p.sid] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n)
      .map(([sid, visits]) => ({ s: Store.student(sid), visits })).filter((x) => x.s);
  }

  const owedTotal = (st = Store.state) => st.payments.filter((p) => !p.paid).reduce((t, p) => t + p.amount, 0);

  // Rango de fechas con datos (para Excel)
  function span(st = Store.state) {
    const all = [...st.payments.map((p) => p.date), ...st.payments.map((p) => p.paidDate).filter(Boolean), ...st.expenses.map((e) => e.date)].sort();
    return all.length ? { start: all[0], end: all[all.length - 1] } : null;
  }

  return { period, summary, daily, top, owedTotal, span };
})();
