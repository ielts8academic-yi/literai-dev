import type { LearningModule } from '../types/curriculum';
import { localizePath, type Locale } from '../lib/i18n/ui';
import { OfflineSaveBanner } from './OfflineSaveBanner';
import { ShareBadgeModal } from './ShareBadgeModal';

interface ModuleResultScreenProps {
  moduleData: LearningModule;
  lang: Locale;
  currentScore: number;
  maxScore: number;
}

export function ModuleResultScreen({
  moduleData,
  lang,
  currentScore,
  maxScore,
}: ModuleResultScreenProps) {
  const isEn = lang === 'en';
  const shareText = moduleData.resultCard.shareTextTemplate
    .replace('{score}', String(currentScore))
    .replace('{max}', String(maxScore || 3));
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facilitatorHref = `${localizePath('/fasilitator', lang)}?modul=${moduleData.slug}`;
  const quizHomeHref = localizePath('/quiz', lang);

  if (moduleData.resultCard.mode === 'badge_export') {
    return (
      <div class="card-body result-body stage-step-enter">
        <h2 class="card-heading center-text">{moduleData.resultCard.headline}</h2>
        <p class="card-text center-text">{moduleData.resultCard.subcopy}</p>
        <ShareBadgeModal
          headlineText={
            isEn ? 'Completed All 3 Warga Melek AI Modules' : 'Tuntas 3 Modul Warga Melek AI'
          }
          scoreText={
            isEn
              ? 'Scam-Aware • Understands AI • Ready to Create'
              : 'Siaga Tipuan • Paham AI • Siap Berkarya'
          }
          shareText={shareText}
          lang={lang}
        />
        <div class="result-footer-links no-print">
          <a href={facilitatorHref}>
            {moduleData.resultCard.facilitatorLinkLabel ??
              (isEn ? 'Group Mode / Printable A4 PDF' : 'Mode Bareng / Cetak PDF A4')}
          </a>
          <a href={quizHomeHref}>{isEn ? 'Restart from Module 1' : 'Ulangi dari Modul 1'}</a>
        </div>
      </div>
    );
  }

  return (
    <div class="card-body result-body stage-step-enter">
      <div class="score-emblem" aria-live="polite">
        {maxScore > 0 ? (
          <>
            <span class="score-label">{isEn ? 'Your Score' : 'Skor Kamu'}</span>
            <span class="score-value">
              {currentScore}/{maxScore}
            </span>
          </>
        ) : (
          <span class="score-value">{isEn ? 'Done' : 'Selesai'}</span>
        )}
      </div>

      <h2 class="card-heading center-text">
        {maxScore > 0
          ? isEn
            ? `Your Score: ${currentScore}/${maxScore} — ${moduleData.resultCard.headline}`
            : `Skor Kamu: ${currentScore}/${maxScore} — ${moduleData.resultCard.headline}`
          : moduleData.resultCard.headline}
      </h2>
      <p class="card-text center-text">{moduleData.resultCard.subcopy}</p>

      <OfflineSaveBanner ctaLabel={moduleData.resultCard.primaryCta} lang={lang} />

      <a
        href={waShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-wa btn-block cta-spaced"
      >
        {moduleData.resultCard.secondaryCta ??
          (isEn ? 'Share to Family Group (WhatsApp)' : 'Bagikan ke Grup Keluarga (WA)')}
      </a>

      {moduleData.resultCard.nextModuleHref && (
        <a
          href={moduleData.resultCard.nextModuleHref}
          class="btn btn-outline btn-block cta-spaced-sm"
        >
          {moduleData.resultCard.nextModuleLabel ??
            (isEn ? 'Continue to Next Module' : 'Lanjut Modul Berikutnya')}
        </a>
      )}

      <div class="result-footer-links no-print">
        <a href={facilitatorHref}>
          {moduleData.resultCard.facilitatorLinkLabel ??
            (isEn ? 'Group Mode / Printable A4 PDF' : 'Mode Bareng / Cetak PDF A4')}
        </a>
        <a href={moduleData.printablePdfUrl} download>
          {isEn ? 'Download Printable Sheet (A4 PDF)' : 'Unduh Lembar Cetak (PDF A4)'}
        </a>
      </div>
    </div>
  );
}
