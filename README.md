# Warga Melek AI — literai.dev

Offline-first, **$0/month** AI literacy Progressive Web App (PWA) for Indonesia's 3T (*terdepan, terluar, tertinggal*) regions.

- **Zero live LLM API calls** — every simulator runs 100% locally in the browser using static JSON.
- **Zero login, zero cookies, zero PII** — aligned with Indonesia's PP TUNAS (PP No. 17/2025).
- **WhatsApp-first & Offline-first** — `< 150 KB` gzipped landing payload, WebView detection, Tier 0/1/2 Service Worker caching, standalone `< 500 KB` HTML export for Bluetooth/Quick Share, and printer-friendly B&W A4 facilitator worksheets.

## Modules Included
1. **Modul 1 (`/`):** *Asli atau Tipuan AI?* — WA voice-cloning scam, red-flag taps, deepfake bansos inline SVG comic, local-only *Kata Sandi Keluarga*, score & viral share.
2. **Modul 2 (`/modul/cara-kerja-ai`):** *Kenapa AI Bisa Ngawur dengan Percaya Diri?* — next-word probability & hallucination trap, Salak local-bias robot demo, Aturan 3C checklist.
3. **Modul 3 (`/modul/usaha-belajar`):** *Cara Minta Tolong ke AI (Tanpa Bingung Ngetik)* — need picker, Samar vs. Jelas (S-T-G) tabs, 100% offline 3×2×2 prompt sandbox, ethics quiz, `< 80 KB` client-side Canvas certificate.
4. **Storage Manager (`/penyimpanan`):** View actual `navigator.storage.estimate()` MB, download/delete Tier 1 packs, download standalone offline HTML.
5. **Mode Bareng / Fasilitator (`/fasilitator`):** Large high-contrast group mode, hidden quiz answers until tapped, printable A4 worksheets & PDFs.

## Local Development

```bash
npm install
node scripts/generate-assets.mjs
node scripts/generate-printable-pdfs.mjs
npm run dev
```

## Production Build & Budget Audit

```bash
npm run build:check
npm run audit:budget
```

Outputs:
- `dist/` — static site + Service Worker (`sw.js`) + Cloudflare Pages `_headers`
- `dist/paket-offline-melek-ai.html` — single-file `< 500 KB` offline bundle for Bluetooth/Quick Share/WA Document
- `dist/packs/modul-*.json` — Tier 1 JSON packs
- `dist/printable/modul-*-a4.pdf` — B&W A4 printable activity kits + facilitator answer keys

## Deploying Free to Cloudflare Pages (`literai.dev`)

1. Sign in at [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select repository **`ielts8academic-yi/literai-dev`** (branch: `main`).
3. Build settings:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy** (unlimited free static bandwidth, 500 builds/month).
5. Add custom domain: **Custom domains** → **Set up a custom domain** → enter **`literai.dev`** (follow the automatic DNS record if domain DNS is on Cloudflare, or add the provided CNAME).

## Optional P1 Anonymous Telemetry (Cloudflare Worker + D1)
Disabled by default (`PUBLIC_TELEMETRY_ENDPOINT` unset → zero `/api/telemetry` requests on P0). To enable later:
1. Run `npx wrangler d1 create literai-telemetry` and paste `database_id` into `wrangler.toml`.
2. Run `npx wrangler d1 execute literai-telemetry --file=workers/telemetry/schema.sql`.
3. Run `npx wrangler deploy`.
4. Add `PUBLIC_TELEMETRY_ENDPOINT=/api/telemetry` in Cloudflare Pages environment variables and redeploy.
