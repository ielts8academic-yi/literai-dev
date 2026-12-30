// Zero-dependency PNG generator for PWA icons (192x192, 512x512) and <40 KB OG banner (1200x630).
// Uses Node built-in zlib so no Pillow/Sharp/Canvas binary installs are required.
// Palette & emblem match "Kertas Nusantara & Tinta Daun" (src/styles/tokens.css & BaseLayout.astro).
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
    raw[y * rowSize] = 0; // filter none (compresses flat editorial bands cleanly)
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

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function makeCanvas(w, h, [r, g, b]) {
  const buf = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = r;
    buf[i * 4 + 1] = g;
    buf[i * 4 + 2] = b;
    buf[i * 4 + 3] = 255;
  }

  const blendPixel = (x, y, [cr, cg, cb], alpha) => {
    if (x < 0 || y < 0 || x >= w || y >= h || alpha <= 0) return;
    const a = alpha >= 1 ? 1 : alpha;
    const idx = (y * w + x) * 4;
    const inv = 1 - a;
    buf[idx] = Math.round(buf[idx] * inv + cr * a);
    buf[idx + 1] = Math.round(buf[idx + 1] * inv + cg * a);
    buf[idx + 2] = Math.round(buf[idx + 2] * inv + cb * a);
  };

  const fillRect = (x0, y0, rw, rh, color) => {
    const sx = Math.max(0, Math.floor(x0));
    const sy = Math.max(0, Math.floor(y0));
    const ex = Math.min(w, Math.floor(x0 + rw));
    const ey = Math.min(h, Math.floor(y0 + rh));
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < ex; x++) {
        const idx = (y * w + x) * 4;
        buf[idx] = color[0];
        buf[idx + 1] = color[1];
        buf[idx + 2] = color[2];
      }
    }
  };

  const fillRoundedRect = (x0, y0, rw, rh, rad, color) => {
    const sx = Math.max(0, Math.floor(x0 - 1));
    const sy = Math.max(0, Math.floor(y0 - 1));
    const ex = Math.min(w, Math.ceil(x0 + rw + 1));
    const ey = Math.min(h, Math.ceil(y0 + rh + 1));
    const cx = x0 + rw / 2;
    const cy = y0 + rh / 2;
    const hx = rw / 2 - rad;
    const hy = rh / 2 - rad;
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < ex; x++) {
        const qx = Math.abs(x + 0.5 - cx) - hx;
        const qy = Math.abs(y + 0.5 - cy) - hy;
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const dist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rad;
        const alpha = clamp01(0.5 - dist);
        if (alpha > 0) blendPixel(x, y, color, alpha);
      }
    }
  };

  const strokeRoundedRect = (x0, y0, rw, rh, rad, thickness, color) => {
    const sx = Math.max(0, Math.floor(x0 - thickness - 1));
    const sy = Math.max(0, Math.floor(y0 - thickness - 1));
    const ex = Math.min(w, Math.ceil(x0 + rw + thickness + 1));
    const ey = Math.min(h, Math.ceil(y0 + rh + thickness + 1));
    const cx = x0 + rw / 2;
    const cy = y0 + rh / 2;
    const hx = rw / 2 - rad;
    const hy = rh / 2 - rad;
    const half = thickness / 2;
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < ex; x++) {
        const qx = Math.abs(x + 0.5 - cx) - hx;
        const qy = Math.abs(y + 0.5 - cy) - hy;
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const sdf = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rad;
        const dist = Math.abs(sdf) - half;
        const alpha = clamp01(0.5 - dist);
        if (alpha > 0) blendPixel(x, y, color, alpha);
      }
    }
  };

  const fillCircle = (cx, cy, rad, color) => {
    const sx = Math.max(0, Math.floor(cx - rad - 1));
    const sy = Math.max(0, Math.floor(cy - rad - 1));
    const ex = Math.min(w, Math.ceil(cx + rad + 1));
    const ey = Math.min(h, Math.ceil(cy + rad + 1));
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < ex; x++) {
        const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - rad;
        const alpha = clamp01(0.5 - dist);
        if (alpha > 0) blendPixel(x, y, color, alpha);
      }
    }
  };

  const strokePolyline = (points, thickness, color, closed = false) => {
    const count = closed ? points.length : points.length - 1;
    const half = thickness / 2;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    for (const [px, py] of points) {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    }
    const sx = Math.max(0, Math.floor(minX - half - 2));
    const sy = Math.max(0, Math.floor(minY - half - 2));
    const ex = Math.min(w, Math.ceil(maxX + half + 2));
    const ey = Math.min(h, Math.ceil(maxY + half + 2));
    for (let y = sy; y < ey; y++) {
      const py = y + 0.5;
      for (let x = sx; x < ex; x++) {
        const px = x + 0.5;
        let minDist = Infinity;
        for (let i = 0; i < count; i++) {
          const [ax, ay] = points[i];
          const [bx, by] = points[(i + 1) % points.length];
          const dx = bx - ax;
          const dy = by - ay;
          const len2 = dx * dx + dy * dy;
          const t = len2 === 0 ? 0 : clamp01(((px - ax) * dx + (py - ay) * dy) / len2);
          const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
          if (d < minDist) minDist = d;
        }
        const alpha = clamp01(0.5 - (minDist - half));
        if (alpha > 0) blendPixel(x, y, color, alpha);
      }
    }
  };

  return { buf, fillRect, fillRoundedRect, strokeRoundedRect, fillCircle, strokePolyline };
}

function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return [
    mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
    mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
  ];
}

// Draws the exact open-eye geometric emblem from src/layouts/BaseLayout.astro (36x36 viewBox).
function drawOpenEyeEmblem(c, x, y, boxSize, strokeColor, irisColor, pupilColor, strokeUnits = 2.1) {
  const s = boxSize / 36;
  const pt = (vx, vy) => [x + vx * s, y + vy * s];
  const segments = [
    [pt(6.5, 18), pt(9.8, 12.2), pt(13.7, 10), pt(18, 10)],
    [pt(18, 10), pt(22.3, 10), pt(26.2, 12.2), pt(29.5, 18)],
    [pt(29.5, 18), pt(26.2, 23.8), pt(22.3, 26), pt(18, 26)],
    [pt(18, 26), pt(13.7, 26), pt(9.8, 23.8), pt(6.5, 18)],
  ];
  const points = [];
  const steps = 20;
  for (const [p0, p1, p2, p3] of segments) {
    for (let i = 0; i < steps; i++) {
      points.push(cubicBezier(p0, p1, p2, p3, i / steps));
    }
  }
  c.strokePolyline(points, strokeUnits * s, strokeColor, true);
  c.fillCircle(x + 18 * s, y + 18 * s, 4.2 * s, irisColor);
  c.fillCircle(x + 18 * s, y + 18 * s, 2.0 * s, pupilColor);
}

// 5x7 crisp bitmap font for clean OG headline & metadata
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
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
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

function measureText(text, scale, gapUnits = 1) {
  if (!text.length) return 0;
  return (text.length * (5 + gapUnits) - gapUnits) * scale;
}

function drawText(c, text, x, y, scale, color, gapUnits = 1) {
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
    cx += (5 + gapUnits) * scale;
  }
}

// Kertas Nusantara & Tinta Daun palette (matches src/styles/tokens.css)
const OBSIDIAN = [27, 25, 22];      // #1B1916 (--bg-ink)
const INK_TILE = [36, 33, 28];      // subtle elevated dark tile
const RULE_DARK = [64, 59, 51];     // crisp subtle dark hairline
const PANDAN = [15, 90, 70];        // #0F5A46 (--accent)
const PANDAN_SOFT = [229, 241, 236];// #E5F1EC (--accent-soft)
const PAPER = [250, 247, 240];      // #FAF7F0 (--bg-canvas)
const MUTED_DARK = [217, 209, 195]; // #D9D1C3 (--ink-on-dark-muted)
const TERRACOTTA = [168, 52, 29];   // #A8341D (--alert)
const OCHRE = [240, 196, 117];      // #F0C475 (--ochre-light)

// Build PWA icons (192x192 & 512x512, maskable-safe open-eye emblem)
for (const size of [192, 512]) {
  const c = makeCanvas(size, size, OBSIDIAN);
  // Subtle Forest Pandan bottom anchor band (clips cleanly when masked on Android)
  const barH = Math.round(size * 0.08);
  c.fillRect(0, size - barH, size, barH, PANDAN);

  // Open-eye emblem centered inside the 80% maskable safe circle
  const emblemSize = Math.round(size * 0.78);
  const ex = Math.round((size - emblemSize) / 2);
  const ey = Math.round((size - emblemSize) / 2 - size * 0.02);
  drawOpenEyeEmblem(c, ex, ey, emblemSize, PAPER, PANDAN_SOFT, TERRACOTTA, 2.25);

  const png = encodePng(size, size, c.buf);
  fs.writeFileSync(path.join(ICON_DIR, `icon-${size}.png`), png);
  console.log(`Generated public/icons/icon-${size}.png (${(png.length / 1024).toFixed(1)} KB)`);
}

// Build WhatsApp OG preview image (1200x630, ultra-light < 40 KB)
{
  const w = 1200;
  const h = 630;
  const c = makeCanvas(w, h, OBSIDIAN);

  // Editorial spine & bottom Pandan rule
  c.fillRect(0, 0, 24, h, PANDAN);
  c.fillRect(0, h - 18, w, 18, PANDAN);

  // Subtle top colophon rule
  c.fillRect(88, 146, 680, 2, RULE_DARK);

  // Right-side emblem stamp (matching BaseLayout header mark)
  const stampX = 852;
  const stampY = 160;
  const stampW = 276;
  const stampH = 296;
  c.fillRoundedRect(stampX + 10, stampY + 10, stampW, stampH, 16, PANDAN);
  c.fillRoundedRect(stampX, stampY, stampW, stampH, 16, INK_TILE);
  c.strokeRoundedRect(stampX, stampY, stampW, stampH, 16, 2, RULE_DARK);
  drawOpenEyeEmblem(c, stampX + 26, stampY + 16, 224, PAPER, PANDAN_SOFT, TERRACOTTA, 2.15);
  c.fillRect(stampX + 40, stampY + 230, stampW - 80, 2, RULE_DARK);
  const stampLabel = 'WARGA MELEK AI';
  const stampScale = 2;
  const stampTextW = measureText(stampLabel, stampScale, 1.5);
  drawText(
    c,
    stampLabel,
    Math.round(stampX + (stampW - stampTextW) / 2),
    stampY + 252,
    stampScale,
    OCHRE,
    1.5
  );

  // Dynamically sized eyebrow pill (prevents any text overflow)
  const pillText = 'TES 1 MENIT - GRATIS';
  const pillScale = 4;
  const pillPadX = 28;
  const pillPadY = 16;
  const pillW = measureText(pillText, pillScale) + pillPadX * 2;
  const pillH = 7 * pillScale + pillPadY * 2;
  c.fillRoundedRect(88, 66, pillW, pillH, 8, PANDAN_SOFT);
  drawText(c, pillText, 88 + pillPadX, 66 + pillPadY, pillScale, PANDAN);

  // Main editorial headline (aligned within the 680px top rule: 59 * 11 = 649px)
  drawText(c, 'ASLI ATAU', 88, 198, 11, PAPER);
  drawText(c, 'TIPUAN AI?', 88, 300, 11, PAPER);

  // Concise warm-muted subtitle
  drawText(c, 'OFFLINE-FIRST - TANPA DAFTAR', 88, 426, 4, MUTED_DARK);

  // Bottom domain badge (dynamically sized)
  const domText = 'LITERAID.PAGES.DEV';
  const domScale = 4;
  const domPadX = 28;
  const domPadY = 15;
  const domW = measureText(domText, domScale) + domPadX * 2;
  const domH = 7 * domScale + domPadY * 2;
  c.fillRoundedRect(88, 504, domW, domH, 8, PANDAN);
  drawText(c, domText, 88 + domPadX, 504 + domPadY, domScale, PAPER);

  // Small terracotta pulse accent dot + label
  c.fillCircle(88 + domW + 30, 504 + domH / 2, 7, OCHRE);
  drawText(c, '3T ID', 88 + domW + 50, 504 + domPadY + 4, 3, OCHRE);

  const png = encodePng(w, h, c.buf);
  fs.writeFileSync(path.join(OG_DIR, 'modul-1.png'), png);
  console.log(`Generated public/og/modul-1.png (${(png.length / 1024).toFixed(1)} KB)`);
}
