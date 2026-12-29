import { useEffect, useState, useRef } from 'preact/hooks';
import { generateBadgeBlob } from '../lib/share/badgeCanvas';

interface ShareBadgeModalProps {
  headlineText: string;
  scoreText: string;
  shareText: string;
}

export function ShareBadgeModal({ headlineText, scoreText, shareText }: ShareBadgeModalProps) {
  const [nickname, setNickname] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [badgeBlob, setBadgeBlob] = useState<Blob | null>(null);
  const [sizeKb, setSizeKb] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState('');
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      generateBadgeBlob({ nickname, headlineText, scoreText })
        .then((blob) => {
          if (!active) return;
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          const url = URL.createObjectURL(blob);
          urlRef.current = url;
          setBadgeBlob(blob);
          setPreviewUrl(url);
          setSizeKb(Math.max(1, Math.round(blob.size / 1024)));
        })
        .catch(() => {
          if (active) setStatusMsg('Gagal menyiapkan pratinjau sertifikat.');
        });
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [nickname, headlineText, scoreText]);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  function handleDownload() {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = 'sertifikat-warga-melek-ai.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatusMsg('Gambar sertifikat disimpan ke HP.');
  }

  async function handleShareWa() {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    if (badgeBlob && typeof navigator !== 'undefined' && navigator.share) {
      const file = new File([badgeBlob], 'sertifikat-warga-melek-ai.jpg', {
        type: 'image/jpeg',
      });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Sertifikat Warga Melek AI',
            text: shareText,
          });
          return;
        } catch {
          // User canceled or share unsupported; fall back to wa.me link
        }
      }
    }
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <div class="badge-panel">
      <label class="field-label" for="badge-nickname">
        Nama panggilan (opsional, hanya di HP ini):
      </label>
      <input
        id="badge-nickname"
        type="text"
        class="text-input"
        maxLength={28}
        placeholder="Contoh: Ibu Rina / Pak Budi"
        value={nickname}
        onInput={(e) => setNickname((e.target as HTMLInputElement).value)}
      />

      {previewUrl && (
        <figure class="badge-preview-wrap">
          <img
            src={previewUrl}
            alt="Pratinjau Sertifikat Warga Melek AI"
            class="badge-preview-img"
          />
          <figcaption class="badge-size-note">
            Ukuran gambar: {sizeKb} KB (hemat kuota WhatsApp)
          </figcaption>
        </figure>
      )}

      <div class="btn-stack">
        <button type="button" class="btn btn-primary btn-block" onClick={handleDownload}>
          Simpan Gambar
        </button>
        <button type="button" class="btn btn-wa btn-block" onClick={handleShareWa}>
          Bagikan ke WA
        </button>
        <a
          href="/paket-offline-melek-ai.html"
          download="paket-offline-melek-ai.html"
          class="btn btn-outline btn-block"
        >
          Kirim Paket Offline
        </a>
      </div>

      {statusMsg && (
        <p class="save-hint" role="status">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
