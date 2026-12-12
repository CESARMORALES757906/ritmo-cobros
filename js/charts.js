// Gráfica de barras sencilla en SVG (una sola serie), con globo al tocar/pasar el dedo.
const Charts = (() => {
  // data: [{ key, label, value, tip, muted }]
  function bars(el, data, { height = 180, format = U.money, axis = U.moneyShort } = {}) {
    const W = Math.max(260, el.clientWidth || 320);
    const padL = 38, padR = 6, padT = 10, padB = 24;
    const iw = W - padL - padR, ih = height - padT - padB;
    const max = Math.max(1, ...data.map((d) => d.value));
    const nice = niceMax(max);
    const band = iw / data.length;
    const bw = Math.min(24, Math.max(3, band * 0.62));
    const y = (v) => padT + ih - (v / nice) * ih;

    let grid = '';
    [0, 0.5, 1].forEach((f) => {
      const v = nice * f, yy = y(v);
      grid += `<line x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" class="grid"/>`;
      grid += `<text x="${padL - 6}" y="${yy + 4}" class="axis" text-anchor="end">${axis(v)}</text>`;
    });

    // etiquetas del eje X: si son muchas, solo algunas
    const every = Math.ceil(data.length / 8);
    let marks = '', labels = '', hits = '';
    data.forEach((d, i) => {
      const cx = padL + band * i + band / 2;
      const h = Math.max(0, padT + ih - y(d.value));
      if (d.value > 0) {
        const x0 = cx - bw / 2, top = padT + ih - h, r = Math.min(4, h, bw / 2);
        marks += `<path class="bar ${d.muted ? 'muted' : ''}" d="M${x0},${padT + ih} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x0 + bw - r} Q${x0 + bw},${top} ${x0 + bw},${top + r} V${padT + ih} Z"/>`;
      }
      if (i % every === 0 || data.length <= 8) labels += `<text x="${cx}" y="${height - 6}" class="axis" text-anchor="middle">${U.esc(d.label)}</text>`;
      hits += `<rect class="hit" x="${padL + band * i}" y="${padT}" width="${band}" height="${ih}" data-i="${i}"/>`;
    });

    el.innerHTML = `<div class="chart-box">
      <svg viewBox="0 0 ${W} ${height}" width="100%" height="${height}" role="img" aria-label="Gráfica de barras">
        ${grid}<line x1="${padL}" x2="${W - padR}" y1="${padT + ih}" y2="${padT + ih}" class="base"/>
        ${marks}${labels}${hits}
      </svg>
      <div class="tip" hidden></div>
    </div>`;

    const tip = el.querySelector('.tip'), svg = el.querySelector('svg');
    const show = (i) => {
      const d = data[i];
      el.querySelectorAll('.hit').forEach((h) => h.classList.toggle('on', +h.dataset.i === i));
      tip.innerHTML = `<b>${format(d.value)}</b><span>${U.esc(d.tip || d.label)}</span>`;
      tip.hidden = false;
      const cx = ((padL + band * i + band / 2) / W) * svg.clientWidth;
      const left = Math.max(4, Math.min(svg.clientWidth - tip.offsetWidth - 4, cx - tip.offsetWidth / 2));
      tip.style.left = left + 'px';
      tip.style.top = Math.max(0, (y(d.value) / height) * svg.clientHeight - tip.offsetHeight - 8) + 'px';
    };
    const hide = () => { tip.hidden = true; el.querySelectorAll('.hit.on').forEach((h) => h.classList.remove('on')); };
    svg.addEventListener('pointermove', (e) => { const h = e.target.closest('.hit'); if (h) show(+h.dataset.i); });
    svg.addEventListener('pointerdown', (e) => { const h = e.target.closest('.hit'); if (h) show(+h.dataset.i); });
    svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
  }

  function niceMax(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
    return 10 * p;
  }

  // Barra partida (ej. efectivo vs transferencia) con leyenda
  function split(el, parts) {
    const total = parts.reduce((t, p) => t + p.value, 0) || 1;
    el.innerHTML = `<div class="split">${parts.filter((p) => p.value > 0).map((p) => `<i style="flex:${p.value};background:${p.color}"></i>`).join('') || '<i style="flex:1;background:#eee"></i>'}</div>
      <div class="legend">${parts.map((p) => `<div><span class="dot" style="background:${p.color}"></span>${U.esc(p.label)}<b>${U.money(p.value)}</b><small>${Math.round((p.value / total) * 100)}%</small></div>`).join('')}</div>`;
  }

  return { bars, split };
})();
