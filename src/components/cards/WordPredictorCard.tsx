import { useState } from 'preact/hooks';
import type { WordPredictorCard as WordPredictorCardType } from '../../types/curriculum';
import type { Locale } from '../../lib/i18n/ui';

interface WordPredictorCardProps {
  card: WordPredictorCardType;
  facilitatorMode: boolean;
  lang?: Locale;
  onNext: () => void;
}

export function WordPredictorCard({
  card,
  facilitatorMode,
  lang = 'id',
  onNext,
}: WordPredictorCardProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [revealInFac, setRevealInFac] = useState(false);
  const isEn = lang === 'en';

  const round = card.rounds[roundIdx];
  const isLastRound = roundIdx === card.rounds.length - 1;
  const showOutcome = pickedIdx !== null && (!facilitatorMode || revealInFac);

  function selectChip(idx: number) {
    setPickedIdx(idx);
  }

  function advanceRound() {
    if (isLastRound) {
      onNext();
      return;
    }
    setRoundIdx((r) => r + 1);
    setPickedIdx(null);
    setRevealInFac(false);
  }

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="round-tag">{round.label}</p>

      <div class="prompt-box">
        <p class="prompt-prefix">{round.promptPrefix}</p>
      </div>

      <div
        class="chip-grid"
        role="group"
        aria-label={isEn ? 'Next-word prediction choices' : 'Pilihan tebakan kata berikutnya'}
      >
        {round.chips.map((chip, idx) => {
          const isPicked = pickedIdx === idx;
          let cls = 'prob-chip';
          if (showOutcome) {
            if (chip.isBest) cls += ' is-best';
            else if (isPicked) cls += ' is-warn';
          } else if (isPicked) {
            cls += ' is-selected';
          }
          return (
            <button
              key={chip.label}
              type="button"
              class={cls}
              aria-pressed={isPicked}
              onClick={() => selectChip(idx)}
            >
              <span class="prob-top">
                <span class="prob-label">{chip.label}</span>
                {showOutcome && chip.probabilityPct !== undefined && (
                  <span class="prob-pct">{chip.probabilityPct}%</span>
                )}
              </span>
              {showOutcome && chip.probabilityPct !== undefined && (
                <span class="prob-bar-track" aria-hidden="true">
                  <span
                    class="prob-bar-fill"
                    style={{ width: `${chip.probabilityPct}%` }}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {facilitatorMode && pickedIdx !== null && !revealInFac && (
        <button
          type="button"
          class="btn btn-outline btn-block cta-spaced"
          onClick={() => setRevealInFac(true)}
        >
          {isEn ? 'Reveal Probabilities & Explanation' : 'Tampilkan Peluang & Penjelasan'}
        </button>
      )}

      {showOutcome && (
        <>
          <div
            class={`feedback-box ${round.isHallucinationTrap ? 'is-alert' : 'is-ok'}`}
            role="status"
            aria-live="polite"
          >
            {round.explanation}
          </div>
          <button
            type="button"
            class="btn btn-primary btn-block cta-spaced"
            onClick={advanceRound}
          >
            {isLastRound
              ? isEn
                ? 'Next: Train the Market Robot'
                : 'Lanjut: Latih Si Robot'
              : isEn
              ? 'Try Round 2 (Trap!)'
              : 'Coba Ronde 2 (Jebakan!)'}
          </button>
        </>
      )}
    </div>
  );
}
