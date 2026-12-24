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
  content: "aldiwonk_site_content_v2",
  pixels: "aldiwonk_pixels_v1",
  marketing: "aldiwonk_marketing_v2",
  template: "aldiwonk_template_v1",
};

/**
 * Version of the site copy. Content stored without this version (older copy in Supabase or in a
 * visitor's browser) is ignored, so it can never replace the current text after the page loads.
 */
const SITE_CONTENT_VERSION = 2;

/** Old WhatsApp templates still stored in the database use wording we no longer send. */
function isLegacyTemplate(text: string | null | undefined): boolean {
  return /trauma|luka batin|test diagnostik/i.test(text || "");
}

// ─────────────────────────────────────────────
// DEFAULT VALUES
// ─────────────────────────────────────────────

export const DEFAULT_ASSESSMENTS: AssessmentItem[] = [
  {
    id: "luka-batin",
    code: "REFLEKSI 01",
    title: "Mengenali Kebutuhan Saat Ini",
    subtitle: "Enam pertanyaan singkat untuk melihat apa yang sudah jelas dan apa yang masih perlu dipikirkan.",
    recommended: true,
    active: true,
    points: [
      "Kebutuhan yang ingin didahulukan",
      "Dukungan yang sudah tersedia",
      "Hal yang ingin dibahas lebih lanjut",
    ],
    questions: [
      "Saya tahu apa yang paling ingin saya bahas saat ini.",
      "Saya punya waktu untuk diri sendiri dalam seminggu.",
      "Saya punya seseorang yang bisa saya ajak bicara.",
      "Saya bisa menyampaikan kebutuhan saya kepada pasangan.",
      "Saya tahu keputusan mana yang tidak perlu diambil sekarang.",
      "Saya tahu satu langkah kecil yang ingin saya coba minggu ini.",
    ],
    options: [
      { label: "Belum", value: 0 },
      { label: "Kadang-kadang", value: 1 },
      { label: "Sering", value: 2 },
      { label: "Sudah", value: 3 },
    ],
    bands: [
      {
        max: 6,
        level: "Mulai dari satu kebutuhan",
        verdict:
          "Masih banyak hal yang belum jelas, dan itu tidak apa-apa. Pilih satu kebutuhan yang paling penting untuk dibahas lebih dulu.",
      },
      {
        max: 12,
        level: "Beberapa hal mulai jelas",
        verdict:
          "Sebagian kebutuhan sudah terlihat. Lihat kembali jawaban Belum dan pilih satu untuk dipikirkan minggu ini.",
      },
      {
        max: 18,
        level: "Siap menyusun langkah",
        verdict:
          "Kebutuhan utama sudah cukup jelas. Langkah berikutnya bisa berupa rencana sederhana dengan waktu yang realistis.",
      },
    ],
  },
  {
    id: "suami-pelakor",
    code: "REFLEKSI 02",
    title: "Menentukan Batas dalam Rumah Tangga",
    subtitle: "Membantu menuliskan batas yang penting dan cara menyampaikannya.",
    active: true,
    points: [
      "Batas yang ingin disepakati",
      "Cara menyampaikannya",
      "Langkah bila batas tidak dihormati",
    ],
    questions: [
      "Saya bisa menyebutkan batas yang penting bagi saya.",
      "Saya sudah menyampaikan batas itu dengan kalimat yang jelas.",
      "Saya tahu waktu yang tepat untuk membicarakannya.",
      "Saya tahu apa yang akan saya lakukan bila batas itu tidak dihormati.",
      "Saya dan pasangan punya kesepakatan tentang keterbukaan.",
      "Saya punya orang yang bisa dihubungi bila butuh bantuan.",
    ],
    options: [
      { label: "Belum", value: 0 },
      { label: "Kadang-kadang", value: 1 },
      { label: "Sering", value: 2 },
      { label: "Sudah", value: 3 },
    ],
    bands: [
      {
        max: 6,
        level: "Mulai dari satu batas",
        verdict:
          "Tuliskan satu batas yang paling penting dengan kalimat sederhana. Tidak perlu semuanya sekaligus.",
      },
      {
        max: 12,
        level: "Batas mulai terbentuk",
        verdict:
          "Beberapa batas sudah jelas. Berikutnya, pikirkan cara dan waktu untuk menyampaikannya.",
      },
      {
        max: 18,
        level: "Batas sudah cukup jelas",
        verdict:
          "Batas sudah jelas. Tinjau kembali secara berkala apakah masih sesuai dengan kebutuhan.",
      },
    ],
  },
  {
    id: "bertahan-vs-lepas",
    code: "REFLEKSI 03",
    title: "Menimbang Pilihan ke Depan",
    subtitle: "Pertanyaan untuk melihat pilihan dengan lebih runtut, tanpa mengarahkan ke satu keputusan.",
    active: true,
    points: [
      "Hal yang penting bagi keputusan ini",
      "Informasi yang masih dibutuhkan",
      "Kesiapan praktis",
    ],
    questions: [
      "Saya tahu hal yang paling penting bagi saya dalam keputusan ini.",
      "Saya sudah memikirkan lebih dari satu pilihan.",
      "Saya punya informasi yang cukup tentang keuangan rumah tangga.",
      "Saya sudah memikirkan kebutuhan anak dalam setiap pilihan.",
      "Saya memberi diri saya waktu sebelum memutuskan.",
      "Saya tahu kepada siapa saya bisa meminta masukan.",
    ],
    options: [
      { label: "Belum", value: 0 },
      { label: "Kadang-kadang", value: 1 },
      { label: "Sering", value: 2 },
      { label: "Sudah", value: 3 },
    ],
    bands: [
      {
        max: 6,
        level: "Kumpulkan informasi dulu",
        verdict:
          "Belum perlu memutuskan sekarang. Mulai dari informasi yang masih kurang.",
      },
      {
        max: 12,
        level: "Pilihan mulai terlihat",
        verdict:
          "Beberapa pilihan sudah terlihat. Tuliskan hal yang penting dari masing-masing.",
      },
      {
        max: 18,
        level: "Pilihan sudah cukup runtut",
        verdict:
          "Pilihan sudah dipikirkan dengan runtut. Keputusan tetap boleh diambil perlahan.",
      },
    ],
  },
];

export const DEFAULT_CONTENT: SiteContent = {
  diagnostik: {
    sectionTitle: "Latihan refleksi singkat, gratis.",
    sectionDesc:
      "Pilih satu topik yang ingin dipikirkan. Ini bahan refleksi, bukan tes psikologi atau diagnosis.",
    hint: "Kalau bingung memilih, mulai dari Refleksi 01.",
    assessments: DEFAULT_ASSESSMENTS,
  },
  metodologi: {
    sectionTitle: "Tiga tahap dalam sesi coaching",
    sectionDesc: "Urutannya bisa disesuaikan dengan kebutuhan masing-masing klien.",
    stages: [
      {
        n: "Tahap 1",
        t: "Memahami Situasi",
        s: "Bercerita dengan bahasa sendiri",
        d: "Membahas apa yang sedang terjadi dan apa yang paling ingin dibicarakan, tanpa penghakiman.",
        o: ["Topik utama yang ingin dibahas", "Kebutuhan yang didahulukan"],
      },
      {
        n: "Tahap 2",
        t: "Menentukan Batas",
        s: "Memperjelas hal yang penting",
        d: "Menyusun batas dan cara menyampaikannya dengan tenang dan tegas.",
        o: ["Batas yang ingin disepakati", "Kalimat untuk menyampaikannya"],
      },
      {
        n: "Tahap 3",
        t: "Menyusun Langkah",
        s: "Memilih dengan pertimbangan",
        d: "Menimbang pilihan dan menyusun langkah yang realistis. Keputusan tetap di tangan klien.",
        o: ["Pilihan dan pertimbangannya", "Langkah kecil berikutnya"],
      },
    ],
  },
  praktisi: {
    name: "Aldi Wonk Aksan",
    credentials: "Mindset & Relationship Coach · Founder Teman Move On",
    quote:
      "\u201cSaya tidak bertanya \u2018kenapa kamu bertahan?\u2019. Saya bertanya: apa yang paling penting untuk kita bahas hari ini?\u201d",
    bio1: "Saya mendampingi perempuan membahas situasi rumah tangga setelah perselingkuhan lewat sesi coaching online.",
    bio2: "Sesi berjalan netral. Saya tidak mendorong siapa pun untuk bertahan atau berpisah.",
    bio3: "Melalui Teman Move On, saya juga menyiapkan audio, video, dan latihan refleksi yang bisa diikuti dari rumah.",
    stats: [],
    credList: [],
  },
  // Only real stories with written consent and no physical/health claims. Hidden while empty.
  studiKasus: [],
  faq: [
    {
      q: "Apakah ini terapi atau layanan medis?",
      a: "Bukan. Ini layanan coaching dan edukasi. Untuk kebutuhan medis atau psikologis, silakan hubungi tenaga profesional.",
    },
    {
      q: "Bagaimana sesi berlangsung?",
      a: "Sesi berlangsung online lewat Zoom atau WhatsApp, 60 atau 90 menit. Boleh tanpa kamera.",
    },
    {
      q: "Apakah saya akan diarahkan untuk bertahan atau berpisah?",
      a: "Tidak. Sesi membantu menimbang pilihan. Keputusan sepenuhnya milik Anda.",
    },
    {
      q: "Bagaimana data saya digunakan?",
      a: "Data dipakai untuk menjalankan layanan dan mengukur kinerja situs serta iklan. Isi cerita dan jawaban refleksi tidak dikirim ke Meta. Rinciannya ada di halaman Kebijakan Privasi.",
    },
    {
      q: "Apakah saya harus menceritakan semuanya?",
      a: "Tidak. Anda boleh memakai inisial dan memilih sendiri apa yang ingin dibahas.",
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
    "Halo Coach Aldi, saya ingin bertanya tentang Konsultasi Privat 1-on-1.\n\nNama/inisial: \nWaktu yang nyaman: \n\nTerima kasih.",
  waFollowupTemplate:
    "Halo {nama}, saya Coach Aldi Wonk Aksan. Terima kasih sudah mengisi latihan refleksi. Kalau ada yang ingin ditanyakan, silakan balas pesan ini.",
  emailProvider: "self-hosted",
  emailApiKey: "",
  emailListId: "",
  smtpHost: "",
  smtpPort: 465,
  smtpSecure: true,
  smtpUser: "",
  smtpPass: "",
  senderEmail: "halo@aldiwonkaksan.com",
  senderName: "Aldi Wonk Aksan",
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
    const client = supabase;
    // Merge: the same JSON column also holds the sambutan page, e-book and group link.
    client
      .from("site_settings")
      .select("site_content")
      .eq("id", "default")
      .maybeSingle()
      .then(({ data: existing, error: readError }) => {
        if (readError) {
          console.warn("[ContentStore] Supabase site_content read warning:", readError.message);
          return;
        }
        return client
          .from("site_settings")
          .upsert({
            id: "default",
            site_content: {
              ...((existing?.site_content as Record<string, unknown>) || {}),
              ...data,
              content_version: SITE_CONTENT_VERSION,
            },
            updated_at: new Date().toISOString(),
          })
          .then(({ error }) => {
            if (error)
              console.warn("[ContentStore] Supabase site_content sync warning:", error.message);
          });
      });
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
            if (!error && data?.site_content?.content_version === SITE_CONTENT_VERSION) {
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
                waConsultTemplate:
                  data.wa_consult_template && !isLegacyTemplate(data.wa_consult_template)
                    ? data.wa_consult_template
                    : DEFAULT_MARKETING.waConsultTemplate,
                waFollowupTemplate:
                  data.wa_followup_template && !isLegacyTemplate(data.wa_followup_template)
                    ? data.wa_followup_template
                    : DEFAULT_MARKETING.waFollowupTemplate,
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
