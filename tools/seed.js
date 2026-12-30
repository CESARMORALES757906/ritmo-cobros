// Datos de ejemplo para la demo: ~2.5 meses de clases, instructores, horario, saldo e inventario.
// Se generan como operaciones (igual que si alguien las hubiera capturado) y se suben al servidor.
const Seed = (() => {
  const NAMES = [
    'María Fernanda López', 'Guadalupe Hernández', 'Ana Sofía Martínez', 'Rosa Elena García', 'Claudia Ramírez',
    'Patricia Sánchez', 'Verónica Torres', 'Gabriela Flores', 'Mariana Ruiz', 'Alejandra Díaz',
    'Leticia Morales', 'Adriana Jiménez', 'Silvia Castillo', 'Norma Vázquez', 'Laura Gómez',
    'Elizabeth Mendoza', 'Karla Ortiz', 'Daniela Reyes', 'Lucía Romero', 'Teresa Aguilar',
    'Martha Delgado', 'Yolanda Cruz', 'Fernanda Navarro', 'Paola Domínguez', 'Carmen Vega',
    'Diana Herrera', 'Irma Medina', 'Sandra Castro', 'Josefina Guerrero', 'Itzel Ramos',
    'Brenda Salazar', 'Andrea Ríos', 'Mónica Peña', 'Lorena Campos', 'Ximena Fuentes',
    'Beatriz Cervantes', 'Susana Lara', 'Valeria Cortés'
  ];
  const INSTS = [['i1', 'Ana Paula'], ['i2', 'Karla'], ['i3', 'Luis Ángel']];
  // [día (0=dom), inicio, fin, instructor]
  const SLOTS = [[1, '19:00', '20:00', 'i1'], [3, '19:00', '20:00', 'i1'], [5, '19:00', '20:00', 'i1'],
    [2, '19:00', '20:00', 'i2'], [4, '19:00', '20:00', 'i2'], [2, '08:00', '09:00', 'i3'], [4, '08:00', '09:00', 'i3'], [6, '09:00', '10:00', 'i3']];
  const ITEMS = [
    ['b1', 'bebidas', 'Agua 600 ml', 15, 48], ['b2', 'bebidas', 'Electrolit', 35, 24], ['b3', 'bebidas', 'Gatorade', 30, 18], ['b4', 'bebidas', 'Café americano', 25, 0],
    ['p1', 'productos', 'Playera OnlyDance', 250, 20, 'Playeras'], ['p2', 'productos', 'Mayones', 350, 12, 'Mayones'], ['p3', 'productos', 'Toalla', 120, 15, 'Accesorios'], ['p4', 'productos', 'Termo', 180, 6, 'Accesorios'], ['p5', 'productos', 'Calcetas', 80, 10, 'Calcetas']
  ];

  // Números al azar pero siempre iguales (para que la demo se vea igual cada vez)
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  function build(today = U.key(), user = 'Demo') {
    const r = rng(20261214);
    const ops = [];
    let n = 0;
    const op = (t, d, date, time = '08:00') => { ops.push({ id: `demo-${++n}`, t, d, u: user, ts: `${date}T${time}:00` }); return d; };
    const start = U.monthStart(U.addMonths(today, -2));

    op('meta', { demo: true }, start);
    op('settings', { priceClass: 30, pricePack: 130, packClasses: 5, archiveDays: 30 }, start);
    INSTS.forEach(([id, name]) => op('inst.add', { id, name }, start));
    SLOTS.forEach(([day, s, e, iid], i) => op('slot.add', { id: 'h' + (i + 1), day, start: s, end: e, iid }, start));
    ITEMS.forEach(([id, cat, name, price, qty, tag]) => op('item.add', { id, cat, name, price, qty, tag, date: start, time: '08:00' }, start));

    // Perfil de cada alumna
    const studs = NAMES.map((name, i) => {
      const freq = [0.8, 0.6, 0.45, 0.3][i % 4] * (0.8 + r() * 0.3);
      let from = start, until = today;
      if (i % 9 === 4) until = U.addDays(today, -(35 + Math.floor(r() * 25)));  // dejaron de venir → archivadas
      if (i % 11 === 7) from = U.addDays(today, -(6 + Math.floor(r() * 10)));    // nuevas
      return { id: 's' + (i + 1), name, from, until, freq, packer: r() < 0.55, transfer: r() < 0.3, late: r() < 0.12, credit: 0, added: false, morning: r() < 0.25 };
    });
    const stock = Object.fromEntries(ITEMS.map(([id, , , , q]) => [id, q]));
    // cumpleaños: la primera cumple mañana (para ver el aviso) y algunas tienen fecha
    const bdayOf = (s) => { const i = +s.id.slice(1); return i === 1 ? U.addDays(today, 1).slice(5) : i % 5 === 0 ? `${U.pad((i % 12) + 1)}-${U.pad((i % 27) + 1)}` : ''; };
    const hhmm = (base, plus) => { const m = Store.mins(base) + plus; return `${U.pad(Math.floor(m / 60) % 24)}:${U.pad(m % 60)}`; };

    for (let d = start; d <= today; d = U.addDays(d, 1)) {
      const wd = U.toDate(d).getDay();
      const daySlots = SLOTS.map((x, i) => ({ id: 'h' + (i + 1), day: x[0], start: x[1], iid: x[3] })).filter((x) => x.day === wd);
      // gastos del mes
      if (d.slice(8) === '01' || d === start) op('exp.add', { id: `e-renta-${d}`, date: d, concept: 'Renta del salón', amount: 3500 }, d);
      if (d.slice(8) === '05') op('exp.add', { id: `e-spot-${d}`, date: d, concept: 'Spotify (música)', amount: 129 }, d);
      if (d.slice(8) === '15') op('exp.add', { id: `e-agua-${d}`, date: d, concept: 'Garrafones de agua', amount: 180 }, d);
      if (d === U.addDays(today, -40)) op('exp.add', { id: 'e-bocina', date: d, concept: 'Bocina nueva', amount: 1299 }, d);

      for (const sl of daySlots) {
        const isMorning = sl.start < '12:00';
        const isToday = d === today;
        let minute = -15;
        for (const s of studs) {
          if (d < s.from || d > s.until) continue;
          if (isMorning !== s.morning && r() > 0.08) continue;
          if (r() > s.freq * (wd === 6 ? 1.1 : 1)) continue;
          if (isToday && r() < 0.3) continue; // hoy la clase va a la mitad
          minute += 1 + Math.floor(r() * 2);
          const t = hhmm(sl.start, minute);
          if (!s.added) { op('student.add', { id: s.id, name: s.name, date: d, bday: bdayOf(s) }, d, t); s.added = true; }
          // compra antes de clase
          if (s.credit <= 0 && s.packer && !(isToday && r() < 0.5)) {
            op('buy.add', { id: `buy${n}`, sid: s.id, date: d, time: t, kind: 'semana', classes: 5, amount: 130, cover: [] }, d, t);
            s.credit += 5;
          } else if (s.credit <= 0 && !s.late && !isToday && r() < 0.85) {
            op('buy.add', { id: `buy${n}`, sid: s.id, date: d, time: t, kind: 'clase', classes: 1, amount: 30, cover: [] }, d, t);
            s.credit += 1;
          }
          const units = r() < 0.04 && s.credit >= 2 ? 2 : 1;
          const a = op('att.add', { id: `att${n}`, sid: s.id, date: d, time: t, slot: sl.id, iid: sl.iid, units, price: 30 }, d, t);
          const owes = Math.max(0, units - s.credit);
          s.credit = Math.max(0, s.credit - units);
          if (owes && !isToday) {
            // al final de la clase: casi todas pagan; algunas se quedan debiendo (deuda "de antes")
            const recent = U.diffDays(d, today) < 15;
            if (!(recent && (s.late || r() < 0.15))) {
              const te = hhmm(sl.start, 62);
              if (s.packer && r() < 0.6) { op('buy.add', { id: `buy${n}`, sid: s.id, date: d, time: te, kind: 'semana', classes: 5, amount: 130, cover: [a.id] }, d, te); s.credit += 5 - owes; }
              else op('pay.add', { id: `pay${n}`, sid: s.id, date: d, time: te, amount: owes * 30, atts: [a.id] }, d, te);
            }
          }
          // ventas de bebidas
          if (r() < 0.3) {
            const it = r() < 0.6 ? 'b1' : r() < 0.6 ? 'b2' : 'b3';
            if (stock[it] > 0) { const pr = ITEMS.find((x) => x[0] === it)[3]; stock[it]--; const owesIt = isToday ? r() < 0.5 : U.diffDays(d, today) < 10 && s.late && r() < 0.5; op('sale.add', { id: `sale${n}`, item: it, sid: s.id, paid: !owesIt, qty: 1, price: pr, amount: pr, date: d, time: t }, d, t); }
          }
        }
        // ropa, de vez en cuando
        const buyers = studs.filter((x) => x.added && x.from <= d && x.until >= d);
        if (r() < 0.12 && buyers.length) {
          const b = buyers[Math.floor(r() * buyers.length)];
          const it = ['p1', 'p2', 'p3', 'p4', 'p5'][Math.floor(r() * 5)];
          const pr = ITEMS.find((x) => x[0] === it)[3];
          if (stock[it] > 0) { stock[it]--; op('sale.add', { id: `sale${n}`, item: it, sid: b.id, paid: true, qty: 1, price: pr, amount: pr, date: d, time: hhmm(sl.start, 65) }, d, hhmm(sl.start, 65)); }
        }
      }
      // surtir bebidas cada lunes
      if (wd === 1 && d !== start) {
        [['b1', 24], ['b2', 12], ['b3', 12]].forEach(([it, q]) => { if (stock[it] < 20) { stock[it] += q; op('stock.add', { id: `stk${n}`, item: it, qty: q, date: d, time: '10:00' }, d, '10:00'); } });
      }
    }
    return ops;
  }

  return { build };
})();
