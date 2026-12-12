// Excel de finanzas con formato (ExcelJS): resumen por mes, semanas, días, gastos, movimientos y por cobrar.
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

  async function build(st = Store.state) {
    const span = Reports.span(st);
    if (!span) throw new Error('Todavía no hay cobros para exportar.');
    const today = U.key();
    const end = span.end > today ? span.end : today;
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Ritmo';
    wb.created = new Date();
    const sub = `Del ${U.dmy(span.start)} al ${U.dmy(end)} · Generado el ${U.dmy(today)} a las ${U.time()}`;

    // ---------- 1. Resumen ----------
    const ws = wb.addWorksheet('Resumen', { properties: { tabColor: { argb: C.fuchsia } } });
    widths(ws, [22, 12, 13, 15, 15, 15, 15, 11]);
    title(ws, '💃 Ritmo · Reporte de ingresos', sub, 8);

    const cur = Reports.summary(U.monthStart(today), U.monthEnd(today), st);
    const kpis = [
      ['Ingresos del mes', cur.income, C.fuchsia],
      ['Gastos del mes', cur.expenses, C.orange],
      ['Ganancia del mes', cur.profit, cur.profit < 0 ? C.red : C.green],
      ['Por cobrar (total)', Reports.owedTotal(st), C.red]
    ];
    kpis.forEach(([label, value, color], i) => {
      const c0 = i * 2 + 1;
      ws.mergeCells(4, c0, 4, c0 + 1);
      ws.mergeCells(5, c0, 5, c0 + 1);
      const l = ws.getCell(4, c0), v = ws.getCell(5, c0);
      l.value = label; v.value = value; v.numFmt = MONEY;
      l.font = { size: 10, bold: true, color: { argb: C.muted } };
      v.font = { size: 18, bold: true, color: { argb: color } };
      [l, v].forEach((c) => { c.fill = fill(C.pink); c.alignment = { horizontal: 'center', vertical: 'middle' }; });
      l.border = { top: { style: 'medium', color: { argb: color } } };
    });
    ws.getRow(4).height = 22; ws.getRow(5).height = 34;

    ws.getCell(7, 1).value = 'Mes por mes';
    ws.getCell(7, 1).font = { size: 13, bold: true, color: { argb: C.plum } };
    const months = [];
    for (let m = U.monthStart(span.start); m <= end; m = U.addMonths(m, 1)) {
      const s = Reports.summary(m, U.monthEnd(m), st);
      months.push([U.monthName(m), s.classDays, s.visits, s.classDays ? Math.round(s.avgPerClass * 10) / 10 : 0, s.income, s.expenses, s.profit, s.income ? s.profit / s.income : 0]);
    }
    const tot = (i) => months.reduce((a, r) => a + r[i], 0);
    const mEnd = table(ws, 8, [
      { h: 'Mes' }, { h: 'Clases', num: 1, fmt: '0' }, { h: 'Asistencias', num: 1, fmt: '#,##0' }, { h: 'Alumnas por clase', num: 1, fmt: '0.0' },
      { h: 'Ingresos', num: 1, fmt: MONEY, bold: 1 }, { h: 'Gastos', num: 1, fmt: MONEY }, { h: 'Ganancia', num: 1, fmt: MONEY, bold: 1, color: profitColor }, { h: 'Margen', num: 1, fmt: '0%' }
    ], months, {
      totals: { 0: 'label', 1: 'sum', 2: 'sum', 4: 'sum', 5: 'sum', 6: 'sum',
        3: (f, l) => ({ formula: `IFERROR(C${l + 1}/B${l + 1},0)`, result: tot(1) ? tot(2) / tot(1) : 0 }),
        7: (f, l) => ({ formula: `IFERROR(G${l + 1}/E${l + 1},0)`, result: tot(4) ? tot(6) / tot(4) : 0 }) },
      bars: [4, 6]
    });

    // Cómo te pagan
    const all = Reports.summary(span.start, end, st);
    const r0 = mEnd + 2;
    ws.getCell(r0, 1).value = 'Cómo te pagan';
    ws.getCell(r0, 1).font = { size: 13, bold: true, color: { argb: C.plum } };
    table(ws, r0 + 1, [{ h: 'Forma de pago' }, { h: 'Monto', num: 1, fmt: MONEY, bold: 1 }, { h: '% del total', num: 1, fmt: '0%' }], [
      ['💵 Efectivo', all.cash, all.income ? all.cash / all.income : 0],
      ['🏦 Transferencia', all.transfer, all.income ? all.transfer / all.income : 0]
    ], { totals: { 0: 'label', 1: 'sum', 2: 'sum' }, bars: [1] });
    setup(ws, 0);
    ws.views = [{ showGridLines: false }];

    // ---------- 2. Por semana ----------
    const ww = wb.addWorksheet('Por semana', { properties: { tabColor: { argb: C.orange } } });
    widths(ww, [11, 12, 12, 9, 12, 14, 15, 15, 14, 15]);
    title(ww, 'Ingresos por semana', sub, 10);
    const weeks = [];
    for (let w = U.weekStart(span.start); w <= end; w = U.addDays(w, 7)) {
      const e = U.addDays(w, 6), s = Reports.summary(w, e, st);
      weeks.push([`Semana ${weeks.length + 1}`, xDate(w), xDate(e), s.classDays, s.visits, s.cash, s.transfer, s.income, s.expenses, s.profit]);
    }
    weeks.reverse().forEach((r, i, a) => { r[0] = `Semana ${a.length - i}`; });
    table(ww, 4, [
      { h: '' }, { h: 'Del', fmt: DATE }, { h: 'Al', fmt: DATE }, { h: 'Clases', num: 1 }, { h: 'Asistencias', num: 1 },
      { h: 'Efectivo', num: 1, fmt: MONEY }, { h: 'Transferencia', num: 1, fmt: MONEY }, { h: 'Ingresos', num: 1, fmt: MONEY, bold: 1 },
      { h: 'Gastos', num: 1, fmt: MONEY }, { h: 'Ganancia', num: 1, fmt: MONEY, bold: 1, color: profitColor }
    ], weeks, { totals: { 0: 'label', 3: 'sum', 4: 'sum', 5: 'sum', 6: 'sum', 7: 'sum', 8: 'sum', 9: 'sum' }, bars: [7] });
    setup(ww, 4);

    // ---------- 3. Por día ----------
    const wd = wb.addWorksheet('Por día', { properties: { tabColor: { argb: C.fuchsia } } });
    widths(wd, [12, 12, 12, 14, 15, 15, 14]);
    title(wd, 'Ingresos por día de clase', sub, 7);
    const days = Reports.daily(span.start, end, st)
      .filter((d) => d.visits || d.income)
      .reverse()
      .map((d) => { const s = Reports.summary(d.key, d.key, st); return [xDate(d.key), U.weekdayShort(d.key), d.visits, s.cash, s.transfer, s.income, s.owedInPeriod]; });
    table(wd, 4, [
      { h: 'Fecha', fmt: DATE }, { h: 'Día' }, { h: 'Asistencias', num: 1 }, { h: 'Efectivo', num: 1, fmt: MONEY },
      { h: 'Transferencia', num: 1, fmt: MONEY }, { h: 'Ingresos', num: 1, fmt: MONEY, bold: 1 }, { h: 'Quedó a deber', num: 1, fmt: MONEY, color: (v) => (v ? C.red : null) }
    ], days, { totals: { 0: 'label', 2: 'sum', 3: 'sum', 4: 'sum', 5: 'sum', 6: 'sum' }, bars: [5] });
    setup(wd, 4);
    wd.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + days.length, column: 7 } };

    // ---------- 4. Gastos ----------
    const wg = wb.addWorksheet('Gastos', { properties: { tabColor: { argb: C.orange } } });
    widths(wg, [12, 30, 14]);
    title(wg, 'Gastos', sub, 3);
    const gastos = st.expenses.slice().sort((a, b) => b.date.localeCompare(a.date)).map((e) => [xDate(e.date), e.concept, e.amount]);
    table(wg, 4, [{ h: 'Fecha', fmt: DATE }, { h: 'Concepto' }, { h: 'Monto', num: 1, fmt: MONEY, bold: 1 }], gastos, { totals: { 0: 'label', 2: 'sum' }, bars: [2] });
    setup(wg, 4);

    // ---------- 5. Movimientos ----------
    const wm = wb.addWorksheet('Movimientos');
    widths(wm, [12, 8, 11, 28, 15, 13, 13, 13]);
    title(wm, 'Todos los movimientos', sub, 8);
    const mov = [
      ...st.payments.map((p) => ({ d: p.paid ? p.paidDate : p.date, t: p.time, row: [xDate(p.paid ? p.paidDate : p.date), p.time, 'Cobro', (Store.student(p.sid) || { name: '—' }).name, p.method === 'efectivo' ? 'Efectivo' : 'Transferencia', p.paid ? p.amount : null, null, p.paid ? 'Pagado' : 'Por cobrar'] })),
      ...st.expenses.map((e) => ({ d: e.date, t: '', row: [xDate(e.date), '', 'Gasto', e.concept, '', null, e.amount, ''] }))
    ].sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t)).map((x) => x.row);
    table(wm, 4, [
      { h: 'Fecha', fmt: DATE }, { h: 'Hora' }, { h: 'Tipo' }, { h: 'Alumna / concepto' }, { h: 'Forma de pago' },
      { h: 'Entrada', num: 1, fmt: MONEY, color: () => C.green }, { h: 'Salida', num: 1, fmt: MONEY, color: () => C.red },
      { h: 'Estado', color: (v) => (v === 'Por cobrar' ? C.red : null) }
    ], mov, { totals: { 0: 'label', 5: 'sum', 6: 'sum' } });
    setup(wm, 4);
    wm.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + mov.length, column: 8 } };

    // ---------- 6. Por cobrar ----------
    const wc = wb.addWorksheet('Por cobrar', { properties: { tabColor: { argb: 'FFDC2626' } } });
    widths(wc, [30, 14, 13, 14]);
    title(wc, 'Por cobrar', sub, 4);
    const owed = st.payments.filter((p) => !p.paid).sort((a, b) => a.date.localeCompare(b.date))
      .map((p) => [(Store.student(p.sid) || { name: '—' }).name, xDate(p.date), p.amount, U.diffDays(p.date, today)]);
    table(wc, 4, [{ h: 'Alumna' }, { h: 'Clase del', fmt: DATE }, { h: 'Monto', num: 1, fmt: MONEY, bold: 1, color: () => C.red }, { h: 'Días sin pagar', num: 1 }],
      owed.length ? owed : [['¡Nadie te debe! 🎉', null, null, null]], { totals: owed.length ? { 0: 'label', 2: 'sum' } : {} });
    setup(wc, 4);

    const buf = await wb.xlsx.writeBuffer();
    return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  return { build };
})();
