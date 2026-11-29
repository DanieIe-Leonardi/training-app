// Genera le icone launcher per ogni colore tema + resources/ per @capacitor/assets.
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
const DENSITY = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
const ROOT = path.join(__dirname, '..');

/* ---------- PNG encoder minimale (RGBA 8-bit) ---------- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (const x of b) c = CRC_T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, crc]); };
function png(size, px) { // px: Uint8Array RGBA size*size*4
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; Buffer.from(px.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------- disegno icona ---------- */
function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function iconPixels(size, colorHex) {
  const px = new Uint8Array(size * size * 4), [br, bg, bb] = hexRgb(colorHex), R = Math.round(size * 0.22);
  const inside = (x, y) => {
    if (x >= R && x < size - R) return true;
    if (y >= R && y < size - R) return true;
    const cx = Math.min(Math.max(x, R), size - R), cy = Math.min(Math.max(y, R), size - R);
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R * R;
  };
  const S = v => v * size;
  const put = (x, y, col, a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size || !inside(x + .5, y + .5)) return;
    const i = (y * size + x) * 4; px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = a;
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) put(x, y, [br, bg, bb]);
  const W = [255, 255, 255];
  const fill = (x0, y0, x1, y1, rad = 0) => {
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
      if (rad) { // angoli arrotondati per i dischi
        const inX = x >= x0 + rad && x < x1 - rad, inY = y >= y0 + rad && y < y1 - rad;
        if (!inX && !inY) {
          const cx = inX ? x : (x < x0 + rad ? x0 + rad : x1 - rad);
          const cy = inY ? y : (y < y0 + rad ? y0 + rad : y1 - rad);
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > rad * rad) continue;
        }
      }
      const i = (y * size + x) * 4;
      if (x >= 0 && y >= 0 && x < size && y < size && inside(x + .5, y + .5)) { px[i] = W[0]; px[i + 1] = W[1]; px[i + 2] = W[2]; px[i + 3] = 255; }
    }
  };
  fill(S(.34), S(.475), S(.66), S(.525));       // impugnatura
  fill(S(.20), S(.28), S(.31), S(.72), S(.015)); // disco sinistro
  fill(S(.69), S(.28), S(.80), S(.72), S(.015)); // disco destro
  fill(S(.27), S(.40), S(.335), S(.60));        // collar sinistro
  fill(S(.665), S(.40), S(.73), S(.60));        // collar destro
  return px;
}
const renderIcon = (size, hex) => png(size, iconPixels(size, hex));

/* ---------- output ---------- */
const resDir = path.join(ROOT, 'resources');
fs.mkdirSync(resDir, { recursive: true });
for (const [k, c] of Object.entries(THEMES)) fs.writeFileSync(path.join(resDir, `icon-${k}.png`), renderIcon(1024, c));
fs.writeFileSync(path.join(resDir, 'icon.png'), renderIcon(1024, THEMES.violet));
// splash 2732x2732: sfondo scuro #0C0D18 + icona centrata
{
  const S = 2732, half = 1024, off = Math.floor((S - half) / 2);
  const px = new Uint8Array(S * S * 4), sub = iconPixels(half, THEMES.violet);
  for (let i = 0; i < px.length; i += 4) { px[i] = 12; px[i + 1] = 13; px[i + 2] = 24; px[i + 3] = 255; }
  for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
    const si = (y * half + x) * 4, di = ((y + off) * S + (x + off)) * 4;
    px[di] = sub[si]; px[di + 1] = sub[si + 1]; px[di + 2] = sub[si + 2]; px[di + 3] = 255;
  }
  fs.writeFileSync(path.join(resDir, 'splash.png'), png(S, px));
}

const androidRes = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
if (fs.existsSync(androidRes)) {
  for (const [dpi, pxSize] of Object.entries(DENSITY)) {
    const dir = path.join(androidRes, `mipmap-${dpi}`);
    fs.mkdirSync(dir, { recursive: true });
    for (const [k, c] of Object.entries(THEMES)) fs.writeFileSync(path.join(dir, `ic_launcher_${k}.png`), renderIcon(pxSize, c));
  }
  console.log('Icone mipmap generate in android/app/src/main/res');
} else {
  console.log('android/ non presente: generate solo resources/. Le mipmap si creano in CI dopo cap add android.');
}
console.log('Done.');
