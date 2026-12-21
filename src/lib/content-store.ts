import { useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "./supabase";
import {
  DEFAULT_AI_WHATSAPP_NUMBER,
  DEFAULT_COMPANION_WHATSAPP_NUMBER,
  DEFAULT_MAIN_WHATSAPP_NUMBER,
  normalizePhoneNumber,
  resolveMainWhatsappNumber,
  resolveSubWhatsappNumber,
} from "./validation";

/**
 * Content Store — aldiwonk authority page

 * Manages all editable content, pixel config, marketing config, and template selection.
 * Uses localStorage for persistence. All data is keyed per namespace.
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export interface AssessmentBand {
  max: number;
  level: string;
  verdict: string;
}

export interface AssessmentItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badge?: string;
  recommended?: boolean;
  active: boolean;
  points: string[];
  questions: string[];
  options?: { label: string; value: number }[];
  bands?: AssessmentBand[];
}

export interface SiteContent {
  diagnostik: {
    sectionTitle: string;
    sectionDesc: string;
    hint: string;
    assessments: AssessmentItem[];
  };
  metodologi: {
    sectionTitle: string;
    sectionDesc: string;
    stages: Array<{
      n: string;
      t: string;
      s: string;
      d: string;
      o: string[];
    }>;
  };
  praktisi: {
    name: string;
    credentials: string;
    quote: string;
    bio1: string;
    bio2: string;
    bio3: string;
    stats: Array<[string, string]>;
    credList: Array<[string, string]>;
  };
  studiKasus: Array<{
    who: string;
    ctx: string;
    before: string;
    turn: string;
    after: string;
  }>;
  faq: Array<{ q: string; a: string }>;
}

export interface PixelConfig {
  metaPixelId: string;
  metaTestEventCode?: string;
  tiktokPixelId: string;
  gtmId: string;
  ga4Id: string;
}

export interface MarketingConfig {
  whatsappNumber: string;
  companionWhatsappNumber?: string;
  aiWhatsappNumber?: string;
  waConsultTemplate: string;
  waFollowupTemplate: string;
  emailProvider: "none" | "self-hosted" | "brevo" | "mailchimp" | "convertkit";
  emailApiKey: string;
  emailListId: string;
  // Self-hosted SMTP Configuration
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  senderEmail?: string;
  senderName?: string;
  ebookDownloadUrl?: string;
  waGroupInviteUrl?: string;
}

export type TemplateId = "navy-authority" | "sage-minimal" | "rose-warm";

// ─────────────────────────────────────────────
// STORAGE KEYS
// ─────────────────────────────────────────────
const KEYS = {
  content: "aldiwonk_site_content_v1",
  pixels: "aldiwonk_pixels_v1",
  marketing: "aldiwonk_marketing_v1",
  template: "aldiwonk_template_v1",
};

// ─────────────────────────────────────────────
// DEFAULT VALUES
// ─────────────────────────────────────────────

export const DEFAULT_ASSESSMENTS: AssessmentItem[] = [
  {
    id: "luka-batin",
    code: "TEST 01",
    title: "Test Tingkat Keparahan Luka Batin Akibat Perselingkuhan",
    subtitle:
      "Mengukur seberapa parah rasa cemas, bayangan buruk di pikiran, dan rasa nyesek di dada yang masih sering muncul tiba-tiba.",
    badge: "REKOMENDASI AWAL • PALING DIBUTUHKAN",
    recommended: true,
    active: true,
    points: [
      "Mengukur level cemas & bayangan nyesek di dada",
      "Indikator overthinking & ketenangan tidur",
      "Dorongan berlebihan memeriksa HP / medsos suami",
    ],
    questions: [
      "Bayangan atau rekaman kejadian saat tahu perselingkuhan itu sering muncul tiba-tiba di pikiran saya.",
      "Saya sering sulit tidur atau terbangun tengah malam karena pikiran muter terus (overthinking).",
      "Dada saya terasa nyesek, sesak, atau jantung berdebar saat mendengar nada HP, notifikasi, atau nama tertentu.",
      "Saya terdorong memeriksa HP, media sosial, atau lokasi suami karena takut dibohongi lagi.",
      "Saya merasa harga diri saya jatuh dan sering membandingkan diri saya dengan wanita lain itu.",
      "Saya sering menahan tangis di depan anak atau orang lain dan berpura-pura baik-baik saja.",
      "Body saya terasa lelah banget, sulit fokus kegiatan sehari-hari, dan kehilangan semangat.",
      "Saya merasa marah sekali, tapi setelah marah malah merasa bersalah atau makin sedih.",
    ],
    options: [
      { label: "Tidak pernah", value: 0 },
      { label: "Jarang (kadang-kadang)", value: 1 },
      { label: "Sering", value: 2 },
      { label: "Hampir setiap hari / Setiap saat", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Tingkat Keparahan Luka Batin: Ringan",
        verdict:
          "Kecemasan Anda masih di level awal. Namun jika tidak diselesaikan dari pikiran bawah sadar, bayangan nyesek itu bisa mengendap menjadi beban emosional yang mengganggu ketenangan tidur Anda.",
      },
      {
        max: 14,
        level: "Tingkat Keparahan Luka Batin: Sedang",
        verdict:
          "Pikiran bawah sadar Anda mulai menyimpan pemicu emosi (trigger). Wajar sekali jika Anda sering capek dan emosi naik-turun. Ini waktu terbaik untuk melepaskan beban emosi tersebut.",
      },
      {
        max: 24,
        level: "Tingkat Keparahan Luka Batin: Sangat Tinggi",
        verdict:
          "Tubuh dan pikiran Anda sudah sangat lelah menanggung beban ini sendirian. Rasa nyesek & kecurigaan terus-menerus ini bukan karena Anda lemah, tapi karena beban luka batin yang perlu dibantu dilepaskan.",
      },
    ],
  },
  {
    id: "suami-pelakor",
    code: "TEST 02",
    title: "Test Menghadapi Suami yang Masih Berhubungan Sama Pelakor",
    subtitle:
      "Untuk ibu-ibu yang suaminya masih diam-diam/terang-terangan berhubungan sama orang ketiga. Cek seberapa kuat Anda bertahan tanpa harus kehilangan kewarasan.",
    active: true,
    points: [
      "Khusus jika suami masih berhubungan dengan pelakor",
      "Mengukur level capek emosi & manipulasi (gaslighting)",
      "Perlindungan kewarasan & kedaulatan diri Anda",
    ],
    questions: [
      "Suami masih diam-diam atau terang-terangan berhubungan dengan wanita itu.",
      "Saat saya minta kejujuran, suami malah balik marah, menyalahkan saya, atau membalikkan fakta.",
      "Suami membuat saya merasa seolah-olah saya yang berlebihan atau gila karena curiga.",
      "Saya merasa capek emosi karena harus terus-terusan jadi 'detektif' meriksa HP dan melacak suami.",
      "Suami sering memberi janji manis akan berubah, tapi beberapa hari kemudian diulangi lagi.",
      "Saya merasa terjebak: mau lepas takut tidak sanggup, tapi bertahan batin saya hancur tiap hari.",
      "Saya sering merasa tidak berharga dan bingung harus bersikap seperti apa di depan suami.",
      "Saya mulai kehilangan diri saya yang dulu ceria dan penuh percaya diri.",
    ],
    options: [
      { label: "Tidak pernah terjadi", value: 0 },
      { label: "Jarang / Kadang-kadang", value: 1 },
      { label: "Sering terjadi", value: 2 },
      { label: "Hampir setiap hari / Sangat sering", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Tingkat Tekanan Emosi: Masih Terkendali",
        verdict:
          "Anda masih bisa berpikir jernih, namun tindakan suami bisa terus mengikis ketenangan Anda jika Anda tidak segera mempertegas batas diri Anda.",
      },
      {
        max: 14,
        level: "Tingkat Tekanan Emosi: Mengancam Kewarasan",
        verdict:
          "Anda sedang berada di bawah manipulasi emosi yang membuat Anda bolak-balik merasa bersalah. Fokus utama Anda sekarang bukan mengubah suami, tapi menyelamatkan kewarasan & kesehatan batin Anda.",
      },
      {
        max: 24,
        level: "Tingkat Tekanan Emosi: Bahaya Keras & Exhausted",
        verdict:
          "Batin Anda sudah di titik jenuh dan sangat lelah. Memaksa bertahan tanpa bantuan pendampingan akan terus menguras kesehatan fisik dan mental Anda. Anda butuh ruang aman untuk menguatkan diri kembali.",
      },
    ],
  },
  {
    id: "tulus-berubah",
    code: "TEST 03",
    title: "Test Apakah Suami Beneran Tulus Berubah & Meninggalkan Pelakor?",
    subtitle:
      "Audit apakah janji dan penyesalan suami beneran tulus dari hati, atau cuma manis di bibir biar Anda diam dan gak curiga lagi.",
    active: true,
    points: [
      "Audit ketulusan janji perbaikan suami secara nyata",
      "Mengevaluasi transparansi & penyesalan yang jujur",
      "Memastikan janji bukan sekadar manis di bibir",
    ],
    questions: [
      "Suami mengakui perbuatannya secara jujur dan terbuka tanpa saya cecar berulang kali.",
      "Suami bersedia transparan (akses HP, kabar, jadwal) tanpa merasa risih atau marah.",
      "Suami sudah benar-benar memutus kontak dengan wanita itu di depan mata saya.",
      "Saat saya teringat luka lama dan menangis, suami mendengarkan tanpa bilang 'kamu bahas itu terus!'.",
      "Suami tidak lagi menyalahkan saya atau mencari alasan atas perselingkuhannya.",
      "Suami aktif menunjukkan bukti perubahan nyata, bukan sekadar kata-kata manis di bibir.",
      "Saya merasakan kesungguhan suami untuk mengembalikan rasa aman dan kepercayaan saya.",
      "Suami mau diajak konsultasi atau berusaha bersama untuk memulihkan hubungan.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Masih setengah hati", value: 1 },
      { label: "Sering / Cukup konsisten", value: 2 },
      { label: "Selalu & transparan sepenuhnya", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Tingkat Ketulusan Suami: Sangat Meragukan (Manipulatif)",
        verdict:
          "Penyesalan suami kemungkinan besar baru sebatas takut dampaknya, belum tulus meresapi luka yang Anda rasakan. Hati-hati dengan janji manis tanpa perubahan perilaku yang konsisten.",
      },
      {
        max: 14,
        level: "Tingkat Ketulusan Suami: Setengah Hati / Belum Konsisten",
        verdict:
          "Ada niat untuk membaik, tapi suami masih sering defensif atau setengah-setengah. Hubungan ini butuh aturan dan kesepakatan tegas agar perbaikannya tidak jalan di tempat.",
      },
      {
        max: 24,
        level: "Tingkat Ketulusan Suami: Ada Kesungguhan Nyata",
        verdict:
          "Indikasi penyesalan dan transparansi suami cukup baik. Yang Anda butuhkan sekarang adalah proses pemulihan luka di hati Anda sendiri agar tidak terus hidup dalam ketakutan bayangan masa lalu.",
      },
    ],
  },
  {
    id: "bertahan-vs-lepas",
    code: "TEST 04",
    title: "Test Kebingungan Bertahan vs Lepas: Karena Cinta atau Takut Sendirian?",
    subtitle:
      "Cek apakah Anda bertahan karena masih ada harapan perbaikan yang sehat, atau hanya karena merasa takut & tidak berdaya jika harus berdiri sendiri.",
    badge: "PALING BANYAK DICARI",
    active: true,
    points: [
      "Cek alasan bertahan: Cinta atau takut sendirian?",
      "Mengukur ketergantungan emosional & rasa cemas",
      "Menilai potensi pemulihan harapan rumah tangga",
    ],
    questions: [
      "Saya bertahan terutama karena takut tidak sanggup membiayai hidup atau mengurus anak sendirian.",
      "Saya merasa tidak akan ada orang lain yang mau menerima atau mencintai saya lagi.",
      "Saya sering memaafkan perselingkuhan suami hanya karena takut kehilangan status perkawinan.",
      "Di dalam hati kecil saya, saya sudah kehilangan rasa hormat dan rasa percaya pada suami.",
      "Saya bertahan demi anak, tapi rumah tangga kami selalu diwarnai pertengkaran dan dingin.",
      "Saya merasa sangat bergantung secara emosional pada suami meskipun dia terus menyakiti saya.",
      "Saya takut sekali membayangkan masa depan jika harus melangkah sendirian tanpa suami.",
      "Saya merasa tidak punya tempat cerita dan bingung harus melangkah ke mana.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Kadang merasa begitu", value: 1 },
      { label: "Sering / Cukup menggambarkan saya", value: 2 },
      { label: "Sangat sesuai dengan perasaan saya", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Kondisi Bertahan: Masih Ada Harapan Sehat",
        verdict:
          "Alasan Anda bertahan masih didasari nilai dan harapan perbaikan yang relatif sehat. Fokus Anda adalah merawat komunikasi dan memulihkan rasa percaya.",
      },
      {
        max: 14,
        level: "Kondisi Bertahan: Terjebak Rasa Takut & Ketergantungan",
        verdict:
          "Sebagian besar alasan Anda bertahan berasal dari rasa takut tidak berdaya dan cemas akan masa depan, bukan karena hubungan yang sehat. Anda butuh menumbuhkan rasa percaya diri kembali.",
      },
      {
        max: 24,
        level: "Kondisi Bertahan: Sangat Terikat Ketakutan (Kewarasan Terancam)",
        verdict:
          "Anda bertahan di dalam hubungan yang terus menyakiti diri Anda karena merasa tidak punya pilihan lain. Ingat, Anda berharga. Langkah pertama Anda adalah memulihkan kekuatan diri dari dalam.",
      },
    ],
  },
  {
    id: "nikah-siri",
    code: "TEST 05",
    title: "Test Diagnosa Suami Nikah Siri: Penyesalan Tulus vs Manipulasi Berkedok Poligami",
    subtitle:
      "Khusus untuk istri sah yang suaminya terlanjur nikah siri/nikah lagi diam-diam. Cek apakah suami beneran berniat adil & bertobat, atau hanya memanfaatkan Anda agar mau dipoligami secara sepihak.",
    active: true,
    points: [
      "Deteksi manipulasi nikah siri berkedok poligami",
      "Mengukur keadilan nafkah & waktu untuk istri sah",
      "Kedaulatan batin istri menghadapi pemaksaan sepihak",
    ],
    questions: [
      "Suami mengakui nikah siri tersebut dan menunjukkan penyesalan yang jujur atas cara diam-diamnya.",
      "Suami mendengarkan keberatan saya tanpa balik menyalahkan saya sebagai istri yang egois atau kurang bersyukur.",
      "Suami bersedia memutus/menceraikan nikah siri tersebut demi memulihkan rumah tangga sah kami.",
      "Suami tetap menjaga keadilan nafkah fisik, materi, dan waktu untuk saya dan anak-anak tanpa menelantarkan kami.",
      "Suami tidak pernah mengancam akan lebih memilih istri siri jika saya menolak dipoligami.",
      "Suami berusaha menghargai perasaan saya dan tidak menuntut/memaksa saya untuk 'harus ikhlas' secara sepihak.",
      "Suami mau mendengarkan tangisan dan rasa sakit batin saya dengan sabar dan empati.",
      "Suami terbuka diajak konsultasi dengan ahli untuk menyelesaikan masalah nikah siri ini secara adil dan tegas.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Kadang-kadang", value: 1 },
      { label: "Sering / Cukup konsisten", value: 2 },
      { label: "Sangat sesuai / Selalu terjadi", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Status Hubungan: Poligami Manipulatif & Pemaksaan Sepihak",
        verdict:
          "Suami menggunakan nikah siri sebagai bentuk legitimasi perselingkuhan dan menuntut Anda mengalah. Anda berada di bawah tekanan emosional berkedok rasa bersalah. Fokus Anda saat ini adalah mengembalikan kedaulatan batin & perlindungan kewarasan diri Anda.",
      },
      {
        max: 14,
        level: "Status Hubungan: Posisi Menggantung / Suami Ingin Dua-Duanya",
        verdict:
          "Suami ragu-ragu dan tidak ingin kehilangan Anda maupun istri sirinya, sehingga membuat Anda hidup dalam ketidakpastian. Perlu batas tegas (boundaries) agar Anda tidak terus-menerus dikorbankan.",
      },
      {
        max: 24,
        level: "Status Hubungan: Ada Kesadaran Bertobat & Keinginan Kembali Utuh",
        verdict:
          "Suami menyadari kekhilafannya dan ada ikhtiar nyata untuk membereskan pernikahan siri tersebut demi mengutamakan rumah tangga sah Anda. Anda butuh pendampingan untuk memulihkan luka batin yang sudah terlanjur pecah.",
      },
    ],
  },
  {
    id: "dampak-anak",
    code: "TEST 06",
    title: "Test Evaluasi Dampak Perselingkuhan Terhadap Anak & Suasana Rumah",
    subtitle:
      "Mengukur seberapa parah konflik, kecemasan, dan ketegangan akibat perselingkuhan berdampak pada kondisi emosional anak dan ketenangan rumah tangga.",
    active: true,
    points: [
      "Mengukur imbas konflik pada kondisi emosional anak",
      "Mencegah luapan emosi ibu tak disengaja pada anak",
      "Memulihkan kedamaian & ketenangan suasana rumah",
    ],
    questions: [
      "Anak-anak pernah melihat atau mendengar pertengkaran hebat kami terkait perselingkuhan ini.",
      "Saya sering tanpa sengaja meluapkan rasa marah atau emosi pada anak karena pikiran saya sedang sangat tertekan.",
      "Perubahan sikap anak terlihat jelas (menjadi lebih rewel, pemarah, diam/tertutup, atau prestasi sekolah turun).",
      "Suasana di rumah terasa dingin, tegang, dan penuh kecanggihan sehingga membuat anak tidak nyaman di rumah.",
      "Saya sering terpaksa menangis atau menahan sesak di depan anak dan merasa bersalah karena tidak bisa menjadi ibu yang ceria.",
      "Suami menjadi lebih cuek, kurang peduli, atau jarang menghabiskan waktu berkualitas bersama anak-anak.",
      "Anak-anak mulai menunjukkan kecemasan saat melihat orang tuanya dingin atau takut jika orang tuanya berpisah.",
      "Saya dan suami sulit bekerja sama secara kompak dalam mengasuh dan mendidik anak karena konflik ini.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Kadang-kadang", value: 1 },
      { label: "Sering terjadi", value: 2 },
      { label: "Hampir setiap hari / Sangat sering", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Level Dampak: Masih Minim & Terkendali",
        verdict:
          "Anak-anak dan suasana rumah relatif masih terlindungi dari dampak konflik. Namun, menjaga kestabilan emosi ibu di pikiran bawah sadar sangat penting agar ketenangan rumah tangga tetap terjaga.",
      },
      {
        max: 14,
        level: "Level Dampak: Terjadi Ketegangan & Membutuhkan Perhatian",
        verdict:
          "Konflik dan luka perselingkuhan mulai merembes ke suasana rumah dan mempengaruhi ketenangan emosi anak-anak. Anak bisa merasakan ketegangan orang tua meskipun tidak diucapkan. Penting untuk memulihkan emosi Anda agar anak mendapatkan figur orang tua yang stabil.",
      },
      {
        max: 24,
        level: "Level Dampak: Sangat Tinggi (Anak & Suasana Rumah Terancam)",
        verdict:
          "Ketegangan dan emosi terpendam sudah sangat membebani suasana rumah dan mengganggu kenyamanan psikologis anak. Memulihkan luka batin Anda dari akar pikiran bawah sadar adalah langkah mendesak demi memulihkan kedamaian rumah dan masa depan emosional anak-anak.",
      },
    ],
  },
];

export const DEFAULT_CONTENT: SiteContent = {
  diagnostik: {
    sectionTitle: "Sebelum memutuskan apa pun, ketahui dulu posisi Anda hari ini.",
    sectionDesc:
      "Silakan pilih 1 test diagnostik mandiri di bawah ini yang paling menggambarkan kondisi Anda saat ini (hanya butuh ± 2 menit). Gratis, 100% rahasia, dan tanpa penghakiman.",
    hint: "Cukup pilih 1 test yang paling mewakili masalah Anda. Jika bingung mau mulai dari mana, disarankan memilih TEST 01.",
    assessments: DEFAULT_ASSESSMENTS,
  },
  metodologi: {
    sectionTitle: "3-Stage Recovery Methodology",
    sectionDesc:
      "Pemulihan bukan soal melupakan, melainkan soal urutan yang benar: lepaskan dulu muatan emosinya, bangun ulang cara berpikirnya, baru ambil keputusannya.",
    stages: [
      {
        n: "Stage 01",
        t: "Emotional Release",
        s: "Level Bawah Sadar",
        d: "Pelepasan residu amarah, kegelisahan, dan bayangan masa lalu melalui Hipnoterapi Terintegrasi. Kita meredakan intensitas emosi sehingga pikiran dan tubuh Anda kembali tenang terhadap pemicu harian.",
        o: ["Tidur kembali nyenyak", "Reaksi panik menurun drastis", "Bayangan intrusif melemah"],
      },
      {
        n: "Stage 02",
        t: "Mindset Reframing",
        s: "Level Kognitif",
        d: "Membongkar false guilt (\u201cjangan-jangan ini salah saya\u201d), merekonstruksi harga diri, dan menyusun healthy boundaries melalui Emotional Recovery Coaching yang terstruktur.",
        o: [
          "Rasa bersalah palsu terurai",
          "Harga diri kembali berdiri",
          "Batas diri yang tegas & sehat",
        ],
      },
      {
        n: "Stage 03",
        t: "Life Reconstruction",
        s: "Level Aksi & Otonomi",
        d: "Menyusun keputusan jernih tanpa beban rasa takut — apakah rekonsiliasi yang terukur dengan syarat jelas, atau berpisah dengan bermartabat dan rencana hidup yang utuh.",
        o: ["Keputusan diambil dari kekuatan", "Rencana hidup konkret", "Kedaulatan emosi kembali"],
      },
    ],
  },
  praktisi: {
    name: "Aldi Wonk Aksan",
    credentials: "CHt · CI · C.LC — Mindset & Emotional Recovery Coach · Founder Teman Move On",
    quote:
      "\u201cSaya tidak pernah bertanya \u2018kenapa kamu bertahan?\u2019. Pertanyaan itu hanya menambah luka. Saya bertanya: apa yang perlu kita lepaskan lebih dulu agar Anda bisa berpikir jernih?\u201d",
    bio1: "Selama bertahun-tahun mendampingi wanita korban perselingkuhan, saya menemukan satu pola yang berulang: mereka datang bukan karena kurang kuat, tetapi karena sudah terlalu lama kuat sendirian.",
    bio2: "Pendekatan saya berbasis sains pikiran bawah sadar dan pengalaman mendampingi ratusan klien, bukan dogma atau ceramah moral. Tidak ada penghakiman terhadap keputusan Anda — baik Anda memilih memperbaiki hubungan maupun mengakhirinya.",
    bio3: "Melalui ekosistem Teman Move On, saya memandu proses pemulihan privat 1-on-1 dan membangun ruang aman bagi wanita yang ingin kembali memiliki dirinya sendiri — tenang, berdaulat, dan utuh.",
    stats: [
      ["92%", "Klien Melaporkan Penurunan Reaksi Panik Fisik dalam 3 Sesi"],
      ["1.000+", "Jam Pendampingan Pemulihan Batin & Coaching"],
      ["100%", "Kerahasiaan Terjamin (Non-Disclosure Commitment)"],
    ],
    credList: [
      [
        "Emotional Coach",
        "Spesialisasi Pemulihan Luka Batin — pendampingan berbasis metode bawah sadar & pemulihan ketenangan akibat pengkhianatan.",
      ],
      ["CHt", "Certified Hypnotherapist — intervensi pikiran bawah sadar secara terstruktur."],
      ["CI", "Certified Instructor — pendidik praktisi hipnoterapi bersertifikasi."],
      ["C.LC", "Certified Life Coach — pendampingan aksi dan pengambilan keputusan."],
    ],
  },
  studiKasus: [
    {
      who: "Ibu R.S., 34 tahun",
      ctx: "Ibu dua anak · 9 tahun pernikahan",
      before:
        "Setiap hari memeriksa ponsel suami diam-diam sejak pukul 2 pagi. Serangan panik saat mendengar notifikasi. Berat badan turun 7 kg dalam dua bulan dan hampir mengundurkan diri dari pekerjaan.",
      turn: 'Stage 01 melepaskan memori emosional atas kejadian pengkhianatan sehingga reaksi panik meredam. Stage 02 membongkar keyakinan "saya kurang menarik makanya dia mencari yang lain". Stage 03 menyusun kesepakatan rekonsiliasi terukur dengan syarat transparansi yang jelas.',
      after:
        "Tidur pulas kembali sejak pekan ketiga. Berhenti memeriksa ponsel tanpa merasa gelisah. Kini menjalani rekonsiliasi dengan batas yang tegas — dan tahu persis apa yang akan ia lakukan bila syarat itu dilanggar.",
    },
    {
      who: "Ibu D.A., 29 tahun",
      ctx: "Karyawan swasta · 4 tahun pernikahan",
      before:
        "Menangis di kamar mandi kantor hampir setiap hari. Merasa bersalah atas perselingkuhan suami dan berulang kali meminta maaf atas hal yang tidak ia lakukan. Tidak mampu mengambil keputusan apa pun.",
      turn: "Stage 01 meredakan gelombang amarah dan rasa malu yang tertahan. Stage 02 mengurai false guilt dan membangun ulang harga diri serta batas komunikasi. Stage 03 memetakan skenario hidup dan kesiapan finansialnya secara realistis.",
      after:
        'Mengambil keputusan berpisah dengan tenang dan bermartabat, tanpa drama dan tanpa dendam. Kembali produktif, mendapat promosi, dan menyebut dirinya "pertama kalinya merasa memiliki hidup saya sendiri".',
    },
  ],
  faq: [
    {
      q: "Apakah sesi online seefektif sesi offline?",
      a: "Ya. Hipnoterapi bekerja melalui komunikasi dan kondisi relaksasi, bukan melalui sentuhan fisik. Banyak klien justru merasa lebih aman dan lebih cepat terbuka ketika berada di ruang pribadinya sendiri.",
    },
    {
      q: "Bagaimana jika pasangan saya menolak berubah?",
      a: "Proses ini dimulai dari Anda, bukan dari dia. Pemulihan Anda tidak boleh disandera oleh kesediaan orang lain untuk berubah.",
    },
    {
      q: "Apakah identitas saya benar-benar aman?",
      a: "Sepenuhnya aman. Anda boleh menggunakan inisial saja sejak awal. Data Anda tidak masuk ke daftar publik, tidak dipakai untuk iklan.",
    },
    {
      q: "Apakah saya harus menceritakan semua detail yang menyakitkan?",
      a: "Tidak. Anda memegang kendali penuh atas apa yang ingin diceritakan. Metode ini bekerja pada respons emosional, bukan pada rekonstruksi detail kejadian.",
    },
    {
      q: "Berapa lama proses pemulihannya?",
      a: "Bervariasi sesuai kedalaman luka dan tujuan Anda. Sebagian besar klien merasakan penurunan intensitas kecemasan sejak sesi pertama.",
    },
  ],
};

export const DEFAULT_PIXELS: PixelConfig = {
  metaPixelId: "933226294972662",
  metaTestEventCode: "",
  tiktokPixelId: "",
  gtmId: "",
  ga4Id: "",
};

export const DEFAULT_MARKETING: MarketingConfig = {
  whatsappNumber: DEFAULT_MAIN_WHATSAPP_NUMBER,
  companionWhatsappNumber: DEFAULT_COMPANION_WHATSAPP_NUMBER,
  aiWhatsappNumber: DEFAULT_AI_WHATSAPP_NUMBER,
  waConsultTemplate:
    "Halo Coach Aldi Wonk, saya ingin menjadwalkan Konsultasi Privat 1-on-1 terkait pemulihan luka batin perselingkuhan.\n\nInisial: \nUsia: \nKondisi singkat yang saya rasakan: \nWaktu yang saya inginkan: \n\nTerima kasih.",
  waFollowupTemplate:
    'Halo Kak {nama}, saya Coach Aldi Wonk Aksan.\n\nSaya melihat Anda baru saja menyelesaikan test diagnostik {test} dengan hasil "{hasil}".\n\nSaya ingin menyapa dan menawarkan ruang aman jika Kakak ingin mendiskusikan langkah pemulihan terbaik. Kapan ada waktu luang untuk ngobrol santai? Terima kasih.',
  emailProvider: "self-hosted",
  emailApiKey: "",
  emailListId: "",
  smtpHost: "",
  smtpPort: 465,
  smtpSecure: true,
  smtpUser: "",
  smtpPass: "",
  senderEmail: "halo@aldiwonkaksan.com",
  senderName: "Aldi Wonk Aksan (CHt, CI)",
  ebookDownloadUrl: "https://aldiwonkaksan.com/panduan-pemulihan-aldiwonk.pdf",
  waGroupInviteUrl: "https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo",
};

export const DEFAULT_TEMPLATE: TemplateId = "navy-authority";

// ─────────────────────────────────────────────
// GETTERS & SETTERS
// ─────────────────────────────────────────────

function safeGetLocalStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage ? window.localStorage.getItem(key) : null;
  } catch (_e) {
    return null;
  }
}

function safeSetLocalStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch (err) {
    console.warn("[ContentStore] Failed to save to localStorage:", key, err);
  }
}

function load<T>(key: string, fallback: T): T {
  const raw = safeGetLocalStorage(key);
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch (_e) {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  safeSetLocalStorage(key, JSON.stringify(data));
}

// Site Content
// useStorage=false returns exactly what the server renders (no localStorage), which hooks use for
// their first render so hydration matches; cached values are applied right after mount.
export function getSiteContent(useStorage = true): SiteContent {
  const raw = useStorage ? safeGetLocalStorage(KEYS.content) : null;
  if (!raw) return DEFAULT_CONTENT;
  try {
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    return {
      diagnostik: {
        ...DEFAULT_CONTENT.diagnostik,
        ...parsed.diagnostik,
        assessments:
          parsed.diagnostik?.assessments && parsed.diagnostik.assessments.length > 0
            ? parsed.diagnostik.assessments
            : DEFAULT_CONTENT.diagnostik.assessments,
      },
      metodologi: {
        ...DEFAULT_CONTENT.metodologi,
        ...parsed.metodologi,
        stages: parsed.metodologi?.stages ?? DEFAULT_CONTENT.metodologi.stages,
      },
      praktisi: { ...DEFAULT_CONTENT.praktisi, ...parsed.praktisi },
      studiKasus: parsed.studiKasus ?? DEFAULT_CONTENT.studiKasus,
      faq: parsed.faq ?? DEFAULT_CONTENT.faq,
    };
  } catch (_e) {
    return DEFAULT_CONTENT;
  }
}

export function setSiteContent(data: SiteContent): void {
  save(KEYS.content, data);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("site-content-updated", { detail: data }));
    window.dispatchEvent(new Event("storage"));
  }

  // Also sync to Supabase database if configured
  if (isSupabaseConfigured && supabase) {
    supabase
      .from("site_settings")
      .upsert({
        id: "default",
        site_content: data,
        updated_at: new Date().toISOString(),
      })
      .then(
        ({ error }) => {
          if (error)
            console.warn("[ContentStore] Supabase site_content sync warning:", error.message);
        },
        (err: unknown) => console.warn("[ContentStore] Supabase site_content sync error:", err),
      );
  }
}

/**
 * Custom React Hook to subscribe to real-time SiteContent updates
 */
export function useSiteContent(): SiteContent {
  // First render must match SSR (no localStorage) to avoid React hydration error #418.
  const [content, setContent] = useState<SiteContent>(() => getSiteContent(false));

  useEffect(() => {
    function handleUpdate() {
      setContent(getSiteContent());
    }
    handleUpdate(); // apply cached content right after hydration

    // Try fetching latest from Supabase on mount
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("site_settings")
        .select("site_content")
        .eq("id", "default")
        .maybeSingle()
        .then(
          ({ data, error }) => {
            if (!error && data && data.site_content) {
              save(KEYS.content, data.site_content);
              // Use getSiteContent() to ensure proper deep-merge with DEFAULT_CONTENT
              // This prevents undefined fields when Supabase data is missing new keys (e.g. 'hint')
              setContent(getSiteContent());
            }
          },
          () => {},
        );
    }

    if (typeof window !== "undefined") {
      window.addEventListener("site-content-updated", handleUpdate);
      window.addEventListener("storage", handleUpdate);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("site-content-updated", handleUpdate);
        window.removeEventListener("storage", handleUpdate);
      }
    };
  }, []);

  return content;
}

// Pixel Config
export function getPixelConfig(useStorage = true): PixelConfig {
  return useStorage ? load(KEYS.pixels, DEFAULT_PIXELS) : DEFAULT_PIXELS;
}

export function setPixelConfig(data: PixelConfig): void {
  save(KEYS.pixels, data);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("pixel-config-updated", { detail: data }));
    window.dispatchEvent(new Event("storage"));
  }

  // Also sync to Supabase database if configured
  if (isSupabaseConfigured && supabase) {
    supabase
      .from("site_settings")
      .upsert({
        id: "default",
        pixel_config: data,
        updated_at: new Date().toISOString(),
      })
      .then(
        ({ error }) => {
          if (error) console.warn("[ContentStore] Supabase pixel sync warning:", error.message);
        },
        (err: unknown) => console.warn("[ContentStore] Supabase pixel sync error:", err),
      );
  }
}

/**
 * Custom React Hook to subscribe to real-time PixelConfig updates
 */
export function usePixelConfig(): PixelConfig {
  // First render must match SSR (no localStorage) to avoid React hydration error #418.
  const [config, setConfig] = useState<PixelConfig>(() => getPixelConfig(false));

  useEffect(() => {
    function handleUpdate() {
      setConfig(getPixelConfig());
    }
    handleUpdate(); // apply cached config right after hydration

    // Try fetching latest from Supabase on mount
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("site_settings")
        .select("pixel_config")
        .eq("id", "default")
        .maybeSingle()
        .then(
          ({ data, error }) => {
            if (!error && data && data.pixel_config) {
              const remoteConfig = { ...DEFAULT_PIXELS, ...data.pixel_config };
              save(KEYS.pixels, remoteConfig);
              setConfig(remoteConfig);
            }
          },
          () => {},
        );
    }

    if (typeof window !== "undefined") {
      window.addEventListener("pixel-config-updated", handleUpdate);
      window.addEventListener("storage", handleUpdate);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("pixel-config-updated", handleUpdate);
        window.removeEventListener("storage", handleUpdate);
      }
    };
  }, []);

  return config;
}

// Marketing Config
export function getMarketingConfig(useStorage = true): MarketingConfig {
  const loaded = useStorage ? load(KEYS.marketing, DEFAULT_MARKETING) : DEFAULT_MARKETING;
  return {
    ...loaded,
    whatsappNumber: resolveMainWhatsappNumber(loaded.whatsappNumber),
    companionWhatsappNumber: resolveSubWhatsappNumber(
      loaded.companionWhatsappNumber,
      DEFAULT_COMPANION_WHATSAPP_NUMBER,
    ),
    aiWhatsappNumber: resolveSubWhatsappNumber(loaded.aiWhatsappNumber, DEFAULT_AI_WHATSAPP_NUMBER),
  };
}

export function setMarketingConfig(data: MarketingConfig): void {
  const normalizedData: MarketingConfig = {
    ...data,
    whatsappNumber: resolveMainWhatsappNumber(data.whatsappNumber),
    companionWhatsappNumber: resolveSubWhatsappNumber(
      data.companionWhatsappNumber,
      DEFAULT_COMPANION_WHATSAPP_NUMBER,
    ),
    aiWhatsappNumber: resolveSubWhatsappNumber(data.aiWhatsappNumber, DEFAULT_AI_WHATSAPP_NUMBER),
  };
  save(KEYS.marketing, normalizedData);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("marketing-config-updated", { detail: normalizedData }));
    window.dispatchEvent(new Event("storage"));
  }

  // Also sync to Supabase database if configured
  if (isSupabaseConfigured && supabase) {
    supabase
      .from("site_settings")
      .select("site_content")
      .eq("id", "default")
      .maybeSingle()
      .then(({ data: existing }) => {
        const currentSiteContent = (existing?.site_content as Record<string, unknown>) || {};
        supabase
          .from("site_settings")
          .upsert({
            id: "default",
            whatsapp_number: normalizedData.whatsappNumber,
            wa_consult_template: normalizedData.waConsultTemplate,
            wa_followup_template: normalizedData.waFollowupTemplate,
            email_provider: normalizedData.emailProvider,
            email_api_key: normalizedData.emailApiKey,
            email_list_id: normalizedData.emailListId,
            site_content: {
              ...currentSiteContent,
              wa_group_invite_url: normalizedData.waGroupInviteUrl,
              ebook_download_url: normalizedData.ebookDownloadUrl,
              companion_whatsapp_number: normalizedData.companionWhatsappNumber,
              ai_whatsapp_number: normalizedData.aiWhatsappNumber,
            },
            updated_at: new Date().toISOString(),
          })
          .then(
            ({ error }) => {
              if (error) console.warn("[ContentStore] Supabase marketing sync warning:", error.message);
            },
            (err: unknown) => console.warn("[ContentStore] Supabase marketing sync error:", err),
          );
      });
  }
}

/**
 * Custom React Hook to subscribe to real-time MarketingConfig updates
 */
export function useMarketingConfig(): MarketingConfig {
  // First render must match SSR (no localStorage) to avoid React hydration error #418.
  const [config, setConfig] = useState<MarketingConfig>(() => getMarketingConfig(false));

  useEffect(() => {
    function handleUpdate() {
      setConfig(getMarketingConfig());
    }
    handleUpdate(); // apply cached config right after hydration

    // Try fetching latest from Supabase on mount
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("site_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle()
        .then(
          ({ data, error }) => {
            if (!error && data && data.whatsapp_number) {
              const sc = (data.site_content as Record<string, unknown>) || {};
              const remoteConfig: MarketingConfig = {
                whatsappNumber: resolveMainWhatsappNumber(data.whatsapp_number),
                companionWhatsappNumber: resolveSubWhatsappNumber(
                  sc["companion_whatsapp_number"] as string | undefined,
                  DEFAULT_COMPANION_WHATSAPP_NUMBER,
                ),
                aiWhatsappNumber: resolveSubWhatsappNumber(
                  sc["ai_whatsapp_number"] as string | undefined,
                  DEFAULT_AI_WHATSAPP_NUMBER,
                ),
                waConsultTemplate: data.wa_consult_template || DEFAULT_MARKETING.waConsultTemplate,
                waFollowupTemplate:
                  data.wa_followup_template || DEFAULT_MARKETING.waFollowupTemplate,
                emailProvider: data.email_provider || DEFAULT_MARKETING.emailProvider,
                emailApiKey: data.email_api_key || "",
                emailListId: data.email_list_id || "",
                ebookDownloadUrl:
                  (sc["ebook_download_url"] as string) || DEFAULT_MARKETING.ebookDownloadUrl || "",
                waGroupInviteUrl:
                  (sc["wa_group_invite_url"] as string) || DEFAULT_MARKETING.waGroupInviteUrl || "",
              };
              save(KEYS.marketing, remoteConfig);
              setConfig(remoteConfig);
            }
          },
          () => {},
        );
    }

    if (typeof window !== "undefined") {
      window.addEventListener("marketing-config-updated", handleUpdate);
      window.addEventListener("storage", handleUpdate);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("marketing-config-updated", handleUpdate);
        window.removeEventListener("storage", handleUpdate);
      }
    };
  }, []);

  return config;
}

/**
 * Dynamic WhatsApp Follow-Up Message Formatter
 * Replaces variables {nama}, {test}, and {hasil} in waFollowupTemplate
 */
export function formatWaFollowupMessage(params: {
  nama: string;
  test: string;
  hasil: string;
}): string {
  const config = getMarketingConfig();
  const template = config.waFollowupTemplate || DEFAULT_MARKETING.waFollowupTemplate;

  return template
    .replace(/{nama}/gi, params.nama || "Ibu")
    .replace(/{test}/gi, params.test || "Diagnostik Mandiri")
    .replace(/{hasil}/gi, params.hasil || "Luka Batin");
}

// Template
export function getActiveTemplate(): TemplateId {
  const raw = safeGetLocalStorage(KEYS.template);
  if (!raw) return DEFAULT_TEMPLATE;
  return raw as TemplateId;
}

export function setActiveTemplate(id: TemplateId): void {
  safeSetLocalStorage(KEYS.template, id);
}
