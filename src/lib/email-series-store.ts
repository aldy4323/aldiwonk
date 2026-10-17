import { supabase, isSupabaseConfigured } from "./supabase";

export interface EmailSeriesStep {
  id: string;
  stepNumber: number;
  delayDays: number; // 0 for instant, 2 for day 2, 4 for day 4, 7 for day 7
  title: string;
  subject: string;
  bodyContent: string;
  isActive: boolean;
  ctaText?: string;
  ctaUrl?: string;
}

export interface EmailBroadcastRecord {
  id: string;
  title: string;
  subject: string;
  bodyContent: string;
  recipientsCount: number;
  status: "draft" | "sent" | "failed";
  sentAt?: string;
}

export interface EmailDeliveryLog {
  id: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  stepTitle?: string;
  status: "sent" | "failed";
  sentAt: string;
  errorMessage?: string;
}

const STORAGE_KEYS = {
  series: "aldiwonk_email_series_v1",
  broadcasts: "aldiwonk_email_broadcasts_v1",
  logs: "aldiwonk_email_logs_v1",
};

export const DEFAULT_EMAIL_SERIES: EmailSeriesStep[] = [
  {
    id: "step-1-welcome",
    stepNumber: 1,
    delayDays: 0,
    title: "Email #1: Sambutan Instan & Akses E-Book / Grup (Hari 0)",
    subject: "Akses E-Book Panduan Pemulihan & Undangan Ruang Edukasi — Coach Aldi Wonk",
    bodyContent: `Halo Kak {nama},\n\nTerima kasih telah mengambil langkah pertama untuk memulihkan ketenangan batin Anda.\n\nSesuai janji saya, silakan akses materi yang telah saya siapkan untuk Anda di bawah ini:\n\n📖 E-Book Panduan: {link_ebook}\n👥 Undangan Grup Edukasi: {link_grup}\n\nLuka batin akibat pengkhianatan bukanlah kelemahan, melainkan respons alami tubuh dan pikiran bawah sadar yang berusaha melindungi diri Anda. Di ruang ini, privasi dan martabat Anda sepenuhnya terjaga.\n\nSemoga panduan ini menjadi lentera awal dalam perjalanan pemulihan kedaulatan diri Kak {nama}.\n\nHangat,\nAldi Wonk Aksan (CHt, CI)\nSpesialis Hipnoterapi Klinis & Pemulihan Trauma`,
    isActive: true,
    ctaText: "Akses E-Book Panduan Sekarang",
    ctaUrl: "{link_ebook}",
  },
  {
    id: "step-2-sains-luka-batin",
    stepNumber: 2,
    delayDays: 2,
    title: "Email #2: Sains Luka Batin & Pikiran Bawah Sadar (Hari 2)",
    subject: "Mengapa rasa sakit akibat perselingkuhan terasa begitu nyata di fisik kita?",
    bodyContent: `Halo Kak {nama},\n\nBanyak klien eksekutif dan profesional bertanya kepada saya:\n\"Coach, kejadian itu sudah berlalu beberapa waktu, tapi kenapa dada saya masih terasa sesak, sulit tidur nyenyak, atau tiba-tiba cemas hebat saat melihat hal kecil?\"\n\nJawabannya sederhana: Trauma perselingkuhan tidak tersimpan di pikiran logika (otak sadar), melainkan tersimpan di Amigdala dan Sistem Saraf Somatik (Pikiran Bawah Sadar).\n\nItulah sebabnya nasihat logis seperti \"ikhlaskan saja\" atau \"lupakan masa lalu\" seringkali tidak bekerja, karena logika hanya mengendalikan 12% dari respons mental kita, sedangkan 88% dikendalikan oleh bawah sadar.\n\nJangan salahkan diri Kak {nama} jika saat ini masih merasa lelah. Tubuh Anda hanya sedang memegang memori emosional yang butuh dipandu untuk dilepaskan secara aman.\n\nTetap kuatkan langkah hari ini.\n\nSalam damai,\nAldi Wonk Aksan`,
    isActive: true,
  },
  {
    id: "step-3-jebakan-overthinking",
    stepNumber: 3,
    delayDays: 4,
    title: "Email #3: 3 Jebakan Pikiran Pasca Perselingkuhan (Hari 4)",
    subject: "3 Jebakan pikiran yang sering memperlambat pemulihan Anda",
    bodyContent: `Halo Kak {nama},\n\nPasca pengkhianatan, pikiran manusia biasanya masuk ke dalam mode survival dan mengalami 3 jebakan umum ini:\n\n1. False Guilt (Menyalahkan Diri Sendiri): Muncul pertanyaan menyiksa seperti \"Apa kurangnya saya?\"\n2. Compulsive Checking (Pemeriksaan Kompulsif): Selalu waspada berlebihan, mengecek ponsel pasangan, atau memutar ulang skenario buruk berulang kali.\n3. Catastrophic Forecasting (Masa Depan Hancur): Merasa tidak akan pernah bisa bahagia atau mempercayai siapa pun lagi.\n\nKetiga hal di atas adalah ilusi rasa takut bawah sadar. Anda tidak pantas menanggung beban kesalahan yang dilakukan orang lain.\n\nKetika muatan emosi negatifnya dinetralkan melalui hipnoterapi klinis terarah, pikiran Anda akan kembali jernih dan tenang tanpa perlu hidup dalam ketakutan.\n\nHangat,\nCoach Aldi Wonk Aksan`,
    isActive: true,
  },
  {
    id: "step-4-pintu-konsultasi",
    stepNumber: 4,
    delayDays: 7,
    title: "Email #4: Pintu Terbuka Konsultasi Privat 1-on-1 (Hari 7)",
    subject: "Jika Anda membutuhkan ruang aman untuk melangkah ke depan...",
    bodyContent: `Halo Kak {nama},\n\nSudah satu minggu sejak Kakak mengunduh panduan pemulihan.\n\nJika saat ini Kak {nama} merasa lelah berjuang sendirian dengan beban emosi yang berat, dan menginginkan pendampingan privat yang 100% terjaga kerahasiaannya (NDA Protected), saya membuka beberapa slot terbatas untuk Konsultasi Privat 1-on-1.\n\nDalam sesi ini, kita akan:\n✓ Mengidentifikasi akar pemicu kecemasan bawah sadar Anda\n✓ Melakukan restrukturisasi emosi agar terbebas dari siklus trauma\n✓ Menyusun peta jalan pemulihan hidup & kedaulatan diri Anda\n\nJika Anda merasa ini saat yang tepat untuk mengambil kembali ketenangan batin Anda, silakan hubungi saya secara langsung:\n\nKonsultasi Privat WhatsApp: {link_konsultasi}\n\nSaya siap mendampingi Anda di ruang aman ini.\n\nSalam hormat,\nAldi Wonk Aksan (CHt, CI, C.LC)`,
    isActive: true,
    ctaText: "Jadwalkan Konsultasi Privat 1-on-1",
    ctaUrl: "{link_konsultasi}",
  },
];

export function getEmailSeries(): EmailSeriesStep[] {
  if (typeof window === "undefined") return DEFAULT_EMAIL_SERIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.series);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.series, JSON.stringify(DEFAULT_EMAIL_SERIES));
      return DEFAULT_EMAIL_SERIES;
    }
    return JSON.parse(raw);
  } catch (_e) {
    return DEFAULT_EMAIL_SERIES;
  }
}

export function saveEmailSeries(steps: EmailSeriesStep[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.series, JSON.stringify(steps));
    window.dispatchEvent(new CustomEvent("email-series-updated", { detail: steps }));
  } catch (err) {
    console.error("Gagal menyimpan email series:", err);
  }

  // Sync to Supabase if available
  if (isSupabaseConfigured && supabase) {
    supabase
      .from("email_sequences")
      .upsert(
        steps.map((s) => ({
          id: s.id,
          step_number: s.stepNumber,
          delay_days: s.delayDays,
          title: s.title,
          subject: s.subject,
          body_content: s.bodyContent,
          is_active: s.isActive,
          cta_text: s.ctaText || null,
          cta_url: s.ctaUrl || null,
          updated_at: new Date().toISOString(),
        })),
        { onConflict: "id" },
      )
      .then(({ error }) => {
        if (error) console.warn("Supabase email_sequences sync notice:", error.message);
      })
      .catch((err) => console.warn("Supabase email_sequences err:", err));
  }
}

export function getEmailBroadcasts(): EmailBroadcastRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.broadcasts);
    return raw ? JSON.parse(raw) : [];
  } catch (_e) {
    return [];
  }
}

export function saveEmailBroadcast(record: EmailBroadcastRecord): void {
  const current = getEmailBroadcasts();
  const updated = [record, ...current.filter((b) => b.id !== record.id)];
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.broadcasts, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("email-broadcasts-updated", { detail: updated }));
  }

  if (isSupabaseConfigured && supabase) {
    supabase
      .from("email_broadcasts")
      .upsert({
        id: record.id,
        title: record.title,
        subject: record.subject,
        body_content: record.bodyContent,
        recipients_count: record.recipientsCount,
        status: record.status,
        sent_at: record.sentAt || new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error) console.warn("Supabase email_broadcasts notice:", error.message);
      })
      .catch(() => {});
  }
}

export function getEmailDeliveryLogs(): EmailDeliveryLog[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.logs);
    return raw ? JSON.parse(raw) : [];
  } catch (_e) {
    return [];
  }
}

export function addEmailDeliveryLog(log: EmailDeliveryLog): void {
  const current = getEmailDeliveryLogs();
  const updated = [log, ...current].slice(0, 100); // keep last 100 logs in local storage
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("email-logs-updated", { detail: updated }));
  }
}
