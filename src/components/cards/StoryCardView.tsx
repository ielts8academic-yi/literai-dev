import { useState } from 'preact/hooks';
import type { StoryCard } from '../../types/curriculum';
import type { Locale } from '../../lib/i18n/ui';
import { InlineIllustration } from '../InlineIllustrations';

interface StoryCardViewProps {
  card: StoryCard;
  facilitatorMode: boolean;
  lang?: Locale;
  onAdvance: () => void;
}

export function StoryCardView({
  card,
  facilitatorMode,
  lang = 'id',
  onAdvance,
}: StoryCardViewProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [selectedNeed, setSelectedNeed] = useState<string | null>(null);
  const [compareTab, setCompareTab] = useState<'vague' | 'clear'>('vague');
  const isEn = lang === 'en';

  const toggleCheck = (idx: number) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const activeNeed = card.needOptions?.find((n) => n.id === selectedNeed);

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="card-text">{card.body}</p>

      {card.svgAssetId && <InlineIllustration assetId={card.svgAssetId} lang={lang} />}

      {card.variant === 'checklist' && card.checklist && (
        <ul class="checklist" aria-label={isEn ? '3C rules checklist' : 'Daftar aturan 3C'}>
          {card.checklist.map((item, idx) => {
            const isChecked = Boolean(checked[idx]);
            return (
              <li key={item.title}>
                <button
                  type="button"
                  class={`checklist-item ${isChecked ? 'is-checked' : ''}`}
                  aria-pressed={isChecked}
                  onClick={() => toggleCheck(idx)}
                >
                  <span class="check-box" aria-hidden="true">
                    {isChecked ? '✓' : idx + 1}
                  </span>
                  <span class="check-content">
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {card.variant === 'need_picker' && card.needOptions && (
        <div class="need-grid">
          {card.needOptions.map((opt) => {
            const selected = selectedNeed === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                class={`need-card ${selected ? 'is-selected' : ''}`}
                aria-pressed={selected}
                onClick={() => setSelectedNeed(opt.id)}
              >
                <span class="need-icon" aria-hidden="true">
                  <NeedSvg icon={opt.icon} />
                </span>
                <span class="need-text">
                  <strong>{opt.label}</strong>
                  <span>{opt.desc}</span>
                </span>
              </button>
            );
          })}
          {activeNeed && (
            <div class="feedback-box is-ok" role="status">
              <strong>{isEn ? 'Quick tip:' : 'Tips cepat:'}</strong> {activeNeed.tip}
            </div>
          )}
        </div>
      )}

      {card.variant === 'comparison' && card.comparison && (
        <div class="compare-wrap">
          <div class="tab-bar" role="tablist" aria-label={isEn ? 'AI prompt comparison' : 'Perbandingan perintah AI'}>
            <button
              type="button"
              role="tab"
              aria-selected={compareTab === 'vague'}
              class={`tab-btn ${compareTab === 'vague' ? 'is-active' : ''}`}
              onClick={() => setCompareTab('vague')}
            >
              {card.comparison.vagueTitle}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={compareTab === 'clear'}
              class={`tab-btn ${compareTab === 'clear' ? 'is-active' : ''}`}
              onClick={() => setCompareTab('clear')}
            >
              {card.comparison.clearTitle}
            </button>
          </div>

          <div class="compare-panels">
            <div
              class={`compare-panel ${compareTab === 'vague' ? '' : 'is-tab-hidden'}`}
              role="tabpanel"
            >
              <p class="compare-col-title">{card.comparison.vagueTitle}</p>
              <div class="mini-block">
                <span class="mini-label">{isEn ? 'Prompt' : 'Perintah'}</span>
                <p>{card.comparison.vaguePrompt}</p>
              </div>
              <div class="mini-block is-result">
                <span class="mini-label">{isEn ? 'AI Output' : 'Hasil AI'}</span>
                <p>{card.comparison.vagueOutput}</p>
              </div>
              <p class="compare-note is-warn">{card.comparison.vagueCritique}</p>
            </div>

            <div
              class={`compare-panel ${compareTab === 'clear' ? '' : 'is-tab-hidden'}`}
              role="tabpanel"
            >
              <p class="compare-col-title is-good">{card.comparison.clearTitle}</p>
              <p class="formula-pill">{card.comparison.clearFormula}</p>
              <div class="mini-block">
                <span class="mini-label">{isEn ? 'Prompt' : 'Perintah'}</span>
                <p>{card.comparison.clearPrompt}</p>
              </div>
              <div class="mini-block is-result is-good">
                <span class="mini-label">{isEn ? 'AI Output' : 'Hasil AI'}</span>
                <p>{card.comparison.clearOutput}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {facilitatorMode && card.variant === 'checklist' && card.checklist && (
        <p class="print-only-tip">
          {isEn
            ? 'Ask participants to share one real-life example for each rule.'
            : 'Ajak peserta menyebutkan contoh nyata untuk tiap aturan.'}
        </p>
      )}

      {card.nextModuleHref ? (
        <a href={card.nextModuleHref} class="btn btn-primary btn-block cta-spaced">
          {card.nextModuleLabel ?? card.ctaLabel}
        </a>
      ) : (
        <button type="button" class="btn btn-primary btn-block cta-spaced" onClick={onAdvance}>
          {card.ctaLabel}
        </button>
      )}
    </div>
  );
}

function NeedSvg({ icon }: { icon: 'warung' | 'belajar' | 'surat' }) {
  if (icon === 'warung') {
    return (
      <svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 11h20l-1.5-6h-17L4 11Z" />
        <path d="M6 11v12h16V11" />
        <path d="M11 23v-7h6v7" />
      </svg>
    );
  }
  if (icon === 'belajar') {
    return (
      <svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 7c3.5-1 7-.5 10 1.5C17 6.5 20.5 6 24 7v14c-3.5-1-7-.5-10 1.5-3-2-6.5-2.5-10-1.5V7Z" />
        <path d="M14 8.5V22.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="4" y="6" width="20" height="16" rx="2" />
      <path d="M4 8l10 7 10-7" />
    </svg>
  );
}
