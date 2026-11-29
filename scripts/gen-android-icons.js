// Genera le icone launcher per ogni colore tema + resources/ per @capacitor/assets.
//  - icone legacy quadrate arrotondate e rotonde (mipmap-*/ic_launcher_<colore>[_round].png)
//  - icone ADATTIVE Android 8+ (mipmap-anydpi-v26/ic_launcher_<colore>.xml): sfondo a tinta unita + manubrio
//    trasparente dentro la safe zone, cosi' la maschera del sistema (cerchio/squircle) non taglia nulla
// Uso: node scripts/gen-android-icons.js  (dopo `npx cap add android`)
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');

const THEMES = {
  red: '#DC2626', coral: '#E4572E', orange: '#EA580C', amber: '#D97706',
  yellow: '#CA8A04', lime: '#65A30D', grass: '#16A34A', emerald: '#059669',
  teal: '#0D9488', cyan: '#0891B2', sky: '#0284C7', blue: '#2563EB',
  indigo: '#4F46E5', violet: '#5B4BFF', purple: '#9333EA', magenta: '#C026D3',
  pink: '#DB2777', rose: '#E11D48', brown: '#8D5A3B', slate: '#475569'
};
const DEFAULT_THEME = 'violet';
const DENSITY = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };      // icona legacy (px)
const ADAPTIVE = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };  // layer adattivo 108dp (px)
const SAFE = 0.61;                                                                 // zona sicura: 66dp su 108dp
const ROOT = path.join(__dirname, '..');

/* colore di sfondo di splash e launcher: lo stesso di capacitor.config.json (nessun valore duplicato) */
function configBg() {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'capacitor.config.json'), 'utf8'));
    const h = (c.plugins && c.plugins.SplashScreen && c.plugins.SplashScreen.backgroundColor) || c.backgroundColor;
    if (/^#[0-9a-f]{6}$/i.test(h || '')) return h;
  } catch (e) { /* uso il default */ }
  return '#0C0D18';
}

/* ---------- PNG encoder minimale (RGBA 8-bit) ---------- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (const x of b) c = CRC_T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, crc]); };
function png(size, px) { // px: Uint8Array RGBA size*size*4
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------- disegno icona ---------- */
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/**
 * shape: 'square' (quadrato arrotondato), 'circle' (rotonda) oppure 'none' (nessuna maschera, layer adattivo).
 * bg: colore di sfondo [r,g,b] oppure null (trasparente: layer foreground).
 * k: scala del manubrio rispetto all'icona (1 = a tutta icona, SAFE = dentro la safe zone adattiva).
 */
function iconPixels(size, { bg, shape = 'square', k = 1 }) {
  const px = new Uint8Array(size * size * 4), R = Math.round(size * 0.22);
  const inside = (x, y) => {
    if (shape === 'none') return true;
    if (shape === 'circle') { const r = size / 2; return (x - r) * (x - r) + (y - r) * (y - r) <= r * r; }
    if (x >= R && x < size - R) return true;
    if (y >= R && y < size - R) return true;
    const cx = Math.min(Math.max(x, R), size - R), cy = Math.min(Math.max(y, R), size - R);
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R * R;
  };
  if (bg) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!inside(x + .5, y + .5)) continue;
    const i = (y * size + x) * 4; px[i] = bg[0]; px[i + 1] = bg[1]; px[i + 2] = bg[2]; px[i + 3] = 255;
  }
  const u = v => (0.5 + (v - 0.5) * k) * size;   // coordinata unitaria -> pixel, scalata attorno al centro
  const fill = (a, b, c, d, rad = 0) => {
    const x0 = u(a), y0 = u(b), x1 = u(c), y1 = u(d), r = rad * k * size;
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
      if (x < 0 || y < 0 || x >= size || y >= size || !inside(x + .5, y + .5)) continue;
      if (r) { // angoli arrotondati per i dischi
        const inX = x >= x0 + r && x < x1 - r, inY = y >= y0 + r && y < y1 - r;
        if (!inX && !inY) {
          const cx = inX ? x : (x < x0 + r ? x0 + r : x1 - r);
          const cy = inY ? y : (y < y0 + r ? y0 + r : y1 - r);
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r) continue;
        }
      }
      const i = (y * size + x) * 4; px[i] = 255; px[i + 1] = 255; px[i + 2] = 255; px[i + 3] = 255;
    }
  };
  fill(.34, .475, .66, .525);        // impugnatura
  fill(.20, .28, .31, .72, .015);    // disco sinistro
  fill(.69, .28, .80, .72, .015);    // disco destro
  fill(.27, .40, .335, .60);         // collar sinistro
  fill(.665, .40, .73, .60);         // collar destro
  return px;
}
const legacy = (size, hex, shape) => png(size, iconPixels(size, { bg: hexRgb(hex), shape }));
const foreground = size => png(size, iconPixels(size, { bg: null, shape: 'none', k: SAFE }));

/* ---------- resources/ (per @capacitor/assets) ---------- */
const resDir = path.join(ROOT, 'resources');
fs.mkdirSync(resDir, { recursive: true });
for (const [k, c] of Object.entries(THEMES)) fs.writeFileSync(path.join(resDir, `icon-${k}.png`), legacy(1024, c, 'square'));
fs.writeFileSync(path.join(resDir, 'icon.png'), legacy(1024, THEMES[DEFAULT_THEME], 'square'));
// splash 2048x2048: sfondo come capacitor.config.json + icona al 50%
{
  const S = 2048, half = 1024, off = (S - half) / 2, bg = hexRgb(configBg());
  const px = new Uint8Array(S * S * 4), sub = iconPixels(half, { bg: hexRgb(THEMES[DEFAULT_THEME]) });
  for (let i = 0; i < px.length; i += 4) { px[i] = bg[0]; px[i + 1] = bg[1]; px[i + 2] = bg[2]; px[i + 3] = 255; }
  for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
    const si = (y * half + x) * 4;
    if (!sub[si + 3]) continue;            // angoli trasparenti dell'icona: resta lo sfondo
    const di = ((y + off) * S + (x + off)) * 4;
    px[di] = sub[si]; px[di + 1] = sub[si + 1]; px[di + 2] = sub[si + 2]; px[di + 3] = 255;
  }
  fs.writeFileSync(path.join(resDir, 'splash.png'), png(S, px));
}

/* ---------- android/res ---------- */
const androidRes = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
if (fs.existsSync(androidRes)) {
  const w = (p, data) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); };
  // legacy (Android < 8) e rotonde
  for (const [dpi, n] of Object.entries(DENSITY)) for (const [k, c] of Object.entries(THEMES)) {
    w(path.join(androidRes, `mipmap-${dpi}`, `ic_launcher_${k}.png`), legacy(n, c, 'square'));
    w(path.join(androidRes, `mipmap-${dpi}`, `ic_launcher_${k}_round.png`), legacy(n, c, 'circle'));
  }
  // adattive (Android 8+): layer foreground per densita' + xml + colori di sfondo
  const fg = {};
  for (const [dpi, n] of Object.entries(ADAPTIVE)) fg[dpi] = foreground(n);   // identico per tutti i colori: lo genero una volta
  for (const k of Object.keys(THEMES)) {
    for (const dpi of Object.keys(ADAPTIVE)) w(path.join(androidRes, `mipmap-${dpi}`, `ic_launcher_${k}_foreground.png`), fg[dpi]);
    const xml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_${k}_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_${k}_foreground"/>
</adaptive-icon>
`;
    w(path.join(androidRes, 'mipmap-anydpi-v26', `ic_launcher_${k}.xml`), xml);
    w(path.join(androidRes, 'mipmap-anydpi-v26', `ic_launcher_${k}_round.xml`), xml);
  }
  w(path.join(androidRes, 'values', 'ic_launcher_colors.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${Object.entries(THEMES).map(([k, c]) => `    <color name="ic_launcher_${k}_background">${c}</color>`).join('\n')}\n</resources>\n`);
  console.log('Icone legacy, rotonde e adattive generate in android/app/src/main/res');
} else {
  console.log('android/ non presente: generate solo resources/. Le mipmap si creano in CI dopo cap add android.');
}
console.log('Done.');
