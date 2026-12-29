import { useEffect, useState } from 'preact/hooks';
import {
  clearAllOptionalPacks,
  deletePack,
  downloadAllTier1Packs,
  downloadPack,
  getStorageSummaryMB,
  isPackCached,
  OFFLINE_PACKS,
  type OfflinePackDef,
} from '../lib/offline/packManager';
import { getLocalProgress, type ModuleCompletionRecord } from '../lib/offline/syncQueue';
import { localizePath, type Locale } from '../lib/i18n/ui';

interface StorageManagerProps {
  lang?: Locale;
}

export function StorageManager({ lang = 'id' }: StorageManagerProps) {
  const isEn = lang === 'en';
  const [usedMb, setUsedMb] = useState(isEn ? '0.0' : '0,0');
  const [packStates, setPackStates] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, ModuleCompletionRecord>>({});
  const [message, setMessage] = useState('');

  async function refresh() {
    const [summary, prog] = await Promise.all([
      getStorageSummaryMB(),
      getLocalProgress(),
    ]);
    setUsedMb(isEn ? summary.usedMb.replace(',', '.') : summary.usedMb);
    setProgressMap(prog);

    const entries = await Promise.all(
      OFFLINE_PACKS.map(async (p) => [p.id, await isPackCached(p)] as const)
    );
    setPackStates(Object.fromEntries(entries));
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function handleDownload(pack: OfflinePackDef) {
    setBusyId(pack.id);
    setMessage('');
    try {
      await downloadPack(pack.urls);
      const label = isEn ? pack.labelEn : pack.label;
      setMessage(isEn ? `${label} is now ready offline.` : `${label} siap dibuka offline.`);
      await refresh();
    } catch {
      setMessage(
        isEn
          ? 'Download failed. Check your Wi-Fi or mobile signal and try again.'
          : 'Gagal mengunduh. Pastikan ada sinyal atau Wi-Fi, lalu coba lagi.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(pack: OfflinePackDef) {
    setBusyId(pack.id);
    setMessage('');
    try {
      await deletePack(pack.urls);
      const label = isEn ? pack.labelEn : pack.label;
      setMessage(
        isEn ? `Removed ${label} from offline storage.` : `${label} dihapus dari penyimpanan offline.`
      );
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDownloadAll() {
    setBusyId('all');
    setMessage('');
    try {
      await downloadAllTier1Packs();
      setMessage(
        isEn
          ? 'All offline packs (Modules 1–3 & Courses) are ready.'
          : 'Semua paket Modul 1–3 & Kursus sudah siap offline.'
      );
      await refresh();
    } catch {
      setMessage(
        isEn
          ? 'Signal dropped while downloading. Tap again to resume.'
          : 'Sinyal terputus saat mengunduh. Ketuk lagi untuk melanjutkan.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleClearAll() {
    setBusyId('clear');
    setMessage('');
    try {
      await clearAllOptionalPacks();
      setMessage(isEn ? 'All optional packs removed.' : 'Semua paket tambahan dihapus.');
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div class="storage-wrap">
      <div class="storage-desktop-grid">
        <div class="storage-summary-card">
          <p class="storage-eyebrow">{isEn ? 'Device storage used' : 'Ruang perangkat yang dipakai'}</p>
          <p class="storage-figure">{usedMb} MB</p>
          <p class="storage-sub">
            {isEn
              ? 'Smaller than a single WhatsApp photo (~1.5–3 MB).'
              : 'Lebih kecil dari 1 foto WhatsApp (sekitar 1,5–3 MB).'}
          </p>
          <div class="btn-stack cta-spaced-sm">
            <button
              type="button"
              class="btn btn-primary btn-block"
              disabled={busyId !== null}
              onClick={handleDownloadAll}
            >
              {busyId === 'all'
                ? isEn
                  ? 'Downloading…'
                  : 'Mengunduh…'
                : isEn
                ? 'Download All Offline Packs'
                : 'Unduh Semua Paket Offline'}
            </button>
            <button
              type="button"
              class="btn btn-outline btn-block"
              disabled={busyId !== null}
              onClick={handleClearAll}
            >
              {isEn ? 'Clear Optional Packs' : 'Hapus Semua Paket Tambahan'}
            </button>
          </div>
        </div>

        <div class="storage-right-col">
          {message && (
            <p class="feedback-box is-ok" role="status" aria-live="polite">
              {message}
            </p>
          )}

          <ul class="pack-list">
            {OFFLINE_PACKS.map((pack) => {
              const cached = Boolean(packStates[pack.id]);
              const done = progressMap[pack.id];
              const packLabel = isEn ? pack.labelEn : pack.label;
              const routeHref = localizePath(pack.routeLabel, lang);
              return (
                <li key={pack.id} class="pack-item">
                  <div class="pack-head">
                    <div>
                      <a href={routeHref} class="pack-title">
                        {packLabel}
                      </a>
                      <p class="pack-meta">
                        {isEn ? `Approx. ~${pack.approxKb} KB` : `Perkiraan ~${pack.approxKb} KB`}
                        {done
                          ? done.maxScore > 0
                            ? isEn
                              ? ` • Completed (${done.score}/${done.maxScore})`
                              : ` • Selesai (${done.score}/${done.maxScore})`
                            : isEn
                            ? ' • Completed'
                            : ' • Selesai'
                          : ''}
                      </p>
                    </div>
                    <span class={`status-pill ${cached ? 'is-ready' : 'is-online'}`}>
                      {cached
                        ? isEn
                          ? 'Ready Offline (✓)'
                          : 'Siap Offline (✓)'
                        : isEn
                        ? 'Needs Signal to Download'
                        : 'Perlu Sinyal untuk Unduh'}
                    </span>
                  </div>

                  {pack.tier === 'tier1' && (
                    <div class="pack-actions">
                      {!cached ? (
                        <button
                          type="button"
                          class="btn btn-primary"
                          disabled={busyId !== null}
                          onClick={() => handleDownload(pack)}
                        >
                          {busyId === pack.id
                            ? isEn
                              ? 'Downloading…'
                              : 'Mengunduh…'
                            : isEn
                            ? 'Download Pack'
                            : 'Unduh Paket'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          class="btn btn-outline"
                          disabled={busyId !== null}
                          onClick={() => handleDelete(pack)}
                        >
                          {isEn ? 'Remove' : 'Hapus'}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div class="offline-share-card">
        <h2>
          {isEn
            ? 'Share Without Internet (Bluetooth / Quick Share / USB)'
            : 'Kirim Tanpa Internet (Bluetooth / Quick Share / USB)'}
        </h2>
        <p>
          {isEn
            ? 'Download one self-contained HTML file (Modules 1–3) to open on any phone or laptop offline.'
            : 'Unduh satu file HTML mandiri (berisi Modul 1–3) untuk dibuka di HP atau laptop tanpa kuota.'}
        </p>
        <a
          href="/paket-offline-melek-ai.html"
          download="paket-offline-melek-ai.html"
          class="btn btn-wa btn-block"
        >
          {isEn ? 'Download Offline Pack (.html)' : 'Unduh Paket Offline (.html)'}
        </a>
      </div>
    </div>
  );
}
