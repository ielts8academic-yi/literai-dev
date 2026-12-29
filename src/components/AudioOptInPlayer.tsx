import { useState, useRef, useEffect } from 'preact/hooks';
import { MEDIA_CACHE_NAME, hasCacheApi } from '../lib/offline/packManager';
import type { Locale } from '../lib/i18n/ui';

interface AudioOptInPlayerProps {
  audioPack?: {
    url: string;
    sizeKb: number;
    label?: string;
  };
  comingSoonNote?: string;
  lang?: Locale;
}

export function AudioOptInPlayer({ audioPack, comingSoonNote, lang = 'id' }: AudioOptInPlayerProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const objectUrlRef = useRef<string | null>(null);
  const isEn = lang === 'en';

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  if (!audioPack) {
    if (!comingSoonNote) return null;
    return (
      <p class="audio-note" role="note">
        {comingSoonNote}
      </p>
    );
  }

  async function handleDownloadAndPlay() {
    if (!audioPack) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      let response: Response | undefined;
      if (hasCacheApi()) {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        response = await cache.match(audioPack.url);
        if (!response) {
          const fetched = await fetch(audioPack.url, { credentials: 'same-origin' });
          if (!fetched.ok) throw new Error('Audio unavailable');
          await cache.put(audioPack.url, fetched.clone());
          response = fetched;
        }
      } else {
        const fetched = await fetch(audioPack.url, { credentials: 'same-origin' });
        if (!fetched.ok) throw new Error('Audio unavailable');
        response = fetched;
      }

      const blob = await response.blob();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      setAudioUrl(url);
      setStatus('ready');
    } catch {
      setStatus('error');
      setErrorMsg(
        isEn
          ? 'Connection needed to download this audio clip.'
          : 'Perlu sinyal untuk mengunduh audio ini.'
      );
    }
  }

  return (
    <div class="audio-optin">
      {status !== 'ready' && (
        <button
          type="button"
          class="btn btn-outline audio-btn"
          onClick={handleDownloadAndPlay}
          disabled={status === 'loading'}
        >
          {status === 'loading'
            ? isEn
              ? 'Downloading audio…'
              : 'Mengunduh audio…'
            : `${audioPack.label ?? (isEn ? 'Play audio narration' : 'Putar narasi audio')} (${audioPack.sizeKb} KB)`}
        </button>
      )}
      {status === 'ready' && audioUrl && (
        <audio controls preload="none" src={audioUrl} class="audio-el">
          {isEn ? 'Your browser does not support audio playback.' : 'Browser ini tidak mendukung pemutar audio.'}
        </audio>
      )}
      {errorMsg && <p class="inline-error">{errorMsg}</p>}
    </div>
  );
}
