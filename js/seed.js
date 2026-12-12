// Datos de ejemplo para la demo: ~2.5 meses de clases con alumnas inventadas.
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
  const CLASS_DAYS = { 1: '19:00', 3: '19:00', 5: '19:00', 6: '09:00' }; // lun, mié, vie 7pm · sáb 9am

  // Números al azar pero siempre iguales (para que la demo se vea igual cada vez)
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  function build(today = U.key()) {
    const r = rng(20261212);
    const start = U.monthStart(U.addMonths(today, -2)); // desde el día 1 de hace dos meses
    const students = NAMES.map((name, i) => {
      // perfil de cada alumna: qué tan seguido viene y cuándo empezó/dejó de venir
      const freq = [0.85, 0.7, 0.55, 0.35][i % 4] * (0.8 + r() * 0.3);
      let from = start, until = today;
      if (i % 9 === 4) until = U.addDays(today, -(35 + Math.floor(r() * 25)));  // dejaron de venir → archivadas
      if (i % 11 === 7) from = U.addDays(today, -(6 + Math.floor(r() * 10)));    // nuevas
      return { id: 's' + (i + 1), name, created: from, freq, from, until, transfer: r() < 0.3 };
    });

    const payments = [];
    let pid = 0;
    for (let d = start; d <= today; d = U.addDays(d, 1)) {
      const wd = U.toDate(d).getDay();
      if (!CLASS_DAYS[wd]) continue;
      const isToday = d === today;
      const [hh, mm] = CLASS_DAYS[wd].split(':').map(Number);
      let minute = 0;
      students.forEach((s) => {
        if (d < s.from || d > s.until) return;
        if (r() > s.freq * (wd === 6 ? 1.1 : 1)) return;
        if (isToday && r() < 0.35) return; // hoy la clase va a la mitad
        minute += 1 + Math.floor(r() * 2);
        const t = `${U.pad(hh - 1 + Math.floor((mm + 40 + minute) / 60))}:${U.pad((mm + 40 + minute) % 60)}`;
        const amount = r() < 0.08 ? 40 : 50; // a veces descuento
        const method = s.transfer ? (r() < 0.8 ? 'transferencia' : 'efectivo') : (r() < 0.1 ? 'transferencia' : 'efectivo');
        const owes = U.diffDays(d, today) < 12 && r() < 0.05;
        payments.push({ id: 'p' + (++pid), sid: s.id, date: d, time: t, amount, method, paid: !owes, paidDate: owes ? null : d });
      });
    }

    const expenses = [];
    let eid = 0;
    for (let m = U.monthStart(start); m <= today; m = U.addMonths(m, 1)) {
      const d1 = m < start ? start : m;
      expenses.push({ id: 'e' + (++eid), date: d1, concept: 'Renta del salón', amount: 1500 });
      const d5 = U.addDays(m, 4);
      if (d5 >= start && d5 <= today) expenses.push({ id: 'e' + (++eid), date: d5, concept: 'Spotify (música)', amount: 129 });
      const d15 = U.addDays(m, 14);
      if (d15 >= start && d15 <= today) expenses.push({ id: 'e' + (++eid), date: d15, concept: 'Garrafones de agua', amount: 180 });
    }
    const dB = U.addDays(today, -40);
    expenses.push({ id: 'e' + (++eid), date: dB, concept: 'Bocina nueva', amount: 1299 });

    return {
      v: 1,
      students: students.map(({ id, name, created }) => ({ id, name, created })),
      payments, expenses,
      settings: { price: 50, archiveDays: 30 },
      meta: { demo: true, welcomed: true, lastChange: Date.now() }
    };
  }

  return { build };
})();
