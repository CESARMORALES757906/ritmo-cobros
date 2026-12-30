// Pantallas de Ritmo.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { esc, money } = U;
  const app = $('#app');
  const S = () => Store.state;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const svg = (p, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

  const ICON = {
    today: svg('<path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="4"/>'),
    people: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.4.2 4.2 1.8 5 4.4"/>'),
    box: svg('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
    teacher: svg('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7.5 13h3M7.5 17h3M13.5 13h3"/>'),
    chart: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 2.2),
    left: svg('<path d="M15 5l-7 7 7 7"/>', 2.4),
    right: svg('<path d="M9 5l7 7-7 7"/>', 2.4),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
    plus: svg('<path d="M12 5v14M5 12h14"/>', 2.4),
    cash: svg('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'),
    bank: svg('<path d="M3 9.5 12 4l9 5.5M4.5 10v8M9.5 10v8M14.5 10v8M19.5 10v8M3 20h18"/>'),
    phone: svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.4 2.4M15.3 15.3l2.4 2.4M6.3 17.7l2.4-2.4M15.3 8.7l2.4-2.4"/>'),
    offline: svg('<path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.8M19 12.9a10 10 0 0 0-2.3-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01"/>'),
    cloud: svg('<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12.5 3.5 3.5 0 0 0 6 19z"/>'),
    lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    bell: svg('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2.5h-15zM10 21h4"/>'),
    wave: '<svg viewBox="0 0 48 48" fill="#fff"><rect x="6" y="18" width="5" height="12" rx="2.5"/><rect x="14" y="10" width="5" height="28" rx="2.5"/><rect x="22" y="4" width="5" height="40" rx="2.5"/><rect x="30" y="12" width="5" height="24" rx="2.5"/><rect x="38" y="19" width="5" height="10" rx="2.5"/></svg>'
  };
  const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const WEEK = [1, 2, 3, 4, 5, 6, 0];
  // con alumnas del mismo nombre, cada una toma el color siguiente (s = alumna; null = todavía no se guarda)
  const twins = (name, s) => (s === undefined ? 0 : S().students.filter((o) => U.norm(o.name) === U.norm(name) && (!s || o.num < s.num)).length);
  const avatar = (name, cls = '', s) => `<span class="av ${cls}" style="background:${U.avatarColor(name, twins(name, s))}">${esc(U.initials(name))}</span>`;
  const hm12 = (t) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${U.pad(m)} ${h < 12 ? 'am' : 'pm'}`; };
  const slotLabel = (sl) => (sl ? `${hm12(sl.start)} · ${(Store.inst(sl.iid) || { name: 'Sin instructor' }).name}` : 'Sin clase asignada');
  const attClass = (a) => { const sl = a.slot && Store.slot(a.slot); const i = a.iid && Store.inst(a.iid); return `${sl ? hm12(sl.start) : hm12(a.time)}${i ? ' · ' + i.name : ''}`; };
  const tagNum = (s) => (s && s.num ? `<b class="num-id">#${s.num}</b>` : ''); // número de alumna
  const isNum = (q) => /^#?\d+$/.test(q.trim());
  const clases = (n) => U.plural(n, 'clase', 'clases');
  const P = () => S().settings;
  const ini2 = (name) => { const w = String(name).trim(); return (w.charAt(0).toUpperCase() + (w.charAt(1) || '').toLowerCase()); };

  // ================= Utilidades de interfaz =================
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // Con el teclado abierto solo queda visible una parte de la pantalla: las ventanas se ajustan a esa parte.
  const vv = window.visualViewport;
  let fullH = 0, fullW = 0;
  function fitKeyboard() {
    const h = vv ? vv.height : window.innerHeight;
    if (window.innerWidth !== fullW) { fullW = window.innerWidth; fullH = 0; }
    fullH = Math.max(fullH, h);
    document.documentElement.style.setProperty('--vvh', h + 'px');
    document.documentElement.style.setProperty('--vvt', (vv ? vv.offsetTop : 0) + 'px');
    const typing = /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName);
    document.body.classList.toggle('kb', typing && h < fullH * 0.8);
  }
  if (vv) { vv.addEventListener('resize', fitKeyboard); vv.addEventListener('scroll', fitKeyboard); }
  window.addEventListener('resize', fitKeyboard);
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!el.matches('input[type="text"], input[type="search"], input[type="number"], input[type="password"]')) return;
    setTimeout(() => {
      fitKeyboard();
      if (el.id === 'q') window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10 }); // Hoy: la barra sube para ver los resultados
      else if (el.closest('.modal') && !el.closest('.search')) el.scrollIntoView({ block: 'center' });
    }, 350);
  });
  document.addEventListener('focusout', () => setTimeout(fitKeyboard, 100));
  fitKeyboard();

  function modal({ title, html = '', buttons = [], onOpen, cls = '' }) {
    const x = buttons.some((b) => b.label === 'Cerrar');
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'modal-wrap';
      wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true"><div class="grab"></div>
        ${x ? `<div class="m-head${title ? '' : ' bare'}"><h3>${esc(title || '')}</h3><button type="button" class="m-x" aria-label="Cerrar">✕</button></div>` : title ? `<h3>${esc(title)}</h3>` : ''}<div class="m-body">${html}</div>
        ${buttons.length ? `<div class="m-actions">${buttons.map((b, i) => `<button class="btn block ${b.cls || ''}" data-i="${i}" ${b.hidden ? 'hidden' : ''}>${b.label}</button>`).join('')}</div>` : ''}</div>`;
      const close = (v) => { wrap.remove(); document.removeEventListener('keydown', onKey); resolve(v); setTimeout(flushDirty, 0); };
      const onKey = (e) => { if (e.key === 'Escape') close(null); };
      wrap.addEventListener('click', async (e) => {
        if (e.target === wrap || (e.target.closest('.m-x') && e.target.closest('.modal-wrap') === wrap)) return close(null);
        const btn = e.target.closest('button[data-i]');
        if (!btn || !wrap.contains(btn) || btn.closest('.modal-wrap') !== wrap) return;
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
  const info = (title, html) => modal({ title, html, buttons: [{ label: 'Entendido', cls: 'primary', value: null }] });

  const stepper = (id, v, unit = '') => `<div class="stepper center"><button type="button" class="icon-btn" data-step="${id}" data-d="-1">−</button><output class="num" id="${id}">${v}${unit}</output><button type="button" class="icon-btn" data-step="${id}" data-d="1">+</button></div>`;

  // Entregar el reporte. iPhone: comparte el Excel. Android: Chrome no deja compartir Excel → "Enviar PDF" + "Descargar Excel".
  async function deliver(makeExcel, makePdf, baseName, title) {
    let xlsx, pdf;
    try {
      toast('Preparando…');
      await new Promise((r) => setTimeout(r, 30));
      xlsx = new File([await makeExcel()], baseName + '.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    } catch (e) {
      console.error(e);
      return info('No se pudo crear el reporte', `<p>${esc(e.message)}</p>`);
    }
    const can = (f) => { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } };
    const download = (file) => {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    };
    const share = async (file) => { try { await navigator.share({ files: [file], title: file.name }); } catch (e) { if (e.name !== 'AbortError') download(file); } };

    if (can(xlsx)) {
      const how = await modal({ title, html: `<p><b>${esc(xlsx.name)}</b></p><p>Mándalo por WhatsApp o correo, o guárdalo en Archivos.</p>`,
        buttons: [{ label: 'Compartir / Guardar', cls: 'primary', value: 'share' }, { label: 'Descargar', value: 'dl' }, { label: 'Cerrar', cls: 'ghost', value: null }] });
      if (how === 'share') await share(xlsx); else if (how === 'dl') download(xlsx);
      return;
    }
    // Android y otros: se prepara el PDF antes de mostrar los botones (compartir debe ser inmediato al tocar)
    try { pdf = new File([await makePdf()], baseName + '.pdf', { type: 'application/pdf' }); } catch (e) { console.error(e); pdf = null; }
    const pdfOk = pdf && can(pdf);
    const how = await modal({ title,
      html: pdfOk ? '<p><b>Enviar PDF</b>: abre WhatsApp, correo, etc. con el reporte en PDF.</p><p><b>Descargar Excel</b>: guarda el Excel completo en tu celular.</p>'
        : `<p><b>${esc(xlsx.name)}</b></p><p>Se guardará en tus descargas.</p>`,
      buttons: [...(pdfOk ? [{ label: 'Enviar PDF', cls: 'primary', value: 'pdf' }] : []), { label: 'Descargar Excel', cls: pdfOk ? '' : 'primary', value: 'dl' }, { label: 'Cerrar', cls: 'ghost', value: null }] });
    if (how === 'pdf') await share(pdf); else if (how === 'dl') download(xlsx);
  }

  // ================= Aviso de internet / sincronización =================
  const net = document.createElement('div');
  net.id = 'net';
  document.body.insertBefore(net, app);
  let syncShowTimer = 0;
  function drawNet() {
    const n = Store.pending.length;
    const st = Sync.status;
    clearTimeout(syncShowTimer);
    if (!Store.me) { net.className = ''; net.innerHTML = ''; return; }
    if (st === 'offline') {
      net.className = 'show off';
      net.innerHTML = `<span class="ni">${ICON.offline}</span><div><b>No hay internet</b>Los cambios se guardan en el celular. Cuando haya internet se guardarán en el servidor.${n ? ` <em>${U.plural(n, 'cambio pendiente', 'cambios pendientes')}</em>` : ''}</div>`;
    } else if (st === 'auth') {
      net.className = 'show auth';
      net.innerHTML = `<span class="ni">${ICON.lock}</span><div><b>Vuelve a iniciar sesión</b>${n ? `Hay ${U.plural(n, 'cambio', 'cambios')} en el celular esperando subir.` : 'Tu sesión se cerró.'}</div><button class="btn" id="relog">Entrar</button>`;
      $('#relog').onclick = () => viewLogin(true);
    } else if (st === 'syncing' && n) {
      // solo se muestra si tarda (para que no parpadee)
      syncShowTimer = setTimeout(() => { net.className = 'show sync'; net.innerHTML = `<span class="ni">${ICON.cloud}</span><div>Guardando ${U.plural(n, 'cambio', 'cambios')} en el servidor…</div>`; }, 1200);
    } else { net.className = ''; net.innerHTML = ''; }
  }
  let wasOffline = false;
  Sync.on((st) => {
    if (st === 'offline' || st === 'auth') wasOffline = true;
    if (st === 'auth' && Store.me && !Store.pending.length) { team = null; Store.forget(); return; }
    drawNet();
  });
  Sync.onSaved = () => { if (wasOffline) { wasOffline = false; toast('Listo: los cambios se guardaron en el servidor'); } };
  Sync.onReset = (lost) => { toast(lost ? 'Los datos se reiniciaron desde otro celular' : 'Datos actualizados'); };

  // Cuando cambian los datos (otro dueño, o confirmaciones) se redibuja, pero sin interrumpir a quien está escribiendo
  let dirty = false;
  const busy = () => !!document.querySelector('.modal-wrap') || (document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.value);
  function flushDirty() { if (dirty && !busy()) { dirty = false; render(); } }
  Store.on(() => { drawNet(); if (!Store.me) return; if (busy()) dirty = true; else render(); });
  document.addEventListener('focusout', () => setTimeout(flushDirty, 50));

  // ================= Navegación =================
  let tab = 'hoy';
  const TABS = [['hoy', 'Hoy', ICON.today], ['alumnas', 'Alumnas', ICON.people], ['inventario', 'Inventario', ICON.box], ['instructores', 'Instructores', ICON.teacher], ['reportes', 'Reportes', ICON.chart]];
  function go(t) { tab = t; history.replaceState(null, '', '#/' + t); render(); window.scrollTo(0, 0); }
  window.addEventListener('hashchange', () => { tab = location.hash.replace(/^#\/?/, '') || 'hoy'; render(); });

  // Si algo falla al dibujar, se muestra un aviso (no una pantalla en blanco) y se busca versión nueva
  function render() {
    try { renderInner(); } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="wrap" style="padding-top:40px"><div class="card empty"><div class="art">${ICON.wave}</div><b>Algo falló al mostrar esta pantalla</b>Tus datos están a salvo. Toca recargar; si sigue, avísale a quien te instaló la app.<br><br><button class="btn primary" id="rl">Recargar</button></div></div>`;
      const b = document.getElementById('rl'); if (b) b.onclick = () => location.reload();
      if (typeof swReg !== 'undefined' && swReg) swReg.update().catch(() => {});
    }
  }
  function renderInner() {
    if (!Store.me) return viewLogin();
    const welcome = !Store.totalOps && !Store.pending.length && localStorage.getItem('ritmo.welcomed') !== '1';
    document.body.classList.toggle('welcome-on', welcome);
    if (welcome) return viewWelcome();
    if (tab === 'alumnas') viewStudents();
    else if (tab === 'inventario') viewInventory();
    else if (tab === 'instructores') viewInstructors();
    else if (tab === 'reportes') viewReports();
    else if (tab === 'ajustes') viewSettings();
    else { tab = 'hoy'; viewToday(); }
    renderTabbar();
  }

  function renderTabbar() {
    let bar = $('.tabbar');
    if (!bar) { bar = document.createElement('nav'); bar.className = 'tabbar'; document.body.appendChild(bar); }
    bar.innerHTML = TABS.map(([k, l, i]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${i}<span>${l}</span></button>`).join('');
    bar.onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
  }
  const removeTabbar = () => { const bar = $('.tabbar'); if (bar) bar.remove(); };

  const header = (title, sub) => { const n = notices().length; return `<header class="top"><h1>${title}${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</h1>
    <button class="icon-btn bell" data-bell aria-label="Avisos${n ? `: ${n}` : ''}">${ICON.bell}${n ? `<b>${n}</b>` : ''}</button>
    <button class="icon-btn" data-go="ajustes" aria-label="Ajustes">${ICON.gear}</button></header>`; };
  app.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); else if (e.target.closest('[data-bell]')) bellSheet(); });

  // ---------- Campana: cumpleaños (hoy y mañana) y lo que hay que surtir ----------
  function lowItems() { return S().items.filter((i) => i.active && Store.stockOf(i.id) <= P().lowStock).sort((a, b) => Store.stockOf(a.id) - Store.stockOf(b.id)); }
  function notices() {
    const today = U.key();
    return [
      ...Store.birthdaysOn(U.addDays(today, 1)).map((s) => ({ sid: s.id, s, name: s.name, txt: 'Mañana es su cumpleaños' })),
      ...Store.birthdaysOn(today).map((s) => ({ sid: s.id, s, name: s.name, txt: 'Hoy es su cumpleaños' })),
      ...lowItems().map((i) => { const q = Store.stockOf(i.id); return { item: i.id, name: i.name, txt: q <= 0 ? 'Agotado' : `Hay que surtir · quedan ${q}` }; })
    ];
  }
  async function bellSheet() {
    const list = notices();
    const r = await modal({
      title: 'Avisos',
      html: list.length ? `<div class="pres">${list.map((x, i) => `<button type="button" data-n="${i}">${x.sid ? avatar(x.name, '', x.s) : `<span class="av sq productos">${esc(ini2(x.name))}</span>`}<span class="who"><b>${esc(x.name)}</b><small>${x.s ? tagNum(x.s) + ' · ' : ''}${esc(x.txt)}</small></span></button>`).join('')}</div>` : '<p>No hay avisos.</p>',
      buttons: [{ label: 'Cerrar', cls: 'ghost', value: null }],
      onOpen: (w, close) => { $('.m-body', w).onclick = (e) => { const b = e.target.closest('[data-n]'); if (b) close(list[+b.dataset.n]); }; }
    });
    if (r) return r.sid ? studentSheet(r.sid) : itemSheet(r.item);
  }

  // ---------- Cumpleaños (opcional): día y mes ----------
  const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const bdayText = (v) => (v ? `${+v.slice(3)} de ${MONTHS[+v.slice(0, 2) - 1].toLowerCase()}` : '');
  const bdayField = (v = '') => `<div class="field"><span>Cumpleaños <i>(opcional)</i></span><div class="two-col">
    <select class="bd" aria-label="Día"><option value="">Día</option>${Array.from({ length: 31 }, (_, i) => `<option value="${U.pad(i + 1)}" ${v.slice(3) === U.pad(i + 1) ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>
    <select class="bm" aria-label="Mes"><option value="">Mes</option>${MONTHS.map((m, i) => `<option value="${U.pad(i + 1)}" ${v.slice(0, 2) === U.pad(i + 1) ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>`;
  // '' = sin cumpleaños · null = incompleto o fecha que no existe
  function readBday(w) {
    const d = $('.bd', w).value, m = $('.bm', w).value;
    if (!d && !m) return '';
    if (!d || !m || +d > new Date(2024, +m, 0).getDate()) { toast('Revisa el día y el mes del cumpleaños'); return null; }
    return m + '-' + d;
  }

  // ---------- Agregar o editar alumna ----------
  async function studentForm(s) {
    const res = await modal({
      title: s ? 'Editar alumna' : 'Agregar alumna',
      html: `<label class="field"><span>Nombre completo</span><input id="sn" type="text" value="${esc(s ? s.name : '')}" autocomplete="off" autocapitalize="words"></label>${bdayField(s ? s.bday || '' : '')}`,
      buttons: [{ label: 'Guardar', cls: 'primary', value: async (w) => {
        const name = U.cleanName($('#sn', w).value);
        if (!name) { $('#sn', w).focus(); return false; }
        const other = Store.exactName(name);
        const bday = readBday(w);
        if (bday !== null && other && (!s || U.norm(s.name) !== U.norm(name)) && !(await confirmBox('Ese nombre ya existe', `<p>Ya hay una <b>${esc(other.name)}</b> (#${other.num}). ¿Es otra persona?</p>`, 'Sí, es otra persona'))) return false;
        return bday === null ? false : { name, bday };
      } }, ...(s ? [{ label: 'Eliminar alumna', cls: 'danger', value: 'del' }] : []), { label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w) => { if (!s) $('#sn', w).focus(); }
    });
    if (!res) return;
    if (res === 'del') {
      if (await confirmBox('¿Eliminar alumna?', `${Store.stats(s.id).debt ? `<p><b class="errt">Ojo: todavía debe ${money(Store.stats(s.id).debt)}.</b> Si la borras, ya no podrás cobrarlo.</p>` : ''}<p>Se borrará <b>${esc(Store.label(s))}</b> con sus asistencias, saldo y pagos. Tus reportes ya no los contarán.</p>`, 'Eliminar', true)) { Store.act('student.del', { id: s.id }); toast('Alumna eliminada'); }
      return;
    }
    if (s) { Store.act('student.edit', { id: s.id, ...res }); toast('Guardado'); return; }
    const n = Store.act('student.add', { id: Store.uid(), date: U.key(), ...res });
    toast('Alumna agregada');
    return studentSheet(n.id);
  }

  // ================= Iniciar sesión =================
  function viewLogin(again) {
    removeTabbar();
    document.body.classList.add('welcome-on');
    app.innerHTML = `<div class="welcome">
      <div class="logo-big">${ICON.wave}</div>
      <h1>OnlyDance</h1>
      <p>${again ? 'Entra de nuevo para seguir guardando en el servidor.' : 'Los cobros de tu estudio, desde cualquier lado.'}</p>
      <form class="login" id="login" autocomplete="on">
        <label><span>Usuario</span><input name="username" id="lu" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${again && Store.me ? esc(Store.me.username) : ''}"></label>
        <label><span>Contraseña</span><input name="password" id="lp" type="password" autocomplete="current-password" required></label>
        <p class="err" id="lerr" hidden></p>
        <button class="btn big light" id="lgo" type="submit">Entrar</button>
        ${again ? '<button class="btn big clear" type="button" id="lback">Seguir sin internet</button>' : ''}
      </form>
    </div>`;
    const err = (m) => { $('#lerr').textContent = m; $('#lerr').hidden = !m; };
    $('#login').onsubmit = async (e) => {
      e.preventDefault();
      err('');
      $('#lgo').disabled = true; $('#lgo').textContent = 'Entrando…';
      try {
        await Sync.login($('#lu').value.trim(), $('#lp').value);
        startSyncOnce();
        document.body.classList.remove('welcome-on');
        go(tab === 'ajustes' ? 'hoy' : tab);
      } catch (ex) {
        err(ex.status === 401 ? 'Usuario o contraseña incorrectos.' : ex.status ? ex.message : 'No hay internet. Para entrar la primera vez necesitas conexión.');
        $('#lgo').disabled = false; $('#lgo').textContent = 'Entrar';
      }
    };
    const back = $('#lback'); if (back) back.onclick = () => { document.body.classList.remove('welcome-on'); render(); };
    if (!again) setTimeout(() => $('#lu').focus(), 50);
  }

  // ================= Bienvenida (servidor vacío) =================
  function viewWelcome() {
    removeTabbar();
    app.innerHTML = `<div class="welcome">
      <div class="logo-big">${ICON.wave}</div>
      <h1>Hola, ${esc(Store.me.name.split(' ')[0])}</h1>
      <p>Tu estudio, sin libreta.</p>
      <div class="feat">
        <div>Asistencia con saldo de clases</div>
        <div>Quién debe hoy y quién debe de antes</div>
        <div>Horario y reporte de instructores</div>
        <div>Inventario de bebidas y ropa</div>
        <div>Excel y PDF de tus cuentas</div>
      </div>
      ${Store.me.role === 'user' ? '' : '<button class="btn big light" id="demo">Ver con datos de ejemplo</button>'}
      <button class="btn big clear" id="empty">Empezar desde cero</button>
    </div>`;
    if ($('#demo')) $('#demo').onclick = () => loadDemo(false);
    $('#empty').onclick = () => { localStorage.setItem('ritmo.welcomed', '1'); document.body.classList.remove('welcome-on'); go('hoy'); };
  }

  async function loadDemo(ask) {
    if (ask && !(await confirmBox('¿Cargar datos de ejemplo?', '<p>Se <b>borrará todo</b> lo que hay en el servidor (para los dos dueños) y se pondrán datos inventados.</p>', 'Borrar y cargar ejemplo', true))) return;
    try {
      toast('Cargando ejemplo…');
      await Sync.reset();
      await Sync.now();
      Store.enqueue(Seed.build(U.key(), Store.me.name));
      await Sync.now();
      localStorage.setItem('ritmo.welcomed', '1');
      document.body.classList.remove('welcome-on');
      go('hoy');
      toast('Datos de ejemplo cargados');
    } catch (e) {
      info('No se pudo', `<p>${e.status ? esc(e.message) : 'Para esto se necesita internet.'}</p>`);
    }
  }

  // ================= Hoy =================
  let highlight = null;
  let hoyQ = '';
  function viewToday() {
    const today = U.key();
    const now = U.time();
    const atts = Store.attsOn(today);
    const sum = Reports.summary(today, today);
    const debtors = Reports.debts(today).filter((d) => d.st.debtToday > 0).sort((a, b) => a.s.name.localeCompare(b.s.name));
    const owedToday = debtors.reduce((t, d) => t + d.st.debtToday, 0);
    const due = (list) => list.filter((o) => o.due > 0);
    const slots = Store.slotsOfDay(today);
    const cur = Store.slotFor(today, now);
    const curIsNow = cur && Store.mins(now) >= Store.mins(cur.start) - 45 && Store.mins(now) <= Store.mins(cur.end) + 30;
    const soldToday = S().sales.filter((x) => x.date === today).reduce((t, x) => t + x.qty, 0);

    app.innerHTML = `${header('<span class="logo">OnlyDance</span>', U.longDate(today))}
      <div class="wrap">
        <div id="banners"></div>
        <div class="hero">
          <div class="lbl">Cobrado hoy</div>
          <div class="big num">${money(sum.income)}</div>
          <div class="chips">
            <span class="chip">${U.plural(atts.length, 'asistencia', 'asistencias')}</span>
            ${soldToday ? `<span class="chip">${U.plural(soldToday, 'producto', 'productos')}</span>` : ''}
          </div>
        </div>
        <div class="classes">${slots.length ? slots.map((sl) => `<button type="button" class="cl ${cur && sl.id === cur.id && curIsNow ? 'now' : ''}" data-cl="${sl.id}">${cur && sl.id === cur.id && curIsNow ? '<i>Ahora</i>' : ''}${esc(slotLabel(sl))}</button>`).join('')
          : `<span class="cl muted">Hoy no hay clases en el horario · <button class="link" data-go="instructores">configurar</button></span>`}</div>
        <div class="search">
          ${ICON.search}
          <input id="q" type="search" placeholder="Buscar o agregar alumna…" autocomplete="off" autocapitalize="words" enterkeyhint="go" aria-label="Buscar alumna" value="${esc(hoyQ)}">
          <button class="icon-btn clear" id="clr" ${hoyQ ? '' : 'hidden'} aria-label="Borrar búsqueda">${ICON.x}</button>
        </div>
        <div id="sugg"></div>
        <div class="section"><h2>Cobrar al final de la clase</h2><span class="small">${debtors.length ? money(owedToday) : ''}</span></div>
        ${debtors.length ? `<div class="card due"><ul class="rows">${debtors.map(({ s, st }) => `<li class="payrow"><button class="row" data-collect="${s.id}">${avatar(s.name, '', s)}
            <span class="who"><b>${esc(s.name)}</b><small>${tagNum(s)} · ${esc(owedSummary(due(st.owedToday)))}${st.debtBefore ? ` · <span class="errt">antes ${money(st.debtBefore)}</span>` : ''}</small></span>
            <span class="amt num err">${money(st.debtToday)}${st.debtBefore ? '<small>hoy</small>' : ''}</span></button><button class="pay" data-collect="${s.id}">Pagar</button></li>`).join('')}</ul></div>`
          : `<div class="card okcard"><b>Nadie debe nada de hoy</b>${atts.length ? 'Todas pagaron o usaron su saldo.' : 'Cuando alguien venga sin saldo o se lleve algo sin pagar, aparecerá aquí.'}</div>`}
        <div class="section"><h2>Asistencia de hoy</h2><span class="small">${atts.length ? U.plural(atts.length, 'alumna', 'alumnas') : ''}</span></div>
        <div id="list">${atts.length ? `<div class="card"><ul class="rows">${atts.map((a) => attRow(a, today)).join('')}</ul></div>`
          : `<div class="card empty"><div class="art">${ICON.wave}</div><b>Aún no llega nadie</b>Busca a tu alumna arriba para anotar su clase y lo que compre.</div>`}</div>
      </div>`;

    const input = $('#q');
    drawBanners();
    drawSugg();

    function drawSugg() {
      $('#clr').hidden = !hoyQ;
      if (!hoyQ.trim()) { $('#sugg').innerHTML = ''; return; }
      const res = Store.search(hoyQ);
      const found = (s) => tagNum(s) + ' · ';
      const exact = Store.exactName(hoyQ);
      const came = new Set(atts.map((a) => a.sid));
      let h = res.map(({ s, st, archived }) => {
        const sub = [came.has(s.id) ? 'Ya vino hoy' : null, archived ? `Archivada · ${U.ago(st.last)}` : null,
          st.credit > 0 ? `Saldo: ${clases(st.credit)}` : 'Sin saldo', st.debt ? `<span class="errt">debe ${money(st.debt)}</span>` : null].filter(Boolean).join(' · ');
        return `<div class="srow"><button data-sid="${s.id}">${avatar(s.name, '', s)}<span class="who"><b>${highlightMatch(s.name, hoyQ)}</b><small>${found(s)}${sub}</small></span>${st.credit > 0 ? `<span class="pill">${st.credit}</span>` : ''}</button><button class="buy" data-buy="${s.id}">Comprar</button></div>`;
      }).join('');
      if (!isNum(hoyQ) && U.cleanName(hoyQ).length >= 2) h += `<div class="srow"><button class="new" data-new="1"><span class="av">${ICON.plus}</span><span class="who"><b>Agregar ${exact ? 'otra ' : ''}“${esc(U.cleanName(hoyQ))}”</b><small>${exact ? 'Otra persona con el mismo nombre' : 'Alumna nueva'}</small></span></button></div>`;
      $('#sugg').innerHTML = h ? `<div class="sugg">${h}</div>` : '';
    }
    input.addEventListener('input', () => { hoyQ = input.value; drawSugg(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = $('#sugg button'); if (b) b.click(); } });
    $('#clr').onclick = () => { hoyQ = ''; input.value = ''; drawSugg(); input.focus(); };
    $('#sugg').onclick = async (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const name = U.cleanName(hoyQ);
      hoyQ = '';
      const r = b.dataset.buy ? await registerSheet(b.dataset.buy, null, { withClass: false })
        : await registerSheet(b.dataset.new ? null : b.dataset.sid, b.dataset.new ? name : null);
      if (!r) { hoyQ = name; return; }
      highlight = r.att || null;
      render();
    };
    app.querySelector('.wrap').addEventListener('click', async (e) => {
      const c = e.target.closest('[data-collect]');
      if (c) { await collectSheet(c.dataset.collect); return; }
      const cl = e.target.closest('[data-cl]');
      if (cl) { await rosterSheet(cl.dataset.cl); return; }
      const r = e.target.closest('[data-att]');
      if (r) await attSheet(r.dataset.att);
    });
  }

  // "1 clase + Agua 600 ml × 2"
  const owedLabel = (o) => (o.kind === 'producto' ? `${o.sale.name}${o.sale.qty > 1 ? ' × ' + o.sale.qty : ''}` : attClass(o.att) + (o.units > 1 ? ` · ${clases(o.units)}` : ''));
  function owedSummary(list) {
    const u = list.filter((o) => o.kind === 'clase').reduce((t, o) => t + o.units, 0);
    const prods = list.filter((o) => o.kind === 'producto').map((o) => `${o.sale.name}${o.sale.qty > 1 ? ' × ' + o.sale.qty : ''}`);
    return [u ? clases(u) : null, ...prods].filter(Boolean).join(' + ');
  }
  const round2 = (v) => Math.round(v * 100) / 100;
  // Un anticipo se reparte (para los reportes) entre clases, bebidas y productos, empezando por lo más nuevo
  function splitParts(list, amount) {
    const parts = {};
    let left = amount;
    for (let i = list.length - 1; i >= 0 && left > 0; i--) {
      const o = list[i], use = Math.min(left, o.due), c = o.kind === 'producto' ? o.cat : 'clases';
      if (use > 0) { parts[c] = round2((parts[c] || 0) + use); left = round2(left - use); }
    }
    return Object.entries(parts).map(([cat, a]) => ({ cat, amount: a }));
  }
  // Para registrar un pago: qué se paga y de qué categoría es cada parte (clases, bebidas, productos)
  function payOf(list) {
    const parts = {};
    list.forEach((o) => { const c = o.kind === 'producto' ? o.cat : 'clases'; if (o.due > 0) parts[c] = round2((parts[c] || 0) + o.due); });
    return { items: list.map((o) => o.id), parts: Object.entries(parts).map(([cat, amount]) => ({ cat, amount })), amount: round2(list.reduce((t, o) => t + o.due, 0)) };
  }

  // Estado de una asistencia: usó saldo · pagó · debe
  function attState(a) {
    const st = Store.stats(a.sid);
    const o = st.owedList.find((x) => x.id === a.id);
    // si hoy debe algo (clase o productos) se muestra el mismo total que en "Cobrar al final"
    if (a.date === U.key() && st.debtToday > 0) {
      const newest = Store.attsOn(a.date).find((x) => x.sid === a.sid).id === a.id; // el monto sale una sola vez
      return { cls: 'err', txt: newest ? money(st.debtToday) : 'Debe', sub: newest ? 'debe' : '', total: money(st.debtToday) };
    }
    if (o && o.due > 0) return { cls: 'err', txt: money(o.due), sub: 'debe' };
    if (o || st.settled.has(a.id)) return { cls: 'ok', txt: 'Pagó', sub: 'anticipo' };
    const paidBy = st.pays.find((p) => !p.abono && p.items.includes(a.id)) || st.buys.find((b) => b.cover.includes(a.id));
    if (paidBy) return { cls: 'ok', txt: 'Pagó', sub: paidBy.kind === 'semana' ? 'semana' : 'al final' };
    const buyAt = st.buys.find((b) => b.date === a.date && b.n < a.n && a.n - b.n <= 3);
    if (buyAt) return { cls: 'ok', txt: 'Pagó', sub: buyAt.kind === 'semana' ? `semana · quedan ${st.credit}` : 'al llegar' };
    return { cls: 'ok', txt: 'Saldo', sub: st.credit > 0 ? `le quedan ${st.credit}` : 'se acabó' };
  }
  function attRow(a) {
    const s = Store.student(a.sid) || { name: '—' };
    const x = attState(a);
    const bought = S().sales.filter((v) => v.sid === a.sid && v.date === a.date).map((v) => `${v.name}${v.qty > 1 ? ' × ' + v.qty : ''}`);
    return `<li><button class="row ${a.id === highlight ? 'pop' : ''}" data-att="${a.id}">${avatar(s.name, '', s)}
      <span class="who"><b>${esc(s.name)}</b><small>${tagNum(s)} · ${esc(attClass(a))}${a.units > 1 ? ` · <b class="tag">${a.units} clases</b>` : ''}${bought.length ? ` · <span class="tag">+ ${esc(bought.join(', '))}</span>` : ''}</small></span>
      <span class="amt num ${x.cls}">${x.txt}<small>${esc(x.sub)}</small></span></button></li>`;
  }

  function highlightMatch(name, q) {
    const nq = U.norm(q), nn = U.norm(name);
    let i = nn.startsWith(nq) ? 0 : nn.indexOf(' ' + nq);
    if (i > 0) i += 1;
    if (i < 0) i = nn.indexOf(nq);
    if (i < 0 || !nq) return esc(name);
    const L = q.trim().length;
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + L)) + '</mark>' + esc(name.slice(i + L));
  }

  function drawBanners() {
    let h = '';
    if (!isStandalone() && isIOS && localStorage.getItem('ritmo.hide.ios') !== '1') {
      h += `<div class="banner"><span class="e">${ICON.phone}</span><div><b>Instálala en tu iPhone</b>Compartir → “Agregar a inicio”</div><button class="x" data-hide="ios" aria-label="Cerrar">${ICON.x}</button></div>`;
    } else if (!isStandalone() && installEvent) {
      h += `<div class="banner"><span class="e">${ICON.phone}</span><div><b>Instala la app</b>Ábrela como app desde tu pantalla</div><button class="btn primary" id="inst">Instalar</button></div>`;
    }
    const el = $('#banners'); if (!el) return;
    el.innerHTML = h;
    const x = $('[data-hide]'); if (x) x.onclick = () => { localStorage.setItem('ritmo.hide.ios', '1'); drawBanners(); };
    const ib = $('#inst'); if (ib) ib.onclick = async () => { installEvent.prompt(); await installEvent.userChoice.catch(() => {}); installEvent = null; drawBanners(); };
  }

  // ---------- Anotar: clase y/o productos, y cómo paga ----------
  // pay: 'despues' (al final / después) · 'ahora' · 'semana' (compra la semana)
  function registerSheet(sid, newName, { withClass = true, item = null, slotId = null } = {}) {
    const s = sid ? Store.student(sid) : null;
    const name = s ? s.name : newName;
    const st = s ? Store.stats(s.id) : { credit: 0, debt: 0, debtBefore: 0, visits: 0, last: '' };
    const date = U.key(), time = U.time();
    const daySlots = Store.slotsOfDay(date);
    let slot = slotId || (Store.slotFor(date, time) || {}).id || null;
    const units = 1; // cada vez que se anota es una clase (si toma otra, se anota otra vez)
    let pay = 'despues', advance = 0, payDebt = false, cls = withClass, picking = !withClass && !item;
    const cart = new Map(item ? [[item, 1]] : []);
    const already = s ? Store.attsOn(date).filter((a) => a.sid === s.id) : [];
    const items = () => S().items.filter((i) => i.active).sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name));
    const need = () => (cls ? Math.max(0, units - st.credit) : 0);            // clases que no cubre su saldo
    const prodTotal = () => [...cart].reduce((t, [id, q]) => t + Store.item(id).price * q, 0);
    const prodList = () => [...cart].map(([id, q]) => `${Store.item(id).name}${q > 1 ? ' × ' + q : ''}`).join(', ');
    const newCharge = () => need() * P().priceClass + prodTotal();          // lo que se está anotando
    const maxAdvance = () => Math.round((st.debt + newCharge()) * 100) / 100; // todo lo que debería
    const nowTotal = () => (pay === 'anticipo' ? (advance > 0 && advance <= maxAdvance() ? advance : 0) : pay === 'semana' ? P().pricePack : pay === 'ahora' ? need() * P().priceClass : 0) + (pay === 'despues' || pay === 'anticipo' ? 0 : prodTotal());
    const owedTotal = () => (pay === 'despues' ? need() * P().priceClass + prodTotal() : 0);

    const preview = () => {
      const credAfter = st.credit + (pay === 'semana' ? P().packClasses : pay === 'ahora' ? need() : 0) - (cls ? units : 0);
      const saldo = cls || pay === 'semana' ? ` · le ${credAfter === 1 ? 'queda' : 'quedan'} <b>${clases(Math.max(0, credAfter))}</b>` : '';
      if (!cls && !cart.size && pay !== 'semana') return '<div class="pv">Elige lo que compra.</div>';
      if (!need() && !prodTotal() && pay !== 'semana') return `<div class="pv ok">La clase se descuenta de su saldo${saldo}</div>`;
      if (pay === 'anticipo') {
        if (!(advance > 0)) return '<div class="pv">Escribe cuánto deja.</div>';
        if (advance > maxAdvance()) return `<div class="pv warn">Es más de lo que debe (${money(maxAdvance())})</div>`;
        const left = Math.round((maxAdvance() - advance) * 100) / 100;
        return `<div class="pv ${left ? 'warn' : 'ok'}">Deja <b>${money(advance)}</b>${st.debt ? ` · con lo de antes (${money(st.debt)})` : ''} ${left ? `queda debiendo <b>${money(left)}</b>` : 'queda al corriente'}</div>`;
      }
      if (pay === 'despues') {
        const what = [need() ? clases(need()) : null, cart.size ? prodList() : null].filter(Boolean).join(' + ');
        return `<div class="pv warn">Queda debiendo <b>${money(owedTotal())}</b> (${esc(what)}) · aparece en “Cobrar al final”${cls && need() === 0 ? `<br>La clase se descuenta de su saldo${saldo}` : cls && need() < units ? `<br>Parte de las clases se descuenta de su saldo${saldo}` : ''}</div>`;
      }
      return `<div class="pv ok">Paga ahora <b>${money(nowTotal())}</b>${saldo}</div>`;
    };
    const payOpts = () => {
      const owes = need() > 0 || prodTotal() > 0;
      const o = owes ? [['despues', 'Paga después'], ['ahora', `Paga todo ${money(need() * P().priceClass + prodTotal())}`], ['anticipo', 'Anticipo']] : cls ? [['despues', 'Usa su saldo']] : [];
      o.push(['semana', `Semana ${money(P().pricePack + prodTotal())}`]);
      return o;
    };

    const done = modal({
      html: `<div class="charge-head">${avatar(name, 'big', s)}<div><b>${esc(name)}</b><small>${s ? tagNum(s) + ' · ' : ''}${s ? (st.credit > 0 ? `Saldo: ${clases(st.credit)}` : 'Sin saldo') + (st.visits ? ` · vino ${U.ago(st.last)}` : '') : 'Alumna nueva'}</small></div></div>
        ${s ? '' : bdayField()}
        ${st.debt ? `<div class="notice err debtnote"><span>Ya debe ${money(st.debt)}</span><button type="button" id="paynow">Pagar</button></div>` : ''}
        <label class="owe"><div><b>Toma clase hoy</b><small id="clsub"></small></div><input type="checkbox" class="switch green" id="wc" ${cls ? 'checked' : ''}></label>
        <div id="clswrap">
          <div class="lbl2">Clase</div>
          <div class="chipsel" id="slots">${daySlots.map((sl) => `<button type="button" data-slot="${sl.id}">${esc(slotLabel(sl))}</button>`).join('')}<button type="button" data-slot="">Sin clase asignada</button></div>
        </div>
        <div class="lbl2">Bebidas y productos</div>
        <div id="cart"></div>
        <button type="button" class="btn block addprod" id="pickbtn">${ICON.plus} Agregar bebida o producto</button>
        <div id="pick"></div>
        <div id="paywrap"><div class="lbl2">¿Cómo paga?</div><div class="seg" id="pay"></div>
          <label class="field" id="advwrap" hidden><span>¿Cuánto deja?</span><input id="adv" type="number" inputmode="decimal" min="0" placeholder="$0"></label></div>
        <div id="pv"></div>`,
      buttons: [
        { label: 'Anotar', cls: 'primary big', value: () => {
          if (!cls && !cart.size && pay !== 'semana') { toast('Elige qué compra o marca la clase'); return false; }
          if (pay === 'anticipo' && !(advance > 0 && advance <= maxAdvance())) { toast(`Escribe un anticipo entre $1 y ${money(maxAdvance())}`); return false; }
          let id = sid;
          if (!id) {
            const bday = readBday(document.querySelector('.modal-wrap'));
            if (bday === null) return false;
            id = Store.act('student.add', { id: Store.uid(), name: U.cleanName(newName), date, bday }).id;
          }
          let a = null;
          if (pay === 'semana') Store.act('buy.add', { id: Store.uid(), sid: id, date, time, kind: 'semana', classes: P().packClasses, amount: P().pricePack, cover: [] });
          if (cls) {
            const sl = slot ? Store.slot(slot) : null;
            if (pay === 'ahora' && need()) Store.act('buy.add', { id: Store.uid(), sid: id, date, time, kind: 'clase', classes: need(), amount: need() * P().priceClass, cover: [] });
            a = Store.act('att.add', { id: Store.uid(), sid: id, date, time, slot: sl ? sl.id : null, iid: sl ? sl.iid : null, units, price: P().priceClass }).id;
          }
          for (const [it, q] of cart) {
            const x = Store.item(it);
            Store.act('sale.add', { id: Store.uid(), item: it, sid: id, paid: pay !== 'despues' && pay !== 'anticipo', name: x.name, qty: q, price: x.price, amount: x.price * q, date, time });
          }
          if (pay === 'anticipo') {
            const now = Store.stats(id);
            const base = { id: Store.uid(), sid: id, date, time };
            if (advance >= now.debt) Store.act('pay.add', { ...base, ...payOf(now.owedList) });
            else Store.act('pay.add', { ...base, abono: true, amount: advance, items: [], parts: splitParts(now.owedList, advance) });
          }
          const x = Store.stats(id);
          toast(pay === 'anticipo' ? `Anticipo ${money(advance)} · ${x.debt ? `debe ${money(x.debt)}` : 'al corriente'}` : x.debtToday ? `${name}: cobrar ${money(x.debtToday)} al final` : cls || pay === 'semana' ? `${name} · le ${x.credit === 1 ? 'queda' : 'quedan'} ${clases(x.credit)}` : `Venta anotada · ${name}`);
          return { sid: id, att: a };
        } },
        { label: 'Cancelar', cls: 'ghost', value: null }
      ],
      onOpen: (w) => {
        const sync = () => {
          $('#clswrap', w).hidden = !cls;
          $('#clsub', w).textContent = cls ? (already.length ? `Ya vino hoy (${hm12(already[0].time)}); esto anota otra` : 'Se anota su asistencia') : 'Solo compra productos';
          $$('#slots [data-slot]', w).forEach((b) => b.classList.toggle('on', (b.dataset.slot || null) === slot));
          $('#cart', w).innerHTML = cart.size ? `<ul class="cart">${[...cart].map(([id, q]) => { const x = Store.item(id); return `<li><span class="cn">${esc(x.name)}<small>${money(x.price)} c/u</small></span><span class="cq"><button type="button" class="icon-btn" data-cq="${id}" data-d="-1">−</button><b>${q}</b><button type="button" class="icon-btn" data-cq="${id}" data-d="1">+</button></span><b class="ct">${money(x.price * q)}</b></li>`; }).join('')}</ul>` : '';
          $('#pickbtn', w).hidden = picking;
          $('#pick', w).innerHTML = picking ? ['bebidas', 'productos'].map((c) => { const l = items().filter((i) => i.cat === c); return l.length ? `<div class="pickcat">${c === 'bebidas' ? 'Bebidas' : 'Productos'}</div><div class="chipsel">${l.map((i) => { const left = Store.stockOf(i.id) - (cart.get(i.id) || 0); return `<button type="button" data-add="${i.id}" ${left <= 0 ? 'disabled' : ''}>${esc(i.name)} · ${money(i.price)}${left <= 0 ? ' · agotado' : ''}</button>`; }).join('')}</div>` : ''; }).join('') || '<p class="hint">No hay productos en el inventario.</p>' : '';
          if ((pay === 'ahora' || pay === 'anticipo') && !need() && !prodTotal()) pay = 'despues';
          $('#advwrap', w).hidden = pay !== 'anticipo';
                    $('#pay', w).innerHTML = payOpts().map(([k, l]) => `<button type="button" data-p="${k}" class="${pay === k ? 'on' : ''}">${l}</button>`).join('');
          $('#pv', w).innerHTML = preview();
          const t = nowTotal();
          $('button[data-i="0"]', w).textContent = t > 0 ? `Anotar y cobrar ${money(t)}` : 'Anotar';
        };
        $('#wc', w).onchange = (e) => { cls = e.target.checked; sync(); };
        $('#slots', w).onclick = (e) => { const b = e.target.closest('[data-slot]'); if (b) { slot = b.dataset.slot || null; sync(); } };
        $('#pay', w).onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) { pay = b.dataset.p; sync(); } };
        $('#adv', w).oninput = (e) => { advance = Math.round((parseFloat(e.target.value) || 0) * 100) / 100; sync(); };
        const pn = $('#paynow', w); if (pn) pn.onclick = () => { payDebt = true; $('button[data-i="1"]', w).click(); };
        $('#pickbtn', w).onclick = () => { picking = true; sync(); };
        w.addEventListener('click', (e) => {
          const add = e.target.closest('[data-add]'); if (add) { cart.set(add.dataset.add, (cart.get(add.dataset.add) || 0) + 1); picking = false; sync(); return; }
          const cq = e.target.closest('[data-cq]');
          if (cq) {
            const id = cq.dataset.cq, q = (cart.get(id) || 0) + +cq.dataset.d;
            if (q <= 0) cart.delete(id); else if (q <= Store.stockOf(id)) cart.set(id, q); else toast('Ya no hay más en el inventario');
            sync();
          }
        });
        sync();
      }
    });
    return done.then((r) => (payDebt ? collectSheet(sid).then(() => null) : r));
  }

  // ---------- Cobrar: todo, un anticipo o la semana ----------
  async function collectSheet(sid) {
    const s = Store.student(sid);
    const st = Store.stats(sid);
    if (!s || !st.debt) return;
    const todayCls = st.owedToday.filter((o) => o.kind === 'clase');
    const prodDue = round2(st.owedToday.filter((o) => o.kind === 'producto').reduce((t, o) => t + o.due, 0));
    const todayUnits = todayCls.reduce((t, o) => t + o.units, 0);
    const canPack = todayUnits > 0 && todayUnits <= P().packClasses;
    let mode = 'todo';
    const read = (w) => round2(parseFloat($('#abono', w).value) || 0);
    const res = await modal({
      html: `<div class="charge-head">${avatar(s.name, 'big', s)}<div><b>${esc(s.name)}</b><small>${tagNum(s)} · Debe ${money(st.debt)}${st.credit > 0 ? ` · saldo ${clases(st.credit)}` : ''}</small></div></div>
        ${debtBreakdown(st)}
        <div class="seg" id="mode">${[['todo', `Todo ${money(st.debt)}`], ['anticipo', 'Anticipo'], ...(canPack ? [['semana', `Semana ${money(P().pricePack + prodDue)}`]] : [])].map(([k, l]) => `<button type="button" data-m="${k}">${l}</button>`).join('')}</div>
        <label class="field" id="abwrap"><span>¿Cuánto deja?</span><input id="abono" type="number" inputmode="decimal" min="0" max="${st.debt}" placeholder="$0"></label>
        <div id="pvc"></div>`,
      buttons: [{ label: 'Cobrar', cls: 'primary big', value: (w) => {
        if (mode !== 'anticipo') return { mode };
        const v = read(w);
        if (!(v > 0) || v > st.debt) { toast(`Escribe un anticipo entre $1 y ${money(st.debt)}`); $('#abono', w).focus(); return false; }
        return { mode, v };
      } }, { label: 'Cerrar', cls: 'ghost', value: null }],
      onOpen: (w) => {
        const sync = () => {
          $$('[data-m]', w).forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
          $('#abwrap', w).hidden = mode !== 'anticipo';
          const v = read(w);
          $('#pvc', w).innerHTML = mode === 'anticipo' ? (v > 0 && v <= st.debt ? `<div class="pv ${v < st.debt ? 'warn' : 'ok'}">${v < st.debt ? `Va a quedar debiendo <b>${money(round2(st.debt - v))}</b>` : 'Queda al corriente'}</div>` : '')
            : mode === 'semana' ? `<div class="pv ok">La clase de hoy cuenta como 1 de ${P().packClasses} y le quedan <b>${clases(P().packClasses - todayUnits)}</b></div>` : '';
          $('button[data-i="0"]', w).textContent = mode === 'todo' ? `Cobrar ${money(st.debt)}` : mode === 'semana' ? `Cobrar ${money(P().pricePack + prodDue)}` : v > 0 ? `Cobrar anticipo ${money(v)}` : 'Cobrar anticipo';
        };
        $('#mode', w).onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; sync(); if (mode === 'anticipo') $('#abono', w).focus(); } };
        $('#abono', w).oninput = sync;
        sync();
      }
    });
    if (!res) return;
    const date = U.key(), time = U.time();
    const base = () => ({ id: Store.uid(), sid, date, time });
    if (res.mode === 'anticipo' && res.v < st.debt) Store.act('pay.add', { ...base(), abono: true, amount: res.v, items: [], parts: splitParts(st.owedList, res.v) });
    else if (res.mode === 'semana') {
      Store.act('buy.add', { ...base(), kind: 'semana', classes: P().packClasses, amount: P().pricePack, cover: todayCls.map((o) => o.id) });
      const p = payOf(Store.stats(sid).owedToday.filter((o) => o.kind === 'producto'));
      if (p.amount) Store.act('pay.add', { ...base(), ...p });
    } else Store.act('pay.add', { ...base(), ...payOf(st.owedList) });
    const x = Store.stats(sid);
    toast(x.debt ? `${s.name} ahora debe ${money(x.debt)}` : `Cobrado · ${s.name}`);
  }

  // Desglose: de qué es lo que debe (en rojo) y los anticipos que ha dado (en verde)
  function debtBreakdown(st) {
    const day = (d) => `${U.weekdayShort(d)} ${U.shortDate(d)}`;
    const line = (o) => `<li><span>${day(o.date)} · ${esc(owedLabel(o))}</span><b class="errt">${money(o.amount)}</b></li>`;
    let h = '<div class="debt">';
    if (st.owedToday.length) h += `<div class="dh">Debe de hoy</div><ul>${st.owedToday.map(line).join('')}</ul>`;
    if (st.owedBefore.length) h += `<div class="dh">Debe de antes</div><ul>${st.owedBefore.map(line).join('')}</ul>`;
    if (st.abono > 0) {
      // si ya se usó parte de un anticipo (o sobró al cancelar algo), se muestra lo que queda a favor
      const exact = round2(st.abonos.reduce((n, p) => n + p.amount, 0)) === st.abono;
      h += `<div class="dh ok">Anticipos</div><ul>${exact ? st.abonos.map((p) => `<li><span>${day(p.date)} · anticipo</span><b class="okt">−${money(p.amount)}</b></li>`).join('') : `<li><span>Queda de sus anticipos</span><b class="okt">−${money(st.abono)}</b></li>`}</ul>`;
    }
    h += `<div class="dt"><span>Ahora debe</span><b>${money(st.debt)}</b></div></div>`;
    return h;
  }

  // ---------- Tocar una clase en Hoy: todas las alumnas en orden ----------
  async function rosterSheet(slotId) {
    const sl = Store.slot(slotId);
    if (!sl) return;
    const came = new Set(Store.attsOn(U.key()).filter((a) => a.slot === slotId).map((a) => a.sid));
    const list = S().students.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
    const r = await modal({
      title: slotLabel(sl),
      cls: 'tall',
      html: `<div class="search inmodal rs">${ICON.search}<input id="rq" type="search" placeholder="Buscar o agregar alumna…" autocomplete="off" autocapitalize="words"></div><div class="pres" id="rl"></div>`,
      buttons: [{ label: 'Cerrar', cls: 'ghost', value: null }],
      onOpen: (w, close) => {
        let q = '';
        const row = (s) => { const st = Store.stats(s.id); const sub = [came.has(s.id) ? '<span class="okt">Ya vino</span>' : null, st.credit > 0 ? `Saldo: ${clases(st.credit)}` : 'Sin saldo', st.debt ? `<span class="errt">debe ${money(st.debt)}</span>` : null].filter(Boolean).join(' · '); return `<button type="button" data-pk="${s.id}">${avatar(s.name, '', s)}<span class="who"><b>${esc(s.name)}</b><small>${tagNum(s)} · ${sub}</small></span></button>`; };
        const draw = () => {
          const name = U.cleanName(q);
          const found = name ? Store.search(q, 50).map((x) => x.s) : list;
          let h = found.map(row).join('');
          if (!isNum(q) && name.length >= 2) h += `<button type="button" data-pnew="1"><span class="av new">${ICON.plus}</span><span class="who"><b>Agregar ${Store.exactName(name) ? 'otra ' : ''}“${esc(name)}”</b><small>${Store.exactName(name) ? 'Otra persona con el mismo nombre' : 'Alumna nueva'}</small></span></button>`;
          $('#rl', w).innerHTML = h || `<p class="hint">${name ? 'No hay alumnas con ese nombre.' : 'Todavía no hay alumnas. Escribe un nombre para agregarla.'}</p>`;
        };
        const i = $('#rq', w);
        i.addEventListener('input', () => { q = i.value; draw(); });
        i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = $('#rl button', w); if (b) b.click(); } });
        $('#rl', w).onclick = (e) => { const b = e.target.closest('button'); if (b) close(b.dataset.pk ? { sid: b.dataset.pk } : { newName: U.cleanName(q) }); };
        draw();
      }
    });
    if (!r) return;
    const done = await registerSheet(r.sid || null, r.newName || null, { slotId });
    if (done) { highlight = done.att || null; render(); }
  }

  // ---------- Una asistencia ya anotada ----------
  async function attSheet(aid) {
    const a = Store.att(aid);
    if (!a) return;
    const s = Store.student(a.sid) || { name: '—' };
    const x = attState(a);
    const st = Store.stats(a.sid);
    const buttons = [];
    if (x.cls === 'err') buttons.push({ label: 'Cobrar', cls: 'primary', value: 'collect' });
    buttons.push({ label: 'Cambiar de clase', value: 'slot' });
    buttons.push({ label: 'Ver alumna', value: 'student' });
    buttons.push({ label: 'Eliminar asistencia', cls: 'danger', value: 'del' });
    buttons.push({ label: 'Cerrar', cls: 'ghost', value: null });
    const act = await modal({
      html: `<div class="charge-head">${avatar(s.name, 'big', s)}<div><b>${esc(s.name)}</b><small>${tagNum(s)} · ${U.longDate(a.date)} · ${hm12(a.time)}</small></div></div>
        <div class="kv"><span>Clase</span><b>${esc(attClass(a))}</b></div>
        ${a.units > 1 ? `<div class="kv"><span>Clases que tomó</span><b>${a.units}</b></div>` : ''}
        <div class="kv"><span>Estado</span><b class="${x.cls === 'err' ? 'errt' : 'okt'}">${x.cls === 'err' ? 'Debe ' + (x.total || x.txt) : x.txt + ' · ' + esc(x.sub)}</b></div>
        <div class="kv"><span>Saldo actual</span><b>${clases(st.credit)}</b></div>
        ${a.by ? `<div class="kv"><span>Anotó</span><b>${esc(a.by)}</b></div>` : ''}`,
      buttons
    });
    if (act === 'collect') return collectSheet(a.sid);
    if (act === 'student') return studentSheet(a.sid);
    if (act === 'slot') {
      const list = Store.slotsOfDay(a.date);
      const v = await modal({ title: 'Cambiar de clase', html: `<div class="chipsel col">${list.map((sl) => `<button type="button" data-slot="${sl.id}" class="${sl.id === a.slot ? 'on' : ''}">${esc(slotLabel(sl))}</button>`).join('')}<button type="button" data-slot="" class="${!a.slot ? 'on' : ''}">Sin clase asignada</button></div>`,
        buttons: [{ label: 'Cancelar', cls: 'ghost', value: null }],
        onOpen: (w, close) => { $('.chipsel', w).onclick = (e) => { const b = e.target.closest('[data-slot]'); if (b) close({ slot: b.dataset.slot || null }); }; } });
      if (v) { const sl = v.slot ? Store.slot(v.slot) : null; Store.act('att.edit', { id: a.id, slot: sl ? sl.id : null, iid: sl ? sl.iid : null }); toast('Clase cambiada'); }
    }
    if (act === 'del' && await confirmBox('¿Eliminar asistencia?', `<p>${esc(s.name)} · ${U.longDate(a.date)}. Si usó saldo, se le regresa.</p>`, 'Eliminar', true)) {
      Store.act('void', { id: a.id }); toast('Asistencia eliminada');
    }
  }

  // ================= Alumnas =================
  let studentFilter = 'activas';
  let alumQ = '';
  function viewStudents() {
    const today = U.key();
    const all = S().students.map((s) => ({ s, st: Store.stats(s.id, today), archived: Store.isArchived(s.id, today) }));
    const groups = {
      activas: all.filter((x) => !x.archived),
      deben: all.filter((x) => x.st.debt > 0),
      archivadas: all.filter((x) => x.archived)
    };
    app.innerHTML = `${header('Alumnas')}
      <div class="wrap">
        <div class="search" style="margin-top:6px">${ICON.search}<input id="q" type="search" placeholder="Buscar alumna…" autocomplete="off" aria-label="Buscar alumna" value="${esc(alumQ)}"></div>
        <div class="seg" id="seg" style="margin-top:12px">${[['activas', 'Activas'], ['deben', 'Deben'], ['archivadas', 'Archivadas']]
          .map(([k, l]) => `<button class="${studentFilter === k ? 'on' : ''}" data-f="${k}">${l} (${groups[k].length})</button>`).join('')}</div>
        <div id="list" style="margin-top:12px"></div>
        <button class="btn block" id="add" style="margin-top:14px">${ICON.plus} Agregar alumna</button>
      </div>`;

    function draw() {
      const nq = U.norm(alumQ);
      const match = (x) => !nq || (isNum(alumQ) ? x.s.num === +alumQ.replace('#', '') : U.norm(x.s.name).includes(nq));
      const row = ({ s, st }, mode) => {
        let right;
        if (mode === 'hoy') right = `<span class="amt num err">${money(st.debtToday)}<small>de hoy</small></span>`;
        else if (mode === 'antes') right = `<span class="amt num err">${money(st.debtBefore)}<small>de antes</small></span>`;
        else if (st.debt) right = `<span class="amt num err">${money(st.debt)}<small>debe</small></span>`;
        else right = `<span class="amt num">${st.credit}<small>${st.credit === 1 ? 'clase' : 'clases'} de saldo</small></span>`;
        const sub = mode === 'hoy' ? owedSummary(st.owedToday.filter((o) => o.due > 0))
          : mode === 'antes' ? `${owedSummary(st.owedBefore.filter((o) => o.due > 0))} · desde el ${U.shortDate(st.owedBefore.find((o) => o.due > 0).date)}`
          : `${clases(st.visits)} · ${st.visits ? 'vino ' + U.ago(st.last) : 'sin clases'}`;
        return `<li class="${mode ? 'payrow' : ''}"><button class="row" data-sid="${s.id}">${avatar(s.name, '', s)}<span class="who"><b>${esc(s.name)}</b><small>${tagNum(s)} · ${sub}</small></span>${right}</button>${mode ? `<button class="pay" data-collect="${s.id}">Pagar</button>` : ''}</li>`;
      };
      const card = (list, mode) => `<div class="card"><ul class="rows">${list.map((x) => row(x, mode)).join('')}</ul></div>`;
      let h = '';
      if (studentFilter === 'deben') {
        const hoy = groups.deben.filter((x) => x.st.debtToday > 0 && match(x)).sort((a, b) => b.st.debtToday - a.st.debtToday);
        const antes = groups.deben.filter((x) => x.st.debtBefore > 0 && match(x)).sort((a, b) => b.st.debtBefore - a.st.debtBefore);
        const tot = (l, k) => money(l.reduce((t, x) => t + x.st[k], 0));
        h += `<div class="section first"><h2>Lo que deben de hoy</h2><span class="small">${hoy.length ? tot(hoy, 'debtToday') : ''}</span></div>`;
        h += hoy.length ? card(hoy, 'hoy') : '<div class="card okcard"><b>Nadie debe nada de hoy</b></div>';
        h += `<div class="section"><h2>Lo que deben de antes</h2><span class="small">${antes.length ? tot(antes, 'debtBefore') : ''}</span></div>`;
        h += antes.length ? card(antes, 'antes') : '<div class="card okcard"><b>Nadie debe de días pasados</b></div>';
        h += '<p class="hint" style="margin:10px 4px">Incluye clases y productos que se llevaron sin pagar. Toca a una alumna para ver el desglose.</p>';
      } else {
        const list = groups[studentFilter].filter(match).sort((a, b) => b.st.last.localeCompare(a.st.last) || a.s.name.localeCompare(b.s.name));
        if (studentFilter === 'archivadas') h += `<p class="hint" style="margin:0 4px 10px">Llevan más de ${P().archiveDays} días sin venir (y no tienen saldo ni deuda). No se borran: si regresan, aparecen al buscarlas.</p>`;
        h += list.length ? card(list) : `<div class="card empty"><div class="art">${ICON.wave}</div><b>No hay alumnas aquí</b>${studentFilter === 'activas' ? 'Agrégalas desde “Hoy” al anotar su asistencia.' : ''}</div>`;
      }
      $('#list').innerHTML = h;
    }
    $('#q').addEventListener('input', (e) => { alumQ = e.target.value; draw(); });
    $('#seg').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { studentFilter = b.dataset.f; render(); } };
    $('#list').onclick = (e) => { const c = e.target.closest('[data-collect]'); if (c) return collectSheet(c.dataset.collect); const b = e.target.closest('[data-sid]'); if (b) studentSheet(b.dataset.sid); };
    $('#add').onclick = () => studentForm(null);
    draw();
  }

  async function askText(title, label, value, type = 'text') {
    return modal({ title, html: `<label class="field"><span>${esc(label)}</span><input type="${type}" value="${esc(value)}" autocomplete="off" ${type === 'number' ? 'inputmode="decimal" min="0"' : 'autocapitalize="words"'}></label>`,
      buttons: [{ label: 'Guardar', cls: 'primary', value: (w) => { const v = $('input', w).value.trim(); if (!v) { $('input', w).focus(); return false; } return v; } }, { label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w) => { const i = $('input', w); i.focus(); i.select(); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('button[data-i="0"]', w).click(); }); } });
  }

  async function studentSheet(sid) {
    const s = Store.student(sid);
    if (!s) return;
    const st = Store.stats(sid);
    // historial: asistencias, compras y pagos mezclados. Verde = dinero que dio · rojo = lo que debe
    const owes = new Map(st.owedList.filter((o) => o.due > 0).map((o) => [o.id, o]));
    const hist = [
      ...st.atts.map((a) => ({ d: a.date, t: a.time, n: a.n, txt: `Asistió · ${attClass(a)}${a.units > 1 ? ` (${a.units})` : ''}`, v: owes.has(a.id) ? money(owes.get(a.id).amount) : '', c: 'errt' })),
      ...st.buys.map((b) => ({ d: b.date, t: b.time, n: b.n, txt: `Pagó ${b.kind === 'semana' ? `semana (+${b.classes})` : clases(b.classes)}`, v: money(b.amount), c: 'okt' })),
      ...st.sales.map((v) => ({ d: v.date, t: v.time, n: v.n, txt: `${v.name}${v.qty > 1 ? ' × ' + v.qty : ''}${owes.has(v.id) ? ' (a deber)' : ''}`, v: money(v.amount), c: owes.has(v.id) ? 'errt' : v.paid ? 'okt' : '' })),
      ...st.pays.map((p) => ({ d: p.date, t: p.time, n: p.n, txt: p.abono ? 'Anticipo' : 'Pagó lo que debía', v: money(p.amount), c: 'okt' }))
    ].sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t) || b.n - a.n).slice(0, 40);
    const buttons = [];
    if (st.debt) buttons.push({ label: `Pagar · debe ${money(st.debt)}`, cls: 'primary', value: 'collect' });
    buttons.push({ label: 'Anotar clase o compra', cls: st.debt ? '' : 'primary', value: 'attend' });
    buttons.push({ label: 'Editar', value: 'edit' });
    buttons.push({ label: 'Cerrar', cls: 'ghost', value: null });
    const act = await modal({
      html: `<div class="charge-head">${avatar(s.name, 'big', s)}<div><b>${esc(s.name)}</b><small>${tagNum(s)} · ${st.visits ? `Última vez: ${U.longDate(st.last)}` : 'Sin clases todavía'}${s.bday ? ` · cumple el ${bdayText(s.bday)}` : ''}</small></div></div>
        <div class="stats"><div><b class="num">${st.credit}</b><small>saldo (clases)</small></div><div><b class="num">${st.visits}</b><small>asistencias</small></div><div><b class="num" style="color:${st.debt ? 'var(--err)' : 'inherit'}">${money(st.debt)}</b><small>debe</small></div></div>
        ${st.debt ? debtBreakdown(st) : ''}
        ${!st.debt && st.abono > 0 ? `<div class="pv ok">Tiene <b>${money(st.abono)}</b> a favor: se descuenta de lo próximo que deba.</div>` : ''}
        ${hist.length ? `<div class="lbl2">Movimientos</div><ul class="hist">${hist.map((h) => `<li><span>${U.weekdayShort(h.d)} ${U.shortDate(h.d)} · ${esc(h.txt)}</span><b class="${h.c}">${h.v}</b></li>`).join('')}</ul>` : ''}`,
      buttons
    });
    if (act === 'collect') return collectSheet(sid);
    if (act === 'attend') return registerSheet(sid);
    if (act === 'edit') return studentForm(s);
  }

  // ================= Inventario =================
  let invCat = 'bebidas';
  function viewInventory() {
    const today = U.key();
    const salesToday = S().sales.filter((x) => x.date === today);
    const items = S().items.filter((i) => i.active && i.cat === invCat).sort((a, b) => a.name.localeCompare(b.name));
    const L = P().lowStock;
    const low = lowItems();
    app.innerHTML = `${header('Inventario')}
      <div class="wrap">
        <div class="kpis" style="margin-top:6px">
          <div class="kpi wide"><div class="k">Vendido hoy</div><div class="v num">${money(salesToday.reduce((t, x) => t + x.amount, 0))}</div><div class="d">${U.plural(salesToday.reduce((t, x) => t + x.qty, 0), 'pieza', 'piezas')}${salesToday.some(Store.saleOwed) ? ` · ${money(salesToday.filter(Store.saleOwed).reduce((t, x) => t + x.amount, 0))} a deber` : ''}</div></div>
        </div>
        ${low.length ? `<div class="panel surtir"><h3>Hay que surtir <small>· quedan ${L} o menos</small></h3><ul>${low.map((i) => { const q = Store.stockOf(i.id); return `<li data-item="${i.id}"><span>${esc(i.name)}</span><b class="${q <= 0 ? 'errt' : 'warnt'}">${q <= 0 ? 'agotado' : `quedan ${q}`}</b></li>`; }).join('')}</ul></div>` : ''}
        <div class="seg" id="cat" style="margin-top:12px">${[['bebidas', 'Bebidas'], ['productos', 'Productos']].map(([k, l]) => `<button class="${invCat === k ? 'on' : ''}" data-c="${k}">${l} (${S().items.filter((i) => i.active && i.cat === k).length})</button>`).join('')}</div>
        <div style="margin-top:12px">${items.length ? `<div class="card"><ul class="rows">${items.map((i) => {
          const q = Store.stockOf(i.id);
          return `<li><button class="row" data-item="${i.id}"><span class="av sq ${invCat}">${esc(ini2(i.name))}</span>
            <span class="who"><b>${esc(i.name)}</b><small>${invCat === 'productos' && i.tag ? esc(i.tag) + ' · ' : ''}${money(i.price)}</small></span>
            <span class="qty ${q <= 0 ? 'out' : q <= L ? 'low' : ''}">${q <= 0 ? 'Agotado' : `${q}<small>${q === 1 ? 'pieza' : 'piezas'}</small>`}</span></button></li>`;
        }).join('')}</ul></div>` : `<div class="card empty"><div class="art">${ICON.box}</div><b>Sin ${invCat} todavía</b>Agrega lo que vendes en el estudio.</div>`}</div>
        <button class="btn primary block" id="add" style="margin-top:14px">${ICON.plus} Nuevo producto</button>
        ${salesToday.length ? `<div class="section"><h2>Ventas de hoy</h2></div><div class="card"><ul class="rows">${salesToday.sort((a, b) => b.time.localeCompare(a.time)).map((x) => `<li><button class="row" data-sale="${x.id}" style="min-height:54px"><span class="who"><b>${esc(x.name)}${x.qty > 1 ? ` × ${x.qty}` : ''}</b><small>${hm12(x.time)}${x.sid ? ' · ' + esc(Store.label(Store.student(x.sid))) : ''}</small></span><span class="amt num ${Store.saleOwed(x) ? 'err' : ''}">${money(x.amount)}${Store.saleOwed(x) ? '<small>a deber</small>' : ''}</span></button></li>`).join('')}</ul></div>` : ''}
      </div>`;
    $('#cat').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { invCat = b.dataset.c; render(); } };
    $('#add').onclick = () => itemForm(null);
    app.querySelector('.wrap').addEventListener('click', async (e) => {
      const it = e.target.closest('[data-item]'); if (it) return itemSheet(it.dataset.item);
      const sa = e.target.closest('[data-sale]');
      if (sa) {
        const x = S().sales.find((y) => y.id === sa.dataset.sale);
        if (x && await confirmBox('¿Cancelar venta?', `<p>${esc(x.name)} × ${x.qty} · ${money(x.amount)}. La pieza regresa al inventario.</p>`, 'Cancelar venta', true)) { Store.act('void', { id: x.id }); toast('Venta cancelada'); }
      }
    });
  }

  async function itemForm(id) {
    const it = id ? Store.item(id) : null;
    let tag = it ? it.tag || '' : '';
    const tagChips = () => [...new Set([...S().cats, ...(tag ? [tag] : [])])].map((c) => `<button type="button" data-tag="${esc(c)}" class="${c === tag ? 'on' : ''}">${esc(c)}</button>`).join('') + '<button type="button" data-newtag>＋ Nueva</button>';
    const res = await modal({
      title: it ? 'Editar producto' : 'Nuevo producto',
      html: `${it ? '' : `<div class="seg" id="cat">${[['bebidas', 'Bebida'], ['productos', 'Producto']].map(([k, l]) => `<button type="button" data-c="${k}" class="${invCat === k ? 'on' : ''}">${l}</button>`).join('')}</div>`}
        <label class="field"><span>Nombre</span><input id="n" type="text" value="${esc(it ? it.name : '')}" placeholder="${invCat === 'bebidas' ? 'Ej. Agua 600 ml' : 'Ej. Playera talla M'}" autocomplete="off"></label>
        <div id="tagwrap"><div class="lbl2">Categoría</div><div class="chipsel" id="tags"></div></div>
        <label class="field"><span>Precio de venta</span><input id="p" type="number" inputmode="decimal" min="0" value="${it ? it.price : ''}" placeholder="$0"></label>
        ${it ? '' : '<label class="field"><span>Cantidad que tienes</span><input id="q" type="number" inputmode="numeric" min="0" value="" placeholder="0"></label>'}`,
      buttons: [{ label: 'Guardar', cls: 'primary', value: (w) => {
        const name = $('#n', w).value.trim(), price = parseFloat($('#p', w).value);
        if (!name) { $('#n', w).focus(); return false; }
        if (!(price >= 0)) { $('#p', w).focus(); return false; }
        const cat = it ? it.cat : ($('#cat .on', w) || {}).dataset.c || invCat;
        return { name, price, qty: it ? 0 : Math.max(0, parseInt($('#q', w).value, 10) || 0), cat, tag: cat === 'productos' ? tag : '' };
      } }, ...(it ? [{ label: 'Quitar del inventario', cls: 'danger', value: 'del' }] : []), { label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w) => {
        const draw = () => { $('#tagwrap', w).hidden = (it ? it.cat : ($('#cat .on', w) || { dataset: {} }).dataset.c) !== 'productos'; $('#tags', w).innerHTML = tagChips(); };
        const c = $('#cat', w); if (c) c.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { $$('[data-c]', c).forEach((x) => x.classList.toggle('on', x === b)); draw(); } };
        $('#tags', w).onclick = async (e) => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.tag) tag = tag === b.dataset.tag ? '' : b.dataset.tag;
          else { const n = await askText('Nueva categoría', 'Nombre', ''); if (n) { tag = U.cleanName(n).slice(0, 30); Store.act('cat.add', { name: tag }); tag = S().cats.find((x) => U.norm(x) === U.norm(tag)) || tag; } }
          draw();
        };
        draw();
        if (!it) $('#n', w).focus();
      }
    });
    if (!res) return;
    if (res === 'del') {
      if (await confirmBox('¿Quitar producto?', `<p>${esc(it.name)} deja de aparecer. Sus ventas se quedan en los reportes.</p>`, 'Quitar', true)) { Store.act('item.del', { id: it.id }); toast('Producto quitado'); }
      return;
    }
    if (it) { Store.act('item.edit', { id: it.id, name: res.name, price: res.price, tag: res.tag }); toast('Producto actualizado'); }
    else { invCat = res.cat; Store.act('item.add', { id: Store.uid(), cat: res.cat, name: res.name, price: res.price, tag: res.tag, qty: res.qty, date: U.key(), time: U.time() }); toast('Producto agregado'); }
  }

  async function itemSheet(id) {
    const it = Store.item(id);
    if (!it) return;
    const q = Store.stockOf(id);
    const moves = [
      ...S().stock.filter((x) => x.item === id).map((x) => ({ d: x.date, t: x.time, n: x.n, txt: x.id.endsWith(':ini') ? 'Inventario inicial' : 'Entró mercancía', v: `+${x.qty}` })),
      ...S().sales.filter((x) => x.item === id).map((x) => ({ d: x.date, t: x.time, n: x.n, txt: `Venta${x.sid ? ' a ' + Store.label(Store.student(x.sid)) : ''} · ${money(x.amount)}${Store.saleOwed(x) ? ' (a deber)' : ''}`, v: `−${x.qty}` }))
    ].sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t) || b.n - a.n).slice(0, 15);
    const act = await modal({
      html: `<div class="charge-head"><span class="av sq big ${it.cat}">${esc(ini2(it.name))}</span><div><b>${esc(it.name)}</b><small>${it.cat === 'bebidas' ? 'Bebida' : esc(it.tag || 'Producto')} · ${money(it.price)}</small></div></div>
        <div class="stats two"><div><b class="num ${q <= 0 ? 'errt' : q <= P().lowStock ? 'warnt' : ''}">${q}</b><small>en existencia</small></div><div><b class="num">${money(Math.max(0, q) * it.price)}</b><small>valor a precio de venta</small></div></div>
        ${moves.length ? `<div class="lbl2">Movimientos</div><ul class="hist">${moves.map((m) => `<li><span>${U.shortDate(m.d)} · ${esc(m.txt)}</span><b>${m.v}</b></li>`).join('')}</ul>` : ''}`,
      buttons: [
        { label: 'Vender', cls: 'primary', value: 'sell', hidden: q <= 0 },
        { label: 'Agregar mercancía', cls: q <= 0 ? 'primary' : '', value: 'stock' },
        { label: 'Editar', value: 'edit' },
        { label: 'Cerrar', cls: 'ghost', value: null }
      ]
    });
    if (act === 'sell') return sellSheet(id);
    if (act === 'stock') return stockSheet(id);
    if (act === 'edit') return itemForm(id);
  }

  async function sellSheet(id) {
    const it = Store.item(id);
    const who = await pickStudent(`¿Quién compra ${it.name}?`);
    if (!who) return;
    const r = await registerSheet(who.sid || null, who.newName || null, { withClass: false, item: id });
    if (r) render();
  }

  // Elegir alumna con el buscador (o agregar una nueva)
  function pickStudent(title) {
    let q = '';
    return modal({
      title,
      cls: 'tall',
      html: `<div class="search inmodal">${ICON.search}<input id="pq" type="search" placeholder="Nombre de la alumna…" autocomplete="off" autocapitalize="words"></div><div id="pres" class="pres"></div>`,
      buttons: [{ label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w, close) => {
        const draw = () => {
          const res = Store.search(q, 6);
          let h = res.map(({ s, st }) => `<button type="button" data-pk="${s.id}">${avatar(s.name, '', s)}<span class="who"><b>${highlightMatch(s.name, q)}</b><small>${tagNum(s)} · ${st.debt ? `debe ${money(st.debt)}` : st.credit > 0 ? `saldo ${clases(st.credit)}` : 'sin saldo'}</small></span></button>`).join('');
          if (q.trim().length >= 2 && !isNum(q)) h += `<button type="button" data-pnew="1"><span class="av new">${ICON.plus}</span><span class="who"><b>Agregar ${Store.exactName(q) ? 'otra ' : ''}“${esc(U.cleanName(q))}”</b><small>${Store.exactName(q) ? 'Otra persona con el mismo nombre' : 'Alumna nueva'}</small></span></button>`;
          $('#pres', w).innerHTML = h || (q ? '<p class="hint">No hay alumnas con ese nombre.</p>' : '<p class="hint">Escribe 2 letras del nombre.</p>');
        };
        const i = $('#pq', w);
        i.addEventListener('input', () => { q = i.value; draw(); });
        i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = $('#pres button', w); if (b) b.click(); } });
        $('#pres', w).onclick = (e) => {
          const b = e.target.closest('button'); if (!b) return;
          close(b.dataset.pk ? { sid: b.dataset.pk } : { newName: U.cleanName(q) });
        };
        draw();
        setTimeout(() => i.focus(), 60);
      }
    });
  }

  async function stockSheet(id) {
    const it = Store.item(id);
    let n = it.cat === 'bebidas' ? 12 : 5;
    const res = await modal({
      html: `<div class="charge-head"><span class="av sq big ${it.cat}">${esc(ini2(it.name))}</span><div><b>Entró mercancía</b><small>${esc(it.name)} · hay ${Store.stockOf(id)}</small></div></div>
        <div class="lbl2">¿Cuántas piezas llegaron?</div>${stepper('n', n)}`,
      buttons: [{ label: 'Agregar al inventario', cls: 'primary big', value: () => { Store.act('stock.add', { id: Store.uid(), item: id, qty: n, date: U.key(), time: U.time() }); return true; } }, { label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w) => { w.addEventListener('click', (e) => { const b = e.target.closest('[data-step="n"]'); if (b) { n = Math.max(1, Math.min(999, n + +b.dataset.d)); $('#n', w).textContent = n; } }); }
    });
    if (res) toast(`Ahora hay ${Store.stockOf(id)} de ${it.name}`);
  }

  // ================= Instructores =================
  let instTab = 'horario';
  let iKind = 'mes', iAnchor = U.key();
  function viewInstructors() {
    const active = S().insts.filter((i) => i.active).sort((a, b) => a.name.localeCompare(b.name));
    app.innerHTML = `${header('Instructores')}
      <div class="wrap">
        <div class="seg" id="itab" style="margin-top:6px">${[['horario', 'Horario'], ['reporte', 'Reporte']].map(([k, l]) => `<button class="${instTab === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div>
        <div id="ibody"></div>
      </div>`;
    $('#itab').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { instTab = b.dataset.t; render(); } };
    const body = $('#ibody');

    if (instTab === 'horario') {
      const days = WEEK.map((d) => ({ d, list: S().slots.filter((s) => s.day === d).sort((a, b) => a.start.localeCompare(b.start)) }));
      const today = U.toDate(U.key()).getDay();
      body.innerHTML = `${days.some((x) => x.list.length) ? days.filter((x) => x.list.length).map(({ d, list }) => `
          <div class="section"><h2>${DAYS[d]}${d === today ? ' <span class="chip">hoy</span>' : ''}</h2></div>
          <div class="card"><ul class="rows">${list.map((s) => { const i = Store.inst(s.iid); return `<li><button class="row slotrow" data-slot="${s.id}"><span class="time">${hm12(s.start)}<small>a ${hm12(s.end)}</small></span><span class="who"><b>${esc(i ? i.name : 'Sin instructor')}</b></span>${i ? avatar(i.name) : ''}</button></li>`; }).join('')}</ul></div>`).join('')
        : `<div class="card empty" style="margin-top:12px"><div class="art">${ICON.teacher}</div><b>El horario está vacío</b>${active.length ? 'Agrega las clases de la semana.' : 'Primero agrega a tus instructores.'}</div>`}
        <button class="btn primary block" id="addslot" style="margin-top:14px" ${active.length ? '' : 'disabled'}>${ICON.plus} Agregar clase al horario</button>
        <div class="section"><h2>Instructores</h2><span class="small">${active.length}</span></div>
        ${active.length ? `<div class="card"><ul class="rows">${active.map((i) => { const n = S().slots.filter((s) => s.iid === i.id).length; return `<li><button class="row" data-inst="${i.id}">${avatar(i.name)}<span class="who"><b>${esc(i.name)}</b><small>${U.plural(n, 'clase', 'clases')} por semana</small></span></button></li>`; }).join('')}</ul></div>` : ''}
        <button class="btn block" id="addinst" style="margin-top:12px">${ICON.plus} Agregar instructor</button>`;
      $('#addslot').onclick = () => slotForm(null);
      $('#addinst').onclick = async () => {
        const name = await askText('Agregar instructor', 'Nombre', '');
        if (name) { Store.act('inst.add', { id: Store.uid(), name: U.cleanName(name) }); toast('Instructor agregado'); }
      };
      body.addEventListener('click', (e) => {
        const s = e.target.closest('[data-slot]'); if (s) return slotForm(s.dataset.slot);
        const i = e.target.closest('[data-inst]'); if (i) return instSheet(i.dataset.inst);
      });
    } else {
      const today = U.key();
      const per = Reports.period(iKind, iAnchor);
      const isCurrent = per.end >= today;
      const rows = Reports.byInstructor(per.start, per.end);
      const total = rows.reduce((t, r) => t + r.visits, 0);
      const mx = Math.max(1, ...rows.map((r) => r.visits));
      body.innerHTML = `<div class="seg" id="kind" style="margin-top:12px">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, l]) => `<button class="${iKind === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div>
        <div class="period"><button class="icon-btn" id="prev" aria-label="Anterior">${ICON.left}</button><b>${esc(per.label)}</b><button class="icon-btn" id="next" aria-label="Siguiente" ${isCurrent ? 'disabled' : ''}>${ICON.right}</button></div>
        <div class="panel"><h3>Alumnas por instructor <small>· ${U.plural(total, 'asistencia', 'asistencias')}</small></h3>
          ${rows.length ? `<ul class="irank">${rows.map((r) => `<li>${avatar(r.name)}<div class="ib"><div class="it"><b>${esc(r.name)}</b><span class="num">${r.visits}</span></div><i style="width:${(r.visits / mx) * 100}%"></i>
            <small>${U.plural(r.students, 'alumna distinta', 'alumnas distintas')} · ${U.plural(r.sessions, 'clase dada', 'clases dadas')}${r.sessions ? ` · ${r.avg.toFixed(1)} por clase` : ''}</small></div></li>`).join('')}</ul>`
          : '<p class="hint">Todavía no hay instructores.</p>'}
        </div>
        <p class="hint" style="margin:10px 4px">Cada vez que una alumna va a una clase cuenta como 1 asistencia para el instructor de esa clase.</p>`;
      $('#kind').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { iKind = b.dataset.k; iAnchor = today; render(); } };
      $('#prev').onclick = () => { iAnchor = per.prev; render(); };
      $('#next').onclick = () => { if (!isCurrent) { iAnchor = per.next > today ? today : per.next; render(); } };
    }
  }

  async function slotForm(id) {
    const s = id ? Store.slot(id) : null;
    const insts = S().insts.filter((i) => i.active || (s && i.id === s.iid));
    let day = s ? s.day : U.toDate(U.key()).getDay(), iid = s ? s.iid : (insts[0] || {}).id;
    const res = await modal({
      title: s ? 'Editar clase' : 'Nueva clase en el horario',
      html: `<div class="lbl2">Día</div><div class="chipsel" id="day">${WEEK.map((d) => `<button type="button" data-d="${d}" class="${d === day ? 'on' : ''}">${DAYS[d].slice(0, 3)}</button>`).join('')}</div>
        <div class="two-col"><label class="field"><span>Empieza</span><input id="st" type="time" value="${s ? s.start : '19:00'}"></label><label class="field"><span>Termina</span><input id="en" type="time" value="${s ? s.end : '20:00'}"></label></div>
        <div class="lbl2">Instructor</div><div class="chipsel" id="ins">${insts.map((i) => `<button type="button" data-i2="${i.id}" class="${i.id === iid ? 'on' : ''}">${esc(i.name)}</button>`).join('')}</div>`,
      buttons: [
        { label: 'Guardar', cls: 'primary', value: (w) => {
          const st = $('#st', w).value, en = $('#en', w).value;
          if (!st || !en || en <= st) { $('#en', w).focus(); return false; }
          return { day, start: st, end: en, iid };
        } },
        ...(s ? [{ label: 'Quitar del horario', cls: 'danger', value: 'del' }] : []),
        { label: 'Cancelar', cls: 'ghost', value: null }
      ],
      onOpen: (w) => {
        $('#st', w).onchange = () => { const v = $('#st', w).value; if (v) { const m = Math.min(Store.mins(v) + 60, 23 * 60 + 59); $('#en', w).value = `${U.pad(Math.floor(m / 60))}:${U.pad(m % 60)}`; } };
        $('#day', w).onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) { day = +b.dataset.d; $$('[data-d]', w).forEach((x) => x.classList.toggle('on', x === b)); } };
        $('#ins', w).onclick = (e) => { const b = e.target.closest('[data-i2]'); if (b) { iid = b.dataset.i2; $$('[data-i2]', w).forEach((x) => x.classList.toggle('on', x === b)); } };
      }
    });
    if (res === 'del') { Store.act('slot.del', { id }); toast('Clase quitada del horario'); return; }
    if (!res) return;
    if (s) { Store.act('slot.edit', { id, ...res }); toast('Horario actualizado'); }
    else { Store.act('slot.add', { id: Store.uid(), ...res }); toast('Clase agregada al horario'); }
  }

  async function instSheet(id) {
    const i = Store.inst(id);
    const per = Reports.period('mes', U.key());
    const r = Reports.byInstructor(per.start, per.end).find((x) => x.iid === id) || { visits: 0, students: 0, sessions: 0 };
    const slots = S().slots.filter((s) => s.iid === id).sort((a, b) => WEEK.indexOf(a.day) - WEEK.indexOf(b.day) || a.start.localeCompare(b.start));
    const act = await modal({
      html: `<div class="charge-head">${avatar(i.name, 'big')}<div><b>${esc(i.name)}</b><small>${U.plural(slots.length, 'clase', 'clases')} por semana</small></div></div>
        <div class="stats"><div><b class="num">${r.visits}</b><small>asistencias este mes</small></div><div><b class="num">${r.students}</b><small>alumnas distintas</small></div><div><b class="num">${r.sessions}</b><small>clases dadas</small></div></div>
        ${slots.length ? `<div class="lbl2">Sus clases</div><ul class="hist">${slots.map((s) => `<li><span>${DAYS[s.day]}</span><b>${hm12(s.start)} a ${hm12(s.end)}</b></li>`).join('')}</ul>` : ''}`,
      buttons: [{ label: 'Corregir nombre', value: 'rename' }, { label: 'Quitar instructor', cls: 'danger', value: 'del' }, { label: 'Cerrar', cls: 'ghost', value: null }]
    });
    if (act === 'rename') { const name = await askText('Corregir nombre', 'Nombre', i.name); if (name) { Store.act('inst.edit', { id, name: U.cleanName(name) }); toast('Nombre corregido'); } }
    if (act === 'del' && await confirmBox('¿Quitar instructor?', `<p>${esc(i.name)} sale del equipo${slots.length ? ` y se quitan sus ${U.plural(slots.length, 'clase', 'clases')} del horario` : ''}. Sus asistencias pasadas se quedan en los reportes.</p>`, 'Quitar', true)) {
      Store.act('inst.del', { id }); toast('Instructor quitado');
    }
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
    const prevEnd = isCurrent && rKind !== 'dia' ? U.addDays(prevP.start, U.diffDays(per.start, today)) : prevP.end;
    const prev = Reports.summary(prevP.start, prevEnd < prevP.end ? prevEnd : prevP.end);
    const pct = prev.income ? Math.round(((cur.income - prev.income) / prev.income) * 100) : null;
    const delta = pct === null ? '' : pct === 0 ? `Igual que ${({ 'semana pasada': 'la semana pasada', 'mes pasado': 'el mes pasado' })[per.prevLabel] || per.prevLabel}${isCurrent && rKind !== 'dia' ? ' (mismos días)' : ''}` : `${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)}% vs ${per.prevLabel}${isCurrent && rKind !== 'dia' ? ' (mismos días)' : ''}`;
    const debts = Reports.debts(today);
    const owedAll = debts.reduce((t, d) => t + d.st.debt, 0);

    const cats = Reports.byCategory(per.start, per.end);

    app.innerHTML = `${header('Reportes')}
      <div class="wrap">
        <div class="seg" id="kind">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, l]) => `<button class="${rKind === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div>
        <div class="period"><button class="icon-btn" id="prev" aria-label="Anterior">${ICON.left}</button><b>${esc(per.label)}</b><button class="icon-btn" id="next" aria-label="Siguiente" ${isCurrent ? 'disabled' : ''}>${ICON.right}</button></div>
        <div class="kpis">
          <div class="kpi wide"><div class="k">Ingresos</div><div class="v num">${money(cur.income)}</div><div class="d">${delta}</div></div>
          <div class="kpi"><div class="k">Gastos</div><div class="v num">${money(cur.expenses)}</div></div>
          <div class="kpi"><div class="k">Ganancia</div><div class="v num ${cur.profit < 0 ? 'err' : 'ok'}">${money(cur.profit)}</div></div>
          <div class="kpi"><div class="k">Asistencias</div><div class="v num">${cur.visits}</div><div class="d muted">${cur.sessions ? `${cur.avgPerClass.toFixed(0)} por clase` : 'sin clases'}</div></div>
          <div class="kpi"><div class="k">Te deben (hoy)</div><div class="v num ${owedAll ? 'err' : ''}">${money(owedAll)}</div><div class="d muted">${U.plural(debts.length, 'alumna', 'alumnas')}</div></div>
        </div>
        ${rKind === 'dia' ? '' : '<div class="panel"><h3>Ingresos por día <small>· toca una barra</small></h3><div id="chart"></div></div>'}
        <div class="panel"><h3>De dónde viene el dinero</h3><div id="from"></div></div>
        ${cats.length ? `<div class="panel"><h3>Ropa: lo que más se vende</h3><ul class="rank">${cats.map((c) => `<li><div class="bar-bg"><span>${esc(c.tag)}</span><i style="width:${(c.qty / cats[0].qty) * 100}%"></i></div><b>${U.plural(c.qty, 'pieza', 'piezas')} · ${money(c.amount)}</b></li>`).join('')}</ul></div>` : ''}
        ${rKind === 'dia' ? '<div class="panel"><h3>Movimientos del día</h3><div id="daylist"></div></div>' : '<div class="panel"><h3>Las que más vinieron</h3><ul class="rank" id="rank"></ul></div>'}
        <div class="panel"><h3 class="h3row">Gastos <button class="btn ghost" id="addexp">${ICON.plus} Agregar</button></h3><div id="exp"></div></div>
        <button class="btn primary block big" id="excel" style="margin-top:16px">Exportar reporte</button>
      </div>`;

    $('#kind').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { rKind = b.dataset.k; rAnchor = today; render(); } };
    $('#prev').onclick = () => { rAnchor = per.prev; render(); };
    $('#next').onclick = () => { if (!isCurrent) { rAnchor = per.next > today ? today : per.next; render(); } };

    if (rKind !== 'dia') {
      Charts.bars($('#chart'), Reports.daily(per.start, per.end).map((d) => ({
        key: d.key, label: rKind === 'semana' ? U.weekdayShort(d.key) : String(+d.key.slice(8)), value: d.income, muted: d.key > today,
        tip: `${U.weekdayShort(d.key)} ${U.shortDate(d.key)} · ${U.plural(d.visits, 'asistencia', 'asistencias')}`
      })));
    }
    Charts.split($('#from'), [
      { label: 'Clases', value: cur.classesIncome, color: 'var(--brand)' },
      { label: 'Bebidas', value: cur.drinksIncome, color: 'var(--cash)' },
      { label: 'Productos', value: cur.productsIncome, color: 'var(--orange)' }
    ]);
    if (rKind === 'dia') {
      const l = cur.incomeList;
      $('#daylist').innerHTML = l.length ? `<ul class="rows">${l.map((x) => { const who = x.sid ? (Store.student(x.sid) || { name: '—' }).name : x.sub; return `<li><div class="row static">${x.sid ? avatar(who, '', Store.student(x.sid)) : `<span class="av sq ${x.kind}">${esc(ini2(who))}</span>`}<span class="who"><b>${esc(who)}</b><small>${x.sid ? tagNum(Store.student(x.sid)) + ' · ' : ''}${hm12(x.time)} · ${esc(x.sub)}${x.qty > 1 ? ' × ' + x.qty : ''}</small></span><span class="amt num">${money(x.amount)}</span></div></li>`; }).join('')}</ul>` : '<p class="hint">No hubo movimientos este día.</p>';
    } else {
      const top = Reports.top(per.start, per.end, 5);
      const mx = top.length ? top[0].visits : 1;
      $('#rank').innerHTML = top.length ? top.map(({ s, visits }) => `<li>${avatar(s.name, '', s)}<div class="bar-bg"><span>${esc(s.name)} ${tagNum(s)}</span><i style="width:${(visits / mx) * 100}%"></i></div><b>${U.plural(visits, 'clase', 'clases')}</b></li>`).join('') : '<p class="hint">Sin clases en este periodo.</p>';
    }
    $('#exp').innerHTML = cur.expenseList.length ? `<ul class="rows">${cur.expenseList.map((e) => `<li><button class="row" data-eid="${e.id}" style="min-height:52px;padding:8px 2px"><span class="who"><b>${esc(e.concept)}</b><small>${U.shortDate(e.date)}</small></span><span class="amt num" style="color:var(--orange)">−${money(e.amount)}</span></button></li>`).join('')}</ul>` : '<p class="hint">Sin gastos en este periodo.</p>';
    $('#exp').onclick = async (e) => {
      const b = e.target.closest('[data-eid]');
      if (!b) return;
      const ex = S().exps.find((x) => x.id === b.dataset.eid);
      if (ex && await confirmBox('¿Eliminar gasto?', `<p>${esc(ex.concept)} · ${money(ex.amount)}</p>`, 'Eliminar', true)) { Store.act('void', { id: ex.id }); toast('Gasto eliminado'); }
    };
    $('#addexp').onclick = addExpense;
    $('#excel').onclick = () => exportReport(per);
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
        return { concept: $('#c', w).value.trim() || 'Gasto', amount, date: $('#d', w).value || U.key() };
      } }, { label: 'Cancelar', cls: 'ghost', value: null }],
      onOpen: (w) => { $('#d', w).value = U.key(); $('#d', w).max = U.key(); $('#c', w).focus(); }
    });
    if (res) { Store.act('exp.add', { id: Store.uid(), ...res }); toast('Gasto guardado'); }
  }

  function exportReport(per = Reports.period('mes', U.key())) {
    if (!Reports.span()) return info('Aún no hay datos', '<p>Cuando haya asistencias o ventas podrás exportar tu reporte.</p>');
    const name = `OnlyDance_${per.kind === 'dia' ? per.start : per.kind === 'semana' ? 'semana_' + per.start : per.start.slice(0, 7)}`;
    return deliver(() => Excel.build(), () => Pdf.build(per), name, 'Reporte listo');
  }

  // ================= Usuarios y contraseña =================
  let team = null; // { users, max } — solo lo recibe el dueño
  async function loadUsers() {
    try { team = await Sync.call('/api/users'); } catch (e) { if (e.status === 403 || e.status === 401) team = null; }
    drawUsers();
  }
  function drawUsers() {
    const box = $('#usersbox');
    if (!box) return;
    $('#datosbox').hidden = !team; // borrar todo / ejemplo: solo dueño
    if (!team) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="section"><h2>Usuarios</h2><span class="small">${team.users.length} de ${team.max}</span></div><div class="card"><ul class="rows">${team.users.map((u) => `<li class="payrow"><div class="row static"><span class="who"><b>${esc(u.name)}</b><small>${esc(u.username)}${u.role === 'owner' ? ' · dueño' : ''}</small></span></div>${u.role === 'user' ? `<button class="pay quit" data-quit="${esc(u.username)}">Quitar</button>` : ''}</li>`).join('')}</ul><div class="set"><button class="btn block" id="adduser">Añadir usuario</button></div></div>`;
    $('#adduser').onclick = userForm;
    box.querySelectorAll('[data-quit]').forEach((b) => { b.onclick = async () => {
      const u = team && team.users.find((x) => x.username === b.dataset.quit);
      if (!u || !(await confirmBox('¿Quitar usuario?', `<p><b>${esc(u.name)}</b> ya no podrá entrar. Lo que anotó se queda.</p>`, 'Quitar', true))) return;
      try { team = await Sync.call('/api/users/remove', { username: u.username }); toast('Usuario quitado'); } catch (e) { toast(netMsg(e)); }
      drawUsers();
    }; });
  }
  const netMsg = (e) => (e.status && e.status < 500 ? e.message : 'Para esto necesitas internet');
  const field = (label, id, type, extra = '') => `<label class="field"><span>${label}</span><input id="${id}" type="${type}" autocapitalize="none" autocorrect="off" spellcheck="false" ${extra}></label>`;
  async function userForm() {
    if (team && team.users.length >= team.max) return info('No caben más usuarios', `<p>Ya hay ${team.max} usuarios. Quita uno para agregar otro.</p>`);
    await modal({
      title: 'Añadir usuario',
      html: field('Nombre', 'un', 'text', 'autocomplete="off" autocapitalize="words"') + field('Usuario para entrar', 'uu', 'text', 'autocomplete="off" placeholder="sin espacios ni acentos"') + field('Contraseña (mínimo 8)', 'up', 'text', 'autocomplete="off"') + '<p class="errt" id="uerr"></p>',
      buttons: [{ label: 'Guardar', cls: 'primary', value: async (w) => {
        try {
          team = await Sync.call('/api/users', { name: $('#un', w).value, username: $('#uu', w).value, password: $('#up', w).value });
          drawUsers(); toast('Usuario agregado'); return true;
        } catch (e) { $('#uerr', w).textContent = netMsg(e); return false; }
      } }, { label: 'Cancelar', cls: 'ghost', value: null }]
    });
  }
  async function passwordSheet() {
    await modal({
      title: 'Cambiar mi contraseña',
      html: field('Contraseña actual', 'pc0', 'password', 'autocomplete="current-password"') + field('Nueva (mínimo 8)', 'pn1', 'password', 'autocomplete="new-password"') + field('Repite la nueva', 'pn2', 'password', 'autocomplete="new-password"') + '<p class="errt" id="perr"></p>',
      buttons: [{ label: 'Cambiar', cls: 'primary', value: async (w) => {
        const a = $('#pn1', w).value;
        if (a !== $('#pn2', w).value) { $('#perr', w).textContent = 'Las dos contraseñas nuevas no son iguales'; return false; }
        try { await Sync.call('/api/password', { current: $('#pc0', w).value, password: a }); toast('Contraseña cambiada'); return true; }
        catch (e) { $('#perr', w).textContent = netMsg(e); return false; }
      } }, { label: 'Cancelar', cls: 'ghost', value: null }]
    });
  }

  // ================= Ajustes =================
  function viewSettings() {
    const st = P();
    app.innerHTML = `<header class="top"><button class="icon-btn" data-go="hoy" aria-label="Atrás">${ICON.left}</button><h1 style="font-size:22px">Ajustes</h1></header>
      <div class="wrap">
        ${S().meta.demo ? `<div class="banner"><span class="e">${ICON.spark}</span><div><b>Estás viendo datos de ejemplo</b>Cuando quieran usarla de verdad, bórrenlos abajo.</div></div>` : ''}
        <div class="section first"><h2>Precios</h2></div>
        <div class="card">
          <div class="set"><h3>Clase suelta</h3><p>Lo que cuesta una clase (y lo que queda a deber quien viene sin saldo).</p>${stepper('pc', money(st.priceClass))}</div>
          <div class="set"><h3>Semana</h3><p>Paquete de clases que se gastan como quieran. No caduca.</p>${stepper('pp', money(st.pricePack))}
            <div class="stepper center" style="margin-top:10px"><button class="icon-btn" data-step="pn" data-d="-1">−</button><output class="num" id="pn">${clases(st.packClasses)}</output><button class="icon-btn" data-step="pn" data-d="1">+</button></div></div>
          <div class="set"><h3>Archivar alumnas</h3><p>Si no vienen en estos días (y no tienen saldo ni deuda), se guardan aparte.</p>${stepper('ad', st.archiveDays + ' días')}</div>
        </div>
        <div class="section"><h2>Inventario</h2></div>
        <div class="card"><div class="set"><h3>Avisar para surtir</h3><p>Cuando a un producto le queden estas piezas o menos, aparece en “Hay que surtir”.</p>${stepper('ls', st.lowStock + (st.lowStock === 1 ? ' pieza' : ' piezas'))}</div>
          <div class="set"><h3>Categorías de ropa</h3><p>Toca una para quitarla.</p><div class="chipsel">${S().cats.map((c) => `<button type="button" data-delcat="${esc(c)}">${esc(c)} ✕</button>`).join('')}<button type="button" data-newcat>＋ Nueva</button></div></div></div>
        <div class="section"><h2>Respaldo</h2></div>
        <div class="card"><div class="set"><p>Descarga todo lo que se ha capturado (por si acaso). El servidor también guarda una copia diaria.</p><a class="btn block" href="/api/respaldo" download>Descargar respaldo</a></div></div>
        <div class="section"><h2>Cuenta</h2></div>
        <div class="card"><div class="set"><h3>${esc(Store.me.name)}</h3><p>Usuario: ${esc(Store.me.username)} · ${Sync.status === 'ok' ? 'todo guardado en el servidor' : Store.pending.length ? U.plural(Store.pending.length, 'cambio sin subir', 'cambios sin subir') : 'sin conexión'}</p><button class="btn block" id="passwd">Cambiar mi contraseña</button><button class="btn block" id="logout" style="margin-top:8px">Cerrar sesión</button></div></div>
        <div id="usersbox"></div>
        <div id="datosbox" hidden>
        <div class="section"><h2>Datos</h2></div>
        <div class="card">
          <div class="set"><h3>Datos de ejemplo</h3><p>Borra todo y carga 2 meses de clases inventadas.</p><button class="btn block" id="demo">Cargar ejemplo</button></div>
          <div class="set"><h3>Borrar todo</h3><p>Deja la app vacía para empezar a usarla de verdad. Se borra para todos los usuarios.</p><button class="btn danger block" id="wipe">Borrar todos los datos</button></div>
        </div>
        </div>
        ${isStandalone() ? '' : `<div class="section"><h2>Instalar</h2></div><div class="card"><div class="set">${isIOS
          ? '<ol class="how"><li>Ábrela en Safari</li><li>Toca Compartir</li><li>Elige “Agregar a inicio”</li></ol>'
          : '<ol class="how"><li>Ábrela en Chrome</li><li>Toca ⋮</li><li>Elige “Instalar app”</li></ol>'}</div></div>`}
        <p class="small" style="text-align:center;color:var(--muted);margin:22px 0">OnlyDance · versión ${esc(self.APP_VERSION)}<br>Tus datos se guardan en el servidor y en este celular.</p>
      </div>`;
    const set = (k, v) => Store.act('settings', { [k]: v });
    app.querySelector('.wrap').addEventListener('click', async (e) => {
      const dc = e.target.closest('[data-delcat]');
      if (dc) { const name = dc.dataset.delcat; if (await confirmBox('¿Quitar categoría?', `<p>${esc(name)} ya no saldrá al agregar ropa.</p>`, 'Quitar', true)) Store.act('cat.del', { name }); return; }
      if (e.target.closest('[data-newcat]')) { const n = await askText('Nueva categoría', 'Nombre', ''); if (n) Store.act('cat.add', { name: U.cleanName(n).slice(0, 30) }); return; }
      const b = e.target.closest('[data-step]');
      if (!b) return;
      const d = +b.dataset.d;
      if (b.dataset.step === 'pc') set('priceClass', Math.max(5, st.priceClass + d * 5));
      if (b.dataset.step === 'pp') set('pricePack', Math.max(5, st.pricePack + d * 5));
      if (b.dataset.step === 'pn') set('packClasses', Math.max(2, Math.min(20, st.packClasses + d)));
      if (b.dataset.step === 'ad') set('archiveDays', Math.max(7, Math.min(120, st.archiveDays + d)));
      if (b.dataset.step === 'ls') set('lowStock', Math.max(1, Math.min(50, st.lowStock + d)));
    });
    $('#passwd').onclick = passwordSheet;
    drawUsers();
    loadUsers();
    $('#logout').onclick = async () => {
      const n = Store.pending.length;
      if (!(await confirmBox('¿Cerrar sesión?', n ? `<p><b>Ojo:</b> hay ${U.plural(n, 'cambio', 'cambios')} que no se ha subido al servidor y se perderían. Mejor espera a tener internet.</p>` : '<p>Para volver a entrar necesitarás tu usuario y contraseña.</p>', 'Cerrar sesión', !!n))) return;
      await Sync.logout();
      render();
    };
    $('#demo').onclick = () => loadDemo(true);
    $('#wipe').onclick = async () => {
      if (!(await confirmBox('¿Borrar todo?', '<p>Se borrarán alumnas, asistencias, saldo, instructores, inventario y gastos <b>del servidor</b>, para todos los usuarios. El servidor guarda un respaldo antes de borrar.</p>', 'Borrar todo', true))) return;
      try {
        await Sync.reset();
        await Sync.now();
        localStorage.setItem('ritmo.welcomed', '1');
        toast('Listo, app vacía');
        go('hoy');
      } catch (e) { info('No se pudo borrar', `<p>${e.status ? esc(e.message) : 'Para esto se necesita internet.'}</p>`); }
    };
  }

  // ================= Instalación y actualizaciones =================
  let installEvent = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (tab === 'hoy' && Store.me) drawBanners(); });

  // updateViaCache 'none': siempre pregunta si hay versión nueva. Cuando llega, se recarga sola (salvo a la mitad de algo).
  let swReg = null, hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller), pendingReload = false;
  const safeReload = () => { if (busy()) { pendingReload = true; return; } location.reload(); };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) safeReload(); hadController = true; });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (pendingReload) return safeReload();
      if (swReg) swReg.update().catch(() => {});
    });
    setInterval(() => { if (pendingReload) safeReload(); }, 5000);
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { swReg = r; }).catch(() => {}));
  }

  let syncStarted = false;
  const startSyncOnce = () => { if (!syncStarted) { syncStarted = true; Sync.start(); } };

  let day = U.key();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && day !== U.key()) { day = U.key(); if (Store.me && !busy()) render(); else dirty = true; } });

  // ================= Arranque =================
  tab = location.hash.replace(/^#\/?/, '') || 'hoy';
  Store.load().then(() => {
    if (Store.me) startSyncOnce();
    render();
    drawNet();
  });
})();
