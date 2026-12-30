// Excel de finanzas con formato (ExcelJS): resumen por mes, semanas, días, instructores, inventario, por cobrar, saldos, gastos y movimientos.
const Excel = (() => {
  const C = {
    plum: 'FF701A75', fuchsia: 'FFA21CAF', orange: 'FFF97316', pink: 'FFFDF2FB', pink2: 'FFFAE8FF',
    ink: 'FF1F1630', muted: 'FF6B6178', line: 'FFE9D5EE', white: 'FFFFFFFF', green: 'FF15803D', red: 'FFDC2626', bar: 'FFF5D0FE'
  };
  const MONEY = '"$"#,##0;[Red]-"$"#,##0';
  const DATE = 'dd/mm/yyyy';
  const xDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
  const thin = { style: 'thin', color: { argb: C.line } };

  function title(ws, text, sub, cols) {
    ws.mergeCells(1, 1, 1, cols);
    const t = ws.getCell(1, 1);
    t.value = text;
    t.font = { name: 'Calibri', size: 20, bold: true, color: { argb: C.white } };
    t.fill = { type: 'gradient', gradient: 'angle', degree: 0, stops: [{ position: 0, color: { argb: C.fuchsia } }, { position: 1, color: { argb: C.orange } }] };
    t.alignment = { vertical: 'middle', indent: 1 };
    ws.getRow(1).height = 38;
    ws.mergeCells(2, 1, 2, cols);
    const s = ws.getCell(2, 1);
    s.value = sub;
    s.font = { italic: true, size: 10, color: { argb: C.muted } };
    s.alignment = { indent: 1 };
    ws.getRow(2).height = 18;
  }

  // Tabla con encabezado de color, filas alternadas, formatos y fila de totales con fórmulas
  function table(ws, startRow, cols, rows, { totals = {}, bars = [] } = {}) {
    const head = ws.getRow(startRow);
    cols.forEach((c, i) => {
      const cell = head.getCell(i + 1);
      cell.value = c.h;
      cell.font = { bold: true, color: { argb: C.white } };
      cell.fill = fill(C.plum);
      cell.alignment = { vertical: 'middle', horizontal: c.num ? 'right' : 'left', wrapText: true };
      cell.border = { bottom: thin };
    });
    head.height = cols.some((c) => c.h.length > 14) ? 32 : 24;
    rows.forEach((r, ri) => {
      const row = ws.getRow(startRow + 1 + ri);
      cols.forEach((c, i) => {
        const cell = row.getCell(i + 1);
        cell.value = r[i];
        if (c.fmt) cell.numFmt = c.fmt;
        cell.alignment = { horizontal: c.num ? 'right' : 'left', vertical: 'middle' };
        cell.border = { bottom: thin };
        if (ri % 2 === 1) cell.fill = fill(C.pink);
        if (c.color) { const col = c.color(r[i], r); if (col) cell.font = { color: { argb: col }, bold: c.bold }; }
        else if (c.bold) cell.font = { bold: true };
      });
      row.height = 18;
    });
    const first = startRow + 1, last = startRow + rows.length;
    let end = last;
    if (rows.length && Object.keys(totals).length) {
      end = last + 1;
      const tr = ws.getRow(end);
      cols.forEach((c, i) => {
        const cell = tr.getCell(i + 1);
        const L = ws.getColumn(i + 1).letter;
        const t = totals[i];
        if (t === 'label') cell.value = 'Total';
        else if (t === 'sum') cell.value = { formula: `SUM(${L}${first}:${L}${last})`, result: rows.reduce((a, r) => a + (+r[i] || 0), 0) };
        else if (typeof t === 'function') cell.value = t(first, last, end);
        if (c.fmt && t && t !== 'label') cell.numFmt = c.fmt;
        cell.font = { bold: true, color: { argb: C.ink } };
        cell.fill = fill(C.pink2);
        cell.border = { top: { style: 'double', color: { argb: C.fuchsia } } };
        cell.alignment = { horizontal: c.num ? 'right' : 'left' };
      });
      tr.height = 22;
    }
    // barras de datos dentro de las celdas (se ven como mini-gráficas)
    if (rows.length > 1) bars.forEach((i) => {
      const L = ws.getColumn(i + 1).letter;
      ws.addConditionalFormatting({
        ref: `${L}${first}:${L}${last}`,
        rules: [{ type: 'dataBar', priority: 1, minLength: 0, maxLength: 100, gradient: false, border: false, color: { argb: C.bar }, cfvo: [{ type: 'num', value: 0 }, { type: 'max' }] }]
      });
    });
    return end;
  }

  function widths(ws, list) { list.forEach((w, i) => { ws.getColumn(i + 1).width = w; }); }
  function setup(ws, headRow) {
    ws.views = [{ state: 'frozen', ySplit: headRow, showGridLines: false }];
    ws.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 1, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } };
  }

  const profitColor = (v) => (v < 0 ? C.red : C.green);

  const sname = (sid) => Store.label(Store.student(sid));
  const iname = (iid) => (iid ? (Store.inst(iid) || { name: '—' }).name : 'Sin instructor');
  const section = (ws, row, text) => { const c = ws.getCell(row, 1); c.value = text; c.font = { size: 13, bold: true, color: { argb: C.plum } }; };

  async function build(st = Store.state) {
    const span = Reports.span(st);
    if (!span) throw new Error('Todavía no hay datos para exportar.');
    const today = U.key();
    const end = span.end > today ? span.end : today;
    const wb = new ExcelJS.Workbook();
    wb.creator = 'OnlyDance';
    wb.created = new Date();
    const sub = `Del ${U.dmy(span.start)} al ${U.dmy(end)} · Generado el ${U.dmy(today)} a las ${U.time()}`;
    const P = st.settings;

    // ---------- 1. Resumen ----------
    const ws = wb.addWorksheet('Resumen', { properties: { tabColor: { argb: C.fuchsia } } });
    widths(ws, [22, 12, 13, 14, 13, 13, 14, 14, 14, 11]);
    title(ws, 'OnlyDance · Reporte de ingresos', sub, 10);
    const cur = Reports.summary(U.monthStart(today), U.monthEnd(today), st);
    const owedAll = Reports.owedTotal();
    [['Ingresos del mes', cur.income, C.fuchsia], ['Gastos del mes', cur.expenses, C.orange], ['Ganancia del mes', cur.profit, cur.profit < 0 ? C.red : C.green], ['Te deben (hoy)', owedAll, C.red]]
      .forEach(([label, value, color], i) => {
        const c0 = i * 2 + 1;
        ws.mergeCells(4, c0, 4, c0 + 1); ws.mergeCells(5, c0, 5, c0 + 1);
        const l = ws.getCell(4, c0), v = ws.getCell(5, c0);
        l.value = label; v.value = value; v.numFmt = MONEY;
        l.font = { size: 10, bold: true, color: { argb: C.muted } };
        v.font = { size: 18, bold: true, color: { argb: color } };
        [l, v].forEach((c) => { c.fill = fill(C.pink); c.alignment = { horizontal: 'center', vertical: 'middle' }; });
        l.border = { top: { style: 'medium', color: { argb: color } } };
      });
    ws.getRow(4).height = 22; ws.getRow(5).height = 34;
    const pr = ws.getCell(6, 1);
    pr.value = `Precios: clase ${U.money(P.priceClass)} · semana (${P.packClasses} clases) ${U.money(P.pricePack)}`;
    pr.font = { italic: true, size: 10, color: { argb: C.muted } };

    section(ws, 8, 'Mes por mes');
    const months = [];
    for (let m = U.monthStart(span.start); m <= end; m = U.addMonths(m, 1)) {
      const s = Reports.summary(m, U.monthEnd(m), st);
      months.push([U.monthName(m), s.sessions, s.visits, s.classesIncome, s.drinksIncome, s.productsIncome, s.income, s.expenses, s.profit, s.income ? s.profit / s.income : 0]);
    }
    const tot = (i) => months.reduce((a, r) => a + r[i], 0);
    table(ws, 9, [
      { h: 'Mes' }, { h: 'Clases dadas', num: 1, fmt: '0' }, { h: 'Asistencias', num: 1, fmt: '#,##0' },
      { h: 'Clases y semanas', num: 1, fmt: MONEY }, { h: 'Bebidas', num: 1, fmt: MONEY }, { h: 'Productos', num: 1, fmt: MONEY },
      { h: 'Ingresos', num: 1, fmt: MONEY, bold: 1 }, { h: 'Gastos', num: 1, fmt: MONEY }, { h: 'Ganancia', num: 1, fmt: MONEY, bold: 1, color: profitColor }, { h: 'Margen', num: 1, fmt: '0%' }
    ], months, {
      totals: { 0: 'label', 1: 'sum', 2: 'sum', 3: 'sum', 4: 'sum', 5: 'sum', 6: 'sum', 7: 'sum', 8: 'sum',
        9: (f, l) => ({ formula: `IFERROR(I${l + 1}/G${l + 1},0)`, result: tot(6) ? tot(8) / tot(6) : 0 }) },
      bars: [6, 8]
    });
    setup(ws, 0);
    ws.views = [{ showGridLines: false }];

    // ---------- 2. Por semana ----------
    const ww = wb.addWorksheet('Por semana', { properties: { tabColor: { argb: C.orange } } });
    widths(ww, [11, 12, 12, 11, 12, 15, 15, 15, 14, 15]);
    title(ww, 'Ingresos por semana', sub, 10);
    const weeks = [];
    for (let w = U.weekStart(span.start); w <= end; w = U.addDays(w, 7)) {
      const e = U.addDays(w, 6), s = Reports.summary(w, e, st);
      weeks.push(['', xDate(w), xDate(e), s.sessions, s.visits, s.classesIncome, s.drinksIncome + s.productsIncome, s.income, s.expenses, s.profit]);
    }
    weeks.reverse().forEach((r, i, a) => { r[0] = `Semana ${a.length - i}`; });
    table(ww, 4, [
      { h: '' }, { h: 'Del', fmt: DATE }, { h: 'Al', fmt: DATE }, { h: 'Clases dadas', num: 1 }, { h: 'Asistencias', num: 1 },
      { h: 'Clases y semanas', num: 1, fmt: MONEY }, { h: 'Bebidas y productos', num: 1, fmt: MONEY }, { h: 'Ingresos', num: 1, fmt: MONEY, bold: 1 },
      { h: 'Gastos', num: 1, fmt: MONEY }, { h: 'Ganancia', num: 1, fmt: MONEY, bold: 1, color: profitColor }
    ], weeks, { totals: { 0: 'label', 3: 'sum', 4: 'sum', 5: 'sum', 6: 'sum', 7: 'sum', 8: 'sum', 9: 'sum' }, bars: [7] });
    setup(ww, 4);

    // ---------- 3. Por día ----------
    const wd = wb.addWorksheet('Por día', { properties: { tabColor: { argb: C.fuchsia } } });
    widths(wd, [12, 8, 12, 14, 12, 12, 15, 14]);
    title(wd, 'Ingresos por día', sub, 8);
    const days = Reports.daily(span.start, end, st).filter((d) => d.visits || d.income).reverse()
      .map((d) => { const s = Reports.summary(d.key, d.key, st); return [xDate(d.key), U.weekdayShort(d.key), s.visits, s.classesIncome, s.drinksIncome, s.productsIncome, s.income, s.owedInPeriod]; });
    table(wd, 4, [
      { h: 'Fecha', fmt: DATE }, { h: 'Día' }, { h: 'Asistencias', num: 1 }, { h: 'Clases y semanas', num: 1, fmt: MONEY }, { h: 'Bebidas', num: 1, fmt: MONEY },
      { h: 'Productos', num: 1, fmt: MONEY }, { h: 'Ingresos', num: 1, fmt: MONEY, bold: 1 }, { h: 'Sigue sin pagarse', num: 1, fmt: MONEY, color: (v) => (v ? C.red : null) }
    ], days, { totals: { 0: 'label', 2: 'sum', 3: 'sum', 4: 'sum', 5: 'sum', 6: 'sum', 7: 'sum' }, bars: [6] });
    setup(wd, 4);
    wd.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + days.length, column: 8 } };

    // ---------- 4. Instructores (asistencias por mes) ----------
    const wi = wb.addWorksheet('Instructores', { properties: { tabColor: { argb: C.plum } } });
    const mlist = [];
    for (let m = U.monthStart(span.start); m <= end; m = U.addMonths(m, 1)) mlist.push(m);
    const names = new Map();
    mlist.forEach((m) => Reports.byInstructor(m, U.monthEnd(m), st).forEach((r) => names.set(r.iid, r.name)));
    widths(wi, [22, ...mlist.map(() => 14), 14, 16]);
    title(wi, 'Alumnas por instructor (asistencias)', sub + ' · cada alumna en una clase cuenta 1', mlist.length + 3);
    const irows = [...names.entries()].map(([iid, name]) => {
      const vals = mlist.map((m) => (Reports.byInstructor(m, U.monthEnd(m), st).find((r) => r.iid === iid) || { visits: 0 }).visits);
      const whole = Reports.byInstructor(span.start, end, st).find((r) => r.iid === iid) || { students: 0 };
      return [name, ...vals, vals.reduce((a, b) => a + b, 0), whole.students];
    }).sort((a, b) => b[mlist.length + 1] - a[mlist.length + 1]);
    const icols = [{ h: 'Instructor' }, ...mlist.map((m) => ({ h: U.monthName(m), num: 1 })), { h: 'Total', num: 1, bold: 1 }, { h: 'Alumnas distintas', num: 1 }];
    const itot = { 0: 'label' }; mlist.forEach((m, i) => { itot[i + 1] = 'sum'; }); itot[mlist.length + 1] = 'sum';
    table(wi, 4, icols, irows.length ? irows : [['Sin instructores', ...mlist.map(() => 0), 0, 0]], { totals: irows.length ? itot : {}, bars: [mlist.length + 1] });
    setup(wi, 4);

    // ---------- 5. Inventario y ventas ----------
    const wv = wb.addWorksheet('Inventario', { properties: { tabColor: { argb: C.orange } } });
    widths(wv, [24, 12, 12, 12, 12, 26, 12, 16]);
    title(wv, 'Inventario', sub, 6);
    const inv = st.items.filter((i) => i.active).sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name)).map((i) => {
      const q = Store.stockOf(i.id);
      const sold = st.sales.filter((s) => s.item === i.id).reduce((t, s) => t + s.qty, 0);
      return [i.name, i.cat === 'bebidas' ? 'Bebida' : i.tag || 'Producto', i.price, q, sold, Math.max(0, q) * i.price];
    });
    const vEnd = table(wv, 4, [{ h: 'Producto' }, { h: 'Tipo' }, { h: 'Precio', num: 1, fmt: MONEY }, { h: 'Quedan', num: 1, color: (v) => (v <= 0 ? C.red : v <= P.lowStock ? C.orange : null), bold: 1 }, { h: 'Vendidas', num: 1 }, { h: 'Valor en existencia', num: 1, fmt: MONEY }],
      inv.length ? inv : [['Sin productos', '', null, null, null, null]], { totals: inv.length ? { 0: 'label', 3: 'sum', 4: 'sum', 5: 'sum' } : {} });
    section(wv, vEnd + 2, 'Ventas');
    const sales = st.sales.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).map((s) => [xDate(s.date), s.time, s.name, s.qty, s.amount, s.sid ? sname(s.sid) : '', Store.saleOwed(s) ? 'A deber' : !s.paid && !Store.student(s.sid) ? 'No se cobró' : 'Pagado', s.by || '']);
    table(wv, vEnd + 3, [{ h: 'Fecha', fmt: DATE }, { h: 'Hora' }, { h: 'Producto' }, { h: 'Piezas', num: 1 }, { h: 'Monto', num: 1, fmt: MONEY, bold: 1 }, { h: 'Alumna' }, { h: 'Estado', color: (v) => (v === 'A deber' ? C.red : null) }, { h: 'Vendió' }],
      sales.length ? sales : [['Sin ventas', '', '', null, null, '', '', '']], { totals: sales.length ? { 0: 'label', 3: 'sum', 4: 'sum' } : {} });
    const cats = Reports.byCategory(span.start, end, st);
    if (cats.length) {
      const at = vEnd + 3 + Math.max(1, sales.length) + 4;
      section(wv, at, 'Ropa: lo que más se vende');
      table(wv, at + 1, [{ h: 'Categoría' }, { h: 'Piezas', num: 1, bold: 1 }, { h: 'Vendido', num: 1, fmt: MONEY }], cats.map((c) => [c.tag, c.qty, c.amount]), { totals: { 0: 'label', 1: 'sum', 2: 'sum' } });
    }
    setup(wv, 0);
    wv.views = [{ showGridLines: false }];

    // ---------- 6. Por cobrar (desglose) ----------
    const wc = wb.addWorksheet('Por cobrar', { properties: { tabColor: { argb: 'FFDC2626' } } });
    widths(wc, [28, 12, 30, 12, 12, 12]);
    title(wc, 'Por cobrar · desglose', sub, 6);
    const owed = [];
    st.students.forEach((s) => Store.stats(s.id, today).owedList.forEach((o) => o.due > 0 && owed.push([Store.label(s), xDate(o.date), o.kind === 'clase' ? `Clase ${o.att.time} · ${iname(o.att.iid)}${o.units > 1 ? ` (${o.units} clases)` : ''}` : `${o.sale.name}${o.sale.qty > 1 ? ' × ' + o.sale.qty : ''}`, o.due, o.date === today ? 'De hoy' : 'De antes', U.diffDays(o.date, today)])));
    owed.sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
    table(wc, 4, [{ h: 'Alumna' }, { h: 'Fecha', fmt: DATE }, { h: 'Qué debe' }, { h: 'Monto', num: 1, fmt: MONEY, bold: 1, color: () => C.red }, { h: 'Tipo', color: (v) => (v === 'De hoy' ? C.orange : null) }, { h: 'Días sin pagar', num: 1 }],
      owed.length ? owed : [['Nadie debe', null, '', null, '', null]], { totals: owed.length ? { 0: 'label', 3: 'sum' } : {} });
    setup(wc, 4);

    // ---------- 7. Saldos ----------
    const wsal = wb.addWorksheet('Saldos');
    widths(wsal, [28, 16, 14, 16]);
    title(wsal, 'Saldo de clases por alumna', `Clases que ya pagaron y no han usado (no caducan) · ${U.dmy(today)}`, 4);
    const sal = st.students.map((s) => ({ s, x: Store.stats(s.id, today) })).filter(({ x }) => x.credit > 0).sort((a, b) => b.x.credit - a.x.credit)
      .map(({ s, x }) => [Store.label(s), x.credit, x.visits, x.last ? xDate(x.last) : null]);
    table(wsal, 4, [{ h: 'Alumna' }, { h: 'Clases de saldo', num: 1, bold: 1 }, { h: 'Asistencias', num: 1 }, { h: 'Última vez', fmt: DATE }],
      sal.length ? sal : [['Nadie tiene saldo', null, null, null]], { totals: sal.length ? { 0: 'label', 1: 'sum' } : {}, bars: [1] });
    setup(wsal, 4);

    // ---------- 8. Gastos ----------
    const wg = wb.addWorksheet('Gastos', { properties: { tabColor: { argb: C.orange } } });
    widths(wg, [12, 30, 14, 16]);
    title(wg, 'Gastos', sub, 4);
    const gastos = st.exps.slice().sort((a, b) => b.date.localeCompare(a.date)).map((e) => [xDate(e.date), e.concept, e.amount, e.by || '']);
    table(wg, 4, [{ h: 'Fecha', fmt: DATE }, { h: 'Concepto' }, { h: 'Monto', num: 1, fmt: MONEY, bold: 1 }, { h: 'Anotó' }],
      gastos.length ? gastos : [[null, 'Sin gastos', null, '']], { totals: gastos.length ? { 0: 'label', 2: 'sum' } : {}, bars: [2] });
    setup(wg, 4);

    // ---------- 9. Movimientos ----------
    const wm = wb.addWorksheet('Movimientos');
    widths(wm, [12, 8, 18, 30, 13, 13, 16]);
    title(wm, 'Todos los movimientos de dinero', sub, 7);
    const inc = Reports.incomeList(span.start, end, st);
    const mov = [
      ...inc.map((x) => ({ d: x.date, t: x.time, row: [xDate(x.date), x.time, x.ref.items ? x.sub : x.kind === 'clases' ? 'Compra de ' + x.sub.toLowerCase() : 'Venta', (x.sid ? sname(x.sid) : '') + (x.kind !== 'clases' && !x.ref.items ? `${x.sid ? ' · ' : ''}${x.sub}${x.qty > 1 ? ` × ${x.qty}` : ''}` : ''), x.amount, null, x.by || ''] })),
      ...st.exps.map((e) => ({ d: e.date, t: '', row: [xDate(e.date), '', 'Gasto', e.concept, null, e.amount, e.by || ''] }))
    ].sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t)).map((x) => x.row);
    table(wm, 4, [
      { h: 'Fecha', fmt: DATE }, { h: 'Hora' }, { h: 'Tipo' }, { h: 'Alumna / concepto' },
      { h: 'Entrada', num: 1, fmt: MONEY, color: () => C.green }, { h: 'Salida', num: 1, fmt: MONEY, color: () => C.red }, { h: 'Registró' }
    ], mov, { totals: { 0: 'label', 4: 'sum', 5: 'sum' } });
    setup(wm, 4);
    wm.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + mov.length, column: 7 } };

    const buf = await wb.xlsx.writeBuffer();
    return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  return { build };
})();
