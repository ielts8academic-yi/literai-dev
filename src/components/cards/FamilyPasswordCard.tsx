import { useState } from 'preact/hooks';
import type { FamilyPasswordCard as FamilyPasswordCardType } from '../../types/curriculum';

interface FamilyPasswordCardProps {
  card: FamilyPasswordCardType;
  onNext: () => void;
}

export function FamilyPasswordCard({ card, onNext }: FamilyPasswordCardProps) {
  const [question, setQuestion] = useState(card.suggestions[0] ?? '');
  const [answer, setAnswer] = useState('');

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="card-text">{card.body}</p>

      <div class="suggestion-list" role="group" aria-label="Contoh pertanyaan keluarga">
        {card.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            class={`matrix-chip ${question === s ? 'is-active' : ''}`}
            aria-pressed={question === s}
            onClick={() => setQuestion(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <label class="field-label" for="fam-q">
        Pertanyaan rahasia keluargamu:
      </label>
      <input
        id="fam-q"
        type="text"
        class="text-input"
        placeholder={card.customPlaceholder}
        value={question}
        onInput={(e) => setQuestion((e.target as HTMLInputElement).value)}
      />

      <label class="field-label" for="fam-a">
        Kata kunci jawaban (opsional):
      </label>
      <input
        id="fam-a"
        type="text"
        class="text-input"
        placeholder={card.answerPlaceholder}
        value={answer}
        onInput={(e) => setAnswer((e.target as HTMLInputElement).value)}
      />

      <div class="reminder-card">
        <p class="reminder-tag">Kartu Pengingat Lokal</p>
        <p class="reminder-q">{question.trim() || 'Pilih atau tulis pertanyaan keluargamu.'}</p>
        {answer.trim() && (
          <p class="reminder-a">
            Kata sandi: <strong>{answer.trim()}</strong>
          </p>
        )}
        <p class="reminder-rule">{card.reminderText}</p>
      </div>

      <p class="privacy-note" role="note">
        {card.privacyNote}
      </p>

      <button type="button" class="btn btn-primary btn-block cta-spaced" onClick={onNext}>
        Lihat Skor &amp; Simpan
      </button>
    </div>
  );
}
