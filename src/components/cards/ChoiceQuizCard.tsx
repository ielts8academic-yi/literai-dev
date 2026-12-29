import { useState } from 'preact/hooks';
import type { ChoiceQuizCard as ChoiceQuizCardType } from '../../types/curriculum';
import { InlineIllustration } from '../InlineIllustrations';
import { AudioOptInPlayer } from '../AudioOptInPlayer';

interface ChoiceQuizCardProps {
  card: ChoiceQuizCardType;
  selectedOptionId?: string;
  facilitatorMode: boolean;
  audioPack?: { url: string; sizeKb: number; label?: string };
  audioComingSoonNote?: string;
  onSelect: (optionId: string, isCorrect: boolean) => void;
  onNext: () => void;
}

export function ChoiceQuizCard({
  card,
  selectedOptionId,
  facilitatorMode,
  audioPack,
  audioComingSoonNote,
  onSelect,
  onNext,
}: ChoiceQuizCardProps) {
  const [revealAnswer, setRevealAnswer] = useState(false);
  const selected = card.options.find((o) => o.id === selectedOptionId);
  const hideResult = facilitatorMode && !revealAnswer;

  return (
    <div class="card-body">
      {card.headline && <h2 class="card-heading">{card.headline}</h2>}

      {card.scenarioBubble && (
        <div class="wa-bubble" role="region" aria-label="Contoh pesan WhatsApp mencurigakan">
          <div class="wa-bubble-head">
            <span class="wa-sender">{card.scenarioSender ?? 'Pesan Masuk'}</span>
            {card.scenarioTime && <span class="wa-time">{card.scenarioTime}</span>}
          </div>
          <p class="wa-bubble-text">&ldquo;{card.scenarioBubble}&rdquo;</p>
        </div>
      )}

      {card.scenarioBubble && (
        <AudioOptInPlayer audioPack={audioPack} comingSoonNote={audioComingSoonNote} />
      )}

      {card.svgAssetId && <InlineIllustration assetId={card.svgAssetId} />}

      <p class="card-prompt">{card.prompt}</p>

      <div class="choice-list">
        {card.options.map((opt) => {
          const isChosen = selectedOptionId === opt.id;
          let stateClass = '';
          if (isChosen && !hideResult) {
            stateClass = opt.isCorrect ? 'is-correct' : 'is-wrong';
          } else if (selected && !hideResult && opt.isCorrect) {
            stateClass = 'is-correct-hint';
          }
          return (
            <button
              key={opt.id}
              type="button"
              class={`choice-btn ${stateClass}`}
              aria-pressed={isChosen}
              onClick={() => onSelect(opt.id, opt.isCorrect)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {facilitatorMode && !revealAnswer && (
        <button
          type="button"
          class="btn btn-outline btn-block cta-spaced"
          onClick={() => setRevealAnswer(true)}
        >
          Tampilkan Jawaban &amp; Pembahasan
        </button>
      )}

      {selected && !hideResult && (
        <div
          class={`feedback-box ${selected.isCorrect ? 'is-ok' : 'is-alert'}`}
          role="status"
          aria-live="polite"
        >
          <strong>{selected.isCorrect ? 'Benar!' : 'Waspada!'}</strong> {selected.feedback}
        </div>
      )}

      {(selected || (facilitatorMode && revealAnswer)) && (
        <button type="button" class="btn btn-primary btn-block cta-spaced" onClick={onNext}>
          Lanjut
        </button>
      )}
    </div>
  );
}
