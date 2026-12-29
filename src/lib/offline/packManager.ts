// Tier 1 & Tier 2 Cache Storage + Storage Manager helpers.
// Matches cache names configured in astro.config.mjs workbox.runtimeCaching.
export const PACK_CACHE_NAME = 'melek-ai-packs-v1';
export const MEDIA_CACHE_NAME = 'melek-ai-media-v1';

export interface OfflinePackDef {
  id: string;
  label: string;
  labelEn: string;
  routeLabel: string;
  approxKb: number;
  urls: string[];
  tier: 'tier0' | 'tier1';
}

export const OFFLINE_PACKS: OfflinePackDef[] = [
  {
    id: 'modul-1-anti-tipu',
    label: 'Modul 1: Asli atau Tipuan AI?',
    labelEn: 'Module 1: Real or AI Scam?',
    routeLabel: '/quiz',
    approxKb: 120,
    urls: ['/quiz', '/quiz/', '/'],
    tier: 'tier0',
  },
  {
    id: 'modul-2-cara-kerja-ai',
    label: 'Modul 2: Kenapa AI Bisa Ngawur?',
    labelEn: 'Module 2: Why Can AI Hallucinate?',
    routeLabel: '/quiz/cara-kerja-ai',
    approxKb: 140,
    urls: [
      '/quiz/cara-kerja-ai',
      '/quiz/cara-kerja-ai/',
      '/en/quiz/cara-kerja-ai',
      '/packs/modul-2-cara-kerja-ai.json',
    ],
    tier: 'tier1',
  },
  {
    id: 'modul-3-usaha-belajar',
    label: 'Modul 3: Cara Minta Tolong ke AI',
    labelEn: 'Module 3: How to Ask AI Clearly',
    routeLabel: '/quiz/usaha-belajar',
    approxKb: 150,
    urls: [
      '/quiz/usaha-belajar',
      '/quiz/usaha-belajar/',
      '/en/quiz/usaha-belajar',
      '/packs/modul-3-usaha-belajar.json',
    ],
    tier: 'tier1',
  },
  {
    id: 'alat-bantu',
    label: 'Kursus Belajar, Penyimpanan & Mode Bareng',
    labelEn: 'Learn Courses, Storage & Group Mode',
    routeLabel: '/learn',
    approxKb: 95,
    urls: [
      '/learn',
      '/learn/',
      '/en/learn',
      '/en/quiz',
      '/penyimpanan',
      '/penyimpanan/',
      '/fasilitator',
      '/fasilitator/',
    ],
    tier: 'tier1',
  },
];

export function hasCacheApi(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

export async function isPackCached(pack: OfflinePackDef): Promise<boolean> {
  if (!hasCacheApi()) return false;
  if (pack.tier === 'tier0') {
    const [quizMatch, homeMatch] = await Promise.all([
      caches.match('/quiz/index.html').then((m) => m ?? caches.match('/quiz')),
      caches.match('/index.html').then((m) => m ?? caches.match('/')),
    ]);
    return Boolean(quizMatch || homeMatch);
  }
  const cache = await caches.open(PACK_CACHE_NAME);
  const checkUrl = pack.urls[0];
  const existing = await cache.match(checkUrl);
  return Boolean(existing);
}

export async function downloadPack(
  urls: string[],
  onProgress?: (pct: number) => void,
  cacheName = PACK_CACHE_NAME
): Promise<boolean> {
  if (!hasCacheApi()) {
    throw new Error('Browser ini belum mendukung penyimpanan offline.');
  }
  const cache = await caches.open(cacheName);
  let completed = 0;

  for (const url of urls) {
    // Skip already-cached URLs so dropped 3G connections resume cleanly
    const existing = await cache.match(url);
    if (!existing) {
      const res = await fetch(url, { credentials: 'same-origin' });
      if (!res.ok) {
        throw new Error(`Gagal mengunduh: ${url} (${res.status})`);
      }
      await cache.put(url, res.clone());
    }
    completed += 1;
    onProgress?.(Math.round((completed / urls.length) * 100));
  }
  return true;
}

export async function downloadAllTier1Packs(
  onProgress?: (pct: number) => void
): Promise<boolean> {
  const allUrls = Array.from(
    new Set(OFFLINE_PACKS.filter((p) => p.tier === 'tier1').flatMap((p) => p.urls))
  );
  return downloadPack(allUrls, onProgress, PACK_CACHE_NAME);
}

export async function deletePack(
  urls: string[],
  cacheName = PACK_CACHE_NAME
): Promise<void> {
  if (!hasCacheApi()) return;
  const cache = await caches.open(cacheName);
  await Promise.all(urls.map((u) => cache.delete(u)));
}

export async function clearAllOptionalPacks(): Promise<void> {
  if (!hasCacheApi()) return;
  await Promise.all([caches.delete(PACK_CACHE_NAME), caches.delete(MEDIA_CACHE_NAME)]);
}

export async function getStorageSummaryMB(): Promise<{
  usedMb: string;
  rawBytes: number;
  hasEstimate: boolean;
}> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return { usedMb: '< 1,5', rawBytes: 0, hasEstimate: false };
  }
  try {
    const { usage = 0 } = await navigator.storage.estimate();
    const mb = usage / (1024 * 1024);
    const formatted =
      mb > 0 && mb < 0.1
        ? '< 0,1'
        : mb.toFixed(1).replace('.', ',');
    return { usedMb: formatted, rawBytes: usage, hasEstimate: true };
  } catch {
    return { usedMb: '< 1,5', rawBytes: 0, hasEstimate: false };
  }
}
