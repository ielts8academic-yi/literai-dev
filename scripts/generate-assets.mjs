// Zero-dependency PNG generator for PWA icons (192x192, 512x512) and <40 KB OG banner (1200x630).
// Uses Node built-in zlib so no Pillow/Sharp/Canvas binary installs are required.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const ICON_DIR = path.join(ROOT, 'public', 'icons');
const OG_DIR = path.join(ROOT, 'public', 'og');
fs.mkdirSync(ICON_DIR, { recursive: true });
fs.mkdirSync(OG_DIR, { recursive: true });

// CRC32 table for valid PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePng(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const rowSize = w * 4 + 1;
  const raw = Buffer.alloc(rowSize * h);
  for (let y = 0; y < h; y++) {
    raw[y * rowSize] = 0; // filter none
    rgba.copy(raw, y * rowSize + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function makeCanvas(w, h, [r, g, b]) {
  const buf = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = r;
    buf[i * 4 + 1] = g;
    buf[i * 4 + 2] = b;
    buf[i * 4 + 3] = 255;
  }
  const fillRect = (x0, y0, rw, rh, [cr, cg, cb]) => {
    const sx = Math.max(0, Math.floor(x0));
    const sy = Math.max(0, Math.floor(y0));
    const ex = Math.min(w, Math.floor(x0 + rw));
    const ey = Math.min(h, Math.floor(y0 + rh));
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < ex; x++) {
        const idx = (y * w + x) * 4;
        buf[idx] = cr;
        buf[idx + 1] = cg;
        buf[idx + 2] = cb;
      }
    }
  };
  const fillRoundedRect = (x0, y0, rw, rh, rad, color) => {
    const r2 = rad * rad;
    const sx = Math.max(0, Math.floor(x0));
    const sy = Math.max(0, Math.floor(y0));
    const ex = Math.min(w, Math.floor(x0 + rw));
    const ey = Math.min(h, Math.floor(y0 + rh));
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < ex; x++) {
        const dx = x < x0 + rad ? x0 + rad - x : x > x0 + rw - rad ? x - (x0 + rw - rad) : 0;
        const dy = y < y0 + rad ? y0 + rad - y : y > y0 + rh - rad ? y - (y0 + rh - rad) : 0;
        if (dx * dx + dy * dy <= r2) {
          const idx = (y * w + x) * 4;
          buf[idx] = color[0];
          buf[idx + 1] = color[1];
          buf[idx + 2] = color[2];
        }
      }
    }
  };
  return { buf, fillRect, fillRoundedRect };
}

// 5x7 crisp bitmap font for geometric icon "AI" and clean OG headline
const FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  '?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

function drawText(c, text, x, y, scale, color) {
  const up = text.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = FONT_5X7[ch] || FONT_5X7[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (g[row][col] === '1') {
          c.fillRect(cx + col * scale, y + row * scale, scale, scale, color);
        }
      }
    }
    cx += 6 * scale;
  }
}

const NAVY = [27, 54, 93];
const TEAL = [13, 115, 119];
const WHITE = [255, 255, 255];
const LIGHT = [226, 232, 240];
const GREEN = [6, 118, 71];
const SOFT_GREEN = [236, 253, 243];

// Build icons (192x192 & 512x512)
for (const size of [192, 512]) {
  const c = makeCanvas(size, size, NAVY);
  const pad = Math.round(size * 0.12);
  c.fillRoundedRect(pad, size - pad - Math.round(size * 0.12), size - pad * 2, Math.round(size * 0.12), Math.round(size * 0.04), TEAL);
  const scale = Math.round(size * 0.045);
  const textW = (2 * 6 - 1) * scale;
  const textH = 7 * scale;
  drawText(
    c,
    'AI',
    Math.round((size - textW) / 2),
    Math.round((size - textH) / 2) - Math.round(size * 0.06),
    scale,
    WHITE
  );
  const png = encodePng(size, size, c.buf);
  fs.writeFileSync(path.join(ICON_DIR, `icon-${size}.png`), png);
  console.log(`Generated public/icons/icon-${size}.png (${(png.length / 1024).toFixed(1)} KB)`);
}

// Build WhatsApp OG preview image (1200x630, ultra-light < 40 KB)
{
  const w = 1200;
  const h = 630;
  const c = makeCanvas(w, h, NAVY);
  // Teal accent bar on left & bottom
  c.fillRect(0, 0, 28, h, TEAL);
  c.fillRect(0, h - 24, w, 24, TEAL);
  // Inner crisp pill badge
  c.fillRoundedRect(88, 76, 460, 62, 12, SOFT_GREEN);
  drawText(c, 'TES 1 MENIT - GRATIS', 118, 94, 4, GREEN);
  // Main bold headline
  drawText(c, 'ASLI ATAU', 88, 198, 13, WHITE);
  drawText(c, 'TIPUAN AI?', 88, 314, 13, WHITE);
  // Subtitle
  drawText(c, 'HEMAT KUOTA 120 KB - TANPA DAFTAR', 88, 452, 4, LIGHT);
  // Domain mark
  c.fillRoundedRect(88, 514, 492, 56, 10, TEAL);
  drawText(c, 'LITERAID.PAGES.DEV', 118, 529, 4, WHITE);

  const png = encodePng(w, h, c.buf);
  fs.writeFileSync(path.join(OG_DIR, 'modul-1.png'), png);
  console.log(`Generated public/og/modul-1.png (${(png.length / 1024).toFixed(1)} KB)`);
}
