import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import AstroPWA from '@vite-pwa/astro';

export default defineConfig({
  site: 'https://literaid.pages.dev',
  output: 'static',
  trailingSlash: 'ignore',
  compressHTML: true,
  build: {
    inlineStylesheets: 'never',
  },
  integrations: [
    preact(),
    AstroPWA({
      registerType: 'autoUpdate',
      injectRegister: 'inline',
      manifest: false, // Served explicitly from public/manifest.webmanifest
      workbox: {
        // Tier 0 ONLY: precache core landing shell (/) + primary Quiz entry (/quiz) + icons & manifest.
        // Additional quiz modules, courses, articles, /en/*, /packs/*, /audio/*, and /printable/* stay
        // excluded from precache and cache cleanly on explicit tap (Tier 1/2) or first visit.
        globPatterns: [
          'index.html',
          'quiz/index.html',
          '404.html',
          'manifest.webmanifest',
          '_astro/*.{css,js}',
          'icons/*.png',
        ],
        globIgnores: [
          'audio/**',
          'printable/**',
          'packs/**',
          'og/**',
          'paket-offline-melek-ai.html',
          'modul/**',
          'learn/**',
          'articles/**',
          'en/**',
          'quiz/anti-tipu/**',
          'quiz/cara-kerja-ai/**',
          'quiz/usaha-belajar/**',
        ],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/audio\//,
          /^\/printable\//,
          /^\/packs\//,
          /^\/paket-offline-melek-ai\.html$/,
        ],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            // Tier 1: Matches cache name used by src/lib/offline/packManager.ts
            urlPattern: ({ url }) =>
              url.pathname.startsWith('/quiz') ||
              url.pathname.startsWith('/modul/') ||
              url.pathname.startsWith('/learn') ||
              url.pathname.startsWith('/articles') ||
              url.pathname.startsWith('/about') ||
              url.pathname.startsWith('/career') ||
              url.pathname.startsWith('/contact') ||
              url.pathname.startsWith('/en') ||
              url.pathname.startsWith('/packs/') ||
              url.pathname === '/penyimpanan' ||
              url.pathname.startsWith('/penyimpanan/') ||
              url.pathname === '/fasilitator' ||
              url.pathname.startsWith('/fasilitator/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'melek-ai-packs-v1',
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Tier 2: Opt-in audio & printable A4 PDFs
            urlPattern: ({ url }) =>
              url.pathname.startsWith('/audio/') ||
              url.pathname.startsWith('/printable/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'melek-ai-media-v1',
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
});
