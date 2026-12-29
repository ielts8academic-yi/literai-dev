export type Locale = 'id' | 'en';

export interface NavItem {
  key: 'about' | 'quiz' | 'learn' | 'articles' | 'career' | 'contact';
  label: string;
  href: string;
}

export function getLocaleFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'id';
}

export function stripLocalePrefix(pathname: string): string {
  if (pathname === '/en' || pathname === '/en/') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname || '/';
}

export function localizePath(path: string, lang: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const base = stripLocalePrefix(clean);
  if (lang === 'id') return base;
  return base === '/' ? '/en/' : `/en${base}`;
}

export function getAlternateUrl(pathname: string, targetLang: Locale): string {
  const base = stripLocalePrefix(pathname);
  // Map legacy /modul/* routes cleanly when switching language
  if (base.startsWith('/modul/')) {
    const slug = base.replace('/modul/', '').replace(/\/$/, '');
    return localizePath(`/quiz/${slug}`, targetLang);
  }
  return localizePath(base, targetLang);
}

export function getMainNav(lang: Locale): NavItem[] {
  if (lang === 'en') {
    return [
      { key: 'about', label: 'About Us', href: '/en/about' },
      { key: 'quiz', label: 'Quiz', href: '/en/quiz' },
      { key: 'learn', label: 'Learn', href: '/en/learn' },
      { key: 'articles', label: 'Articles', href: '/en/articles' },
      { key: 'career', label: 'Career', href: '/en/career' },
      { key: 'contact', label: 'Contact Us', href: '/en/contact' },
    ];
  }
  return [
    { key: 'about', label: 'Tentang Kami', href: '/about' },
    { key: 'quiz', label: 'Kuis', href: '/quiz' },
    { key: 'learn', label: 'Belajar', href: '/learn' },
    { key: 'articles', label: 'Artikel', href: '/articles' },
    { key: 'career', label: 'Karier', href: '/career' },
    { key: 'contact', label: 'Hubungi Kami', href: '/contact' },
  ];
}

export function isNavActive(itemKey: NavItem['key'], activePath: string): boolean {
  const base = stripLocalePrefix(activePath);
  if (itemKey === 'quiz') {
    return base === '/quiz' || base.startsWith('/quiz/') || base.startsWith('/modul/');
  }
  if (itemKey === 'learn') {
    return base === '/learn' || base.startsWith('/learn/');
  }
  if (itemKey === 'articles') {
    return base === '/articles' || base.startsWith('/articles/');
  }
  if (itemKey === 'about') return base === '/about' || base.startsWith('/about/');
  if (itemKey === 'career') return base === '/career' || base.startsWith('/career/');
  if (itemKey === 'contact') return base === '/contact' || base.startsWith('/contact/');
  return false;
}

export const SITE_COPY = {
  id: {
    brandName: 'Warga Melek AI',
    brandTagline: 'Literasi AI Offline • Indonesia',
    skipToContent: 'Lewati ke isi utama',
    defaultTrustBar: 'Gratis Selamanya • Hemat Kuota • Tanpa Akun & Tanpa KTP/OTP',
    mainNavLabel: 'Navigasi utama',
    menuButton: 'Menu',
    menuOpenLabel: 'Buka menu navigasi',
    langSwitchLabel: 'Ganti bahasa ke Inggris',
    langCurrentLabel: 'Bahasa Indonesia (aktif)',
    utilityFacilitator: 'Mode Bareng / Fasilitator',
    utilityStorage: 'Simpan Offline',
    footerMission:
      'Platform literasi AI independen, gratis, dan bisa dibuka tanpa sinyal untuk warga, pelajar, UMKM, dan pengajar di seluruh Indonesia termasuk daerah 3T.',
    footerNavHeading: 'Jelajahi',
    footerToolsHeading: 'Alat Offline & Fasilitator',
    footerOfflineHtml: 'Unduh Paket Offline (.html)',
    footerGithub: 'Kode Terbuka (GitHub)',
    footerPrivacyNote: 'Patuh prinsip PP TUNAS (PP No. 17/2025) • Tanpa pelacak • Tanpa data pribadi keluar perangkat.',
  },
  en: {
    brandName: 'Warga Melek AI',
    brandTagline: 'Offline-First AI Literacy • Indonesia',
    skipToContent: 'Skip to main content',
    defaultTrustBar: 'Free Forever • Low-Data PWA • Zero Login & Zero Personal Data',
    mainNavLabel: 'Main navigation',
    menuButton: 'Menu',
    menuOpenLabel: 'Open navigation menu',
    langSwitchLabel: 'Switch language to Bahasa Indonesia',
    langCurrentLabel: 'English (current)',
    utilityFacilitator: 'Group / Facilitator Mode',
    utilityStorage: 'Offline Storage',
    footerMission:
      'An independent, free, offline-first AI literacy platform built for citizens, students, small businesses, and educators across Indonesia — including low-connectivity 3T regions.',
    footerNavHeading: 'Explore',
    footerToolsHeading: 'Offline & Facilitator Tools',
    footerOfflineHtml: 'Download Offline Pack (.html)',
    footerGithub: 'Open Source (GitHub)',
    footerPrivacyNote: 'Aligned with Indonesia PP TUNAS (GR No. 17/2025) • Zero trackers • All inputs stay on your device.',
  },
} as const;
