// Generates crisp, zero-dependency, printer-friendly B&W A4 PDFs (PDF 1.4, Type1 Helvetica)
// from src/content/modules/*.json into public/printable/*.pdf.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MODULES_DIR = path.join(ROOT, 'src', 'content', 'modules');
const OUT_DIR = path.join(ROOT, 'public', 'printable');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Normalize non-ASCII punctuation to WinAnsi/ASCII-safe text for Type1 Helvetica
function pdfText(str) {
  return String(str ?? '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/•/g, '-')
    .replace(/→/g, '->')
    .replace(/✓/g, '[v]')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text, maxChars = 78) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = line ? `${line} ${w}` : w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

class SimplePdf {
  constructor() {
    this.pages = [];
    this.w = 595.28; // A4 width pt
    this.h = 841.89; // A4 height pt
  }

  newPage() {
    const cmds = [];
    this.pages.push(cmds);
    return {
      cmds,
      y: this.h - 48,
      addRule(thickness = 0.8) {
        this.cmds.push(`${thickness} w 42 ${this.y.toFixed(1)} m 553 ${this.y.toFixed(1)} l S`);
        this.y -= 12;
      },
      addDashedLine() {
        this.cmds.push(`[4 3] 0 d 0.6 w 42 ${this.y.toFixed(1)} m 553 ${this.y.toFixed(1)} l S [] 0 d`);
        this.y -= 18;
      },
      addText(text, { size = 10.5, bold = false, x = 42, maxChars = 82, gap = 4 } = {}) {
        const font = bold ? 'F2' : 'F1';
        const lines = wrapLines(text, maxChars);
        for (const ln of lines) {
          if (this.y < 54) break;
          this.cmds.push(`BT /${font} ${size} Tf ${x} ${this.y.toFixed(1)} Td (${pdfText(ln)}) Tj ET`);
          this.y -= size + gap;
        }
      },
      addBoxStart(height) {
        const yBottom = Math.max(46, this.y - height);
        this.cmds.push(`0.8 w 42 ${yBottom.toFixed(1)} 511 ${(this.y - yBottom).toFixed(1)} re S`);
        this.y -= 16;
      },
      space(pt = 10) {
        this.y -= pt;
      },
    };
  }

  build() {
    const objects = [];
    const addObj = (body) => {
      objects.push(body);
      return objects.length;
    };

    const f1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const f2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    const pageIds = [];
    const pagesPlaceholderIdx = objects.length;
    objects.push(''); // placeholder for /Pages

    for (const cmds of this.pages) {
      const stream = cmds.join('\n');
      const contentId = addObj(
        `<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`
      );
      const pageId = addObj(
        `<< /Type /Page /Parent ${pagesPlaceholderIdx + 1} 0 R /MediaBox [0 0 595.28 841.89] ` +
          `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(`${pageId} 0 R`);
    }

    objects[pagesPlaceholderIdx] = `<< /Type /Pages /Kids [${pageIds.join(' ')}] /Count ${pageIds.length} >>`;
    const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesPlaceholderIdx + 1} 0 R >>`);

    let out = '%PDF-1.4\n';
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(Buffer.byteLength(out, 'utf8'));
      out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    }
    const xrefPos = Buffer.byteLength(out, 'utf8');
    out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    return Buffer.from(out, 'utf8');
  }
}

const files = [
  'modul-1-anti-tipu.json',
  'modul-2-cara-kerja-ai.json',
  'modul-3-usaha-belajar.json',
];

for (const file of files) {
  const mod = JSON.parse(fs.readFileSync(path.join(MODULES_DIR, file), 'utf8'));
  const pdf = new SimplePdf();

  // Page 1: Printable Participant Activity Worksheet (answers hidden)
  const p1 = pdf.newPage();
  p1.addText('WARGA MELEK AI  -  LEMBAR AKTIVITAS TANPA SINYAL (A4)', { size: 10, bold: true });
  p1.addText(`${mod.trackLabel}: ${mod.title}`, { size: 16, bold: true, maxChars: 54, gap: 6 });
  p1.addText(`Sumber gratis: https://literaid.pages.dev  |  Estimasi diskusi kelompok: ${mod.estimatedMinutes + 10} menit`, {
    size: 9.5,
  });
  p1.addRule(1.2);
  p1.addText('Nama / Kelompok (opsional): ________________________   Tanggal: ______________', {
    size: 10,
  });
  p1.space(6);

  mod.cards.forEach((card, idx) => {
    p1.addText(`Aktivitas ${idx + 1}: ${card.headline || card.instruction || 'Latihan'}`, {
      size: 11.5,
      bold: true,
      maxChars: 72,
    });
    if (card.type === 'choice_quiz') {
      if (card.scenarioBubble) {
        p1.addText(`Pesan contoh: "${card.scenarioBubble}"`, { size: 10, x: 52, maxChars: 76 });
      }
      p1.addText(card.prompt, { size: 10, bold: true, x: 52, maxChars: 76 });
      for (const opt of card.options) {
        p1.addText(`[  ] ${opt.label}`, { size: 10, x: 60, maxChars: 72 });
      }
    } else if (card.type === 'redflag_tap') {
      const fullText = card.messageSegments.map((s) => s.text).join('');
      p1.addText(`Lingkari ${card.requiredTaps} tanda bahaya pada pesan berikut:`, { size: 10, x: 52 });
      p1.addText(`"${fullText}"`, { size: 10, x: 52, maxChars: 76 });
      p1.space(4);
      p1.addDashedLine();
    } else if (card.type === 'family_password_local') {
      p1.addText(card.body, { size: 10, x: 52, maxChars: 76 });
      p1.addText('Tulis pertanyaan rahasia keluarga di rumah (jangan diunggah ke internet):', {
        size: 9.5,
        x: 52,
      });
      p1.space(6);
      p1.addDashedLine();
      p1.addDashedLine();
      p1.addText(card.reminderText, { size: 9.5, x: 52, maxChars: 76 });
    } else if (card.type === 'story') {
      p1.addText(card.body, { size: 10, x: 52, maxChars: 76 });
      if (card.checklist) {
        for (const item of card.checklist) {
          p1.addText(`[  ] ${item.title}: ${item.desc}`, { size: 10, x: 60, maxChars: 72 });
        }
      }
      if (card.needOptions) {
        for (const opt of card.needOptions) {
          p1.addText(`[  ] ${opt.label} - ${opt.desc}`, { size: 10, x: 60, maxChars: 72 });
        }
      }
      if (card.comparison) {
        p1.addText(`Contoh Samar: "${card.comparison.vaguePrompt}"`, { size: 9.5, x: 56, maxChars: 74 });
        p1.addText(`Rumus Jelas (${card.comparison.clearFormula}): "${card.comparison.clearPrompt}"`, {
          size: 9.5,
          x: 56,
          maxChars: 74,
        });
      }
    } else if (card.type === 'word_predictor') {
      for (const r of card.rounds) {
        p1.addText(`${r.label}: "${r.promptPrefix}"`, { size: 10, x: 52, maxChars: 74 });
        p1.addText(`Pilihan: ${r.chips.map((c) => `[ ] ${c.label}`).join('   ')}`, {
          size: 9.5,
          x: 60,
          maxChars: 72,
        });
      }
    } else if (card.type === 'bias_demo') {
      p1.addText(card.prompt, { size: 10, x: 52, maxChars: 76 });
      p1.addText(`Saat diuji dengan "${card.testItem}", menurutmu kenapa robot salah menebak?`, {
        size: 10,
        x: 52,
        maxChars: 76,
      });
      p1.space(4);
      p1.addDashedLine();
    } else if (card.type === 'prompt_sandbox') {
      p1.addText(`Rumus: ${card.formulaHint}`, { size: 10, bold: true, x: 52 });
      p1.addText(`1. Jualan: ${card.rows.product.join(' / ')}`, { size: 9.5, x: 56 });
      p1.addText(`2. Pembeli: ${card.rows.audience.join(' / ')}`, { size: 9.5, x: 56 });
      p1.addText(`3. Gaya: ${card.rows.tone.join(' / ')}`, { size: 9.5, x: 56 });
      p1.addText('Tulis 1 contoh perintah lengkap:', { size: 9.5, x: 56 });
      p1.space(4);
      p1.addDashedLine();
      p1.addDashedLine();
    }
    p1.space(8);
  });

  // Page 2: Facilitator Answer Key & Discussion Guide
  const p2 = pdf.newPage();
  p2.addText('KUNCI JAWABAN & PANDUAN FASILITATOR (JANGAN DIBAGIKAN SEBELUM DISKUSI)', {
    size: 10,
    bold: true,
    maxChars: 74,
  });
  p2.addText(`${mod.trackLabel}: ${mod.title}`, { size: 14, bold: true, maxChars: 58 });
  p2.addRule(1.2);

  mod.cards.forEach((card, idx) => {
    p2.addText(`Aktivitas ${idx + 1}: ${card.headline || card.instruction || card.type}`, {
      size: 11,
      bold: true,
      maxChars: 74,
    });
    if (card.type === 'choice_quiz') {
      const right = card.options.find((o) => o.isCorrect);
      if (right) {
        p2.addText(`Jawaban aman: ${right.label}`, { size: 10, bold: true, x: 52, maxChars: 76 });
        p2.addText(right.feedback, { size: 9.5, x: 52, maxChars: 76 });
      }
    } else if (card.type === 'redflag_tap') {
      const flags = card.messageSegments.filter((s) => s.isRedFlag);
      for (const f of flags) {
        p2.addText(`- "${f.text}" (${f.flagLabel}): ${f.reason}`, { size: 9.5, x: 52, maxChars: 76 });
      }
    } else if (card.type === 'word_predictor') {
      for (const r of card.rounds) {
        const best = r.chips.find((c) => c.isBest);
        p2.addText(`- ${r.label} -> ${best?.label ?? ''}: ${r.explanation}`, {
          size: 9.5,
          x: 52,
          maxChars: 76,
        });
      }
    } else if (card.type === 'bias_demo') {
      p2.addText(`Salah: "${card.wrongPrediction}" -> Benar setelah contoh lokal: "${card.fixedPrediction}".`, {
        size: 9.5,
        x: 52,
        maxChars: 76,
      });
      p2.addText(card.takeaway, { size: 9.5, x: 52, maxChars: 76 });
    } else if (card.type === 'prompt_sandbox') {
      const sample = card.precomputedOutputs['0-0-0'];
      if (sample) {
        p2.addText(`Contoh perintah: "${sample.promptText}"`, { size: 9.5, x: 52, maxChars: 76 });
        p2.addText(`Contoh hasil: "${sample.resultText}"`, { size: 9.5, x: 52, maxChars: 76 });
      }
    }
    if (card.facilitatorNote) {
      p2.addText(`Pertanyaan diskusi: ${card.facilitatorNote}`, {
        size: 9.5,
        bold: true,
        x: 52,
        maxChars: 76,
      });
    }
    p2.space(10);
  });

  p2.addRule(0.6);
  p2.addText(
    'Seluruh materi ini gratis, bebas iklan, tanpa pengumpulan data pribadi (selaras PP TUNAS), dan boleh difotokopi bebas untuk kegiatan sekolah, KKN, TBM, dan Karang Taruna. Versi interaktif offline: https://literaid.pages.dev',
    { size: 8.8, maxChars: 88 }
  );

  const outName = path.basename(mod.printablePdfUrl);
  fs.writeFileSync(path.join(OUT_DIR, outName), pdf.build());
  console.log(`Generated public/printable/${outName}`);
}
