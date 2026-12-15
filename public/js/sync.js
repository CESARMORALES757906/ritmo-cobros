// Comunicación con el servidor: iniciar sesión y sincronizar cambios.
// status: 'ok' (todo guardado) · 'syncing' · 'offline' (sin internet, cambios en el celular) · 'auth' (hay que volver a entrar)
const Sync = (() => {
  let status = 'ok';
  let running = null, again = false, timer = 0;
  const listeners = new Set();
  const setStatus = (s) => { if (s !== status) { status = s; listeners.forEach((f) => f(status)); } };

  async function call(path, body, method = body ? 'POST' : 'GET') {
    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json', 'X-Ritmo': '1' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) { const err = new Error((data && data.error) || 'Error ' + res.status); err.status = res.status; throw err; }
    return data;
  }
  const isNetErr = (e) => !e.status || e.status >= 500 || e.status === 408;

  async function login(username, password) {
    const r = await call('/api/login', { username, password });
    // Si entra otra persona en este celular, se empieza limpio (salvo cambios sin subir de la misma)
    if (Store.me && Store.me.username !== r.user.username && !Store.pending.length) await Store.forget();
    await Store.setMe(r.user);
    setStatus('syncing');
    await now();
    return r.user;
  }
  async function logout() {
    try { await call('/api/logout', {}); } catch (e) {}
    await Store.forget();
    setStatus('ok');
  }

  // Un ciclo: manda pendientes (en tandas) y baja lo nuevo hasta estar al día
  async function cycle() {
    let result = { confirmed: 0, reset: false, lost: 0 };
    for (let guard = 0; guard < 50; guard++) {
      const batch = Store.pending.slice(0, 1000);
      if (batch.length || status !== 'ok') setStatus('syncing');
      const r = await call('/api/sync', { epoch: Store.epoch, since: Store.cursor, ops: batch });
      const out = Store.receive(r);
      if (out.reset) { result.reset = true; result.lost += out.lost; continue; }
      result.confirmed += out.confirmed || 0;
      if (!r.more && !Store.pending.length) break;
      if (!r.more && batch.length && Store.pending.length && batch.every((o) => Store.pending.some((p) => p.id === o.id))) break; // no avanzó: evita ciclo infinito
    }
    return result;
  }

  async function now() {
    if (!Store.me) return null;
    if (running) { again = true; return running; }
    running = (async () => {
      let res = null;
      try {
        do { again = false; res = await cycle(); } while (again);
        setStatus('ok');
        if (res.confirmed && Sync.onSaved) Sync.onSaved(res.confirmed);
        if (res.reset && Sync.onReset) Sync.onReset(res.lost);
      } catch (e) {
        if (e.status === 401) setStatus('auth');
        else if (isNetErr(e)) setStatus('offline');
        else { console.error(e); setStatus(Store.pending.length ? 'offline' : 'ok'); }
      } finally { running = null; }
      return res;
    })();
    return running;
  }

  // Se sincroniza: al hacer un cambio, al volver internet, al regresar a la app y cada 20 s
  function start() {
    Store.onLocalChange = () => { clearTimeout(timer); timer = setTimeout(now, 150); };
    window.addEventListener('online', () => now());
    window.addEventListener('offline', () => setStatus('offline'));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') now(); });
    setInterval(() => { if (document.visibilityState === 'visible' || Store.pending.length) now(); }, 20000);
    if (!navigator.onLine) setStatus('offline');
    now();
  }

  const reset = () => call('/api/reset', { confirm: 'BORRAR' });
  const me = () => call('/api/me');

  return {
    call, login, logout, now, start, reset, me,
    get status() { return status; },
    on: (f) => listeners.add(f), off: (f) => listeners.delete(f),
    onSaved: null, onReset: null
  };
})();
