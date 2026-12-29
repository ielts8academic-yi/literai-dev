// Client-side HTML5 Canvas generator producing a < 80 KB shareable WhatsApp badge.
// Runs 100% locally — optional nickname never leaves the device.

export interface BadgeOptions {
  nickname: string;
  headlineText: string;
  scoreText: string;
}

export async function generateBadgeBlob({
  nickname,
  headlineText,
  scoreText,
}: BadgeOptions): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Perangkat tidak mendukung pembuatan gambar sertifikat.');
  }

  // Clean paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 720, 900);

  // Outer civic frame
  ctx.strokeStyle = '#1B365D';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 672, 852);

  // Navy header block
  ctx.fillStyle = '#1B365D';
  ctx.fillRect(24, 24, 672, 240);

  // Teal accent rule
  ctx.fillStyle = '#0D7377';
  ctx.fillRect(24, 264, 672, 16);

  // Header text
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('BUKTI BELAJAR MANDIRI', 64, 96);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
  ctx.fillText('SERTIFIKAT', 64, 158);
  ctx.fillText('WARGA MELEK AI', 64, 214);

  // Seal circle with checkmark (pure vector, zero emoji dependency)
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

  // Recipient block
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475467';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('Diberikan kepada', 360, 514);

  const safeName = (nickname.trim() || 'Warga Siaga AI').slice(0, 28);
  ctx.fillStyle = '#101828';
  ctx.font = 'bold 48px system-ui, -apple-system, sans-serif';
  ctx.fillText(safeName, 360, 578);

  // Divider
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 610);
  ctx.lineTo(600, 610);
  ctx.stroke();

  // Achievement
  ctx.fillStyle = '#0D7377';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(headlineText, 360, 672);

  ctx.fillStyle = '#1B365D';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(scoreText, 360, 722);

  // Date
  const dateStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  ctx.fillStyle = '#475467';
  ctx.font = '500 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(dateStr, 360, 772);

  // Footer link for organic WA viral loop
  ctx.fillStyle = '#1B365D';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('literaid.pages.dev', 360, 836);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Gagal membuat file gambar.'));
        }
      },
      'image/jpeg',
      0.8
    );
  });
}
