import type { Locale } from '../lib/i18n/ui';

interface IllustrationProps {
  assetId: string;
  lang?: Locale;
}

export function InlineIllustration({ assetId, lang = 'id' }: IllustrationProps) {
  const isEn = lang === 'en';

  if (assetId === 'deepfake-bansos') {
    return (
      <figure class="illust-box">
        <svg
          viewBox="0 0 320 164"
          width="320"
          height="164"
          role="img"
          aria-label={
            isEn
              ? 'Illustration of a fake AI video on a phone promising Rp 5 million cash aid and asking for an OTP code'
              : 'Ilustrasi video palsu AI di HP yang menjanjikan bantuan Rp 5 juta dan meminta kode OTP'
          }
          class="illust-svg"
        >
          <rect x="0" y="0" width="320" height="164" rx="10" fill="#F7F8FA" />
          <rect x="18" y="14" width="132" height="136" rx="12" fill="#162C4E" />
          <rect x="26" y="26" width="116" height="106" rx="4" fill="#FFFFFF" />
          <rect x="26" y="26" width="116" height="18" fill="#B42318" />
          <text x="34" y="39" fill="#FFFFFF" font-size="9" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'VIRAL CLIP?' : 'SIARAN VIRAL?'}
          </text>
          <circle cx="84" cy="70" r="18" fill="#CBD5E1" />
          <path d="M58 108 C58 92, 110 92, 110 108 L110 116 L58 116 Z" fill="#64748B" />
          <rect x="64" y="64" width="40" height="3" fill="#B42318" opacity="0.65" />
          <rect x="60" y="75" width="48" height="2" fill="#0B6B6F" opacity="0.7" />
          <polygon points="122,49 136,73 108,73" fill="#F59E0B" stroke="#92400E" stroke-width="1.5" />
          <text x="122" y="69" text-anchor="middle" fill="#0F172A" font-size="13" font-weight="800" font-family="system-ui, sans-serif">
            !
          </text>
          <rect x="26" y="110" width="116" height="22" fill="#FEF3F2" />
          <text x="84" y="124" text-anchor="middle" fill="#B42318" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'FREE RP 5M AID!' : 'BANSOS RP 5 JUTA!'}
          </text>

          <rect x="164" y="22" width="142" height="72" rx="10" fill="#FFFFFF" stroke="#B42318" stroke-width="2" />
          <polygon points="164,52 153,58 164,65" fill="#B42318" />
          <text x="176" y="42" fill="#B42318" font-size="10.5" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'Cloned figure says:' : 'Suara mirip tokoh:'}
          </text>
          <text x="176" y="59" fill="#0F172A" font-size="10" font-family="system-ui, sans-serif">
            {isEn ? '"Tap this link now' : '"Klik link ini sekarang'}
          </text>
          <text x="176" y="74" fill="#0F172A" font-size="10" font-family="system-ui, sans-serif">
            {isEn ? '& send your OTP!"' : '& kirim kode OTP!"'}
          </text>

          <rect x="168" y="108" width="134" height="32" rx="6" fill="#FEF3F2" stroke="#B42318" stroke-width="1.5" stroke-dasharray="4 3" />
          <text x="235" y="128" text-anchor="middle" fill="#B42318" font-size="10.5" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'Deepfake Warning' : 'Waspada Video AI'}
          </text>
        </svg>
      </figure>
    );
  }

  if (assetId === 'word-machine') {
    return (
      <figure class="illust-box">
        <svg
          viewBox="0 0 320 132"
          width="320"
          height="132"
          role="img"
          aria-label={
            isEn
              ? 'Illustration of a next-word guessing machine predicting words from text patterns'
              : 'Ilustrasi mesin tebak kata yang menyambung kalimat dari pola bacaan'
          }
          class="illust-svg"
        >
          <rect x="0" y="0" width="320" height="132" rx="10" fill="#F7F8FA" />
          <rect x="16" y="34" width="94" height="58" rx="8" fill="#FFFFFF" stroke="#162C4E" stroke-width="2" />
          <text x="63" y="58" text-anchor="middle" fill="#162C4E" font-size="10.5" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'Prompt' : 'Kalimat'}
          </text>
          <text x="63" y="74" text-anchor="middle" fill="#475569" font-size="9.5" font-family="system-ui, sans-serif">
            {isEn ? '"Heavy rain..."' : '"Hujan deras..."'}
          </text>

          <line x1="110" y1="63" x2="128" y2="63" stroke="#0B6B6F" stroke-width="2.5" />
          <polygon points="126,57 136,63 126,69" fill="#0B6B6F" />

          <rect x="136" y="24" width="66" height="78" rx="10" fill="#162C4E" />
          <circle cx="169" cy="54" r="14" fill="#0B6B6F" />
          <text x="169" y="58" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800" font-family="system-ui, sans-serif">
            AI
          </text>
          <text x="169" y="88" text-anchor="middle" fill="#E2E8F0" font-size="9" font-family="system-ui, sans-serif">
            {isEn ? 'pattern guess' : 'tebak pola'}
          </text>

          <line x1="202" y1="63" x2="220" y2="63" stroke="#0B6B6F" stroke-width="2.5" />
          <polygon points="218,57 228,63 218,69" fill="#0B6B6F" />

          <rect x="228" y="22" width="76" height="24" rx="6" fill="#0B6B6F" />
          <text x="266" y="38" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'muddy 75%' : 'becek 75%'}
          </text>
          <rect x="228" y="52" width="76" height="24" rx="6" fill="#FFFFFF" stroke="#0B6B6F" stroke-width="1.5" />
          <text x="266" y="68" text-anchor="middle" fill="#0B6B6F" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">
            {isEn ? 'slippery 20%' : 'licin 20%'}
          </text>
          <rect x="228" y="82" width="76" height="24" rx="6" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5" />
          <text x="266" y="98" text-anchor="middle" fill="#475569" font-size="9.5" font-family="system-ui, sans-serif">
            {isEn ? 'flying 5%' : 'terbang 5%'}
          </text>
        </svg>
      </figure>
    );
  }

  return null;
}
