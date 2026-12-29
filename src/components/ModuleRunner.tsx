import { useEffect, useRef, useState } from 'preact/hooks';
import type { LearningModule, ModuleCard } from '../types/curriculum';
import type { Locale } from '../lib/i18n/ui';
import { ModuleCardSwitch, type QuizAnswerState } from './ModuleCardSwitch';
import { ModuleResultScreen } from './ModuleResultScreen';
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
  const totalScreens = moduleData.cards.length + 1;
  const [step, setStep] = useState(0);
  const [facilitatorMode, setFacilitatorMode] = useState(false);
  const [answers, setAnswers] = useState<Record<string, QuizAnswerState>>({});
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
    if (c.type === 'choice_quiz') return sum + (answers[c.id]?.isCorrect ? 1 : 0);
    if (c.type === 'redflag_tap') return sum + (solvedRedFlags[c.id] ? 1 : 0);
    return sum;
  }, 0);

  const isResultScreen = step >= moduleData.cards.length;
  const activeCard: ModuleCard | undefined = moduleData.cards[step];
  const progressRatio = (step + 1) / totalScreens;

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
    if (dx > 0 && step > 0) goBack();
  }

  const stepLabel = isEn
    ? `Step ${step + 1} of ${totalScreens}`
    : `Langkah ${step + 1} dari ${totalScreens}`;

  return (
    <section
      class="runner"
      aria-label={moduleData.title}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <p class="sr-only" role="status" aria-live="polite">
        {stepLabel}
      </p>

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

      <div class="progress-wrap no-print" aria-label={stepLabel}>
        <div class="progress-track">
          <div
            class="progress-fill"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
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
          <ModuleCardSwitch
            card={activeCard}
            moduleData={moduleData}
            lang={lang}
            facilitatorMode={facilitatorMode}
            answers={answers}
            solvedRedFlags={solvedRedFlags}
            onSelectAnswer={(cardId, optionId, isCorrect) =>
              setAnswers((prev) => ({ ...prev, [cardId]: { optionId, isCorrect } }))
            }
            onSolveRedFlag={(cardId) =>
              setSolvedRedFlags((prev) => ({ ...prev, [cardId]: true }))
            }
            onAdvance={goNext}
          />
        )}

        {isResultScreen && (
          <ModuleResultScreen
            moduleData={moduleData}
            lang={lang}
            currentScore={currentScore}
            maxScore={maxScore}
          />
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
