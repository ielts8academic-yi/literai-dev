import { useEffect, useState } from 'preact/hooks';
import { detectBrowserContext, type BrowserContext } from '../lib/offline/webviewDetect';
import { downloadAllTier1Packs, isPackCached, OFFLINE_PACKS } from '../lib/offline/packManager';
import { localizePath, type Locale } from '../lib/i18n/ui';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface OfflineSaveBannerProps {
  ctaLabel?: string;
  lang?: Locale;
}

export function OfflineSaveBanner({ ctaLabel, lang = 'id' }: OfflineSaveBannerProps) {
  const isEn = lang === 'en';
  const defaultCta = isEn
    ? 'Save Offline (1.2 MB) — Open Anytime Without Data'
    : 'Simpan Offline (1,2 MB) — Buka Kapan Saja Tanpa Kuota';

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
          ? isEn
            ? `Saving… ${progress}%`
            : `Menyimpan… ${progress}%`
          : saveState === 'saved'
          ? isEn
            ? 'Saved — Ready Offline'
            : 'Tersimpan — Siap Offline'
          : ctaLabel ?? defaultCta}
      </button>

      {saveState === 'error' && (
        <p class="inline-error" role="alert">
          {isEn
            ? 'Connection dropped while saving. Tap again when back on Wi-Fi or mobile signal.'
            : 'Sinyal terputus saat menyimpan. Coba ketuk lagi saat ada Wi-Fi atau sinyal.'}
        </p>
      )}

      {(ctx.isInAppWebView || (showGuide && ctx.isIosSafari)) && (
        <div class="webview-tip" role="note">
          {ctx.isInAppWebView ? (
            isEn ? (
              <>
                <strong>Open in Chrome to install on your Home Screen:</strong>
                <ol>
                  <li>Tap the three dots (&#8942;) in the top-right corner</li>
                  <li>Choose &ldquo;Open in Chrome&rdquo;, then tap &ldquo;Add to Home Screen&rdquo;</li>
                </ol>
              </>
            ) : (
              <>
                <strong>Buka di Chrome agar tersimpan di layar utama:</strong>
                <ol>
                  <li>Ketuk titik tiga (&#8942;) di kanan atas</li>
                  <li>Pilih &ldquo;Buka di Chrome&rdquo;, lalu ketuk &ldquo;Tambahkan ke Layar Utama&rdquo;</li>
                </ol>
              </>
            )
          ) : isEn ? (
            <>
              <strong>Save to your Safari Home Screen:</strong>
              <ol>
                <li>Tap the Share icon at the bottom of Safari</li>
                <li>Select &ldquo;Add to Home Screen&rdquo;</li>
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
          {isEn ? 'Modules 1–3 are ready in Airplane Mode. Manage space in ' : 'Modul 1–3 sudah siap dibuka dalam mode pesawat. Atur ruang di '}
          <a href={localizePath('/penyimpanan', lang)}>
            {isEn ? 'Offline Storage' : 'Kelola Penyimpanan'}
          </a>
          .
        </p>
      )}
    </div>
  );
}
