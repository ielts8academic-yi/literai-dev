import { useState } from 'preact/hooks';
import type { BiasDemoCard } from '../../types/curriculum';

interface BiasRobotCardProps {
  card: BiasDemoCard;
  onNext: () => void;
}

export function BiasRobotCard({ card, onNext }: BiasRobotCardProps) {
  const [tested, setTested] = useState(false);
  const [fixed, setFixed] = useState(false);

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="card-text">{card.prompt}</p>

      <div class="robot-tray">
        <div class="tray-label">Contoh yang dilihat robot:</div>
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
          {/* Salak stylized fruit on left */}
          <g transform="translate(46, 48)">
            <ellipse cx="0" cy="4" rx="22" ry="26" fill={fixed ? '#78350F' : '#92400E'} />
            <path d="M-12 -6 L0 -14 L12 -6 L0 2 Z" fill="none" stroke="#FDE68A" stroke-width="1.3" opacity="0.7" />
            <path d="M-14 8 L0 0 L14 8 L0 16 Z" fill="none" stroke="#FDE68A" stroke-width="1.3" opacity="0.7" />
            <path d="M0 -22 L4 -30" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
            <text x="0" y="42" text-anchor="middle" fill="#101828" font-size="10.5" font-weight="700" font-family="system-ui, sans-serif">
              Salak
            </text>
          </g>

          {/* Arrow */}
          <line x1="82" y1="48" x2="112" y2="48" stroke="#1B365D" stroke-width="2.5" />
          <polygon points="108,42 119,48 108,54" fill="#1B365D" />

          {/* Robot face */}
          <g transform="translate(124, 16)">
            <rect x="0" y="6" width="58" height="52" rx="10" fill={fixed ? '#0D7377' : '#1B365D'} />
            <line x1="29" y1="0" x2="29" y2="6" stroke="#1B365D" stroke-width="3" />
            <circle cx="29" cy="0" r="3.5" fill={fixed ? '#10B981' : '#F59E0B'} />
            <circle cx="19" cy="26" r="5" fill="#FFFFFF" />
            <circle cx="39" cy="26" r="5" fill="#FFFFFF" />
            <rect x="16" y="40" width="26" height="6" rx="3" fill={fixed ? '#ECFDF3' : tested ? '#FEF3F2' : '#CBD5E1'} />
          </g>

          {/* Output badge */}
          <rect
            x="194"
            y="24"
            width="80"
            height="48"
            rx="8"
            fill={fixed ? '#ECFDF3' : tested ? '#FEF3F2' : '#FFFFFF'}
            stroke={fixed ? '#067647' : tested ? '#B42318' : '#94A3B8'}
            stroke-width="2"
          />
          <text
            x="234"
            y="45"
            text-anchor="middle"
            fill={fixed ? '#067647' : tested ? '#B42318' : '#475467'}
            font-size="9.5"
            font-weight="700"
            font-family="system-ui, sans-serif"
          >
            {fixed ? 'Salak!' : tested ? 'Batu?!' : 'Siap uji'}
          </text>
          <text
            x="234"
            y="60"
            text-anchor="middle"
            fill={fixed ? '#067647' : tested ? '#B42318' : '#64748B'}
            font-size="8.5"
            font-family="system-ui, sans-serif"
          >
            {fixed ? 'Buah Lokal' : tested ? 'Bukan buah' : 'Ketuk tombol'}
          </text>
        </svg>

        <p class="robot-caption">
          {fixed
            ? `Hasil baru: "${card.fixedPrediction}"`
            : tested
            ? `Petani membawa ${card.testItem}. Robot menebak: "${card.wrongPrediction}"`
            : `Uji robot dengan buah petani: ${card.testItem}`}
        </p>
      </div>

      {!tested && (
        <button
          type="button"
          class="btn btn-primary btn-block cta-spaced"
          onClick={() => setTested(true)}
        >
          Uji Robot dengan Salak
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
            Lanjut: Aturan 3C
          </button>
        </>
      )}
    </div>
  );
}
