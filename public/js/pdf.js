// Reporte en PDF (jsPDF) para mandar por WhatsApp desde Android, donde Chrome no deja compartir Excel.
const Pdf = (() => {
  const FU = [162, 28, 175], OR = [249, 115, 22], PL = [112, 26, 117], INK = [31, 22, 48], MU = [107, 97, 120];
  const LINE = [233, 213, 238], PINK = [253, 242, 251], RED = [220, 38, 38], GREEN = [21, 128, 61];
  const W = 210, M = 14, BOTTOM = 284;
  const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  function build(per) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const st = Store.state;
    const today = U.key();
    const sum = Reports.summary(per.start, per.end, st);
    const money = U.money;
    let y = 0;

    const color = (c) => doc.setTextColor(c[0], c[1], c[2]);
    const fillC = (c) => doc.setFillColor(c[0], c[1], c[2]);
    const font = (size, style = 'normal', c = INK) => { doc.setFont('helvetica', style); doc.setFontSize(size); color(c); };
    const fit = (txt, w) => { let s = String(txt); if (doc.getTextWidth(s) <= w) return s; while (s.length > 1 && doc.getTextWidth(s + '…') > w) s = s.slice(0, -1); return s + '…'; };
    const ensure = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 16; } };

    // Encabezado con degradado
    for (let i = 0; i < 60; i++) { fillC(lerp(FU, OR, i / 59)); doc.rect((W / 60) * i, 0, W / 60 + 0.3, 30, 'F'); }
    font(22, 'bold', [255, 255, 255]); doc.text('OnlyDance · Reporte', M, 14);
    font(11, 'normal', [255, 255, 255]); doc.text(`${per.label}  ·  generado el ${U.dmy(today)} a las ${U.time()}`, M, 22);
    y = 40;

    // Tarjetas
    const owed = Reports.debts(today);
    const owedTotal = owed.reduce((t, d) => t + d.st.debt, 0);
    const cards = [['Ingresos', money(sum.income), FU], ['Gastos', money(sum.expenses), OR], ['Ganancia', money(sum.profit), sum.profit < 0 ? RED : GREEN], ['Te deben (hoy)', money(owedTotal), RED]];
    const cw = (W - 2 * M - 9) / 4;
    cards.forEach(([l, v, c], i) => {
      const x = M + i * (cw + 3);
      fillC(PINK); doc.roundedRect(x, y, cw, 22, 2, 2, 'F');
      fillC(c); doc.rect(x, y, cw, 1.2, 'F');
      font(8.5, 'bold', MU); doc.text(l, x + 3, y + 7);
      font(15, 'bold', c); doc.text(fit(v, cw - 6), x + 3, y + 16);
    });
    y += 30;

    function heading(t) { ensure(14); font(12.5, 'bold', PL); doc.text(t, M, y); y += 4; }
    // Tabla sencilla: cols [{h, w, right}] (w en mm), filas de texto
    function table(cols, rows, { total } = {}) {
      const rh = 7;
      const head = () => {
        fillC(PL); doc.rect(M, y, W - 2 * M, rh, 'F');
        font(9, 'bold', [255, 255, 255]);
        let x = M;
        cols.forEach((c) => { doc.text(c.h, c.right ? x + c.w - 2 : x + 2, y + 4.8, { align: c.right ? 'right' : 'left' }); x += c.w; });
        y += rh;
      };
      ensure(rh * 2); head();
      const all = total ? [...rows, total] : rows;
      all.forEach((r, ri) => {
        if (y + rh > BOTTOM) { doc.addPage(); y = 16; head(); }
        const isTotal = total && ri === all.length - 1;
        if (isTotal) { fillC([250, 232, 255]); doc.rect(M, y, W - 2 * M, rh, 'F'); } else if (ri % 2) { fillC(PINK); doc.rect(M, y, W - 2 * M, rh, 'F'); }
        doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.line(M, y + rh, W - M, y + rh);
        let x = M;
        cols.forEach((c, i) => {
          const v = r[i] == null ? '' : String(r[i]);
          font(9, isTotal || c.bold ? 'bold' : 'normal', c.color ? c.color(r[i], r) || INK : INK);
          doc.text(fit(v, c.w - 4), c.right ? x + c.w - 2 : x + 2, y + 4.8, { align: c.right ? 'right' : 'left' });
          x += c.w;
        });
        y += rh;
      });
      y += 7;
    }
    const full = W - 2 * M; // 182 mm

    heading('De dónde viene el dinero');
    const pct = (v) => (sum.income ? Math.round((v / sum.income) * 100) + '%' : '0%');
    table([{ h: 'Concepto', w: full - 70 }, { h: 'Monto', w: 40, right: 1 }, { h: '%', w: 30, right: 1 }], [
      [`Clases y semanas (${sum.singles} sueltas, ${sum.packs} semanas, pagos de deuda)`, money(sum.classesIncome), pct(sum.classesIncome)],
      ['Bebidas', money(sum.drinksIncome), pct(sum.drinksIncome)],
      ['Productos', money(sum.productsIncome), pct(sum.productsIncome)]
    ], { total: ['Total', money(sum.income), sum.income ? '100%' : ''] });

    heading('Asistencia');
    table([{ h: 'Asistencias', w: full / 4, right: 1 }, { h: 'Clases dadas', w: full / 4, right: 1 }, { h: 'Promedio por clase', w: full / 4, right: 1 }, { h: 'Alumnas distintas', w: full / 4, right: 1 }],
      [[sum.visits, sum.sessions, sum.sessions ? sum.avgPerClass.toFixed(1) : '0', sum.students]]);

    heading('Por instructor');
    const ir = Reports.byInstructor(per.start, per.end, st);
    table([{ h: 'Instructor', w: full - 120 }, { h: 'Asistencias', w: 40, right: 1, bold: 1 }, { h: 'Alumnas distintas', w: 40, right: 1 }, { h: 'Clases dadas', w: 40, right: 1 }],
      ir.length ? ir.map((r) => [r.name, r.visits, r.students, r.sessions]) : [['Sin instructores', '', '', '']]);

    heading(`Por cobrar (al ${U.dmy(today)})`);
    owed.sort((a, b) => b.st.debt - a.st.debt);
    table([{ h: 'Alumna', w: full - 105 }, { h: 'De hoy', w: 35, right: 1 }, { h: 'De antes', w: 35, right: 1 }, { h: 'Total', w: 35, right: 1, bold: 1, color: () => RED }],
      owed.length ? owed.map(({ s, st: x }) => [Store.label(s), x.debtToday ? money(x.debtToday) : '', x.debtBefore ? money(x.debtBefore) : '', money(x.debt)]) : [['Nadie debe', '', '', '']],
      owed.length ? { total: ['Total', money(owed.reduce((t, d) => t + d.st.debtToday, 0)), money(owed.reduce((t, d) => t + d.st.debtBefore, 0)), money(owedTotal)] } : {});

    heading('Inventario');
    const inR = (d) => d >= per.start && d <= per.end;
    const items = st.items.filter((i) => i.active).sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name));
    table([{ h: 'Producto', w: full - 105 }, { h: 'Quedan', w: 35, right: 1, bold: 1, color: (v) => (v <= 0 ? RED : v <= st.settings.lowStock ? OR : null) }, { h: 'Vendidas', w: 35, right: 1 }, { h: 'Vendido', w: 35, right: 1 }],
      items.length ? items.map((i) => { const s = st.sales.filter((x) => x.item === i.id && inR(x.date)); return [i.name, Store.stockOf(i.id), s.reduce((t, x) => t + x.qty, 0), money(s.reduce((t, x) => t + x.amount, 0))]; }) : [['Sin productos', '', '', '']]);

    const cats = Reports.byCategory(per.start, per.end, st);
    if (cats.length) {
      heading('Ropa: lo que más se vende');
      table([{ h: 'Categoría', w: full - 70 }, { h: 'Piezas', w: 35, right: 1, bold: 1 }, { h: 'Vendido', w: 35, right: 1 }], cats.map((c) => [c.tag, c.qty, money(c.amount)]));
    }

    heading('Gastos');
    table([{ h: 'Fecha', w: 30 }, { h: 'Concepto', w: full - 70 }, { h: 'Monto', w: 40, right: 1, bold: 1 }],
      sum.expenseList.length ? sum.expenseList.map((e) => [U.dmy(e.date), e.concept, money(e.amount)]) : [['', 'Sin gastos en este periodo', '']],
      sum.expenseList.length ? { total: ['', 'Total', money(sum.expenses)] } : {});

    // Pie de página
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      font(8, 'normal', MU);
      doc.text(`OnlyDance · ${per.label}`, M, 292);
      doc.text(`Página ${p} de ${pages}`, W - M, 292, { align: 'right' });
    }
    return doc.output('blob');
  }

  return { build };
})();
