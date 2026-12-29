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

export function StorageManager() {
  const [usedMb, setUsedMb] = useState('0,0');
  const [packStates, setPackStates] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, ModuleCompletionRecord>>({});
  const [message, setMessage] = useState('');

  async function refresh() {
    const [summary, prog] = await Promise.all([
      getStorageSummaryMB(),
      getLocalProgress(),
    ]);
    setUsedMb(summary.usedMb);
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
      setMessage(`${pack.label} siap dibuka offline.`);
      await refresh();
    } catch {
      setMessage('Gagal mengunduh. Pastikan ada sinyal atau Wi-Fi, lalu coba lagi.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(pack: OfflinePackDef) {
    setBusyId(pack.id);
    setMessage('');
    try {
      await deletePack(pack.urls);
      setMessage(`${pack.label} dihapus dari penyimpanan offline.`);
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
      setMessage('Semua paket Modul 2–3 sudah siap offline.');
      await refresh();
    } catch {
      setMessage('Sinyal terputus saat mengunduh. Ketuk lagi untuk melanjutkan.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleClearAll() {
    setBusyId('clear');
    setMessage('');
    try {
      await clearAllOptionalPacks();
      setMessage('Semua paket tambahan dihapus.');
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div class="storage-wrap">
      <div class="storage-desktop-grid">
        <div class="storage-summary-card">
          <p class="storage-eyebrow">Ruang perangkat yang dipakai</p>
          <p class="storage-figure">{usedMb} MB</p>
          <p class="storage-sub">Lebih kecil dari 1 foto WhatsApp (sekitar 1,5–3 MB).</p>
          <div class="btn-stack cta-spaced-sm">
            <button
              type="button"
              class="btn btn-primary btn-block"
              disabled={busyId !== null}
              onClick={handleDownloadAll}
            >
              {busyId === 'all' ? 'Mengunduh...' : 'Unduh Semua Paket Offline (Modul 2–3)'}
            </button>
            <button
              type="button"
              class="btn btn-outline btn-block"
              disabled={busyId !== null}
              onClick={handleClearAll}
            >
              Hapus Semua Paket Tambahan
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
              return (
                <li key={pack.id} class="pack-item">
                  <div class="pack-head">
                    <div>
                      <a href={pack.routeLabel} class="pack-title">
                        {pack.label}
                      </a>
                      <p class="pack-meta">
                        Perkiraan ~{pack.approxKb} KB
                        {done
                          ? done.maxScore > 0
                            ? ` • Selesai (${done.score}/${done.maxScore})`
                            : ' • Selesai'
                          : ''}
                      </p>
                    </div>
                    <span class={`status-pill ${cached ? 'is-ready' : 'is-online'}`}>
                      {cached ? 'Siap Offline (✓)' : 'Perlu Sinyal untuk Unduh'}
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
                          {busyId === pack.id ? 'Mengunduh...' : 'Unduh Paket'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          class="btn btn-outline"
                          disabled={busyId !== null}
                          onClick={() => handleDelete(pack)}
                        >
                          Hapus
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
        <h2>Kirim Tanpa Internet (Bluetooth / Quick Share / USB)</h2>
        <p>
          Unduh satu file HTML mandiri (berisi Modul 1–3) untuk dibuka di HP atau laptop tanpa kuota.
        </p>
        <a
          href="/paket-offline-melek-ai.html"
          download="paket-offline-melek-ai.html"
          class="btn btn-wa btn-block"
        >
          Unduh Paket Offline (.html)
        </a>
      </div>
    </div>
  );
}
