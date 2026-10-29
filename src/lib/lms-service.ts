/**
 * LMS Service — Pusat Edukasi Pemulihan Luka Batin
 * Aldi Wonk Aksan
 *
 * Auth: phone-number-based (check against active memberships table)
 * Session: stored in lms_sessions table + localStorage
 * Fallback: Graceful offline & in-memory default content if Supabase tables are yet to be migrated
 */

import { supabase } from "./supabase";
import { fetchMemberships, formatInWIB, resolveEntitlementType, type EntitlementType } from "./membership-service";

export { formatInWIB };

// ── Types ─────────────────────────────────────────────────────

export interface LmsCourse {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  instructor_name: string;
  level: "beginner" | "intermediate" | "advanced";
  category: string;
  total_modules: number;
  total_duration_minutes: number;
  is_published: boolean;
  is_featured: boolean;
  access_tier?: "free" | "vip";
  required_membership_days: number | null;
  sort_order: number;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LmsModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  is_published: boolean;
  lessons?: LmsLesson[];
}

export interface LmsLesson {
  id: string;
  module_id: string;
  course_id: string;
  title: string;
  description: string | null;
  content_type: "video" | "article" | "pdf" | "audio";
  video_url: string | null;
  video_duration_minutes: number;
  article_content: string | null;
  pdf_url: string | null;
  audio_url: string | null;
  thumbnail_url: string | null;
  is_preview: boolean;
  is_published: boolean;
  access_tier?: "free" | "vip";
  sort_order: number;
  progress?: LmsProgress | null;
}

export interface LmsProgress {
  id: string;
  phone_number: string;
  lesson_id: string;
  course_id: string;
  is_completed: boolean;
  completed_at: string | null;
  watch_duration_seconds: number;
  last_position_seconds: number;
}

export interface LmsSession {
  phone_number: string;
  session_token: string;
  member_name: string;
  expires_at: string;
  membership_end_at?: string | undefined;
  package_days?: number | undefined;
  status?: string | undefined;
  tier?: "free" | "vip" | undefined;
  source?: string | undefined;
  entitlement_type?: EntitlementType | undefined;
}

export interface MemberInfo {
  name: string;
  phone_number: string;
  status: string;
  membership_end_at: string;
  package_days: number;
  is_active: boolean;
  tier?: "free" | "vip" | undefined;
  source?: string | undefined;
  entitlement_type?: EntitlementType | undefined;
}

// ── Default Curated Content for Bunda Pemulihan Luka Batin ───

export const DEFAULT_COURSES: LmsCourse[] = [
  {
    id: "course-starter-kit",
    title: "🌸 Starter Kit: 3 Langkah Awal Menemukan Ruang Tenang Batin",
    slug: "starter-kit-pemulihan",
    description:
      "Materi sambutan spesial untuk bunda di grup komunitas. Ruang aman untuk melepas sesak di dada, menenangkan sistem saraf yang lelah, dan memahami kebutuhan diri tanpa rasa bersalah.",
    cover_image_url:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop",
    instructor_name: "Aldi Wonk Aksan",
    level: "beginner",
    category: "starter-kit",
    total_modules: 3,
    total_duration_minutes: 35,
    is_published: true,
    is_featured: true,
    access_tier: "free",
    required_membership_days: null,
    sort_order: 0,
    tags: ["Starter Kit", "Grup Sambutan", "Audio Tenang", "Free Access"],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "course-inner-child",
    title: "Memeluk Inner Child: Langkah Pertama Menuju Pulih & Damai",
    slug: "memeluk-inner-child",
    description:
      "Ruang aman bagi bunda untuk mengenali akar luka pengabaian masa lalu, meredakan overthinking, dan melepaskan mom guilt tanpa rasa bersalah.",
    cover_image_url:
      "https://images.unsplash.com/photo-1518495973542-4542c06a5843?q=80&w=800&auto=format&fit=crop",
    instructor_name: "Aldi Wonk Aksan",
    level: "beginner",
    category: "pemulihan-luka-batin",
    total_modules: 3,
    total_duration_minutes: 115,
    is_published: true,
    is_featured: false,
    access_tier: "vip",
    required_membership_days: null,
    sort_order: 1,
    tags: ["Inner Child", "Luka Batin", "Regulasi Emosi", "Self Compassion"],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "course-relasi-keluarga",
    title: "Seni Menetapkan Batasan Sehat & Mengatasi Luka Relasi",
    slug: "seni-batasan-sehat",
    description:
      "Belajar menjaga ruang tenang hati bunda dari kritik berlebihan, tuntutan keluarga besar, serta memulihkan rasa percaya diri yang sempat hilang.",
    cover_image_url:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop",
    instructor_name: "Aldi Wonk Aksan",
    level: "intermediate",
    category: "pemulihan-luka-batin",
    total_modules: 2,
    total_duration_minutes: 85,
    is_published: true,
    is_featured: false,
    access_tier: "vip",
    required_membership_days: null,
    sort_order: 2,
    tags: ["Healthy Boundaries", "Komunikasi Asertif", "Harga Diri"],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEFAULT_MODULES: Record<string, LmsModule[]> = {
  "course-starter-kit": [
    {
      id: "mod-start-1",
      course_id: "course-starter-kit",
      title: "Langkah 1: Menyapa Hatimu yang Lelah (Selamat Datang Bunda)",
      description:
        "Pesan sambutan hangat dari Mas Aldi Wonk Aksan. Mengenali bahwa kelelahan batin dan overthinking bunda bukanlah kegagalan.",
      sort_order: 1,
      is_published: true,
      lessons: [
        {
          id: "les-start-1",
          module_id: "mod-start-1",
          course_id: "course-starter-kit",
          title: "Bunda, Kamu Tidak Sendirian: Pesan Sambutan dari Mas Aldi",
          description:
            "Video pengantar khusus anggota baru grup. Memahami cara kerja ruang pemulihan ini dan langkah pertama yang perlu kamu ambil hari ini.",
          content_type: "video",
          video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          video_duration_minutes: 12,
          article_content: null,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: true,
          is_published: true,
          access_tier: "free",
          sort_order: 1,
        },
      ],
    },
    {
      id: "mod-start-2",
      course_id: "course-starter-kit",
      title: "Langkah 2: Menenangkan Sistem Saraf dalam 5 Menit",
      description:
        "Latihan terarah untuk menurunkan detak jantung, meredakan sesak di dada, dan mengembalikan rasa aman ke dalam tubuh.",
      sort_order: 2,
      is_published: true,
      lessons: [
        {
          id: "les-start-2",
          module_id: "mod-start-2",
          course_id: "course-starter-kit",
          title: "Audio Panduan: Relaksasi Saraf Vagus & Pernapasan Tenang",
          description:
            "Putar audio ini saat merasa cemas, kewalahan menghadapi anak, atau overthinking di malam hari.",
          content_type: "audio",
          video_url: null,
          video_duration_minutes: 8,
          article_content: null,
          pdf_url: null,
          audio_url: "https://actions.google.com/sounds/v1/water/gentle_stream_and_birds.ogg",
          thumbnail_url: null,
          is_preview: true,
          is_published: true,
          access_tier: "free",
          sort_order: 1,
        },
      ],
    },
    {
      id: "mod-start-3",
      course_id: "course-starter-kit",
      title: "Langkah 3: Lembar Refleksi Diri 3 Hari",
      description:
        "Mengenali tombol pemicu (trigger) emosi harian dan pesan tersembunyi di balik amarah atau rasa bersalah.",
      sort_order: 3,
      is_published: true,
      lessons: [
        {
          id: "les-start-3",
          module_id: "mod-start-3",
          course_id: "course-starter-kit",
          title: "Lembar Jurnal: Mengurai Pemicu Emosi Tanpa Menghakimi Diri",
          description:
            "Panduan bacaan & refleksi interaktif untuk menemukan apa yang sebenarnya batinmu butuhkan saat ini.",
          content_type: "article",
          video_url: null,
          video_duration_minutes: 15,
          article_content: `<div class="space-y-4 text-base leading-relaxed text-stone-700">
            <div class="p-4 bg-rose-50/80 rounded-2xl border border-rose-200/80 mb-4">
              <span class="inline-block px-3 py-1 bg-rose-600 text-white rounded-full text-xs font-bold uppercase tracking-wider mb-2">🎁 Starter Kit Komunitas</span>
              <h3 class="text-xl font-semibold text-rose-950">🌿 Menemukan Akar Pemicu Emosi Bunda</h3>
              <p class="text-sm text-stone-600 mt-1">Gunakan panduan ini kapan pun bunda merasa ingin meledak atau tiba-tiba merasa sangat hampa.</p>
            </div>
            
            <p>Bunda yang terkasih, saat kita mudah tersulut emosi oleh hal kecil (misalnya anak menumpahkan susu atau pasangan tidak merespons), biasanya yang merespons bukanlah diri kita yang dewasa, melainkan <strong>bagian diri kita yang terluka di masa lalu</strong> yang merasa tidak dihargai atau diabaikan.</p>

            <div class="p-5 bg-white/90 rounded-2xl border border-rose-100 shadow-sm space-y-3">
              <h4 class="font-bold text-rose-900">3 Pertanyaan Refleksi Hari Ini:</h4>
              <ul class="list-disc list-inside space-y-2 text-stone-700">
                <li><strong>Saat emosi memuncak tadi:</strong> Apa kalimat yang terlintas di kepalamu? ("Aku tidak dihargai", "Semua beban harus aku yang pikul", atau "Aku sendirian"?)</li>
                <li><strong>Tubuhmu berbicara:</strong> Di mana rasa tidak nyaman itu menetap? Apakah di leher yang tegang, rahang mengatup, atau perut mual?</li>
                <li><strong>Kebutuhan sejati:</strong> Jika ada satu hal yang paling batinmu butuhkan saat ini, apakah itu istirahat 15 menit tanpa gangguan, pelukan tanpa tuntutan, atau didengarkan tanpa diceramahi?</li>
              </ul>
            </div>

            <p class="italic text-rose-900/90 font-medium bg-rose-50/60 p-4 rounded-xl border-l-4 border-rose-500">
              “Pemulihan batin tidak dimulai dengan menjadi orang yang sempurna. Pemulihan batin dimulai saat kamu berhenti menghukum dirimu atas luka yang bukan salahmu.” — Aldi Wonk Aksan
            </p>
          </div>`,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: true,
          is_published: true,
          access_tier: "free",
          sort_order: 1,
        },
      ],
    },
  ],
  "course-inner-child": [
    {
      id: "mod-1-1",
      course_id: "course-inner-child",
      title: "Bab 1: Menyadari Pola Luka & Mengakui Rasa Sakit",
      description:
        "Memahami mengapa rasa cemas, takut diabaikan, dan amarah mendadak bisa muncul saat bersama anak & pasangan.",
      sort_order: 1,
      is_published: true,
      lessons: [
        {
          id: "les-1-1",
          module_id: "mod-1-1",
          course_id: "course-inner-child",
          title: "Bunda, Lelahmu Valid: Ruang Aman Pertama untuk Hatimu",
          description:
            "Pengantar pemulihan batin bersama Aldi Wonk Aksan. Mengenali bahwa apa yang bunda rasakan bukanlah kegagalan, melainkan sinyal batin yang butuh dipeluk.",
          content_type: "video",
          video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          video_duration_minutes: 14,
          article_content: null,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: true,
          is_published: true,
          sort_order: 1,
        },
        {
          id: "les-1-2",
          module_id: "mod-1-1",
          course_id: "course-inner-child",
          title: "Mengapa Aku Sering Merasa Cemas & Tak Cukup Baik?",
          description:
            "Membongkar luka pengabaian emosional di masa lalu dan bagaimana luka itu memicu reaksi panik atau defensif di masa kini.",
          content_type: "video",
          video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          video_duration_minutes: 22,
          article_content: null,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: false,
          is_published: true,
          sort_order: 2,
        },
        {
          id: "les-1-3",
          module_id: "mod-1-1",
          course_id: "course-inner-child",
          title: "Lembar Jurnal Hati: Mengurai Benang Kusut Pikiran",
          description:
            "Panduan menulis reflektif 5 menit untuk menuangkan perasaan terpendam tanpa takut dihakimi.",
          content_type: "article",
          video_url: null,
          video_duration_minutes: 10,
          article_content: `<div class="space-y-4 text-base leading-relaxed text-stone-700">
            <h3 class="text-xl font-semibold text-rose-900">🌿 Lembar Kerja Reflektif Bunda</h3>
            <p>Bunda, luangkan waktu 5 sampai 10 menit di tempat yang tenang. Tarik napas dalam-dalam, hembuskan perlahan.</p>
            <div class="p-5 bg-rose-50/70 rounded-2xl border border-rose-200/70 my-4 shadow-sm">
              <h4 class="font-bold text-rose-900 mb-2">3 Pertanyaan Refleksi Hari Ini:</h4>
              <ol class="list-decimal list-inside space-y-3 text-stone-800">
                <li><strong>Sensasi Tubuh:</strong> Saat merasa cemas atau sedih hari ini, di bagian tubuh mana rasa sesak itu terasa? (Dada, tenggorokan, atau pundak?)</li>
                <li><strong>Pesan Tersembunyi:</strong> Apakah rasa ini mengingatkan bunda pada masa kecil ketika merasa tidak didengar atau harus selalu serba mandiri?</li>
                <li><strong>Pelukan Batin:</strong> Jika dirimu yang berusia 7 tahun ada di depanmu saat ini, pelukan dan kalimat hangat apa yang paling ingin kamu berikan padanya?</li>
              </ol>
            </div>
            <p class="italic text-rose-800/90 font-medium">“Kamu tidak harus sempurna untuk dicintai. Kamu sudah sangat cukup hanya dengan bernapas dan hadir di sini.”</p>
          </div>`,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: false,
          is_published: true,
          sort_order: 3,
        },
      ],
    },
    {
      id: "mod-1-2",
      course_id: "course-inner-child",
      title: "Bab 2: Menenangkan Sistem Saraf & Melepas Mom Guilt",
      description: "Latihan praktis saat amarah atau ketakutan mulai memuncak saat mengasuh anak.",
      sort_order: 2,
      is_published: true,
      lessons: [
        {
          id: "les-2-1",
          module_id: "mod-1-2",
          course_id: "course-inner-child",
          title: "Audio Relaksasi Pernapasan 4-7-8 untuk Meredakan Panic & Emosi",
          description:
            "Panduan pernapasan terarah untuk menurunkan detak jantung dan meredakan rasa gelisah dalam waktu 5 menit.",
          content_type: "audio",
          video_url: null,
          video_duration_minutes: 8,
          article_content: null,
          pdf_url: null,
          audio_url: "https://actions.google.com/sounds/v1/water/gentle_stream_and_birds.ogg",
          thumbnail_url: null,
          is_preview: false,
          is_published: true,
          sort_order: 1,
        },
        {
          id: "les-2-2",
          module_id: "mod-1-2",
          course_id: "course-inner-child",
          title: "Memaafkan Diri Sendiri yang Belum Sempurna (Self-Compassion)",
          description:
            "Membongkar mom guilt — rasa bersalah yang terus meneror bunda saat lelah atau kehilangan kesabaran.",
          content_type: "video",
          video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          video_duration_minutes: 25,
          article_content: null,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: false,
          is_published: true,
          sort_order: 2,
        },
      ],
    },
    {
      id: "mod-1-3",
      course_id: "course-inner-child",
      title: "Bab 3: Menjadi Rumah Aman untuk Diri Sendiri (Re-Parenting)",
      description: "Membangun kehangatan batin baru dan rutinitas pemulihan harian yang realistis.",
      sort_order: 3,
      is_published: true,
      lessons: [
        {
          id: "les-3-1",
          module_id: "mod-1-3",
          course_id: "course-inner-child",
          title: "Komunikasi Tenang: Berkata 'Tidak' Tanpa Rasa Bersalah",
          description:
            "Rumus komunikasi asertif yang melindungi energi bunda dari tuntutan lingkungan yang menguras batin.",
          content_type: "video",
          video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          video_duration_minutes: 21,
          article_content: null,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: false,
          is_published: true,
          sort_order: 1,
        },
        {
          id: "les-3-2",
          module_id: "mod-1-3",
          course_id: "course-inner-child",
          title: "Audio Meditasi Malam: Menutup Hari dengan Kehangatan",
          description:
            "Lepaskan beban pikiran sebelum tidur. Biarkan tubuh dan pikiran bunda beristirahat dalam pelukan kasih sayang.",
          content_type: "audio",
          video_url: null,
          video_duration_minutes: 15,
          article_content: null,
          pdf_url: null,
          audio_url: "https://actions.google.com/sounds/v1/water/rain_on_roof.ogg",
          thumbnail_url: null,
          is_preview: false,
          is_published: true,
          sort_order: 2,
        },
      ],
    },
  ],
  "course-relasi-keluarga": [
    {
      id: "mod-2-1",
      course_id: "course-relasi-keluarga",
      title: "Bab 1: Menjaga Hati dari Tuntutan & Kritik Orang Lain",
      description:
        "Cara praktis menetapkan pagar emosional yang sehat tanpa harus bertengkar atau merasa berdosa.",
      sort_order: 1,
      is_published: true,
      lessons: [
        {
          id: "les-2-1-1",
          module_id: "mod-2-1",
          course_id: "course-relasi-keluarga",
          title: "Membedakan Kritik yang Membangun vs Kritik yang Merusak",
          description:
            "Bagaimana menyaring omongan orang lain agar tidak masuk ke relung hati terdalam.",
          content_type: "video",
          video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          video_duration_minutes: 20,
          article_content: null,
          pdf_url: null,
          audio_url: null,
          thumbnail_url: null,
          is_preview: true,
          is_published: true,
          sort_order: 1,
        },
      ],
    },
  ],
};

// ── Session Management ────────────────────────────────────────

const SESSION_KEY = "lms_session";

export function getLmsSession(): LmsSession | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as LmsSession;
    const expiry = session.membership_end_at || session.expires_at;
    if (expiry && new Date(expiry).getTime() < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setLmsSession(session: LmsSession) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore
  }
}

export function clearLmsSession() {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

// ── Authentication ────────────────────────────────────────────

/**
 * Look up member details from Supabase or local storage fallback
 */
export async function getMemberDetails(rawPhone: string): Promise<MemberInfo | null> {
  if (!rawPhone) return null;
  let phone = rawPhone.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  if (!phone.startsWith("62")) phone = "62" + phone;

  // Special tester / admin bypass phone
  const isDemoAdmin = phone === "628123456789" || phone === "628999999999";
  if (isDemoAdmin) {
    return {
      name: "Bunda Pembelajar (Demo VIP)",
      phone_number: phone,
      status: "active",
      membership_end_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      package_days: 365,
      is_active: true,
    };
  }

  // 1. Direct query from Supabase memberships table
  if (supabase) {
    try {
      const phoneVariants = [
        phone,
        phone.startsWith("62") ? "0" + phone.slice(2) : phone,
        "+" + phone,
      ];

      const { data: membership, error: memberErr } = await supabase
        .from("memberships")
        .select("name, phone_number, status, membership_end_at, package_days, is_blocked, notes")
        .in("phone_number", phoneVariants)
        .order("membership_end_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!memberErr && membership) {
        const isExpired = new Date(membership.membership_end_at).getTime() <= Date.now();
        const effectiveStatus = membership.is_blocked
          ? "blocked"
          : isExpired
            ? "expired"
            : membership.status || "active";

        return {
          name: membership.name,
          phone_number: phone,
          status: effectiveStatus,
          membership_end_at: membership.membership_end_at,
          package_days: Number(membership.package_days) || 30,
          is_active: !membership.is_blocked && !isExpired,
          entitlement_type: resolveEntitlementType(membership as any),
        };
      }
    } catch (err) {
      console.warn("[LMS] getMemberDetails Supabase error:", err);
    }
  }

  // 2. Fallback to fetchMemberships (includes localStorage & old_phone_numbers check)
  try {
    const list = await fetchMemberships();
    const cleanInput = phone.replace(/\D/g, "");
    const match = list.find((m) => {
      const p = (m.phone_number || "").replace(/\D/g, "");
      const oldMatch = (m.old_phone_numbers || []).some(
        (oldP) => (oldP || "").replace(/\D/g, "") === cleanInput,
      );
      return p === cleanInput || oldMatch;
    });

    if (match) {
      const isExpired = new Date(match.membership_end_at).getTime() <= Date.now();
      const effectiveStatus = match.is_blocked
        ? "blocked"
        : isExpired
          ? "expired"
          : match.status || "active";

      return {
        name: match.name,
        phone_number: match.phone_number,
        status: effectiveStatus,
        membership_end_at: match.membership_end_at,
        package_days: Number(match.package_days) || 30,
        is_active: !match.is_blocked && !isExpired,
        entitlement_type: resolveEntitlementType(match),
      };
    }
  } catch (err) {
    console.warn("[LMS] fetchMemberships fallback error:", err);
  }

  // 3. Fallback to prospect leads for Free Community / Welcoming Group Members
  try {
    const leads = getProspectLeads();
    const cleanInput = phone.replace(/\D/g, "");
    const leadMatch = leads.find((l) => (l.phone_number || "").replace(/\D/g, "") === cleanInput);
    if (leadMatch) {
      const oneYearExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
      return {
        name: leadMatch.name,
        phone_number: phone,
        status: "free_prospect",
        tier: "free",
        membership_end_at: oneYearExpiry,
        package_days: 0,
        is_active: true,
        source: leadMatch.source || "welcoming_group",
      };
    }
  } catch (err) {
    console.warn("[LMS] prospect leads check error:", err);
  }

  return null;
}

// ── Prospect Leads Management (Free Community / Welcoming Group) ─

export const PROSPECT_LEADS_KEY = "lms_prospect_leads";

export interface ProspectLead {
  id?: string;
  name: string;
  phone_number: string;
  phone?: string;
  source: string;
  created_at: string;
  createdAt?: string;
}

export function getProspectLeads(): ProspectLead[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = localStorage.getItem(PROSPECT_LEADS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProspectLead(lead: ProspectLead) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const existing = getProspectLeads();
    const cleanPhone = normalizePhone(lead.phone_number);
    const idx = existing.findIndex((l) => normalizePhone(l.phone_number) === cleanPhone);
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...lead, phone_number: cleanPhone };
    } else {
      existing.unshift({ ...lead, phone_number: cleanPhone });
    }
    localStorage.setItem(PROSPECT_LEADS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore
  }
}

/**
 * Claim Free Starter Kit Access for Prospect Clients from Welcoming Group
 */
export async function claimFreeProspectAccess(data: {
  name: string;
  rawPhone: string;
  source?: string;
}): Promise<{
  success: boolean;
  session?: LmsSession;
  member?: MemberInfo;
  isExistingVip?: boolean;
  error?: string;
}> {
  const cleanPhone = normalizePhone(data.rawPhone);
  if (!cleanPhone || cleanPhone.length < 9) {
    return {
      success: false,
      error: "Nomor WhatsApp tidak valid. Masukkan minimal 9 digit angka.",
    };
  }

  const cleanName = data.name.trim();
  if (!cleanName) {
    return {
      success: false,
      error: "Mohon masukkan nama Bunda.",
    };
  }

  // 1. Check if user ALREADY has an active VIP membership!
  const existingVip = await getMemberDetails(cleanPhone);
  if (
    existingVip &&
    existingVip.tier !== "free" &&
    existingVip.is_active &&
    existingVip.status !== "blocked"
  ) {
    const vipLogin = await lmsLogin(cleanPhone);
    if (vipLogin.success && vipLogin.session && vipLogin.member) {
      return {
        success: true,
        session: vipLogin.session,
        member: vipLogin.member,
        isExistingVip: true,
      };
    }
  }

  // 2. Save to local storage & Supabase (prospect_leads)
  const newLead: ProspectLead = {
    name: cleanName,
    phone_number: cleanPhone,
    source: data.source || "welcoming_group",
    created_at: new Date().toISOString(),
  };
  saveProspectLead(newLead);

  if (supabase) {
    try {
      await supabase.from("prospect_leads").upsert(
        {
          name: cleanName,
          phone_number: cleanPhone,
          source: data.source || "welcoming_group",
          created_at: newLead.created_at,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "phone_number" },
      );
    } catch {
      // Supabase table might not exist yet, fallback cleanly
    }
  }

  // 3. Create Free Session
  const sessionToken = "free_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
  const oneYearExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

  const session: LmsSession = {
    phone_number: cleanPhone,
    session_token: sessionToken,
    member_name: cleanName,
    expires_at: oneYearExpiry,
    membership_end_at: oneYearExpiry,
    package_days: 0,
    status: "free_prospect",
    tier: "free",
    source: data.source || "welcoming_group",
  };

  const member: MemberInfo = {
    name: cleanName,
    phone_number: cleanPhone,
    status: "free_prospect",
    tier: "free",
    membership_end_at: oneYearExpiry,
    package_days: 0,
    is_active: true,
    source: data.source || "welcoming_group",
  };

  setLmsSession(session);

  return {
    success: true,
    session,
    member,
  };
}

/**
 * Login with phone number — checks active membership, creates session
 */
export async function lmsLogin(rawPhone: string): Promise<{
  success: boolean;
  session?: LmsSession;
  member?: MemberInfo;
  error?: string;
}> {
  const member = await getMemberDetails(rawPhone);

  if (!member) {
    return {
      success: false,
      error:
        "Nomor WhatsApp belum terdaftar. Pastikan nomor yang dimasukkan sama dengan saat pembayaran, atau hubungi Mas Aldi jika baru saja mentransfer.",
    };
  }

  if (member.status === "blocked") {
    return {
      success: false,
      error:
        "Akses membership kamu saat ini dinonaktifkan. Silakan hubungi admin untuk informasi lebih lanjut.",
    };
  }

  // Allow free prospects to log in smoothly
  if (member.tier === "free" || member.status === "free_prospect") {
    const sessionToken =
      "free_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
    const session: LmsSession = {
      phone_number: member.phone_number,
      session_token: sessionToken,
      member_name: member.name,
      expires_at: member.membership_end_at,
      membership_end_at: member.membership_end_at,
      package_days: 0,
      status: "free_prospect",
      tier: "free",
      source: member.source,
    };
    setLmsSession(session);
    return { success: true, session, member };
  }

  if (!member.is_active || member.status === "expired") {
    return {
      success: false,
      error:
        "Masa aktif membership kamu telah berakhir. Silakan perpanjang paket untuk melanjutkan akses kelas pemulihan.",
    };
  }

  // Create session tied to membership active period
  let sessionToken = "token_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
  let expiresAt = member.membership_end_at;

  if (supabase) {
    try {
      const { data: sessionData, error: sessionErr } = await supabase
        .from("lms_sessions")
        .insert({
          phone_number: member.phone_number,
          expires_at: expiresAt,
        })
        .select("session_token, expires_at")
        .single();

      if (!sessionErr && sessionData) {
        sessionToken = sessionData.session_token;
        expiresAt = sessionData.expires_at || expiresAt;
      }
    } catch {
      // Table lms_sessions may not exist yet, fallback gracefully to client token
    }
  }

  const session: LmsSession = {
    phone_number: member.phone_number,
    session_token: sessionToken,
    member_name: member.name,
    expires_at: expiresAt,
    membership_end_at: member.membership_end_at,
    package_days: member.package_days,
    status: member.status,
    tier: "vip",
    entitlement_type: member.entitlement_type,
  };

  setLmsSession(session);

  return { success: true, session, member };
}

export async function lmsLogout() {
  const session = getLmsSession();
  if (session && supabase) {
    try {
      await supabase.from("lms_sessions").delete().eq("session_token", session.session_token);
    } catch {
      // Ignore if table missing
    }
  }
  clearLmsSession();
}

// ── Courses ───────────────────────────────────────────────────

export async function getPublishedCourses(): Promise<LmsCourse[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("lms_courses")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {
      // Fallback below
    }
  }
  // Return curated default courses for bunda-bunda
  return DEFAULT_COURSES;
}

export async function getCourseBySlug(slug: string): Promise<LmsCourse | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("lms_courses")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (!error && data) {
        return data;
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_COURSES.find((c) => c.slug === slug) || null;
}

export async function getAllCoursesAdmin(): Promise<LmsCourse[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("lms_courses")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_COURSES;
}

export async function upsertCourse(
  course: Partial<LmsCourse> & { title: string; slug: string },
): Promise<{ success: boolean; data?: LmsCourse; error?: string }> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };

  try {
    const { data, error } = await supabase
      .from("lms_courses")
      .upsert(course, { onConflict: "id" })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menyimpan kursus. Pastikan migrasi database sudah dijalankan.",
    };
  }
}

export async function deleteCourse(id: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };
  try {
    const { error } = await supabase.from("lms_courses").delete().eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus kursus",
    };
  }
}

// ── Modules ───────────────────────────────────────────────────

export async function getModulesByCourse(courseId: string): Promise<LmsModule[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("lms_modules")
        .select(
          `
          *,
          lessons:lms_lessons(*)
        `,
        )
        .eq("course_id", courseId)
        .eq("is_published", true)
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((m) => ({
          ...m,
          lessons: (m.lessons || [])
            .filter((l: LmsLesson) => l.is_published)
            .sort((a: LmsLesson, b: LmsLesson) => a.sort_order - b.sort_order),
        }));
      }
    } catch {
      // Fallback below
    }
  }

  // Return fallback modules for default courses
  return DEFAULT_MODULES[courseId] || [];
}

export async function getModulesAdmin(courseId: string): Promise<LmsModule[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("lms_modules")
        .select(
          `
          *,
          lessons:lms_lessons(*)
        `,
        )
        .eq("course_id", courseId)
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((m) => ({
          ...m,
          lessons: (m.lessons || []).sort(
            (a: LmsLesson, b: LmsLesson) => a.sort_order - b.sort_order,
          ),
        }));
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_MODULES[courseId] || [];
}

export async function upsertModule(
  mod: Partial<LmsModule> & { course_id: string; title: string },
): Promise<{ success: boolean; data?: LmsModule; error?: string }> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };
  try {
    const { data, error } = await supabase
      .from("lms_modules")
      .upsert(mod, { onConflict: "id" })
      .select()
      .single();
    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menyimpan modul",
    };
  }
}

export async function deleteModule(id: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };
  try {
    const { error } = await supabase.from("lms_modules").delete().eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus modul",
    };
  }
}

// ── Lessons ───────────────────────────────────────────────────

export async function upsertLesson(
  lesson: Partial<LmsLesson> & {
    module_id: string;
    course_id: string;
    title: string;
  },
): Promise<{ success: boolean; data?: LmsLesson; error?: string }> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };
  try {
    const { data, error } = await supabase
      .from("lms_lessons")
      .upsert(lesson, { onConflict: "id" })
      .select()
      .single();
    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menyimpan pelajaran",
    };
  }
}

export async function deleteLesson(id: string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };
  try {
    const { error } = await supabase.from("lms_lessons").delete().eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus pelajaran",
    };
  }
}

// ── Progress Tracking ─────────────────────────────────────────

const LOCAL_PROGRESS_PREFIX = "lms_progress_";

export async function getMemberProgress(
  phoneNumber: string,
  courseId: string,
): Promise<LmsProgress[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("lms_member_progress")
        .select("*")
        .eq("phone_number", phoneNumber)
        .eq("course_id", courseId);

      if (!error && data) return data;
    } catch {
      // Fallback to local storage below
    }
  }

  // Fallback to localStorage
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = localStorage.getItem(`${LOCAL_PROGRESS_PREFIX}${phoneNumber}_${courseId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function markLessonComplete(
  phoneNumber: string,
  lessonId: string,
  courseId: string,
): Promise<{ success: boolean; error?: string }> {
  // Always update local storage first for instant snappy response
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const key = `${LOCAL_PROGRESS_PREFIX}${phoneNumber}_${courseId}`;
      const raw = localStorage.getItem(key);
      const existing: LmsProgress[] = raw ? JSON.parse(raw) : [];
      const idx = existing.findIndex((p) => p.lesson_id === lessonId);
      const item: LmsProgress = {
        id: "prog_" + lessonId,
        phone_number: phoneNumber,
        lesson_id: lessonId,
        course_id: courseId,
        is_completed: true,
        completed_at: new Date().toISOString(),
        watch_duration_seconds: 0,
        last_position_seconds: 0,
      };
      if (idx >= 0) {
        existing[idx] = { ...existing[idx], ...item };
      } else {
        existing.push(item);
      }
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {
      // Ignore localStorage error
    }
  }

  if (supabase) {
    try {
      await supabase.from("lms_member_progress").upsert(
        {
          phone_number: phoneNumber,
          lesson_id: lessonId,
          course_id: courseId,
          is_completed: true,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "phone_number,lesson_id" },
      );
    } catch {
      // Ignore if table not created yet
    }
  }

  return { success: true };
}

export async function updateLessonPosition(
  phoneNumber: string,
  lessonId: string,
  courseId: string,
  lastPositionSeconds: number,
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from("lms_member_progress").upsert(
      {
        phone_number: phoneNumber,
        lesson_id: lessonId,
        course_id: courseId,
        last_position_seconds: lastPositionSeconds,
      },
      { onConflict: "phone_number,lesson_id" },
    );
  } catch {
    // Ignore
  }
}

// ── Helpers ───────────────────────────────────────────────────

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} menit`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} jam ${m} menit` : `${h} jam`;
}

export function getLevelLabel(level: "beginner" | "intermediate" | "advanced"): string {
  const map = {
    beginner: "Pemula",
    intermediate: "Menengah",
    advanced: "Lanjutan",
  };
  return map[level] || level;
}

export function getLevelColor(level: "beginner" | "intermediate" | "advanced"): string {
  const map = {
    beginner: "#10b981",
    intermediate: "#f59e0b",
    advanced: "#ef4444",
  };
  return map[level] || "#6b7280";
}

export function normalizePhone(raw: string): string {
  let phone = raw.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  if (!phone.startsWith("62")) phone = "62" + phone;
  return phone;
}
