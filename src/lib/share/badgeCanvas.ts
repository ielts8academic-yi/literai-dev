// Client-side HTML5 Canvas generator producing a < 80 KB shareable WhatsApp badge.
// Runs 100% locally — optional nickname never leaves the device.
import type { Locale } from '../i18n/ui';

export interface BadgeOptions {
  nickname: string;
  headlineText: string;
  scoreText: string;
  lang?: Locale;
}

export async function generateBadgeBlob({
  nickname,
  headlineText,
  scoreText,
  lang = 'id',
}: BadgeOptions): Promise<Blob> {
  const isEn = lang === 'en';
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(
      isEn
        ? 'This device does not support certificate image export.'
        : 'Perangkat tidak mendukung pembuatan gambar sertifikat.'
    );
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 720, 900);

  ctx.strokeStyle = '#162C4E';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 672, 852);

  ctx.fillStyle = '#162C4E';
  ctx.fillRect(24, 24, 672, 240);

  ctx.fillStyle = '#0B6B6F';
  ctx.fillRect(24, 264, 672, 16);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(isEn ? 'SELF-PACED COMPLETION RECORD' : 'BUKTI BELAJAR MANDIRI', 64, 96);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
  ctx.fillText(isEn ? 'CERTIFICATE' : 'SERTIFIKAT', 64, 158);
  ctx.fillText('WARGA MELEK AI', 64, 214);

  ctx.fillStyle = '#ECFDF3';
  ctx.beginPath();
  ctx.arc(360, 392, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#067647';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = '#067647';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(330, 394);
  ctx.lineTo(352, 416);
  ctx.lineTo(392, 370);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(isEn ? 'Awarded to' : 'Diberikan kepada', 360, 514);

  const fallbackName = isEn ? 'AI-Ready Citizen' : 'Warga Siaga AI';
  const safeName = (nickname.trim() || fallbackName).slice(0, 28);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
  ctx.fillText(safeName, 360, 576, 580);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 610);
  ctx.lineTo(600, 610);
  ctx.stroke();

  ctx.fillStyle = '#0B6B6F';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(headlineText, 360, 668, 580);

  ctx.fillStyle = '#162C4E';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(scoreText, 360, 714, 580);

  const dateStr = new Intl.DateTimeFormat(isEn ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  ctx.fillStyle = '#475569';
  ctx.font = '500 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(dateStr, 360, 772);

  ctx.fillStyle = '#162C4E';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('literaid.pages.dev', 360, 836);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error(isEn ? 'Could not generate image file.' : 'Gagal membuat file gambar.'));
        }
      },
      'image/jpeg',
      0.8
    );
  });
}
