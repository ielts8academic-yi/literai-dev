import { useState } from 'preact/hooks';
import type { FamilyPasswordCard as FamilyPasswordCardType } from '../../types/curriculum';
import type { Locale } from '../../lib/i18n/ui';

interface FamilyPasswordCardProps {
  card: FamilyPasswordCardType;
  lang?: Locale;
  onNext: () => void;
}

export function FamilyPasswordCard({ card, lang = 'id', onNext }: FamilyPasswordCardProps) {
  const [question, setQuestion] = useState(card.suggestions[0] ?? '');
  const [answer, setAnswer] = useState('');
  const isEn = lang === 'en';

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="card-text">{card.body}</p>

      <div
        class="suggestion-list"
        role="group"
        aria-label={isEn ? 'Sample family questions' : 'Contoh pertanyaan keluarga'}
      >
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
        {isEn ? 'Your family verification question:' : 'Pertanyaan rahasia keluargamu:'}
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
        {isEn ? 'Secret safe-word answer (optional):' : 'Kata kunci jawaban (opsional):'}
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
        <p class="reminder-tag">{isEn ? 'Local Reminder Card' : 'Kartu Pengingat Lokal'}</p>
        <p class="reminder-q">
          {question.trim() ||
            (isEn ? 'Select or type your family question.' : 'Pilih atau tulis pertanyaan keluargamu.')}
        </p>
        {answer.trim() && (
          <p class="reminder-a">
            {isEn ? 'Safe word:' : 'Kata sandi:'} <strong>{answer.trim()}</strong>
          </p>
        )}
        <p class="reminder-rule">{card.reminderText}</p>
      </div>

      <p class="privacy-note" role="note">
        {card.privacyNote}
      </p>

      <button type="button" class="btn btn-primary btn-block cta-spaced" onClick={onNext}>
        {isEn ? 'View Score & Save Offline' : 'Lihat Skor & Simpan'}
      </button>
    </div>
  );
}
