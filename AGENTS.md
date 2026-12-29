# AGENTS.md — AI Literacy 3T Indonesia (Modules 1–3)

## 1. Mission & Product Context
You are building **Warga Melek AI** (`https://literaid.pages.dev`), an independent, **$0/month**, **offline-first** AI literacy Progressive Web App (PWA) for citizens in Indonesia's 3T (*terdepan, terluar, tertinggal*) regions.

* **Primary Wedge:** Individual citizens (B2C) discovering the site via forwarded WhatsApp links on entry-level Android phones with bursty/slow 3G connectivity.
* **Secondary Wedge:** Embedded **Mode Fasilitator** (*Mode Bareng / Cetak PDF A4*) for teachers, *Mahasiswa KKN*, *TBM*, and *Karang Taruna* leading group sessions offline.

## 2. Non-Negotiable Guardrails (NEVER VIOLATE)
1. **ZERO LIVE AI API CALLS:** All AI simulators (word prediction, bias demo, prompt builder) MUST run 100% locally in the browser using static JSON data.
2. **ZERO AUTH & ZERO PII (PP TUNAS Compliance):** No login screens, email/OTP verification, user accounts, tracking cookies, or ad pixels. Local inputs (*Kata Sandi Keluarga*, certificate nickname) stay strictly on-device and never leave the browser.
3. **STRICT PAYLOAD & PERFORMANCE BUDGETS:**
   * Initial landing page (`/`, Module 1) critical transfer: **< 150 KB gzipped**.
   * Full track pack (text + inline SVG + simulator JSON): **< 1.5 MB**.
   * Standalone offline HTML (`dist/paket-offline-melek-ai.html`): **< 500 KB**.
   * Shareable Canvas badge: **< 80 KB** JPEG/WebP.
   * TTI: **< 4.0s** on Slow 3G (400 kbps, 400ms RTT, 4× CPU slowdown).
   * **NO external CDN fonts** (use `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` only).
   * **NO heavy UI/animation libraries** (no MUI, Chakra, Framer Motion, Three.js, or client-side PDF generators).
4. **360px ENTRY-ANDROID BASELINE:** Every interactive button/chip MUST have a minimum tap target of **48px × 48px**.
5. **WHATSAPP IN-APP BROWSER AWARE:** Detect WhatsApp/FB/IG/Line WebViews via `src/lib/offline/webviewDetect.ts`. Show the Indonesian 2-step "Buka di Chrome" tooltip instead of broken install prompts.
6. **LANGUAGE & COPY DISCIPLINE:** Everyday Bahasa Indonesia, **max 45 words per card**, technical English terms hidden behind tap-to-reveal notes. Code, comments, and filenames stay in English.
7. **OFFLINE FIRST:** Once cached, Modules 1–3 MUST open, run, and complete cleanly in Airplane Mode with zero network errors.

## 3. Tech Stack & Architecture
* **Framework:** Astro 5 (`output: 'static'`) + Preact islands (`@astrojs/preact`).
* **PWA & Storage:** `@vite-pwa/astro` (Workbox) + `idb-keyval` (IndexedDB).
* **Hosting:** Cloudflare Pages (`https://literaid.pages.dev`, free tier, unlimited static bandwidth).
* **Content Decoupling:** Lesson copy and simulator matrices live in `src/content/modules/*.json`, typed by `src/types/curriculum.ts`.
