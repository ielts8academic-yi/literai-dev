import type { Locale } from '../../lib/i18n/ui';

export interface CourseLesson {
  number: string;
  title: string;
  durationMin: number;
  summary: string;
  keyPoints: string[];
  takeaway: string;
}

export interface CourseDef {
  slug: string;
  index: string;
  level: Record<Locale, string>;
  totalMinutes: number;
  quizHref: Record<Locale, string>;
  quizCtaLabel: Record<Locale, string>;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  audience: Record<Locale, string>;
  lessons: Record<Locale, CourseLesson[]>;
}

export const COURSES: CourseDef[] = [
  {
    slug: 'keamanan-ai-anti-tipu',
    index: '01',
    level: { id: 'Dasar', en: 'Beginner' },
    totalMinutes: 15,
    quizHref: { id: '/quiz', en: '/en/quiz' },
    quizCtaLabel: {
      id: 'Uji Pemahaman di Kuis Modul 1',
      en: 'Practice in Module 1 Quiz',
    },
    title: {
      id: 'Keamanan Keluarga & Anti-Penipuan AI',
      en: 'Family Safety & AI Scam Defense',
    },
    summary: {
      id: 'Kenali modus kloning suara 3 detik, video bansos palsu (deepfake), dan bangun protokol Kata Sandi Keluarga sesuai semangat PP TUNAS.',
      en: 'Spot 3-second voice cloning, fake cash-aid deepfakes, and build a household Family Safe-Word protocol aligned with child digital safety standards.',
    },
    audience: {
      id: 'Orang tua, warga umum, lansia, dan pendamping keluarga',
      en: 'Parents, citizens, older adults, and family caregivers',
    },
    lessons: {
      id: [
        {
          number: 'Pelajaran 1',
          title: 'Bagaimana Penipu Meniru Suara Hanya dari 3 Detik Audio',
          durationMin: 4,
          summary:
            'OJK dan Kementerian Komdigi mencatat kloning suara dan pemalsuan wajah sebagai modus penipuan finansial berbasis AI paling berbahaya sepanjang 2025–2026. Pelaku cukup memotong beberapa detik suara dari status WhatsApp, TikTok, atau telepon singkat.',
          keyPoints: [
            'Suara yang sangat mirip keluarga tidak lagi cukup sebagai bukti identitas saat ada permintaan transfer uang.',
            'Penipu selalu menggabungkan suara tiruan dengan skenario darurat (kecelakaan, ditangkap polisi, HP jatuh) agar korban panik.',
            'Langkah wajib: tutup telepon terlebih dahulu, lalu hubungi balik ke nomor lama keluarga yang sudah tersimpan.',
          ],
          takeaway:
            'Inti: Rasa panik adalah alat utama penipu. Berhenti 60 detik dan telepon balik ke nomor lama mematahkan hampir semua skenario kloning suara.',
        },
        {
          number: 'Pelajaran 2',
          title: 'Membongkar Video Pejabat & Bansos Palsu (Deepfake)',
          durationMin: 4,
          summary:
            'Video tiruan AI dapat menempelkan wajah dan suara tokoh publik atau pejabat seolah menjanjikan bantuan langsung tunai, hadiah, atau investasi kilat.',
          keyPoints: [
            'Perhatikan tanda klasiknya: janji uang cepat, tautan pendaftaran acak lewat WA, serta permintaan foto KTP atau kode OTP.',
            'Bantuan pemerintah resmi tidak pernah meminta biaya administrasi, transfer pancingan, atau kode OTP lewat pesan berantai.',
            'Cek kebenaran informasi ke kantor desa, RT/RW, atau kanal resmi pemerintah (.go.id).',
          ],
          takeaway:
            'Inti: Siapa pun yang meminta kode OTP atau foto KTP lewat tautan viral hampir pasti sedang mencoba mengambil alih akun atau identitasmu.',
        },
        {
          number: 'Pelajaran 3',
          title: 'Protokol Kata Sandi Keluarga & Perlindungan Anak (PP TUNAS)',
          durationMin: 4,
          summary:
            'Sejalan dengan PP No. 17/2025 (PP TUNAS) yang melindungi hampir 30 juta anak pengguna internet di Indonesia, keamanan digital harus dimulai dari kebiasaan sederhana di rumah.',
          keyPoints: [
            'Sepakati satu pertanyaan rahasia keluarga yang tidak pernah diunggah ke media sosial (misalnya nama panggilan kecil atau menu favorit rumah).',
            'Hindari mengunggah foto kartu pelajar, KTP, nomor telepon, atau alamat lengkap anak di status publik.',
            'Ajarkan anak dan orang tua bahwa menolak tautan mencurigakan jauh lebih baik daripada sungkan.',
          ],
          takeaway:
            'Inti: AI bisa meniru suara dan wajah publik, tetapi tidak tahu kesepakatan rahasia yang hanya disimpan secara lisan di rumahmu.',
        },
      ],
      en: [
        {
          number: 'Lesson 1',
          title: 'How Scammers Clone Voices from Just 3 Seconds of Audio',
          durationMin: 4,
          summary:
            'Indonesian regulators (OJK and Komdigi) flagged AI voice cloning and face cloning among the highest-risk digital financial scams across 2025–2026. Attackers only need a brief clip from a public status video or phone call.',
          keyPoints: [
            'A familiar voice is no longer proof of identity whenever someone requests urgent money transfers.',
            'Scammers pair cloned voices with panic triggers (road accidents, lost phones, police trouble) to stop you from verifying.',
            'Always hang up first, breathe for 60 seconds, and call your relative back on their saved number.',
          ],
          takeaway:
            'Key takeaway: Panic is the attacker’s real weapon. Hanging up and calling the saved number defeats most voice-clone scams.',
        },
        {
          number: 'Lesson 2',
          title: 'Spotting Deepfake Public Officials & Fake Cash-Aid Clips',
          durationMin: 4,
          summary:
            'AI video generators can map a trusted leader’s face and voice onto fabricated announcements promising instant cash aid or high-return schemes.',
          keyPoints: [
            'Watch for classic traps: urgent free money, random forwarded links, and requests for ID photos or OTP codes.',
            'Official public aid programs never ask for upfront fees, random chat registrations, or one-time verification codes.',
            'Verify claims directly with local community offices or official government domains (.go.id).',
          ],
          takeaway:
            'Key takeaway: Any video or link asking for an OTP code or ID photo is attempting account or identity takeover.',
        },
        {
          number: 'Lesson 3',
          title: 'Family Safe Words & Child Digital Protection (PP TUNAS)',
          durationMin: 4,
          summary:
            'Aligned with Indonesia’s PP No. 17/2025 (PP TUNAS) safeguarding nearly 30 million young internet users, strong household habits protect every generation.',
          keyPoints: [
            'Agree offline on one family verification question never posted on social media.',
            'Avoid posting children’s school IDs, birth dates, or home addresses publicly.',
            'Normalize pausing and verifying — politeness should never override family safety.',
          ],
          takeaway:
            'Key takeaway: AI can mimic public audio and video, never private agreements kept strictly offline at home.',
        },
      ],
    },
  },
  {
    slug: 'memahami-cara-kerja-ai',
    index: '02',
    level: { id: 'Dasar', en: 'Beginner' },
    totalMinutes: 18,
    quizHref: { id: '/quiz/cara-kerja-ai', en: '/en/quiz/cara-kerja-ai' },
    quizCtaLabel: {
      id: 'Coba Simulasi di Kuis Modul 2',
      en: 'Try the Simulator in Module 2 Quiz',
    },
    title: {
      id: 'Cara Kerja AI, Halusinasi & Bias Data Lokal',
      en: 'How AI Works, Hallucinations & Local Data Bias',
    },
    summary: {
      id: 'Pahami kenapa AI hanyalah mesin penebak pola kata, mengapa ia bisa mengarang fakta dengan percaya diri, serta bagaimana menerapkan Aturan 3C.',
      en: 'Learn why AI predicts word patterns rather than facts, why it invents confident falsehoods, and how to apply the 3C verification rule.',
    },
    audience: {
      id: 'Pelajar, mahasiswa, guru, dan pembaca berita harian',
      en: 'Students, educators, and everyday readers',
    },
    lessons: {
      id: [
        {
          number: 'Pelajaran 1',
          title: 'AI Adalah Mesin Tebak Pola, Bukan Otak yang Mengerti Kenyataan',
          durationMin: 5,
          summary:
            'Banyak orang mengira chatbot AI seperti ensiklopedia yang selalu tahu kebenaran. Padahal, model bahasa besar bekerja dengan menghitung kata paling mungkin muncul berikutnya berdasarkan pola jutaan teks latih.',
          keyPoints: [
            'Mirip fitur tebak kata di keyboard HP, tetapi dengan skala pola yang jauh lebih besar.',
            'AI tidak melihat cuaca di luar rumahmu atau mengecek kantor desa setempat; ia merangkai kata yang terdengar masuk akal.',
            'Bahasa yang rapi dan sopan bukan jaminan bahwa isi jawabannya akurat secara faktual.',
          ],
          takeaway:
            'Inti: Perlakukan jawaban AI seperti draf awal dari asisten — selalu cek sebelum dipakai mengambil keputusan penting.',
        },
        {
          number: 'Pelajaran 2',
          title: 'Mengapa AI Bisa Ngawur Pede (Hallucination)',
          durationMin: 5,
          summary:
            'Ketika ditanya nama tokoh desa fiktif, nomor pasal hukum, atau dosis obat yang tidak ada di datanya, AI sering tetap menyusun jawaban yang terdengar sangat meyakinkan daripada mengaku tidak tahu.',
          keyPoints: [
            'Fenomena mengarang fakta yang terdengar rapi ini disebut halusinasi AI (hallucination).',
            'Risiko paling tinggi terjadi pada informasi medis, hukum, keuangan, sejarah lokal, dan berita terkini.',
            'Jangan pernah memakai AI sebagai satu-satunya rujukan untuk obat, diagnosis, atau keputusan uang.',
          ],
          takeaway:
            'Inti: Semakin spesifik fakta lokal yang ditanyakan (nama pejabat desa, jadwal puskesmas, aturan daerah), semakin tinggi risiko AI mengarang.',
        },
        {
          number: 'Pelajaran 3',
          title: 'Bias Data Lokal & Aturan 3C Sehari-hari',
          durationMin: 5,
          summary:
            'Jika contoh latihan AI didominasi data kota besar atau luar negeri, ia bisa gagal mengenali buah lokal seperti salak, istilah bahasa daerah, atau konteks sosial di daerah 3T.',
          keyPoints: [
            'Cek Fakta: verifikasi angka, tanggal, berita, dan klaim kesehatan.',
            'Cek Sumber: cocokkan dengan guru, penyuluh, tenaga kesehatan, atau situs resmi.',
            'Cegah Data Pribadi: jangan masukkan NIK, nomor rekening, PIN, OTP, atau alamat lengkap ke kolom obrolan AI.',
          ],
          takeaway:
            'Inti: Hafalkan Aturan 3C (Cek Fakta, Cek Sumber, Cegah Data Pribadi) setiap kali berinteraksi dengan alat AI apa pun.',
        },
      ],
      en: [
        {
          number: 'Lesson 1',
          title: 'AI Predicts Word Patterns — It Does Not Experience Reality',
          durationMin: 5,
          summary:
            'Large language models are not live fact databases. They calculate the most statistically plausible next word from patterns in training text.',
          keyPoints: [
            'Think of it like phone keyboard autocomplete scaled up dramatically.',
            'Fluent, polite prose does not guarantee factual accuracy.',
            'AI has no direct awareness of local events unless explicitly verified against reliable sources.',
          ],
          takeaway:
            'Key takeaway: Treat AI responses as rough drafts that require human verification before high-stakes use.',
        },
        {
          number: 'Lesson 2',
          title: 'Why AI Invents Confident Falsehoods (Hallucinations)',
          durationMin: 5,
          summary:
            'When asked about obscure local officials, legal citations, or medical doses missing from its training data, AI often fabricates polished answers rather than saying "I do not know."',
          keyPoints: [
            'Confident fabrication is known as AI hallucination.',
            'High-risk domains include medicine, law, personal finance, and breaking local news.',
            'Never rely on AI alone for medication dosages, legal advice, or financial transfers.',
          ],
          takeaway:
            'Key takeaway: The more local or obscure the fact, the higher the chance an AI will fabricate details.',
        },
        {
          number: 'Lesson 3',
          title: 'Local Data Bias & The Everyday 3C Rule',
          durationMin: 5,
          summary:
            'When training sets come mostly from major Western cities, models struggle with regional Indonesian crops (like Salak), local dialects, and community contexts.',
          keyPoints: [
            'Check Facts: verify numbers, dates, news, and health advice.',
            'Check Sources: confirm with teachers, health workers, or official institutions.',
            'Curb Personal Data: never paste national IDs, bank PINs, OTPs, or private addresses into AI chats.',
          ],
          takeaway:
            'Key takeaway: Apply the 3C Rule — Check Facts, Check Sources, Curb Personal Data — on every AI interaction.',
        },
      ],
    },
  },
  {
    slug: 'prompting-usaha-belajar',
    index: '03',
    level: { id: 'Praktik', en: 'Hands-on' },
    totalMinutes: 20,
    quizHref: { id: '/quiz/usaha-belajar', en: '/en/quiz/usaha-belajar' },
    quizCtaLabel: {
      id: 'Latihan Prompt Offline di Kuis Modul 3',
      en: 'Try the Offline Sandbox in Module 3 Quiz',
    },
    title: {
      id: 'Rumus S-T-G: Memakai AI untuk UMKM, Belajar & Warga',
      en: 'The R-T-S Formula: Practical AI for Small Business & Study',
    },
    summary: {
      id: 'Pelajari rumus Siapa + Tugas + Gaya Bahasa agar AI membantu promosi warung/hasil bumi, menjadi teman belajar PR tanpa menyontek, dan menyusun pengumuman warga.',
      en: 'Master Role + Task + Style prompting to craft local shop WhatsApp copy, use AI ethically as a study coach, and draft community notices safely.',
    },
    audience: {
      id: 'Pelaku UMKM, petani/nelayan, pelajar, dan pengurus RT/RW',
      en: 'Small business owners, farmers, students, and community organizers',
    },
    lessons: {
      id: [
        {
          number: 'Pelajaran 1',
          title: 'Mengubah Perintah Samar Menjadi Rumus S-T-G',
          durationMin: 6,
          summary:
            'Perintah pendek seperti "buatkan kata jualan" selalu menghasilkan teks kaku. Tambahkan 3 unsur sederhana: Siapa kamu, Tugas spesifiknya, dan Gaya bahasanya.',
          keyPoints: [
            'Siapa (Peran): sebutkan usaha atau posisimu — misalnya penjual keripik pisang rumahan atau petani sayur pagi.',
            'Tugas (Tujuan): jelaskan hasil yang diinginkan — pesan WA 3 kalimat, daftar harga, atau undangan kerja bakti.',
            'Gaya Bahasa: pilih nada yang dekat dengan pembaca — ramah seperti ke tetangga, atau singkat untuk status WA.',
          ],
          takeaway:
            'Inti: Semakin jelas konteks lokal yang kamu berikan (tanpa data rahasia), semakin natural dan siap pakai hasilnya.',
        },
        {
          number: 'Pelajaran 2',
          title: 'AI Sebagai Mitra Belajar, Bukan Mesin Salin PR',
          durationMin: 7,
          summary:
            'Sejalan dengan prinsip Peta Jalan AI Nasional 2026–2029 bahwa AI adalah mitra kerja bukan pengganti nalar manusia, siswa perlu memakai AI untuk memahami proses berpikir.',
          keyPoints: [
            'Alih-alih meminta "beri jawaban soal nomor 1–5", minta "jelaskan langkah menyelesaikan pecahan dengan contoh membagi kue di rumah".',
            'Minta AI membuat 3 soal latihan serupa agar kamu bisa menguji pemahamanmu sendiri sebelum ujian.',
            'Cek kembali hitungan matematika dan kutipan sejarah karena AI tetap bisa salah hitung atau mengarang sumber.',
          ],
          takeaway:
            'Inti: Menyalin mentah-mentah melemahkan daya nalar; meminta penjelasan bertahap mengubah AI menjadi tutor gratis di rumah.',
        },
        {
          number: 'Pelajaran 3',
          title: 'Batas Privasi Saat Menulis Surat & Catatan Komunitas',
          durationMin: 5,
          summary:
            'AI sangat membantu merapikan pengumuman posyandu, undangan rapat RT, atau proposal kegiatan karang taruna — selama data warga tetap dilindungi.',
          keyPoints: [
            'Gunakan tanda kurung kosong seperti [Nama Warga] atau [Alamat] saat menyusun draf di AI.',
            'Isi nama asli, nomor kontak, dan nomor rekening hanya secara manual setelah teks disalin ke dokumen lokal.',
            'Baca ulang setiap kalimat agar selaras dengan sopan santun dan adat bahasa setempat.',
          ],
          takeaway:
            'Inti: Pakai placeholder [Nama]/[Tanggal] saat membuat draf di AI, lalu lengkapi data asli secara offline.',
        },
      ],
      en: [
        {
          number: 'Lesson 1',
          title: 'Turning Vague Requests into the R-T-S Formula',
          durationMin: 6,
          summary:
            'One-line prompts like "write a sales post" yield generic filler. Add three simple ingredients: Role, Task, and Style.',
          keyPoints: [
            'Role: state who you are (e.g., homemade banana chip seller or dawn-catch fish vendor).',
            'Task: specify the exact output (e.g., a 2-sentence WhatsApp Status or neighbor pickup notice).',
            'Style: pick the voice that fits your buyers (warm and neighborly, or brief and direct).',
          ],
          takeaway:
            'Key takeaway: Clear everyday context turns stiff AI copy into messages your neighbors actually read.',
        },
        {
          number: 'Lesson 2',
          title: 'Using AI as a Study Coach — Not a Copy-Paste Shortcut',
          durationMin: 7,
          summary:
            'Following Indonesia’s 2026–2029 National AI Roadmap principle that AI is a partner rather than a replacement for human reasoning, students benefit most when AI explains steps.',
          keyPoints: [
            'Ask "Explain how to solve fractions using everyday examples, step by step" instead of asking for direct homework answers.',
            'Ask AI to generate 3 practice questions so you can test yourself before exams.',
            'Always double-check math steps and historical dates against your textbook.',
          ],
          takeaway:
            'Key takeaway: Copying answers erodes problem-solving; asking for explanations turns AI into a free personal tutor.',
        },
        {
          number: 'Lesson 3',
          title: 'Keeping Community Data Private When Drafting Letters',
          durationMin: 5,
          summary:
            'AI speeds up community meeting invites, village notices, and youth-group proposals — as long as resident PII stays out of prompts.',
          keyPoints: [
            'Use blank placeholders such as [Resident Name] or [Address] inside your AI prompt.',
            'Fill in real names, phone numbers, and bank details offline after copying the draft.',
            'Review tone to ensure it respects local customs and politeness.',
          ],
          takeaway:
            'Key takeaway: Draft with placeholders online, and add real community details offline.',
        },
      ],
    },
  },
  {
    slug: 'fasilitator-literasi-ai-3t',
    index: '04',
    level: { id: 'Pengajar & KKN', en: 'Educators & Facilitators' },
    totalMinutes: 15,
    quizHref: { id: '/fasilitator', en: '/en/fasilitator' },
    quizCtaLabel: {
      id: 'Buka Mode Bareng & Lembar Cetak A4',
      en: 'Open Group Mode & A4 Printable Kit',
    },
    title: {
      id: 'Memandu Sesi Literasi AI Offline di Kelas & Balai Desa',
      en: 'Leading Offline AI Literacy Workshops in 3T Communities',
    },
    summary: {
      id: 'Kurikulum singkat bagi guru, mahasiswa KKN, pengelola TBM, dan Karang Taruna untuk memandu diskusi 15 menit memakai 1 HP, proyektor, atau lembar cetak A4.',
      en: 'A practical playbook for teachers, university outreach (KKN) teams, reading rooms (TBM), and youth groups running 15-minute offline sessions.',
    },
    audience: {
      id: 'Guru, mahasiswa KKN, penggerak TBM, Pandu Literasi Digital, dan Karang Taruna',
      en: 'Teachers, KKN volunteers, community librarians, and local facilitators',
    },
    lessons: {
      id: [
        {
          number: 'Pelajaran 1',
          title: 'Persiapan 0 Kuota Sebelum Berangkat ke Lokasi 3T',
          durationMin: 5,
          summary:
            'Pendekatan akar rumput ala Pandu Literasi Digital menekankan bahwa edukasi di daerah terbatas sinyal harus tetap berjalan luring tanpa bergantung pada jaringan stabil.',
          keyPoints: [
            'Saat masih mendapat Wi-Fi, buka menu Simpan Offline lalu unduh semua paket Modul 1–3 (~470 KB total).',
            'Unduh juga file tunggal paket-offline-melek-ai.html (< 50 KB) untuk dibagikan langsung lewat Bluetooth, Quick Share, atau flashdisk.',
            'Cetak lembar aktivitas hitam-putih A4 dari halaman Mode Bareng sebagai cadangan bila listrik padam.',
          ],
          takeaway:
            'Inti: Satu kali persiapan di kota (< 1 MB) cukup untuk menjalankan puluhan sesi kelas tanpa internet sama sekali.',
        },
        {
          number: 'Pelajaran 2',
          title: 'Memakai Mode Bareng Agar Diskusi Kelas Hidup',
          durationMin: 5,
          summary:
            'Di setiap modul Kuis, tombol Mode Bareng memperbesar ukuran huruf, menaikkan kontras untuk layar proyektor, dan menyembunyikan kunci jawaban sampai peserta selesai berdiskusi.',
          keyPoints: [
            'Bacakan skenario telepon penipuan atau tebak kata secara lantang lalu minta peserta angkat tangan.',
            'Gunakan catatan fasilitator berwarna kuning di bawah kartu sebagai pemantik pertanyaan lokal.',
            'Tekan tombol Tampilkan Jawaban hanya setelah kelompok menyepakati argumennya.',
          ],
          takeaway:
            'Inti: Literasi digital bukan ceramah satu arah; kebiasaan mengecek fakta tumbuh lewat diskusi kasus nyata bersama tetangga.',
        },
        {
          number: 'Pelajaran 3',
          title: 'Adaptasi Contoh Lokal & Tindak Lanjut Keluarga',
          durationMin: 5,
          summary:
            'Seperti prinsip kurikulum adaptif literasi digital nasional, contoh di Papua, NTT, Kalimantan, dan Jawa sebaiknya disesuaikan dengan hasil bumi dan keseharian warga setempat.',
          keyPoints: [
            'Ganti contoh buah Salak atau Keripik Pisang saat berdiskusi dengan komoditas lokal peserta (sagu, kopi, ikan segar, tenun, rempah).',
            'Akhiri sesi dengan mengajak setiap peserta menentukan 1 Kata Sandi Keluarga sepulang pertemuan.',
            'Jangan pernah mengumpulkan foto KTP, daftar nomor WA pribadi, atau data sensitif peserta.',
          ],
          takeaway:
            'Inti: Satu kebiasaan kecil yang dipraktikkan di rumah malam ini jauh lebih berdampak daripada teori panjang.',
        },
      ],
      en: [
        {
          number: 'Lesson 1',
          title: 'Zero-Data Preparation Before Heading to Low-Signal Areas',
          durationMin: 5,
          summary:
            'Grassroots literacy works best when workshops never stall on dropped connections or costly mobile data.',
          keyPoints: [
            'On Wi-Fi, open Offline Storage and cache all Modules 1–3 (~470 KB total).',
            'Download the standalone paket-offline-melek-ai.html (< 50 KB) to beam via Bluetooth, Quick Share, or USB.',
            'Print B&W A4 facilitator sheets from Group Mode as a zero-electricity fallback.',
          ],
          takeaway:
            'Key takeaway: Less than 1 MB of pre-trip prep powers dozens of completely offline community workshops.',
        },
        {
          number: 'Lesson 2',
          title: 'Running Active Discussions with Group Mode',
          durationMin: 5,
          summary:
            'Every quiz module includes a Group Mode toggle that scales text for projectors, boosts contrast, and hides correct answers until tapped.',
          keyPoints: [
            'Read each scam scenario aloud and ask for a show of hands before tapping.',
            'Use the yellow facilitator prompts beneath each card to spark local stories.',
            'Reveal explanations only after participants debate why a message looks suspicious.',
          ],
          takeaway:
            'Key takeaway: Verification habits stick through active group discussion, not one-way lectures.',
        },
        {
          number: 'Lesson 3',
          title: 'Local Adaptation & Household Follow-Through',
          durationMin: 5,
          summary:
            'Adaptive literacy curricula meet communities where they live — tailor examples to regional livelihoods and languages.',
          keyPoints: [
            'Swap sample products with local crops and crafts (sago, coffee, fresh catch, weaving, spices).',
            'Close each workshop by having families choose one offline safe word together at home.',
            'Never collect participant IDs, phone numbers, or personal data.',
          ],
          takeaway:
            'Key takeaway: One habit practiced at home tonight outweighs an hour of abstract theory.',
        },
      ],
    },
  },
];

export function getCourseBySlug(slug: string): CourseDef | undefined {
  return COURSES.find((c) => c.slug === slug);
}
