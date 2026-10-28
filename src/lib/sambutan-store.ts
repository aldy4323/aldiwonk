/**
 * Sambutan Store — Ruang Sambutan WA Khusus Prospek / Welcoming Group
 * Aldi Wonk Aksan
 *
 * Mengelola konten dinamis untuk /sambutan:
 * - Daftar video sambutan (tambah, edit, hapus, urutkan)
 * - Audio relaksasi vagus nerve
 * - Pengaturan pesan WhatsApp konversi
 *
 * Persistensi: localStorage + event broadcast untuk update seketika
 */

export interface WelcomeVideoItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  videoUrl: string;
  keyPoints?: string[];
}

export interface WelcomeAudioConfig {
  title: string;
  subtitle: string;
  audioUrl: string;
  duration: string;
}

export interface WelcomeWaConfig {
  targetPhone: string;
  ctaText: string;
  messageTemplate: string;
}

export interface WelcomePageContent {
  headline: string;
  subheadline: string;
  password?: string;
  videos: WelcomeVideoItem[];
  audio: WelcomeAudioConfig;
  wa: WelcomeWaConfig;
  updatedAt: string;
}

export const DEFAULT_THREE_VIDEOS: WelcomeVideoItem[] = [
  {
    id: "vid-1",
    badge: "Video 1: Pengantar",
    title: "Bunda, Lelahmu Sangat Valid (Kamu Tidak Sedang Menjadi Ibu yang Gagal)",
    description:
      "Pernahkah Bunda tiba-tiba ingin menangis sendiri di kamar mandi, atau merasa bersalah setelah membentak anak? Di video pembuka ini, Mas Aldi Wonk Aksan menjelaskan mengapa reaksi tubuh dan emosi Bunda bukanlah tanda kelemahan, melainkan alarm batin yang sudah terlalu lama berjuang.",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    keyPoints: [
      "Amarah & Kecemasan adalah Bentuk Perlindungan Diri: Tubuh Bunda sedang berusaha melindungi diri dari rasa sakit yang belum tuntas di masa lalu.",
      "Menjadi Lelah Bukan Berarti Tidak Bersyukur: Bunda tetap seorang ibu dan istri yang hebat, meskipun saat ini sedang kehabisan energi batin.",
      "Pemulihan Membutuhkan Ruang Aman: Bunda tidak perlu pura-pura kuat di sini. Lepaskan topeng ketegaranmu sejenak.",
    ],
  },
  {
    id: "vid-2",
    badge: "Video 2: Akar Luka",
    title: "Mengapa Emosi Bunda Mudah Meledak atau Tiba-tiba Hampa? (Memahami Luka Batin & Inner Child)",
    description:
      "Seringkali rasa marah yang meledak pada hal-hal kecil di rumah sebenarnya bukan karena kesalahan anak atau suami, melainkan luka masa lalu dan sistem saraf batin yang terabaikan. Mas Aldi mengupas tuntas rahasia di balik pemicu emosi Bunda.",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    keyPoints: [
      "Saraf Tubuh Merekam Memori Luka (The Body Keeps The Score): Respon fisik seperti dada sesak atau emosi meledak dipicu oleh memori lama yang belum dipulihkan.",
      "Bukan Salah Bunda Semata: Pemicu dari luar hanyalah tombol pembuka luka lama yang terpendam di alam bawah sadar.",
      "Menyadari Adalah 50% Pemulihan: Saat Bunda berhenti menyalahkan diri sendiri, proses pemulihan sejati baru bisa dimulai.",
    ],
  },
  {
    id: "vid-3",
    badge: "Video 3: Langkah Pulih",
    title: "3 Cara Sederhana Memeluk Diri Sendiri Mulai Hari Ini (Starter Kit Pulih)",
    description:
      "Bunda tidak perlu menunggu sampai punya waktu luang berjam-jam untuk mulai memulihkan batin. Pelajari 3 ritual mikro yang menenangkan hati dalam video ini yang bisa langsung Bunda praktekkan hari ini juga.",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    keyPoints: [
      "Teknik Jeda 90 Detik: Berikan waktu bagi sistem saraf untuk bernapas sebelum merespons situasi menegangkan.",
      "Berdamai dengan Mom-Guilt: Mengakui rasa bersalah dan menggantinya dengan welas asih pada diri sendiri.",
      "Melangkah Bersama Komunitas: Jangan memikul luka ini sendirian lagi. Ada ruang bertumbuh dan konsultasi privat bersama Mas Aldi.",
    ],
  },
];

export const DEFAULT_SAMBUTAN_CONTENT: WelcomePageContent = {
  headline: "Ruang Tenang & Starter Kit Pemulihan Batin",
  subheadline:
    "Selamat datang di ruang aman Bunda. Tarik napas perlahan... Bunda tidak sendirian lagi.",
  password: "bangkit",
  videos: DEFAULT_THREE_VIDEOS,
  audio: {
    title: "Latihan Napas Tenang (5 Menit Menurunkan Detak Jantung & Sesak di Dada)",
    subtitle:
      "Audio terarah dengan alunan relaksasi sungai pegunungan untuk meredakan kecemasan dan mengaktifkan saraf vagus tubuh Bunda.",
    audioUrl: "https://actions.google.com/sounds/v1/nature/stream_water.ogg",
    duration: "08:00",
  },
  wa: {
    targetPhone: "6285183041984",
    ctaText: "💬 Bicarakan yang Bunda Rasakan ke Mas Aldi (Privat & Rahasia)",
    messageTemplate:
      "Halo Mas Aldi Wonk Aksan, saya Bunda (dari Ruang Sambutan Komunitas). Saya baru saja menonton materi sambutan dan ingin berkonsultasi privat mengenai luka batin yang sedang saya hadapi...",
  },
  updatedAt: new Date().toISOString(),
};

const STORAGE_KEY = "ruang_sambutan_content_v2";
const BROADCAST_EVENT = "ruang_sambutan_content_updated";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function getSambutanContent(): WelcomePageContent {
  if (!isBrowser()) return DEFAULT_SAMBUTAN_CONTENT;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAMBUTAN_CONTENT;
    const parsed = JSON.parse(raw) as Partial<WelcomePageContent>;

    // Ensure valid videos list
    let videos =
      Array.isArray(parsed.videos) && parsed.videos.length > 0
        ? parsed.videos
        : DEFAULT_THREE_VIDEOS;

    // Jika di localStorage cuma ada 1 video default lama, otomatis upgrade ke 3 video lengkap
    if (videos.length === 1 && videos[0]?.id === "vid-1") {
      videos = DEFAULT_THREE_VIDEOS;
    }

    return {
      headline: parsed.headline || DEFAULT_SAMBUTAN_CONTENT.headline,
      subheadline: parsed.subheadline || DEFAULT_SAMBUTAN_CONTENT.subheadline,
      password: parsed.password || DEFAULT_SAMBUTAN_CONTENT.password || "bangkit",
      videos,
      audio: {
        ...DEFAULT_SAMBUTAN_CONTENT.audio,
        ...(parsed.audio || {}),
      },
      wa: {
        ...DEFAULT_SAMBUTAN_CONTENT.wa,
        ...(parsed.wa || {}),
      },
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch (err) {
    console.error("[SambutanStore] Failed to parse content:", err);
    return DEFAULT_SAMBUTAN_CONTENT;
  }
}

export function saveSambutanContent(content: WelcomePageContent): void {
  if (!isBrowser()) return;
  try {
    const updated = {
      ...content,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    // Kirim event agar tab lain / komponen lain langsung update tanpa reload
    window.dispatchEvent(new CustomEvent(BROADCAST_EVENT, { detail: updated }));
  } catch (err) {
    console.error("[SambutanStore] Failed to save content:", err);
  }
}

export function resetSambutanContent(): WelcomePageContent {
  if (isBrowser()) {
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(
        new CustomEvent(BROADCAST_EVENT, { detail: DEFAULT_SAMBUTAN_CONTENT }),
      );
    } catch (err) {
      console.error("[SambutanStore] Failed to reset content:", err);
    }
  }
  return DEFAULT_SAMBUTAN_CONTENT;
}

/**
 * Muat 3 video rekomendasi Mas Aldi tanpa mereset konfigurasi audio atau WA
 */
export function resetToThreeDefaultVideos(): WelcomePageContent {
  const current = getSambutanContent();
  const updated: WelcomePageContent = {
    ...current,
    videos: DEFAULT_THREE_VIDEOS,
    updatedAt: new Date().toISOString(),
  };
  saveSambutanContent(updated);
  return updated;
}

/**
 * Format YouTube link to embed url automatically
 */
export function formatYouTubeEmbed(url: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.includes("youtube.com/embed/")) return trimmed;

  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = trimmed.match(regExp);

  if (match && match[2] && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}?rel=0&modestbranding=1`;
  }

  // Jika berupa ID murni
  if (trimmed.length === 11 && !trimmed.includes("/")) {
    return `https://www.youtube.com/embed/${trimmed}?rel=0&modestbranding=1`;
  }

  return trimmed;
}

export { BROADCAST_EVENT };
