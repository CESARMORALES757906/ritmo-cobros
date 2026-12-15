// Genera los íconos (degradado fucsia→naranja con barras de "ritmo"). Uso: node tools/make-icons.js
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const A = [162, 28, 175], M = [219, 39, 119], B = [249, 115, 22];
const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function crc32(buf) { let c, crc = 0xffffffff; for (let i = 0; i < buf.length; i++) { c = (crc ^ buf[i]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); }
// barras en una caja de 48x48 (igual que el SVG)
const BARS = [[6, 18, 12], [14, 10, 28], [22, 4, 40], [30, 12, 24], [38, 19, 10]];
function inBar(u, v) { // u,v en 0..48
  for (const [x, y, h] of BARS) {
    if (u < x || u > x + 5) continue;
    const cx = x + 2.5, r = 2.5;
    if (v >= y + r && v <= y + h - r) return true;
    const cy = v < y + r ? y + r : y + h - r;
    if ((u - cx) ** 2 + (v - cy) ** 2 <= r * r) return true;
  }
  return false;
}
function icon(size, file) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  const box = size * 0.56, off = (size - box) / 2, SS = 3;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const t = (x + y) / (2 * size);
      let c = t < 0.55 ? lerp(A, M, t / 0.55) : lerp(M, B, (t - 0.55) / 0.45);
      let hits = 0; // antialias
      for (let i = 0; i < SS; i++) for (let j = 0; j < SS; j++) {
        const u = ((x + (i + .5) / SS - off) / box) * 48, v = ((y + (j + .5) / SS - off) / box) * 48;
        if (u >= 0 && v >= 0 && u <= 48 && v <= 48 && inBar(u, v)) hits++;
      }
      c = lerp(c, [255, 255, 255], hits / (SS * SS));
      raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(size, 0); ih.writeUInt32BE(size, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'icons', file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
icon(192, 'icon-192.png'); icon(512, 'icon-512.png'); icon(180, 'apple-touch-icon.png');
fs.writeFileSync(path.join(__dirname, '..', 'public', 'icons', 'icon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 88 88"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a21caf"/><stop offset=".55" stop-color="#db2777"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><rect x="-20" y="-20" width="88" height="88" rx="20" fill="url(#g)"/><g fill="#fff">${BARS.map(([x, y, h]) => `<rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5"/>`).join('')}</g></svg>`);
console.log('ok');
