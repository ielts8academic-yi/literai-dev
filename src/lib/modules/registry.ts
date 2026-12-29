import type { LearningModule } from '../../types/curriculum';
import type { Locale } from '../i18n/ui';

import idMod1 from '../../content/modules/modul-1-anti-tipu.json';
import idMod2 from '../../content/modules/modul-2-cara-kerja-ai.json';
import idMod3 from '../../content/modules/modul-3-usaha-belajar.json';

import enMod1 from '../../content/modules-en/modul-1-anti-tipu.json';
import enMod2 from '../../content/modules-en/modul-2-cara-kerja-ai.json';
import enMod3 from '../../content/modules-en/modul-3-usaha-belajar.json';

const MODULES_BY_LOCALE: Record<Locale, LearningModule[]> = {
  id: [idMod1 as LearningModule, idMod2 as LearningModule, idMod3 as LearningModule],
  en: [enMod1 as LearningModule, enMod2 as LearningModule, enMod3 as LearningModule],
};

export function getModules(lang: Locale): LearningModule[] {
  return MODULES_BY_LOCALE[lang];
}

export function getModuleBySlug(lang: Locale, slug: string): LearningModule | undefined {
  return MODULES_BY_LOCALE[lang].find((m) => m.slug === slug);
}
