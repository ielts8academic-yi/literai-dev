export type Locale = 'id' | 'en';

export interface NavItem {
  key: 'quiz' | 'learn' | 'articles' | 'facilitator' | 'about';
  label: string;
  href: string;
}

export interface SecondaryNavItem {
  key: 'about' | 'career' | 'contact' | 'storage';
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

/** Task-first primary navigation: puts interactive tools, courses, articles, and group mode first. */
export function getMainNav(lang: Locale): NavItem[] {
  if (lang === 'en') {
    return [
      { key: 'quiz', label: 'Quiz', href: '/en/quiz' },
      { key: 'learn', label: 'Courses', href: '/en/learn' },
      { key: 'articles', label: 'Articles', href: '/en/articles' },
      { key: 'facilitator', label: 'Group Mode', href: '/en/fasilitator' },
      { key: 'about', label: 'About', href: '/en/about' },
    ];
  }
  return [
    { key: 'quiz', label: 'Kuis', href: '/quiz' },
    { key: 'learn', label: 'Belajar', href: '/learn' },
    { key: 'articles', label: 'Artikel', href: '/articles' },
    { key: 'facilitator', label: 'Mode Bareng', href: '/fasilitator' },
    { key: 'about', label: 'Tentang', href: '/about' },
  ];
}

/** Secondary community & organization destinations cleanly housed in drawer, About tabs, and colophon footer. */
export function getCommunityNav(lang: Locale): SecondaryNavItem[] {
  if (lang === 'en') {
    return [
      { key: 'about', label: 'About Us', href: '/en/about' },
      { key: 'career', label: 'Volunteers & Career', href: '/en/career' },
      { key: 'contact', label: 'Contact Us', href: '/en/contact' },
      { key: 'storage', label: 'Offline Storage', href: '/en/penyimpanan' },
    ];
  }
  return [
    { key: 'about', label: 'Tentang Kami', href: '/about' },
    { key: 'career', label: 'Relawan & Karier', href: '/career' },
    { key: 'contact', label: 'Hubungi Kami', href: '/contact' },
    { key: 'storage', label: 'Simpan Offline', href: '/penyimpanan' },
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
  if (itemKey === 'facilitator') {
    return base === '/fasilitator' || base.startsWith('/fasilitator/');
  }
  if (itemKey === 'about') {
    return (
      base === '/about' ||
      base.startsWith('/about/') ||
      base === '/career' ||
      base.startsWith('/career/') ||
      base === '/contact' ||
      base.startsWith('/contact/')
    );
  }
  return false;
}

export const SITE_COPY = {
  id: {
    brandName: 'Warga Melek AI',
    brandTagline: 'Literasi AI Offline · Indonesia',
    skipToContent: 'Lewati ke isi utama',
    defaultTrustBar: 'Gratis Selamanya · Jalan di Mode Pesawat · Tanpa Akun & Tanpa KTP/OTP',
    mainNavLabel: 'Navigasi utama',
    menuButton: 'Menu',
    menuOpenLabel: 'Buka menu navigasi',
    drawerPrimaryHeading: 'Belajar & Latihan',
    drawerSecondaryHeading: 'Offline & Komunitas',
    langSwitchLabel: 'Ganti bahasa ke Inggris',
    langCurrentLabel: 'Bahasa Indonesia (aktif)',
    utilityFacilitator: 'Mode Bareng & PDF A4',
    utilityStorage: 'Simpan Offline',
    footerMission:
      'Inisiatif literasi AI independen, gratis selamanya, dan berjalan tanpa sinyal untuk keluarga, pelajar, UMKM, serta pengajar di seluruh Indonesia termasuk daerah 3T.',
    footerLearnHeading: 'Belajar & Alat Offline',
    footerCommunityHeading: 'Inisiatif & Komunitas',
    footerOfflineHtml: 'Unduh Paket Offline (.html)',
    footerGithub: 'Kode Terbuka (GitHub)',
    footerPrivacyNote:
      'Patuh prinsip PP TUNAS (PP No. 17/2025) · Tanpa akun · Tanpa pelacak · Semua latihan tetap di perangkatmu.',
    footerColophon: 'Dirancang ringan untuk HP Android harian dan jaringan terbatas.',
  },
  en: {
    brandName: 'Warga Melek AI',
    brandTagline: 'Offline-First AI Literacy · Indonesia',
    skipToContent: 'Skip to main content',
    defaultTrustBar: 'Free Forever · Works in Airplane Mode · Zero Login & Zero PII',
    mainNavLabel: 'Main navigation',
    menuButton: 'Menu',
    menuOpenLabel: 'Open navigation menu',
    drawerPrimaryHeading: 'Learn & Practice',
    drawerSecondaryHeading: 'Offline & Community',
    langSwitchLabel: 'Switch language to Bahasa Indonesia',
    langCurrentLabel: 'English (current)',
    utilityFacilitator: 'Group Mode & A4 PDF',
    utilityStorage: 'Offline Storage',
    footerMission:
      'An independent, free, offline-first AI literacy publication built for families, students, small businesses, and educators across Indonesia — including low-connectivity 3T regions.',
    footerLearnHeading: 'Learn & Offline Tools',
    footerCommunityHeading: 'Initiative & Community',
    footerOfflineHtml: 'Download Offline Pack (.html)',
    footerGithub: 'Open Source (GitHub)',
    footerPrivacyNote:
      'Aligned with Indonesia PP TUNAS (GR No. 17/2025) · Zero accounts · Zero trackers · Inputs stay on your device.',
    footerColophon: 'Engineered to stay fast on entry-level Android phones and slow 3G.',
  },
} as const;
