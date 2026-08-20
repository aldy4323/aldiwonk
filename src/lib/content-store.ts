import { useState, useEffect } from "react";

/**
 * Content Store — aldiwonk authority page

 * Manages all editable content, pixel config, marketing config, and template selection.
 * Uses localStorage for persistence. All data is keyed per namespace.
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export interface SiteContent {
  diagnostik: {
    sectionTitle: string;
    sectionDesc: string;
    hint: string;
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
  tiktokPixelId: string;
  gtmId: string;
  ga4Id: string;
}

export interface MarketingConfig {
  whatsappNumber: string;
  waConsultTemplate: string;
  waFollowupTemplate: string;
  emailProvider: "none" | "brevo" | "mailchimp" | "convertkit";
  emailApiKey: string;
  emailListId: string;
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

export const DEFAULT_CONTENT: SiteContent = {
  diagnostik: {
    sectionTitle: "Sebelum memutuskan apa pun, ketahui dulu posisi Anda hari ini.",
    sectionDesc:
      "Silakan pilih 1 test diagnostik mandiri di bawah ini yang paling menggambarkan kondisi Anda saat ini (hanya butuh ± 2 menit). Gratis, 100% rahasia, dan tanpa penghakiman.",
    hint: "Cukup pilih 1 test yang paling mewakili masalah Anda. Jika bingung mau mulai dari mana, disarankan memilih TEST 01.",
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
        d: "Pelepasan residu amarah, panik, dan bayangan traumatis melalui Hipnoterapi Klinis Terintegrasi. Kita menurunkan intensitas memori emosional sehingga tubuh Anda berhenti bereaksi berlebihan terhadap pemicu harian.",
        o: ["Tidur kembali nyenyak", "Reaksi panik menurun drastis", "Bayangan intrusif melemah"],
      },
      {
        n: "Stage 02",
        t: "Mindset Reframing",
        s: "Level Kognitif",
        d: "Membongkar false guilt (\u201cjangan-jangan ini salah saya\u201d), merekonstruksi harga diri, dan menyusun healthy boundaries melalui Trauma-Informed Coaching yang terstruktur.",
        o: ["Rasa bersalah palsu terurai", "Harga diri kembali berdiri", "Batas diri yang tegas & sehat"],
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
    credentials: "CHt · CI · C.LC — Trauma Recovery Specialist & Founder Teman Move On",
    quote:
      "\u201cSaya tidak pernah bertanya \u2018kenapa kamu bertahan?\u2019. Pertanyaan itu hanya menambah luka. Saya bertanya: apa yang perlu kita lepaskan lebih dulu agar Anda bisa berpikir jernih?\u201d",
    bio1:
      "Selama bertahun-tahun mendampingi wanita korban perselingkuhan, saya menemukan satu pola yang berulang: mereka datang bukan karena kurang kuat, tetapi karena sudah terlalu lama kuat sendirian.",
    bio2:
      "Pendekatan saya berbasis sains dan praktik klinis, bukan dogma atau ceramah moral. Tidak ada penghakiman terhadap keputusan Anda — baik Anda memilih memperbaiki hubungan maupun mengakhirinya.",
    bio3:
      "Melalui ekosistem Teman Move On, saya memandu proses pemulihan privat 1-on-1 dan membangun ruang aman bagi wanita yang ingin kembali memiliki dirinya sendiri — tenang, berdaulat, dan utuh.",
    stats: [
      ["92%", "Klien Melaporkan Penurunan Reaksi Panik Fisik dalam 3 Sesi"],
      ["1.000+", "Jam Pendampingan Pemulihan Trauma & Coaching"],
      ["100%", "Kerahasiaan Terjamin (Non-Disclosure Commitment)"],
    ],
    credList: [
      ["Trauma Specialist", "Spesialisasi Pemulihan Trauma — pendampingan berbasis metode bawah sadar & pemulihan luka batin akibat pengkhianatan."],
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
      turn: "Stage 01 melepaskan memori emosional atas kejadian pengkhianatan sehingga reaksi panik meredam. Stage 02 membongkar keyakinan \"saya kurang menarik makanya dia mencari yang lain\". Stage 03 menyusun kesepakatan rekonsiliasi terukur dengan syarat transparansi yang jelas.",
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
        "Mengambil keputusan berpisah dengan tenang dan bermartabat, tanpa drama dan tanpa dendam. Kembali produktif, mendapat promosi, dan menyebut dirinya \"pertama kalinya merasa memiliki hidup saya sendiri\".",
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
  metaPixelId: "",
  tiktokPixelId: "",
  gtmId: "",
  ga4Id: "",
};

export const DEFAULT_MARKETING: MarketingConfig = {
  whatsappNumber: "6287858087062",
  waConsultTemplate:
    "Halo Coach Aldi Wonk, saya ingin menjadwalkan Konsultasi Privat 1-on-1 terkait pemulihan trauma perselingkuhan.\n\nInisial: \nUsia: \nKondisi singkat yang saya rasakan: \nWaktu yang saya inginkan: \n\nTerima kasih.",
  waFollowupTemplate:
    "Halo Kak {nama}, saya Coach Aldi Wonk Aksan.\n\nSaya melihat Anda baru saja menyelesaikan test diagnostik {test} dengan hasil \"{hasil}\".\n\nSaya ingin menyapa dan menawarkan ruang aman jika Kakak ingin mendiskusikan langkah pemulihan terbaik. Kapan ada waktu luang untuk ngobrol santai? Terima kasih.",
  emailProvider: "none",
  emailApiKey: "",
  emailListId: "",
};

export const DEFAULT_TEMPLATE: TemplateId = "navy-authority";

// ─────────────────────────────────────────────
// GETTERS & SETTERS
// ─────────────────────────────────────────────

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn("[ContentStore] Failed to save:", key, err);
  }
}

// Site Content
export function getSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(KEYS.content);
    if (!raw) return DEFAULT_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    return {
      diagnostik: { ...DEFAULT_CONTENT.diagnostik, ...parsed.diagnostik },
      metodologi: {
        ...DEFAULT_CONTENT.metodologi,
        ...parsed.metodologi,
        stages: parsed.metodologi?.stages ?? DEFAULT_CONTENT.metodologi.stages,
      },
      praktisi: { ...DEFAULT_CONTENT.praktisi, ...parsed.praktisi },
      studiKasus: parsed.studiKasus ?? DEFAULT_CONTENT.studiKasus,
      faq: parsed.faq ?? DEFAULT_CONTENT.faq,
    };
  } catch {
    return DEFAULT_CONTENT;
  }
}

export function setSiteContent(data: SiteContent): void {
  save(KEYS.content, data);
}

// Pixel Config
export function getPixelConfig(): PixelConfig {
  return load(KEYS.pixels, DEFAULT_PIXELS);
}

export function setPixelConfig(data: PixelConfig): void {
  save(KEYS.pixels, data);
}

// Marketing Config
export function getMarketingConfig(): MarketingConfig {
  return load(KEYS.marketing, DEFAULT_MARKETING);
}

export function setMarketingConfig(data: MarketingConfig): void {
  save(KEYS.marketing, data);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("marketing-config-updated", { detail: data }));
  }
}

/**
 * Custom React Hook to subscribe to real-time MarketingConfig updates
 */
export function useMarketingConfig(): MarketingConfig {
  const [config, setConfig] = useState<MarketingConfig>(() => getMarketingConfig());

  useEffect(() => {
    function handleUpdate() {
      setConfig(getMarketingConfig());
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
  try {
    const raw = localStorage.getItem(KEYS.template);
    if (!raw) return DEFAULT_TEMPLATE;
    return raw as TemplateId;
  } catch {
    return DEFAULT_TEMPLATE;
  }
}

export function setActiveTemplate(id: TemplateId): void {
  try {
    localStorage.setItem(KEYS.template, id);
  } catch {
    //
  }
}

