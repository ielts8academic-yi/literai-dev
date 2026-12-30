import { useState } from 'preact/hooks';
import type { BiasDemoCard } from '../../types/curriculum';
import type { Locale } from '../../lib/i18n/ui';

interface BiasRobotCardProps {
  card: BiasDemoCard;
  lang?: Locale;
  onNext: () => void;
}

export function BiasRobotCard({ card, lang = 'id', onNext }: BiasRobotCardProps) {
  const [tested, setTested] = useState(false);
  const [fixed, setFixed] = useState(false);
  const isEn = lang === 'en';

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="card-text">{card.prompt}</p>

      <div class="robot-tray">
        <div class="tray-label">
          {isEn ? 'Training examples shown to the robot:' : 'Contoh yang dilihat robot:'}
        </div>
        <div class="training-pills">
          {card.trainingItems.map((item) => (
            <span key={item} class="train-pill">
              {item}
            </span>
          ))}
          {fixed && (
            <span class="train-pill is-local-added">+ {card.fixedTrainingItem}</span>
          )}
        </div>
      </div>

      <div class="robot-stage" role="status" aria-live="polite">
        <svg viewBox="0 0 280 94" width="280" height="94" class="robot-svg" aria-hidden="true">
          <g transform="translate(46, 48)">
            <ellipse cx="0" cy="4" rx="22" ry="26" fill={fixed ? '#6E3F0A' : '#7D4A07'} />
            <path d="M-12 -6 L0 -14 L12 -6 L0 2 Z" fill="none" stroke="#F0C475" stroke-width="1.3" opacity="0.8" />
            <path d="M-14 8 L0 0 L14 8 L0 16 Z" fill="none" stroke="#F0C475" stroke-width="1.3" opacity="0.8" />
            <path d="M0 -22 L4 -30" stroke="#4F2D06" stroke-width="3" stroke-linecap="round" />
            <text x="0" y="42" text-anchor="middle" fill="#191815" font-size="10.5" font-weight="700" font-family="system-ui, sans-serif">
              Salak
            </text>
          </g>

          <line x1="82" y1="48" x2="112" y2="48" stroke="#191815" stroke-width="2.2" />
          <polygon points="108,42 119,48 108,54" fill="#191815" />

          <g transform="translate(124, 16)">
            <rect x="0" y="6" width="58" height="52" rx="7" fill={fixed ? '#0F5A46' : '#191815'} />
            <line x1="29" y1="0" x2="29" y2="6" stroke="#191815" stroke-width="3" />
            <circle cx="29" cy="0" r="3.5" fill={fixed ? '#0E603D' : '#D49A3A'} />
            <circle cx="19" cy="26" r="5" fill="#FAF7F0" />
            <circle cx="39" cy="26" r="5" fill="#FAF7F0" />
            <rect x="16" y="40" width="26" height="6" rx="3" fill={fixed ? '#E9F6EE' : tested ? '#FDEEEB' : '#DDD6C7'} />
          </g>

          <rect
            x="194"
            y="24"
            width="80"
            height="48"
            rx="6"
            fill={fixed ? '#E9F6EE' : tested ? '#FDEEEB' : '#FFFFFF'}
            stroke={fixed ? '#0E603D' : tested ? '#A8341D' : '#8A8275'}
            stroke-width="2"
          />
          <text
            x="234"
            y="45"
            text-anchor="middle"
            fill={fixed ? '#0E603D' : tested ? '#A8341D' : '#635D53'}
            font-size="9.5"
            font-weight="700"
            font-family="system-ui, sans-serif"
          >
            {fixed ? 'Salak!' : tested ? (isEn ? 'Rock?!' : 'Batu?!') : isEn ? 'Ready' : 'Siap uji'}
          </text>
          <text
            x="234"
            y="60"
            text-anchor="middle"
            fill={fixed ? '#0E603D' : tested ? '#A8341D' : '#635D53'}
            font-size="8.5"
            font-family="system-ui, sans-serif"
          >
            {fixed
              ? isEn
                ? 'Local Fruit'
                : 'Buah Lokal'
              : tested
              ? isEn
                ? 'Not a fruit'
                : 'Bukan buah'
              : isEn
              ? 'Tap button'
              : 'Ketuk tombol'}
          </text>
        </svg>

        <p class="robot-caption">
          {fixed
            ? isEn
              ? `Updated result: "${card.fixedPrediction}"`
              : `Hasil baru: "${card.fixedPrediction}"`
            : tested
            ? isEn
              ? `A farmer brings ${card.testItem}. Robot guesses: "${card.wrongPrediction}"`
              : `Petani membawa ${card.testItem}. Robot menebak: "${card.wrongPrediction}"`
            : isEn
            ? `Test the robot with local produce: ${card.testItem}`
            : `Uji robot dengan buah petani: ${card.testItem}`}
        </p>
      </div>

      {!tested && (
        <button
          type="button"
          class="btn btn-primary btn-block cta-spaced"
          onClick={() => setTested(true)}
        >
          {isEn ? 'Test Robot with Salak' : 'Uji Robot dengan Salak'}
        </button>
      )}

      {tested && !fixed && (
        <button
          type="button"
          class="btn btn-primary btn-block cta-spaced"
          onClick={() => setFixed(true)}
        >
          {card.fixButtonLabel}
        </button>
      )}

      {fixed && (
        <>
          <div class="feedback-box is-ok">{card.takeaway}</div>
          <button type="button" class="btn btn-primary btn-block cta-spaced" onClick={onNext}>
            {isEn ? 'Next: The 3C Rule' : 'Lanjut: Aturan 3C'}
          </button>
        </>
      )}
    </div>
  );
}
