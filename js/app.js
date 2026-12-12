// Pantallas de Ritmo.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const { esc, money } = U;
  const app = $('#app');
  const S = () => Store.state;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  const ICON = {
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="4"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.4.2 4.2 1.8 5 4.4"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 12 4l9 5.5M4.5 10v8M9.5 10v8M14.5 10v8M19.5 10v8M3 20h18"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.4 2.4M15.3 15.3l2.4 2.4M6.3 17.7l2.4-2.4M15.3 8.7l2.4-2.4"/></svg>',
    wave: '<svg viewBox="0 0 48 48" fill="#fff"><rect x="6" y="18" width="5" height="12" rx="2.5"/><rect x="14" y="10" width="5" height="28" rx="2.5"/><rect x="22" y="4" width="5" height="40" rx="2.5"/><rect x="30" y="12" width="5" height="24" rx="2.5"/><rect x="38" y="19" width="5" height="10" rx="2.5"/></svg>'
  };
  const METHOD = { efectivo: { label: 'Efectivo' }, transferencia: { label: 'Transferencia' } };
  const mIcon = (m) => `<span class="mi">${m === 'efectivo' ? ICON.cash : ICON.bank}</span>`;
  const avatar = (name, cls = '') => `<span class="av ${cls}" style="background:${U.avatarColor(name)}">${esc(U.initials(name))}</span>`;

  // ================= Utilidades de interfaz =================
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function modal({ title, html = '', buttons = [], onOpen }) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'modal-wrap';
      wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="grab"></div>
        ${title ? `<h3>${esc(title)}</h3>` : ''}<div class="m-body">${html}</div>
        ${buttons.length ? `<div class="m-actions">${buttons.map((b, i) => `<button class="btn block ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>` : ''}</div>`;
      const close = (v) => { wrap.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
      const onKey = (e) => { if (e.key === 'Escape') close(null); };
      wrap.addEventListener('click', async (e) => {
        if (e.target === wrap) return close(null);
        const btn = e.target.closest('button[data-i]');
        if (!btn) return;
        const b = buttons[+btn.dataset.i];
        let v = b.value;
        if (typeof b.value === 'function') { v = await b.value(wrap); if (v === false) return; }
        close(v);
      });
      document.addEventListener('keydown', onKey);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      document.body.appendChild(wrap);
      if (onOpen) onOpen(wrap, close);
    });
  }
  const confirmBox = (title, html, ok, danger) => modal({ title, html, buttons: [{ label: ok, cls: danger ? 'danger' : 'primary', value: true }, { label: 'Cancelar', cls: 'ghost', value: false }] });

  async function deliver(blob, filename, title) {
    const file = new File([blob], filename, { type: blob.type });
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    const buttons = [];
    if (canShare) buttons.push({ label: 'Compartir / Guardar', cls: 'primary', value: 'share' });
    buttons.push({ label: 'Descargar', cls: canShare ? '' : 'primary', value: 'download' });
    buttons.push({ label: 'Cerrar', cls: 'ghost', value: null });
    const how = await modal({ title, html: `<p><b>${esc(filename)}</b></p><p>${canShare ? 'Mándalo por WhatsApp o correo, o guárdalo en Archivos.' : 'Se guardará en tus descargas.'}</p>`, buttons });
    if (how === 'share') { try { await navigator.share({ files: [file], title: filename }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    if (how) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }

  // ================= Navegación =================
  let tab = 'hoy';
  let cleanup = null;
  function go(t) { tab = t; history.replaceState(null, '', '#/' + t); render(); window.scrollTo(0, 0); }
  window.addEventListener('hashchange', () => { tab = location.hash.replace(/^#\/?/, '') || 'hoy'; render(); });

  function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    document.body.classList.toggle('welcome-on', !S().meta.welcomed);
    if (!S().meta.welcomed) return viewWelcome();
    if (tab === 'alumnas') viewStudents();
    else if (tab === 'reportes') viewReports();
    else if (tab === 'ajustes') viewSettings();
    else { tab = 'hoy'; viewToday(); }
    renderTabbar();
  }

  function renderTabbar() {
    let bar = $('.tabbar');
    if (!bar) { bar = document.createElement('nav'); bar.className = 'tabbar'; document.body.appendChild(bar); }
    const items = [['hoy', 'Hoy', ICON.today], ['alumnas', 'Alumnas', ICON.people], ['reportes', 'Reportes', ICON.chart]];
    bar.innerHTML = items.map(([k, l, i]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${i}${l}</button>`).join('');
    bar.onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
  }

  const header = (title, sub) => `<header class="top"><h1>${title}${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</h1>
    <button class="icon-btn" data-go="ajustes" aria-label="Ajustes">${ICON.gear}</button></header>`;
  app.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

  // ================= Bienvenida =================
  function viewWelcome() {
    const bar = $('.tabbar'); if (bar) bar.remove();
    app.innerHTML = `<div class="welcome">
      <div class="logo-big">${ICON.wave}</div>
      <h1>Ritmo</h1>
      <p>Los cobros de tus clases, sin libreta.</p>
      <div class="feat">
        <div>Escribe 2 letras y aparece tu alumna</div>
        <div>Cobra en 2 toques, se guarda solo</div>
        <div>Tus ingresos del día, semana y mes</div>
        <div>Excel con tus cuentas, listo</div>
      </div>
      <button class="btn big light" id="demo">Ver con datos de ejemplo</button>
      <button class="btn big clear" id="empty">Empezar desde cero</button>
    </div>`;
    $('#demo').onclick = () => { Store.replace(Seed.build()); persist(); go('hoy'); toast('Datos de ejemplo cargados'); };
    $('#empty').onclick = () => { Store.setMeta('welcomed', true); persist(); go('hoy'); };
  }

  async function persist() { try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {} }

  // ================= Hoy =================
  function viewToday() {
    const today = U.key();
    let q = '';
    let highlight = null;

    app.innerHTML = `${header('<span class="logo">Ritmo</span>', U.longDate(today))}
      <div class="wrap">
        <div id="banners"></div>
        <div class="hero" id="hero"></div>
        <div class="search">
          ${ICON.search}
          <input id="q" type="search" placeholder="Buscar o agregar alumna…" autocomplete="off" autocapitalize="words" enterkeyhint="go" aria-label="Buscar alumna">
          <button class="icon-btn clear" id="clr" hidden aria-label="Borrar búsqueda">${ICON.x}</button>
        </div>
        <div id="sugg"></div>
        <div class="section"><h2>Clase de hoy</h2><span class="small" id="cnt"></span></div>
        <div id="list"></div>
      </div>`;

    const input = $('#q');

    function drawBanners() {
      let h = '';
      if (!isStandalone() && isIOS && localStorage.getItem('ritmo.hide.ios') !== '1') {
        h += `<div class="banner"><span class="e">${ICON.phone}</span><div><b>Instálala en tu iPhone</b>Compartir → “Agregar a inicio”</div><button class="x" data-hide="ios" aria-label="Cerrar">${ICON.x}</button></div>`;
      } else if (!isStandalone() && installEvent) {
        h += `<div class="banner"><span class="e">${ICON.phone}</span><div><b>Instala la app</b>Ábrela como app, sin internet</div><button class="btn primary" id="inst">Instalar</button></div>`;
      }
      $('#banners').innerHTML = h;
      const x = $('[data-hide]'); if (x) x.onclick = () => { localStorage.setItem('ritmo.hide.ios', '1'); drawBanners(); };
      const ib = $('#inst'); if (ib) ib.onclick = async () => { installEvent.prompt(); await installEvent.userChoice.catch(() => {}); installEvent = null; drawBanners(); };
    }

    function drawHero() {
      const ps = Store.paymentsOn(today);
      const paid = ps.filter((p) => p.paid);
      const total = paid.reduce((a, p) => a + p.amount, 0);
      const cash = paid.filter((p) => p.method === 'efectivo').reduce((a, p) => a + p.amount, 0);
      const owed = ps.filter((p) => !p.paid).reduce((a, p) => a + p.amount, 0);
      $('#hero').innerHTML = `<div class="lbl">Cobrado hoy</div>
        <div class="big num">${money(total)}</div>
        <div class="chips">
          <span class="chip">${U.plural(ps.length, 'alumna', 'alumnas')}</span>
          <span class="chip">${ICON.cash}${money(cash)}</span>
          <span class="chip">${ICON.bank}${money(total - cash)}</span>
          ${owed ? `<span class="chip">Te deben ${money(owed)}</span>` : ''}
        </div>`;
      $('#cnt').textContent = ps.length ? U.plural(ps.length, 'cobro', 'cobros') : '';
    }

    function drawList() {
      const ps = Store.paymentsOn(today);
      $('#list').innerHTML = ps.length ? `<div class="card"><ul class="rows">${ps.map((p) => {
        const s = Store.student(p.sid) || { name: '—' };
        return `<li><button class="row ${p.id === highlight ? 'pop' : ''}" data-pid="${p.id}">${avatar(s.name)}
          <span class="who"><b>${esc(s.name)}</b><small>${p.time} · ${mIcon(p.method)}${METHOD[p.method].label}</small></span>
          <span class="amt num ${p.paid ? '' : 'err'}">${money(p.amount)}${p.paid ? '' : '<small>te debe</small>'}</span></button></li>`;
      }).join('')}</ul></div>` : `<div class="card empty"><div class="art">${ICON.wave}</div><b>Aún no hay cobros hoy</b>Busca a tu primera alumna arriba.</div>`;
    }

    function highlightMatch(name) {
      const nq = U.norm(q);
      const nn = U.norm(name);
      let i = nn.startsWith(nq) ? 0 : nn.indexOf(' ' + nq);
      if (i > 0) i += 1;
      if (i < 0) i = nn.indexOf(nq);
      if (i < 0 || !nq) return esc(name);
      return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.trim().length)) + '</mark>' + esc(name.slice(i + q.trim().length));
    }

    function drawSugg() {
      $('#clr').hidden = !q;
      if (!q.trim()) { $('#sugg').innerHTML = ''; return; }
      const res = Store.search(q);
      const exact = Store.exactName(q);
      const todays = new Set(Store.paymentsOn(today).map((p) => p.sid));
      let h = res.map(({ s, st, archived }) => {
        const sub = todays.has(s.id) ? 'Ya pagó hoy'
          : archived ? `Archivada · sin venir ${U.ago(st.last)}`
          : st.debt ? `Debe ${money(st.debt)}`
          : st.visits ? `Vino ${U.ago(st.last)} · ${U.plural(st.visits, 'clase', 'clases')}` : 'Nueva';
        return `<button data-sid="${s.id}">${avatar(s.name)}<span class="who"><b>${highlightMatch(s.name)}</b><small>${sub}</small></span><span class="amt num">${money(st.lastPrice || S().settings.price)}</span></button>`;
      }).join('');
      if (!exact && U.cleanName(q).length >= 2) {
        h += `<button class="new" data-new="1"><span class="av">＋</span><span class="who"><b>Agregar “${esc(U.cleanName(q))}”</b><small>Alumna nueva</small></span></button>`;
      }
      $('#sugg').innerHTML = h ? `<div class="sugg">${h}</div>` : '';
    }

    input.addEventListener('input', () => { q = input.value; drawSugg(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = $('#sugg button'); if (b) b.click(); } });
    $('#clr').onclick = () => { q = ''; input.value = ''; drawSugg(); input.focus(); };
    $('#sugg').onclick = async (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      let sid = b.dataset.sid;
      let isNew = false;
      if (b.dataset.new) { isNew = true; sid = null; }
      const p = await chargeSheet(sid, isNew ? U.cleanName(q) : null);
      if (p) {
        highlight = p.id;
        q = ''; input.value = '';
        drawSugg(); drawHero(); drawList();
        const s = Store.student(p.sid);
        toast(p.paid ? `Cobrado ${money(p.amount)} · ${s.name}` : `${s.name} te debe ${money(p.amount)}`);
      }
    };
    $('#list').onclick = async (e) => {
      const b = e.target.closest('[data-pid]');
      if (!b) return;
      if (await paymentSheet(b.dataset.pid)) { drawHero(); drawList(); }
    };

    drawBanners(); drawHero(); drawList();
  }

  // Hoja para cobrar (alumna existente o nueva)
  function chargeSheet(sid, newName) {
    const s = sid ? Store.student(sid) : null;
    const name = s ? s.name : newName;
    const st = s ? Store.stats(s.id) : null;
    const today = U.key();
    const already = s ? Store.paymentsOn(today).filter((p) => p.sid === s.id) : [];
    const base = (st && st.lastPrice) || S().settings.price;
    let amount = base, method = 'efectivo', owes = false;
    if (s) { const last = S().payments.filter((p) => p.sid === s.id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0]; if (last) method = last.method; }
    const quick = [...new Set([S().settings.price - 10, S().settings.price, S().settings.price + 10, base])].filter((v) => v > 0).sort((a, b) => a - b);

    return modal({
      html: `<div class="charge-head">${avatar(name, 'big')}<div><b>${esc(name)}</b><small>${s ? (st.visits ? `${U.plural(st.visits, 'clase', 'clases')} · vino ${U.ago(st.last)}` : 'Primera clase') : 'Alumna nueva'}</small></div></div>
        ${already.length ? `<div class="notice">Ya pagó hoy a las ${already[0].time}. ¿Cobrar otra clase?</div>` : ''}
        ${st && st.debt ? `<div class="notice">Tiene ${money(st.debt)} pendiente. Se lo puedes cobrar en “Alumnas”.</div>` : ''}
        <div class="amount"><button class="icon-btn" id="minus" aria-label="Menos">−</button><output class="num" id="amt">${money(amount)}</output><button class="icon-btn" id="plus" aria-label="Más">+</button></div>
        <div class="quick" id="quick">${quick.map((v) => `<button data-v="${v}">${money(v)}</button>`).join('')}</div>
        <div class="method" id="method">
          <button data-m="efectivo"><span>${ICON.cash}</span>Efectivo</button>
          <button data-m="transferencia"><span>${ICON.bank}</span>Transferencia</button>
        </div>
        <label class="owe"><div><b>Me lo paga después</b><small>Queda como “te debe”</small></div><input type="checkbox" class="switch" id="owe"></label>`,
      buttons: [
        { label: `Cobrar ${money(amount)}`, cls: 'primary big', value: () => {
          let sidUse = sid;
          if (!sidUse) sidUse = Store.addStudent(newName).id;
          return Store.addPayment({ sid: sidUse, amount, method, paid: !owes });
        } },
        { label: 'Cancelar', cls: 'ghost', value: null }
      ],
      onOpen: (w) => {
        const sync = () => {
          $('#amt', w).textContent = money(amount);
          w.querySelectorAll('#quick button').forEach((b) => b.classList.toggle('on', +b.dataset.v === amount));
          w.querySelectorAll('#method button').forEach((b) => b.classList.toggle('on', b.dataset.m === method));
          $('button[data-i="0"]', w).textContent = owes ? `Anotar deuda de ${money(amount)}` : `Cobrar ${money(amount)}`;
        };
        $('#minus', w).onclick = () => { amount = Math.max(0, amount - 5); sync(); };
        $('#plus', w).onclick = () => { amount += 5; sync(); };
        $('#quick', w).onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { amount = +b.dataset.v; sync(); } };
        $('#method', w).onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) { method = b.dataset.m; sync(); } };
        $('#owe', w).onchange = (e) => { owes = e.target.checked; sync(); };
        sync();
      }
    });
  }

  // Hoja de un cobro ya hecho
  async function paymentSheet(pid) {
    const p = Store.payment(pid);
    if (!p) return false;
    const s = Store.student(p.sid) || { name: '—' };
    const other = p.method === 'efectivo' ? 'transferencia' : 'efectivo';
    const buttons = [];
    if (!p.paid) buttons.push({ label: 'Ya me pagó', cls: 'primary', value: 'paid' });
    buttons.push({ label: `Cambiar a ${METHOD[other].label}`, value: 'method' });
    buttons.push({ label: 'Eliminar cobro', cls: 'danger', value: 'del' });
    buttons.push({ label: 'Cerrar', cls: 'ghost', value: null });
    const act = await modal({
      html: `<div class="charge-head">${avatar(s.name, 'big')}<div><b>${esc(s.name)}</b><small>${U.longDate(p.date)} · ${p.time}</small></div></div>
        <div class="amount"><output class="num">${money(p.amount)}</output></div>
        <p style="text-align:center">${mIcon(p.method)}${METHOD[p.method].label} · ${p.paid ? '<b style="color:var(--ok)">Pagado</b>' : '<b style="color:var(--err)">Te debe</b>'}</p>`,
      buttons
    });
    if (act === 'paid') { Store.markPaid(pid); toast('Pago registrado'); return true; }
    if (act === 'method') { Store.updatePayment(pid, { method: other }); return true; }
    if (act === 'del') {
      if (await confirmBox('¿Eliminar cobro?', `<p>${esc(s.name)} · ${money(p.amount)}</p>`, 'Eliminar', true)) { Store.deletePayment(pid); toast('Cobro eliminado'); return true; }
    }
    return false;
  }

  // ================= Alumnas =================
  let studentFilter = 'activas';
  function viewStudents() {
    let q = '';
    app.innerHTML = `${header('Alumnas')}
      <div class="wrap">
        <div class="search" style="margin-top:6px">${ICON.search}<input id="q" type="search" placeholder="Buscar alumna…" autocomplete="off" aria-label="Buscar alumna"></div>
        <div class="seg" id="seg" style="margin-top:12px"></div>
        <div id="list" style="margin-top:12px"></div>
      </div>`;

    function draw() {
      const today = U.key();
      const all = S().students.map((s) => ({ s, st: Store.stats(s.id), archived: Store.isArchived(s.id, today) }));
      const groups = {
        activas: all.filter((x) => !x.archived),
        deben: all.filter((x) => x.st.debt > 0),
        archivadas: all.filter((x) => x.archived)
      };
      $('#seg').innerHTML = [['activas', 'Activas'], ['deben', 'Deben'], ['archivadas', 'Archivadas']]
        .map(([k, l]) => `<button class="${studentFilter === k ? 'on' : ''}" data-f="${k}">${l} (${groups[k].length})</button>`).join('');
      const nq = U.norm(q);
      let list = groups[studentFilter].filter((x) => !nq || U.norm(x.s.name).includes(nq));
      list.sort((a, b) => (studentFilter === 'deben' ? b.st.debt - a.st.debt : b.st.last.localeCompare(a.st.last) || a.s.name.localeCompare(b.s.name)));
      const info = studentFilter === 'archivadas'
        ? `<p class="small" style="margin:0 4px 10px;color:var(--muted)">Llevan más de ${S().settings.archiveDays} días sin venir. No se borran: si regresan, aparecen solas al buscarlas.</p>` : '';
      $('#list').innerHTML = info + (list.length ? `<div class="card"><ul class="rows">${list.map(({ s, st }) => `<li><button class="row" data-sid="${s.id}">${avatar(s.name)}
          <span class="who"><b>${esc(s.name)}</b><small>${U.plural(st.visits, 'clase', 'clases')} · ${st.visits ? 'vino ' + U.ago(st.last) : 'sin clases'}</small></span>
          <span class="amt num ${st.debt ? 'err' : ''}">${st.debt ? money(st.debt) + '<small>te debe</small>' : money(st.paid) + '<small>pagado</small>'}</span></button></li>`).join('')}</ul></div>`
        : `<div class="card empty"><div class="art">${ICON.wave}</div><b>${studentFilter === 'deben' ? '¡Nadie te debe!' : 'No hay alumnas aquí'}</b>${studentFilter === 'activas' ? 'Agrégalas desde “Hoy” al cobrarles.' : ''}</div>`);
    }
    $('#q').addEventListener('input', (e) => { q = e.target.value; draw(); });
    $('#seg').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { studentFilter = b.dataset.f; draw(); } };
    $('#list').onclick = async (e) => { const b = e.target.closest('[data-sid]'); if (b && await studentSheet(b.dataset.sid)) draw(); };
    draw();
  }

  async function studentSheet(sid) {
    const s = Store.student(sid);
    const st = Store.stats(sid);
    const ps = S().payments.filter((p) => p.sid === sid).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const buttons = [];
    if (st.debt) buttons.push({ label: `Ya me pagó ${money(st.debt)}`, cls: 'primary', value: 'paydebt' });
    buttons.push({ label: 'Cobrar una clase', cls: st.debt ? '' : 'primary', value: 'charge' });
    buttons.push({ label: 'Corregir nombre', value: 'rename' });
    buttons.push({ label: 'Eliminar alumna', cls: 'danger', value: 'del' });
    buttons.push({ label: 'Cerrar', cls: 'ghost', value: null });
    const act = await modal({
      html: `<div class="charge-head">${avatar(s.name, 'big')}<div><b>${esc(s.name)}</b><small>${st.visits ? `Última vez: ${U.longDate(st.last)}` : 'Sin clases todavía'}</small></div></div>
        <div class="stats"><div><b class="num">${st.visits}</b><small>clases</small></div><div><b class="num">${money(st.paid)}</b><small>pagado</small></div><div><b class="num" style="color:${st.debt ? 'var(--err)' : 'inherit'}">${money(st.debt)}</b><small>debe</small></div></div>
        ${ps.length ? `<ul class="hist">${ps.slice(0, 30).map((p) => `<li><span>${U.weekdayShort(p.date)} ${U.shortDate(p.date)} · ${mIcon(p.method)}</span><b style="color:${p.paid ? 'inherit' : 'var(--err)'}">${money(p.amount)}${p.paid ? '' : ' (debe)'}</b></li>`).join('')}</ul>` : ''}`,
      buttons
    });
    if (act === 'paydebt') { S().payments.filter((p) => p.sid === sid && !p.paid).forEach((p) => Store.markPaid(p.id)); toast('Deuda pagada'); return true; }
    if (act === 'charge') { const p = await chargeSheet(sid); if (p) toast(`Cobrado ${money(p.amount)} · ${s.name}`); return true; }
    if (act === 'rename') {
      const name = await modal({ title: 'Corregir nombre', html: `<label class="field"><input type="text" value="${esc(s.name)}" autocomplete="off"></label>`,
        buttons: [{ label: 'Guardar', cls: 'primary', value: (w) => U.cleanName($('input', w).value) || false }, { label: 'Cancelar', cls: 'ghost', value: null }],
        onOpen: (w) => { const i = $('input', w); i.focus(); i.select(); } });
      if (name) { Store.renameStudent(sid, name); return true; }
    }
    if (act === 'del') {
      if (await confirmBox('¿Eliminar alumna?', `<p>Se borrará <b>${esc(s.name)}</b> y sus ${U.plural(st.visits, 'cobro', 'cobros')}. Tus reportes ya no los contarán.</p>`, 'Eliminar', true)) { Store.deleteStudent(sid); toast('Alumna eliminada'); return true; }
    }
    return false;
  }

  // ================= Reportes =================
  let rKind = 'semana';
  let rAnchor = U.key();
  function viewReports() {
    const today = U.key();
    const per = Reports.period(rKind, rAnchor);
    const cur = Reports.summary(per.start, per.end);
    const prevP = Reports.period(rKind, per.prev);
    const isCurrent = per.end >= today;
    // si el periodo va a la mitad, se compara contra los mismos días del periodo anterior (justo)
    const prevEnd = isCurrent && rKind !== 'dia' ? U.addDays(prevP.start, U.diffDays(per.start, today)) : prevP.end;
    const prev = Reports.summary(prevP.start, prevEnd < prevP.end ? prevEnd : prevP.end);
    const pct = prev.income ? Math.round(((cur.income - prev.income) / prev.income) * 100) : null;
    const delta = pct === null ? '' : `${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct)}% vs ${per.prevLabel}${isCurrent && rKind !== 'dia' ? ' (mismos días)' : ''}`;
    const owedAll = Reports.owedTotal();

    app.innerHTML = `${header('Reportes')}
      <div class="wrap">
        <div class="seg" id="kind">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, l]) => `<button class="${rKind === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div>
        <div class="period"><button class="icon-btn" id="prev" aria-label="Anterior">${ICON.left}</button><b>${esc(per.label)}</b><button class="icon-btn" id="next" aria-label="Siguiente" ${isCurrent ? 'disabled' : ''}>${ICON.right}</button></div>
        <div class="kpis">
          <div class="kpi wide"><div class="k">Ingresos</div><div class="v num">${money(cur.income)}</div><div class="d">${delta}</div></div>
          <div class="kpi"><div class="k">Gastos</div><div class="v num">${money(cur.expenses)}</div></div>
          <div class="kpi"><div class="k">Ganancia</div><div class="v num ${cur.profit < 0 ? 'err' : 'ok'}">${money(cur.profit)}</div></div>
          <div class="kpi"><div class="k">Asistencias</div><div class="v num">${cur.visits}</div><div class="d" style="color:var(--muted)">${cur.classDays ? `${cur.avgPerClass.toFixed(0)} por clase` : 'sin clases'}</div></div>
          <div class="kpi"><div class="k">Te deben (total)</div><div class="v num ${owedAll ? 'err' : ''}">${money(owedAll)}</div></div>
        </div>
        ${rKind === 'dia' ? '' : `<div class="panel"><h3>Ingresos por día <small>· toca una barra</small></h3><div id="chart"></div></div>`}
        <div class="panel"><h3>Cómo te pagan</h3><div id="split"></div></div>
        ${rKind === 'dia' ? `<div class="panel"><h3>Cobros del día</h3><div id="daylist"></div></div>` : `<div class="panel"><h3>Las que más vinieron</h3><ul class="rank" id="rank"></ul></div>`}
        <div class="panel"><h3 style="display:flex;justify-content:space-between;align-items:center">Gastos <button class="btn ghost" id="addexp" style="min-height:34px;padding:0 6px">＋ Agregar</button></h3><div id="exp"></div></div>
        <button class="btn primary block big" id="excel" style="margin-top:16px">Exportar Excel de cuentas</button>
      </div>`;

    $('#kind').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { rKind = b.dataset.k; rAnchor = today; render(); } };
    $('#prev').onclick = () => { rAnchor = per.prev; render(); };
    $('#next').onclick = () => { if (!isCurrent) { rAnchor = per.next > today ? today : per.next; render(); } };

    if (rKind !== 'dia') {
      const days = Reports.daily(per.start, per.end);
      Charts.bars($('#chart'), days.map((d) => ({
        key: d.key,
        label: rKind === 'semana' ? U.weekdayShort(d.key) : String(+d.key.slice(8)),
        value: d.income,
        muted: d.key > today,
        tip: `${U.weekdayShort(d.key)} ${U.shortDate(d.key)} · ${U.plural(d.visits, 'alumna', 'alumnas')}`
      })));
    }
    Charts.split($('#split'), [
      { label: 'Efectivo', value: cur.cash, color: 'var(--cash)' },
      { label: 'Transferencia', value: cur.transfer, color: 'var(--transfer)' }
    ]);
    if (rKind === 'dia') {
      const ps = Store.paymentsOn(per.start);
      $('#daylist').innerHTML = ps.length ? `<ul class="rows">${ps.map((p) => { const s = Store.student(p.sid) || { name: '—' }; return `<li><div class="row" style="cursor:default">${avatar(s.name)}<span class="who"><b>${esc(s.name)}</b><small>${p.time} · ${mIcon(p.method)}</small></span><span class="amt num ${p.paid ? '' : 'err'}">${money(p.amount)}</span></div></li>`; }).join('')}</ul>` : '<p class="small" style="color:var(--muted)">No hubo clase este día.</p>';
    } else {
      const top = Reports.top(per.start, per.end, 5);
      const mx = top.length ? top[0].visits : 1;
      $('#rank').innerHTML = top.length ? top.map(({ s, visits }) => `<li>${avatar(s.name)}<div class="bar-bg"><span>${esc(s.name)}</span><i style="width:${(visits / mx) * 100}%"></i></div><b>${U.plural(visits, 'clase', 'clases')}</b></li>`).join('') : '<p class="small" style="color:var(--muted)">Sin clases en este periodo.</p>';
    }
    $('#exp').innerHTML = cur.expenseList.length ? `<ul class="rows">${cur.expenseList.map((e) => `<li><button class="row" data-eid="${e.id}" style="min-height:52px;padding:8px 2px"><span class="who"><b>${esc(e.concept)}</b><small>${U.shortDate(e.date)}</small></span><span class="amt num" style="color:var(--orange)">−${money(e.amount)}</span></button></li>`).join('')}</ul>` : '<p class="small" style="color:var(--muted)">Sin gastos en este periodo.</p>';
    $('#exp').onclick = async (e) => {
      const b = e.target.closest('[data-eid]');
      if (!b) return;
      const ex = S().expenses.find((x) => x.id === b.dataset.eid);
      if (ex && await confirmBox('¿Eliminar gasto?', `<p>${esc(ex.concept)} · ${money(ex.amount)}</p>`, 'Eliminar', true)) { Store.deleteExpense(ex.id); render(); }
    };
    $('#addexp').onclick = addExpense;
    $('#excel').onclick = exportExcel;
  }

  async function addExpense() {
    const res = await modal({
      title: 'Nuevo gasto',
      html: `<label class="field"><span>¿En qué fue?</span><input id="c" type="text" placeholder="Ej. Renta del salón" autocomplete="off"></label>
        <label class="field"><span>¿Cuánto?</span><input id="a" type="number" inputmode="decimal" min="0" placeholder="$0"></label>
        <label class="field"><span>Fecha</span><input id="d" type="date"></label>`,
      buttons: [{ label: 'Guardar gasto', cls: 'primary', value: (w) => {
        const amount = parseFloat($('#a', w).value);
        if (!(amount > 0)) { $('#a', w).focus(); return false; }
        return { concept: $('#c', w).value, amount, date: $('#d', w).value || U.key() };
      } }, { label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w) => { $('#d', w).value = U.key(); $('#d', w).max = U.key(); $('#c', w).focus(); }
    });
    if (res) { Store.addExpense(res); toast('Gasto guardado'); render(); }
  }

  async function exportExcel() {
    toast('Preparando Excel…');
    await new Promise((r) => setTimeout(r, 30));
    try {
      const blob = await Excel.build();
      deliver(blob, `Ritmo_cuentas_${U.key()}.xlsx`, 'Excel listo');
    } catch (e) {
      console.error(e);
      modal({ title: 'No se pudo crear el Excel', html: `<p>${esc(e.message)}</p>`, buttons: [{ label: 'Ok', cls: 'primary', value: null }] });
    }
  }

  // ================= Ajustes =================
  function viewSettings() {
    const st = S().settings;
    app.innerHTML = `<header class="top"><button class="icon-btn" data-go="hoy" aria-label="Atrás">${ICON.left}</button><h1 style="font-size:22px">Ajustes</h1></header>
      <div class="wrap">
        ${S().meta.demo ? `<div class="banner"><span class="e">${ICON.spark}</span><div><b>Estás viendo datos de ejemplo</b>Cuando quieras usarla de verdad, bórralos abajo.</div></div>` : ''}
        <div class="card">
          <div class="set"><h3>Precio por clase</h3><p>Se pone solo al cobrar (lo puedes cambiar en cada cobro).</p>
            <div class="stepper"><button class="icon-btn" id="pm">−</button><output class="num" id="price">${money(st.price)}</output><button class="icon-btn" id="pp">+</button></div></div>
          <div class="set"><h3>Archivar alumnas</h3><p>Si no vienen en estos días, se guardan aparte (sin borrarse).</p>
            <div class="stepper"><button class="icon-btn" id="am">−</button><output class="num" id="arch">${st.archiveDays} días</output><button class="icon-btn" id="ap">+</button></div></div>
        </div>
        <div class="section"><h2>Tus cuentas</h2></div>
        <div class="card"><div class="set"><h3>Excel de cuentas</h3><p>Resumen por mes, semana y día, gastos y quién te debe.</p><button class="btn primary block" id="excel">Exportar Excel</button></div></div>
        <div class="section"><h2>Datos</h2></div>
        <div class="card">
          <div class="set"><h3>Datos de ejemplo</h3><p>Carga 2 meses de clases inventadas para ver cómo se ve.</p><button class="btn block" id="demo">Cargar ejemplo</button></div>
          <div class="set"><h3>Borrar todo</h3><p>Deja la app vacía para empezar a usarla de verdad.</p><button class="btn danger block" id="wipe">Borrar todos los datos</button></div>
        </div>
        ${isStandalone() ? '' : `<div class="section"><h2>Instalar</h2></div><div class="card"><div class="set">${isIOS
          ? '<ol class="how"><li>Ábrela en Safari</li><li>Toca Compartir</li><li>Elige “Agregar a inicio”</li></ol>'
          : '<ol class="how"><li>Ábrela en Chrome</li><li>Toca ⋮</li><li>Elige “Instalar app”</li></ol>'}</div></div>`}
        <p class="small" style="text-align:center;color:var(--muted);margin:22px 0">Ritmo · versión ${esc(self.APP_VERSION)}<br>Tus datos se quedan en este celular.</p>
      </div>`;
    const setPrice = (v) => { v = Math.max(5, v); Store.setSetting('price', v); $('#price').textContent = money(v); };
    const setArch = (v) => { v = Math.max(7, Math.min(120, v)); Store.setSetting('archiveDays', v); $('#arch').textContent = v + ' días'; };
    $('#pm').onclick = () => setPrice(S().settings.price - 5);
    $('#pp').onclick = () => setPrice(S().settings.price + 5);
    $('#am').onclick = () => setArch(S().settings.archiveDays - 1);
    $('#ap').onclick = () => setArch(S().settings.archiveDays + 1);
    $('#excel').onclick = exportExcel;
    $('#demo').onclick = async () => {
      if (S().payments.length && !S().meta.demo && !(await confirmBox('¿Cargar ejemplo?', '<p>Se reemplazarán tus datos actuales por los de ejemplo.</p>', 'Cargar ejemplo', true))) return;
      Store.replace(Seed.build()); toast('Datos de ejemplo cargados'); go('hoy');
    };
    $('#wipe').onclick = async () => {
      if (await confirmBox('¿Borrar todo?', '<p>Se borrarán alumnas, cobros y gastos de este celular. No se puede deshacer.</p>', 'Borrar todo', true)) { Store.wipe(); toast('Listo, app vacía'); go('hoy'); }
    };
  }

  // ================= Instalación y modo sin internet =================
  let installEvent = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (tab === 'hoy') render(); });

  // ---- Actualizaciones automáticas ----
  // updateViaCache 'none': el celular siempre pregunta a internet si hay versión nueva.
  // Al volver a la app (iPhone la "despierta" sin recargar) se vuelve a revisar.
  // Cuando llega la versión nueva se recarga sola, salvo que estés a la mitad de algo.
  let swReg = null, hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller), pendingReload = false;
  const safeReload = () => { if (document.querySelector('.modal-wrap')) { pendingReload = true; return; } location.reload(); };
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) safeReload(); hadController = true; });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (pendingReload) return safeReload();
      if (swReg) swReg.update().catch(() => {});
    });
    setInterval(() => { if (pendingReload) safeReload(); }, 5000);
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { swReg = r; }).catch(() => {}));
  }

  tab = location.hash.replace(/^#\/?/, '') || 'hoy';
  render();
})();
