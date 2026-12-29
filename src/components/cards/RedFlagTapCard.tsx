import { useState } from 'preact/hooks';
import type { RedFlagTapCard as RedFlagTapCardType } from '../../types/curriculum';

interface RedFlagTapCardProps {
  card: RedFlagTapCardType;
  linkedQuizWasCorrect?: boolean;
  alreadySolved?: boolean;
  facilitatorMode: boolean;
  onSolved: () => void;
  onNext: () => void;
}

export function RedFlagTapCard({
  card,
  linkedQuizWasCorrect,
  alreadySolved = false,
  facilitatorMode,
  onSolved,
  onNext,
}: RedFlagTapCardProps) {
  const [tapped, setTapped] = useState<Record<number, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);

  const redFlagIndices = card.messageSegments
    .map((s, idx) => (s.isRedFlag ? idx : -1))
    .filter((i) => i >= 0);

  const foundCount = redFlagIndices.filter((i) => tapped[i] || revealAll || alreadySolved).length;
  const solved = foundCount >= card.requiredTaps;

  function handleTap(idx: number, isRedFlag: boolean) {
    if (!isRedFlag) return;
    const next = { ...tapped, [idx]: true };
    setTapped(next);
    const count = redFlagIndices.filter((i) => next[i]).length;
    if (count >= card.requiredTaps && !alreadySolved) {
      onSolved();
    }
  }

  return (
    <div class="card-body">
      {linkedQuizWasCorrect !== undefined && (
        <div
          class={`feedback-box ${linkedQuizWasCorrect ? 'is-ok' : 'is-alert'}`}
          role="status"
        >
          {linkedQuizWasCorrect ? card.feedbackIfRight : card.feedbackIfWrong}
        </div>
      )}

      <h2 class="card-heading">{card.instruction}</h2>
      <p class="tap-counter">
        Ditemukan: <strong>{foundCount}</strong> dari {card.requiredTaps} tanda bahaya
      </p>

      <div class="wa-bubble wa-bubble-tap">
        <p class="wa-tap-flow">
          {card.messageSegments.map((seg, idx) => {
            if (!seg.isRedFlag) {
              return <span key={idx}>{seg.text}</span>;
            }
            const isFound = Boolean(tapped[idx] || revealAll || alreadySolved);
            return (
              <button
                key={idx}
                type="button"
                class={`redflag-chip ${isFound ? 'is-found' : ''}`}
                aria-pressed={isFound}
                onClick={() => handleTap(idx, true)}
              >
                {seg.text}
              </button>
            );
          })}
        </p>
      </div>

      {foundCount > 0 && (
        <ul class="flag-reasons" aria-live="polite">
          {card.messageSegments.map((seg, idx) => {
            if (!seg.isRedFlag || !(tapped[idx] || revealAll || alreadySolved)) return null;
            return (
              <li key={idx} class="flag-reason-item">
                <strong>
                  &ldquo;{seg.text}&rdquo; — {seg.flagLabel}:
                </strong>{' '}
                {seg.reason}
              </li>
            );
          })}
        </ul>
      )}

      {facilitatorMode && !solved && (
        <button
          type="button"
          class="btn btn-outline btn-block cta-spaced"
          onClick={() => {
            setRevealAll(true);
            if (!alreadySolved) onSolved();
          }}
        >
          Tampilkan Semua Tanda Bahaya
        </button>
      )}

      {solved && (
        <button type="button" class="btn btn-primary btn-block cta-spaced" onClick={onNext}>
          Lanjut Kasus 2
        </button>
      )}
    </div>
  );
}
