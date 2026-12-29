# Warga Melek AI — literaid.pages.dev

Offline-first, bilingual (**Bahasa Indonesia & English**), **$0/month** AI literacy Progressive Web App (PWA) for Indonesia — built for everyday citizens and 3T (*terdepan, terluar, tertinggal*) regions.

- **Zero live LLM API calls** — every interactive quiz and simulator runs 100% locally in the browser using static JSON.
- **Zero login, zero cookies, zero PII** — aligned with Indonesia's PP TUNAS (PP No. 17/2025).
- **WhatsApp-first & Offline-first** — `< 150 KB` gzipped critical loads, WebView detection, Tier 0/1/2 Service Worker caching, standalone `< 500 KB` HTML export for Bluetooth/Quick Share, and printer-friendly B&W A4 facilitator worksheets.

## Main Navigation & Routes (Bilingual `ID` `/` & `EN` `/en/*`)

1. **Home (`/`, `/en/`):** Lightweight static editorial overview with direct entry into the 1-minute scam quiz, courses, articles, and facilitator toolkit.
2. **About Us (`/about`, `/en/about`):** Mission, 3T inclusion context, and transparent zero-PII & low-bandwidth guardrails.
3. **Quiz (`/quiz`, `/quiz/cara-kerja-ai`, `/quiz/usaha-belajar` & `/en/quiz/*`):** All 3 interactive modules in one hub:
   - **Modul 1:** *Asli atau Tipuan AI?* / *Real or AI Scam?* — WA voice-cloning scam, red-flag taps, deepfake bansos SVG comic, local-only Family Safe Word, score & WA share.
   - **Modul 2:** *Kenapa AI Bisa Ngawur?* / *Why Can AI Be Confidently Wrong?* — next-word predictor & hallucination trap, Salak local-bias robot demo, 3C Rule checklist.
   - **Modul 3:** *Cara Minta Tolong ke AI* / *How to Ask AI Clearly* — need picker, vague vs. clear comparison, 100% offline 3×2×2 prompt sandbox, ethics quiz, `< 80 KB` client-side Canvas certificate.
   - Legacy `/modul/cara-kerja-ai` and `/modul/usaha-belajar` URLs remain active for backward compatibility.
4. **Learn (`/learn`, `/learn/[slug]` & `/en/learn/*`):** Courses-only self-paced curriculum (4 structured courses covering AI scam defense, how AI works, S-T-G/R-T-S prompting for UMKM & students, and 3T workshop facilitation).
5. **Articles (`/articles`, `/articles/[slug]` & `/en/articles/*`):** Markdown Content Collection briefings grounded in Komdigi, OJK, and PP TUNAS (PP No. 17/2025) advisories.
6. **Career (`/career`, `/en/career`):** Volunteer facilitator, plain-language writer, regional language reviewer, and open-source contributor tracks.
7. **Contact Us (`/contact`, `/en/contact`):** Zero-PII static community channels (GitHub Issues, Facilitator kit, WhatsApp sharing) and FAQ.
8. **Offline Utilities:** **Storage Manager** (`/penyimpanan`, `/en/penyimpanan`) & **Mode Bareng / Facilitator** (`/fasilitator`, `/en/fasilitator`).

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
- `dist/` — static bilingual site + Service Worker (`sw.js`) + Cloudflare Pages `_headers`
- `dist/paket-offline-melek-ai.html` — single-file `< 500 KB` offline bundle for Bluetooth/Quick Share/WA Document
- `dist/packs/modul-*.json` — Tier 1 JSON packs
- `dist/printable/modul-*-a4.pdf` — B&W A4 printable activity kits + facilitator answer keys

## Deploying Free to Cloudflare Pages (`literaid.pages.dev`)

1. Sign in at [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select repository **`ielts8academic-yi/literai-dev`** (branch: `main`).
3. Set **Project name** to **`literaid`** so the free URL is **`https://literaid.pages.dev`**.
4. Build settings:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION` = `22`
5. Click **Save and Deploy** (unlimited free static bandwidth, 500 builds/month).
