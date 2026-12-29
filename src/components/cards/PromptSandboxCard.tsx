import { useState } from 'preact/hooks';
import type { PromptSandboxCard as PromptSandboxCardType } from '../../types/curriculum';

interface PromptSandboxCardProps {
  card: PromptSandboxCardType;
  onNext: () => void;
}

export function PromptSandboxCard({ card, onNext }: PromptSandboxCardProps) {
  const [pIdx, setPIdx] = useState(0);
  const [aIdx, setAIdx] = useState(0);
  const [tIdx, setTIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const key = `${pIdx}-${aIdx}-${tIdx}`;
  const entry = card.precomputedOutputs[key] ?? {
    promptText: '',
    resultText: '',
  };

  async function handleCopy() {
    const text = entry.promptText;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div class="card-body">
      <h2 class="card-heading">{card.headline}</h2>
      <p class="card-text">{card.instruction}</p>
      <p class="formula-pill">{card.formulaHint}</p>

      <div class="sandbox-layout">
        <div class="sandbox-controls">
          <div class="sandbox-row">
            <span class="sandbox-label">{card.rows.productLabel}</span>
            <div class="sandbox-chips">
              {card.rows.product.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  class={`matrix-chip ${pIdx === i ? 'is-active' : ''}`}
                  aria-pressed={pIdx === i}
                  onClick={() => {
                    setPIdx(i);
                    setCopied(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div class="sandbox-row">
            <span class="sandbox-label">{card.rows.audienceLabel}</span>
            <div class="sandbox-chips">
              {card.rows.audience.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  class={`matrix-chip ${aIdx === i ? 'is-active' : ''}`}
                  aria-pressed={aIdx === i}
                  onClick={() => {
                    setAIdx(i);
                    setCopied(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div class="sandbox-row">
            <span class="sandbox-label">{card.rows.toneLabel}</span>
            <div class="sandbox-chips">
              {card.rows.tone.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  class={`matrix-chip ${tIdx === i ? 'is-active' : ''}`}
                  aria-pressed={tIdx === i}
                  onClick={() => {
                    setTIdx(i);
                    setCopied(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div class="sandbox-output" role="region" aria-live="polite" aria-label="Hasil latihan offline">
          <div class="mini-block">
            <span class="mini-label">Perintah siap salin (0 KB internet)</span>
            <p>{entry.promptText}</p>
          </div>
          <div class="mini-block is-result is-good">
            <span class="mini-label">Contoh balasan AI</span>
            <p>{entry.resultText}</p>
          </div>
        </div>
      </div>

      <div class="btn-stack cta-spaced">
        <button type="button" class="btn btn-outline btn-block" onClick={handleCopy}>
          {copied ? 'Perintah Disalin' : 'Salin Contoh Perintah'}
        </button>
        <button type="button" class="btn btn-primary btn-block" onClick={onNext}>
          Lanjut: Etika Belajar &amp; Sekolah
        </button>
      </div>
    </div>
  );
}
