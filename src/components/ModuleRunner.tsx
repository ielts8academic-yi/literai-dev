import { useEffect, useRef, useState } from 'preact/hooks';
import type { LearningModule, ModuleCard } from '../types/curriculum';
import { localizePath, type Locale } from '../lib/i18n/ui';
import { StoryCardView } from './cards/StoryCardView';
import { ChoiceQuizCard } from './cards/ChoiceQuizCard';
import { RedFlagTapCard } from './cards/RedFlagTapCard';
import { WordPredictorCard } from './cards/WordPredictorCard';
import { BiasRobotCard } from './cards/BiasRobotCard';
import { PromptSandboxCard } from './cards/PromptSandboxCard';
import { FamilyPasswordCard } from './cards/FamilyPasswordCard';
import { OfflineSaveBanner } from './OfflineSaveBanner';
import { ShareBadgeModal } from './ShareBadgeModal';
import {
  attachUniversalSyncListeners,
  saveLocalCompletion,
} from '../lib/offline/syncQueue';

interface ModuleRunnerProps {
  moduleData: LearningModule;
  lang?: Locale;
}

export function ModuleRunner({ moduleData, lang = 'id' }: ModuleRunnerProps) {
  const isEn = lang === 'en';
  const totalScreens = moduleData.cards.length + 1; // +1 for Result screen
  const [step, setStep] = useState(0);
  const [facilitatorMode, setFacilitatorMode] = useState(false);
  const [answers, setAnswers] = useState<
    Record<string, { optionId: string; isCorrect: boolean }>
  >({});
  const [solvedRedFlags, setSolvedRedFlags] = useState<Record<string, boolean>>({});
  const savedOnceRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'fasilitator') {
      setFacilitatorMode(true);
    }
    return attachUniversalSyncListeners();
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }
      if (e.key === 'ArrowRight' && step < totalScreens - 1) {
        setStep((s) => Math.min(totalScreens - 1, s + 1));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft' && step > 0) {
        setStep((s) => Math.max(0, s - 1));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, totalScreens]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.facilitator = facilitatorMode ? 'true' : 'false';
    }
  }, [facilitatorMode]);

  const scoredCards = moduleData.cards.filter(
    (c) =>
      (c.type === 'choice_quiz' && c.countsTowardScore) ||
      (c.type === 'redflag_tap' && c.countsTowardScore)
  );
  const maxScore = scoredCards.length;
  const currentScore = scoredCards.reduce((sum, c) => {
    if (c.type === 'choice_quiz') {
      return sum + (answers[c.id]?.isCorrect ? 1 : 0);
    }
    if (c.type === 'redflag_tap') {
      return sum + (solvedRedFlags[c.id] ? 1 : 0);
    }
    return sum;
  }, 0);

  const isResultScreen = step >= moduleData.cards.length;
  const activeCard: ModuleCard | undefined = moduleData.cards[step];
  const progressPct = Math.round(((step + 1) / totalScreens) * 100);

  useEffect(() => {
    if (isResultScreen && !savedOnceRef.current) {
      savedOnceRef.current = true;
      void saveLocalCompletion(moduleData.id, currentScore, maxScore);
    }
  }, [isResultScreen, moduleData.id, currentScore, maxScore]);

  function goNext() {
    setStep((s) => Math.min(totalScreens - 1, s + 1));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  function onTouchStart(e: TouchEvent) {
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, button, a')) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }

  function onTouchEnd(e: TouchEvent) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = Math.abs(t.clientY - start.y);
    if (Math.abs(dx) < 70 || dy > 50) return;
    if (dx > 0 && step > 0) {
      goBack();
    }
  }

  const shareText = moduleData.resultCard.shareTextTemplate
    .replace('{score}', String(currentScore))
    .replace('{max}', String(maxScore || 3));
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facilitatorHref = `${localizePath('/fasilitator', lang)}?modul=${moduleData.slug}`;
  const quizHomeHref = localizePath('/quiz', lang);

  return (
    <section
      class="runner"
      aria-label={moduleData.title}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div class="runner-toolbar no-print">
        <div class="runner-meta">
          <span class="module-kicker">{moduleData.trackLabel}</span>
          <h2 class="module-title">{moduleData.title}</h2>
        </div>
        <button
          type="button"
          class={`fac-toggle ${facilitatorMode ? 'is-on' : ''}`}
          aria-pressed={facilitatorMode}
          onClick={() => setFacilitatorMode((m) => !m)}
        >
          {facilitatorMode
            ? isEn
              ? 'Group Mode: ON'
              : 'Mode Bareng: ON'
            : isEn
            ? 'Group Mode'
            : 'Mode Bareng'}
        </button>
      </div>

      <div
        class="progress-wrap no-print"
        aria-label={isEn ? `Step ${step + 1} of ${totalScreens}` : `Langkah ${step + 1} dari ${totalScreens}`}
      >
        <div class="progress-track">
          <div class="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <span class="progress-text">
          {step + 1}/{totalScreens}
        </span>
      </div>

      {facilitatorMode && (
        <div class="fac-banner no-print" role="note">
          <strong>{isEn ? 'Facilitator Mode active:' : 'Mode Fasilitator aktif:'}</strong>{' '}
          {isEn
            ? 'Text is enlarged and quiz answers stay hidden until tapped.'
            : 'Teks diperbesar dan jawaban kuis disembunyikan sampai diketuk.'}{' '}
          <button type="button" class="text-link-btn" onClick={() => window.print()}>
            {isEn ? 'Print A4 Sheet' : 'Cetak Lembar A4'}
          </button>
        </div>
      )}

      <article class="stage-card">
        {!isResultScreen && activeCard && (
          <>
            {activeCard.type === 'story' && (
              <StoryCardView
                card={activeCard}
                facilitatorMode={facilitatorMode}
                lang={lang}
                onAdvance={goNext}
              />
            )}

            {activeCard.type === 'choice_quiz' && (
              <ChoiceQuizCard
                card={activeCard}
                selectedOptionId={answers[activeCard.id]?.optionId}
                facilitatorMode={facilitatorMode}
                audioPack={moduleData.audioPack}
                audioComingSoonNote={moduleData.audioComingSoonNote}
                lang={lang}
                onSelect={(optionId, isCorrect) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [activeCard.id]: { optionId, isCorrect },
                  }))
                }
                onNext={goNext}
              />
            )}

            {activeCard.type === 'redflag_tap' && (
              <RedFlagTapCard
                card={activeCard}
                linkedQuizWasCorrect={
                  activeCard.linkedQuizCardId
                    ? answers[activeCard.linkedQuizCardId]?.isCorrect
                    : undefined
                }
                alreadySolved={Boolean(solvedRedFlags[activeCard.id])}
                facilitatorMode={facilitatorMode}
                lang={lang}
                onSolved={() =>
                  setSolvedRedFlags((prev) => ({ ...prev, [activeCard.id]: true }))
                }
                onNext={goNext}
              />
            )}

            {activeCard.type === 'word_predictor' && (
              <WordPredictorCard
                card={activeCard}
                facilitatorMode={facilitatorMode}
                lang={lang}
                onNext={goNext}
              />
            )}

            {activeCard.type === 'bias_demo' && (
              <BiasRobotCard card={activeCard} lang={lang} onNext={goNext} />
            )}

            {activeCard.type === 'prompt_sandbox' && (
              <PromptSandboxCard card={activeCard} lang={lang} onNext={goNext} />
            )}

            {activeCard.type === 'family_password_local' && (
              <FamilyPasswordCard card={activeCard} lang={lang} onNext={goNext} />
            )}

            {activeCard.glossary && activeCard.glossary.length > 0 && (
              <div class="glossary-wrap no-print">
                {activeCard.glossary.map((g) => (
                  <details key={g.term} class="glossary-item">
                    <summary class="glossary-summary">
                      {isEn ? `Term note: ${g.term}` : `Arti istilah: ${g.term}`}
                    </summary>
                    <p class="glossary-body">{g.note}</p>
                  </details>
                ))}
              </div>
            )}

            {facilitatorMode && activeCard.facilitatorNote && (
              <aside class="facilitator-note">
                <strong>{isEn ? 'Facilitator Note:' : 'Catatan Fasilitator:'}</strong>{' '}
                {activeCard.facilitatorNote}
              </aside>
            )}
          </>
        )}

        {isResultScreen && (
          <div class="card-body result-body">
            {moduleData.resultCard.mode === 'score_viral' ? (
              <>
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
              </>
            ) : (
              <>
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
                  <a href={quizHomeHref}>
                    {isEn ? 'Restart from Module 1' : 'Ulangi dari Modul 1'}
                  </a>
                </div>
              </>
            )}
          </div>
        )}
      </article>

      <div class="step-controls no-print">
        {step > 0 ? (
          <button type="button" class="btn btn-ghost" onClick={goBack}>
            {isEn ? 'Back' : 'Kembali'}
          </button>
        ) : (
          <span />
        )}
        <span class="kbd-hint">
          {isEn ? 'Use ← / → arrow keys to switch steps' : 'Tombol panah ← / → untuk pindah langkah'}
        </span>
        <button
          type="button"
          class="btn btn-ghost"
          onClick={() => {
            setStep(0);
            savedOnceRef.current = false;
          }}
        >
          {isResultScreen
            ? isEn
              ? 'Retake Module'
              : 'Ulangi Modul'
            : isEn
            ? 'Start Over'
            : 'Mulai Ulang'}
        </button>
      </div>
    </section>
  );
}
