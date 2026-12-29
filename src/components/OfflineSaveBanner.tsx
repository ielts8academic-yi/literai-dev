import { useEffect, useState } from 'preact/hooks';
import { detectBrowserContext, type BrowserContext } from '../lib/offline/webviewDetect';
import { downloadAllTier1Packs, isPackCached, OFFLINE_PACKS } from '../lib/offline/packManager';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface OfflineSaveBannerProps {
  ctaLabel?: string;
}

export function OfflineSaveBanner({
  ctaLabel = 'Simpan Offline (1,2 MB) — Buka Kapan Saja Tanpa Kuota',
}: OfflineSaveBannerProps) {
  const [ctx, setCtx] = useState<BrowserContext>({
    isWhatsApp: false,
    isInAppWebView: false,
    isIosSafari: false,
    isStandalone: false,
  });
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    setCtx(detectBrowserContext());
    const tier1 = OFFLINE_PACKS.filter((p) => p.tier === 'tier1');
    Promise.all(tier1.map((p) => isPackCached(p)))
      .then((results) => {
        if (results.every(Boolean)) setSaveState('saved');
      })
      .catch(() => {});

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  async function handleSave() {
    setSaveState('saving');
    setProgress(10);
    try {
      await downloadAllTier1Packs((pct) => setProgress(pct));
      setSaveState('saved');

      if (ctx.isInAppWebView || ctx.isIosSafari) {
        setShowGuide(true);
        return;
      }
      if (deferredPrompt) {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
      }
    } catch {
      setSaveState('error');
    }
  }

  return (
    <div class="save-banner">
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={handleSave}
        disabled={saveState === 'saving'}
      >
        {saveState === 'saving'
          ? `Menyimpan... ${progress}%`
          : saveState === 'saved'
          ? 'Tersimpan — Siap Offline'
          : ctaLabel}
      </button>

      {saveState === 'error' && (
        <p class="inline-error" role="alert">
          Sinyal terputus saat menyimpan. Coba ketuk lagi saat ada Wi-Fi atau sinyal.
        </p>
      )}

      {(ctx.isInAppWebView || (showGuide && ctx.isIosSafari)) && (
        <div class="webview-tip" role="note">
          {ctx.isInAppWebView ? (
            <>
              <strong>Buka di Chrome agar tersimpan di layar utama:</strong>
              <ol>
                <li>Ketuk titik tiga (&#8942;) di kanan atas</li>
                <li>Pilih &ldquo;Buka di Chrome&rdquo;, lalu ketuk &ldquo;Tambahkan ke Layar Utama&rdquo;</li>
              </ol>
            </>
          ) : (
            <>
              <strong>Simpan ke layar utama Safari:</strong>
              <ol>
                <li>Ketuk ikon Bagikan di bagian bawah Safari</li>
                <li>Pilih &ldquo;Tambahkan ke Layar Utama&rdquo;</li>
              </ol>
            </>
          )}
        </div>
      )}

      {saveState === 'saved' && (
        <p class="save-hint">
          Modul 1–3 sudah siap dibuka dalam mode pesawat. Atur ruang di{' '}
          <a href="/penyimpanan">Kelola Penyimpanan</a>.
        </p>
      )}
    </div>
  );
}
