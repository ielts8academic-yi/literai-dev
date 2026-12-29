// Verifies all PRD Section 8 / AGENTS.md performance & security budgets against dist/.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST = path.join(process.cwd(), 'dist');
let failed = false;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failed = true;
}

function pass(msg) {
  console.log(`PASS: ${msg}`);
}

function gzSize(buf) {
  return zlib.gzipSync(buf, { level: 9 }).length;
}

// Recursively follow static ES module imports inside _astro/*.js
function collectJsGraph(entryRel, seen = new Set()) {
  const clean = entryRel.replace(/^\//, '');
  if (seen.has(clean)) return seen;
  const full = path.join(DIST, clean);
  if (!fs.existsSync(full)) return seen;
  seen.add(clean);
  if (clean.endsWith('.js')) {
    const src = fs.readFileSync(full, 'utf8');
    const importRe = /(?:from|import)\s*["'](\.\/[^"']+\.js)["']/g;
    for (const m of src.matchAll(importRe)) {
      const resolved = path.posix.join(path.posix.dirname(clean), m[1]);
      collectJsGraph(resolved, seen);
    }
  }
  return seen;
}

// 1. Landing page (/) critical transfer < 150 KB gzipped (HTML + islands + static JS/CSS graph)
const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'));
const indexStr = indexHtml.toString('utf8');
const directRefs = Array.from(
  new Set(
    [...indexStr.matchAll(/(?:src|href|component-url|renderer-url)=["'](\/_astro\/[^"']+)["']/g)].map(
      (m) => m[1]
    )
  )
);
const allAssets = new Set();
for (const ref of directRefs) collectJsGraph(ref, allAssets);

let landingRaw = indexHtml.length;
let landingGz = gzSize(indexHtml);
for (const rel of allAssets) {
  const b = fs.readFileSync(path.join(DIST, rel));
  landingRaw += b.length;
  landingGz += gzSize(b);
}
const landingGzKb = (landingGz / 1024).toFixed(1);
if (landingGz < 150 * 1024) {
  pass(
    `Landing / critical transfer: ${landingGzKb} KB gz (${(landingRaw / 1024).toFixed(1)} KB raw, ${allAssets.size} _astro assets)`
  );
} else {
  fail(`Landing / critical transfer is ${landingGzKb} KB gz (limit 150 KB gz)`);
}

// 2. Standalone offline HTML < 500 KB
const standalonePath = path.join(DIST, 'paket-offline-melek-ai.html');
if (!fs.existsSync(standalonePath)) {
  fail('Missing dist/paket-offline-melek-ai.html');
} else {
  const size = fs.statSync(standalonePath).size;
  const kb = (size / 1024).toFixed(1);
  if (size < 500 * 1024) {
    pass(`Standalone HTML export: ${kb} KB raw (limit 500 KB)`);
  } else {
    fail(`Standalone HTML export is ${kb} KB raw (limit 500 KB)`);
  }
}

// 3. Full track pack (HTML + JS + packs, excluding optional media & standalone export) < 1.5 MB
let totalTrackBytes = 0;
const walk = (dir) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (['printable', 'audio', 'og'].includes(ent.name)) continue;
      walk(p);
    } else if (!ent.name.endsWith('paket-offline-melek-ai.html')) {
      totalTrackBytes += fs.statSync(p).size;
    }
  }
};
walk(DIST);
if (totalTrackBytes < 1.5 * 1024 * 1024) {
  pass(`Full track pack size: ${(totalTrackBytes / 1024).toFixed(1)} KB raw (limit 1536 KB)`);
} else {
  fail(`Full track pack size is ${(totalTrackBytes / 1024).toFixed(1)} KB (limit 1536 KB)`);
}

// 4. Zero external CDN font/script references across dist/**/*.html
const checkHtmlFiles = (dir) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) checkHtmlFiles(p);
    else if (ent.name.endsWith('.html')) {
      const content = fs.readFileSync(p, 'utf8');
      if (
        /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com|googletagmanager\.com/i.test(
          content
        )
      ) {
        fail(`External CDN/tracker reference found in ${path.relative(DIST, p)}`);
      }
    }
  }
};
checkHtmlFiles(DIST);
pass('External CDN/tracker scan complete');

// 5. Printable A4 PDFs exist and are valid PDF headers
for (const pdf of [
  'modul-1-anti-tipu-a4.pdf',
  'modul-2-cara-kerja-ai-a4.pdf',
  'modul-3-usaha-belajar-a4.pdf',
]) {
  const p = path.join(DIST, 'printable', pdf);
  if (!fs.existsSync(p) || fs.readFileSync(p).subarray(0, 5).toString('ascii') !== '%PDF-') {
    fail(`Missing or invalid PDF: dist/printable/${pdf}`);
  } else {
    pass(`Printable PDF verified: ${pdf} (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
  }
}

// 6. OG image < 40 KB
const ogPath = path.join(DIST, 'og', 'modul-1.png');
if (!fs.existsSync(ogPath)) {
  fail('Missing dist/og/modul-1.png');
} else {
  const kb = (fs.statSync(ogPath).size / 1024).toFixed(1);
  if (fs.statSync(ogPath).size < 40 * 1024) pass(`OG preview image: ${kb} KB (limit 40 KB)`);
  else fail(`OG preview image is ${kb} KB (limit 40 KB)`);
}

// 7. Service Worker generated
if (fs.existsSync(path.join(DIST, 'sw.js'))) {
  pass('Service Worker generated: dist/sw.js');
} else {
  fail('Missing dist/sw.js');
}

// 8. Card word-count guardrail check (max 45 words per card prose/body)
const modulesDir = path.join(process.cwd(), 'src', 'content', 'modules');
for (const f of fs.readdirSync(modulesDir).filter((n) => n.endsWith('.json'))) {
  const mod = JSON.parse(fs.readFileSync(path.join(modulesDir, f), 'utf8'));
  for (const c of mod.cards) {
    const prose = [c.headline, c.body, c.scenarioBubble, c.prompt, c.instruction]
      .filter(Boolean)
      .join(' ');
    const wc = prose.trim() ? prose.trim().split(/\s+/).length : 0;
    if (wc > 45) {
      fail(`Card ${c.id} in ${f} exceeds 45 words (${wc} words)`);
    }
  }
}
pass('Card word-count check (<=45 words) complete');

if (failed) process.exit(1);
console.log('\nAll budget & guardrail checks passed.');
