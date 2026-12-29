export interface BrowserContext {
  isWhatsApp: boolean;
  isInAppWebView: boolean;
  isIosSafari: boolean;
  isStandalone: boolean;
}

export function detectBrowserContext(): BrowserContext {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isWhatsApp: false,
      isInAppWebView: false,
      isIosSafari: false,
      isStandalone: false,
    };
  }

  const ua = navigator.userAgent || '';
  const isWhatsApp = /WhatsApp/i.test(ua);
  const isInAppWebView =
    isWhatsApp || /FBAN|FBAV|Instagram|Line\/|\bwv\)|MiuiBrowser/i.test(ua);
  const isIosSafari =
    /iPhone|iPad|iPod/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/CriOS|FxiOS|EdgiOS/i.test(ua);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  return { isWhatsApp, isInAppWebView, isIosSafari, isStandalone };
}
