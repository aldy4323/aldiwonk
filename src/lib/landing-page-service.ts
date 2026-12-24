import { supabase, isSupabaseConfigured } from "./supabase";
import { getActiveWhatsappNumber } from "./site";
import { LandingPagePayloadSchema } from "./validation";
import { DEFAULT_MEMBERSHIP_LANDING_PAGE } from "./default-membership-content";
import { isHiddenPage } from "./hidden-pages";
import { DEFAULT_MEMBERSHIP_PLANS_PAGE } from "./default-membership-plans";
import { DEFAULT_PENDAMPINGAN_3HARI_PAGE } from "./default-pendampingan-3hari";
import { DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE } from "./default-pendampingan-3hari-sukses";
import { DEFAULT_KONSULTASI_PRIVAT_PAGE } from "./default-konsultasi-privat";
import { DEFAULT_KONSULTASI_PRIVAT_SUKSES_PAGE } from "./default-konsultasi-privat-sukses";
import { DEFAULT_PRIVACY_PAGE, DEFAULT_TERMS_PAGE } from "./default-legal-pages";

export interface LandingPage {
  id: string;
  title: string;
  slug: string;
  prompt?: string;
  html_content: string;
  meta_description?: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

const LOCAL_STORAGE_KEY = "aldiwonk_landing_pages_v2";

// Sample initial default landing pages so the user has examples immediately
export const DEFAULT_LANDING_PAGES: LandingPage[] = [
  DEFAULT_KONSULTASI_PRIVAT_PAGE,
  {
    ...DEFAULT_KONSULTASI_PRIVAT_PAGE,
    id: "private-konsultasi-alias",
    slug: "private-konsultasi",
  },
  {
    ...DEFAULT_KONSULTASI_PRIVAT_PAGE,
    id: "konsultasi-1on1-alias",
    slug: "konsultasi-1on1",
  },
  DEFAULT_KONSULTASI_PRIVAT_SUKSES_PAGE,
  {
    ...DEFAULT_KONSULTASI_PRIVAT_SUKSES_PAGE,
    id: "konsultasi-privat-sukses-alias",
    slug: "konsultasi-privat-sukses",
  },
  DEFAULT_PENDAMPINGAN_3HARI_PAGE,
  {
    ...DEFAULT_PENDAMPINGAN_3HARI_PAGE,
    id: "pendampingan-3hari-trial-alias",
    slug: "trial-3hari",
  },
  DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE,
  {
    ...DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE,
    id: "sukses-pendampingan-alias",
    slug: "sukses-pendampingan",
  },
  {
    ...DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE,
    id: "sukses-pendamping-alias",
    slug: "sukses-pendamping",
  },
  DEFAULT_MEMBERSHIP_PLANS_PAGE,
  DEFAULT_MEMBERSHIP_LANDING_PAGE,
  DEFAULT_PRIVACY_PAGE,
  {
    ...DEFAULT_PRIVACY_PAGE,
    id: "kebijakan-privasi-alias",
    slug: "kebijakan-privasi",
  },
  DEFAULT_TERMS_PAGE,
  {
    ...DEFAULT_TERMS_PAGE,
    id: "syarat-ketentuan-alias",
    slug: "syarat-ketentuan",
  },
  {
    id: "demo-webinar-luka-batin",
    title: "Webinar Eksklusif: Sembuh Dari Luka Batin Perselingkuhan",
    slug: "webinar-lukabatin",
    prompt:
      "Buat landing page webinar gratis Sembuh Dari Luka Batin Perselingkuhan bersama Coach Aldi Wonk Aksan",
    meta_description:
      "Daftar webinar gratis pemulihan trauma perselingkuhan bersama Aldi Wonk Aksan. Pelajari metode 3 tahap melepaskan luka batin.",
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    html_content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Webinar Eksklusif: Sembuh Dari Luka Batin Perselingkuhan</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Archivo', sans-serif; background-color: #0b1329; color: #f4f4f6; }
    .font-serif-title { font-family: 'Fraunces', serif; }
    .gold-accent { color: #d4af37; }
    .bg-gold { background-color: #d4af37; }
    .bg-gold:hover { background-color: #c29f2e; }
    .border-gold { border-color: rgba(212, 175, 55, 0.4); }
  </style>
</head>
<body class="min-h-screen flex flex-col justify-between">

  <!-- Header / Announcement -->
  <header class="border-b border-white/10 bg-black/40 backdrop-blur-md sticky top-0 z-50">
    <div class="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <img src="/logo.png" alt="AWA Logo" class="h-9 w-9 object-contain rounded-lg border border-amber-500/40">
        <span class="font-serif-title text-xl font-bold tracking-tight text-white">Aldi Wonk Aksan</span>
        <span class="text-xs bg-amber-500/20 text-amber-400 px-2.5 py-1 rounded border border-amber-500/40 font-mono">WEBINAR EKSKLUSIF</span>
      </div>
      <a href="#daftar" class="bg-gold text-slate-950 font-semibold px-4 py-2 rounded text-sm hover:opacity-90 transition">Daftar Gratis</a>
    </div>
  </header>

  <!-- Hero Section -->
  <main>
    <section class="max-w-4xl mx-auto px-6 py-16 md:py-24 text-center">
      <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-gold bg-amber-500/10 text-amber-300 text-xs font-mono mb-6">
        <span>✨ Kelas Online Live — Kuota Terbatas 100 Peserta</span>
      </div>
      <h1 class="font-serif-title text-3xl md:text-5xl font-bold leading-tight text-white mb-6">
        Sembuh Dari Luka Batin <span class="gold-accent block mt-2">Akibat Perselingkuhan</span>
      </h1>
      <p class="text-slate-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
        Pelajari urutan psikologis yang benar untuk melepaskan muatan emosi negatif, menghentikan overthinking larut malam, dan memulihkan kedaulatan diri Anda.
      </p>

      <div id="form-container" class="bg-slate-900/90 border border-gold/30 rounded-2xl p-6 md:p-8 max-w-lg mx-auto shadow-2xl text-left">
        <h2 class="font-serif-title text-xl font-semibold text-white mb-2 text-center">Formulir Pendaftaran Gratis</h2>
        <p class="text-xs text-slate-300 text-center mb-6">Isi data diri untuk menerima link webinar & materi ke email Anda.</p>
        <form onsubmit="return handleLeadSubmit(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Nama Lengkap / Panggilan</label>
            <input type="text" name="name" required placeholder="Contoh: Ibu R.S." class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Alamat Email Aktif</label>
            <input type="email" name="email" required placeholder="email.anda@gmail.com" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Nomor WhatsApp Aktif</label>
            <input type="tel" name="phone" required placeholder="081234567890" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
          </div>
          <button type="submit" id="daftar" class="w-full py-3 bg-gold text-slate-950 font-bold rounded-lg hover:opacity-95 transition text-base shadow-lg shadow-amber-500/10 cursor-pointer">
            Amankan Slot Webinar Saya Sekarang →
          </button>
        </form>
        <p class="text-xs text-slate-400 text-center mt-3">🔒 Privasi 100% Terjaga · Link Zoom akan dikirim via Email & WhatsApp</p>
      </div>
    </section>

    <!-- Key Takeaways -->
    <section class="border-t border-white/10 bg-slate-950/60 py-16 px-6">
      <div class="max-w-4xl mx-auto">
        <h2 class="font-serif-title text-2xl md:text-3xl font-bold text-center text-white mb-12">Apa Yang Akan Anda Pelajari?</h2>
        <div class="grid md:grid-cols-3 gap-6">
          <div class="bg-slate-900/80 border border-white/10 p-6 rounded-xl">
            <div class="text-amber-400 text-2xl font-bold mb-2">01</div>
            <h3 class="font-serif-title font-semibold text-lg text-white mb-2">Emotional Release</h3>
            <p class="text-slate-400 text-sm leading-relaxed">Menurunkan intensitas reaksi panik dan memutus siklus bayangan traumatik bawah sadar.</p>
          </div>
          <div class="bg-slate-900/80 border border-white/10 p-6 rounded-xl">
            <div class="text-amber-400 text-2xl font-bold mb-2">02</div>
            <h3 class="font-serif-title font-semibold text-lg text-white mb-2">Mindset Reframing</h3>
            <p class="text-slate-400 text-sm leading-relaxed">Mengurai rasa bersalah palsu (false guilt) dan mengembalikan harga diri yang utuh.</p>
          </div>
          <div class="bg-slate-900/80 border border-white/10 p-6 rounded-xl">
            <div class="text-amber-400 text-2xl font-bold mb-2">03</div>
            <h3 class="font-serif-title font-semibold text-lg text-white mb-2">Keputusan Jernih</h3>
            <p class="text-slate-400 text-sm leading-relaxed">Menentukan langkah masa depan — baik rekonsiliasi berbatas sehat atau berpisah secara bermartabat.</p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500">
    <p>© 2026 Aldi Wonk Aksan (CHt, CI, C.LC) · Mindset & Emotional Recovery Coach</p>
  </footer>

  <script>
    function handleLeadSubmit(e) {
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.innerHTML;
      var name = form.querySelector('[name="name"]').value;
      var email = form.querySelector('[name="email"]').value;
      var phone = form.querySelector('[name="phone"]').value;

      btn.disabled = true;
      btn.innerHTML = 'Memproses pendaftaran...';

      fetch('/api/marketing/optin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email,
          phone: phone,
          sourceSlug: 'webinar-lukabatin',
          sourceTitle: 'Webinar Eksklusif Sembuh Dari Luka Batin'
        })
      })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        document.getElementById('form-container').innerHTML = 
          '<div style="text-align: center; padding: 24px 10px;">' +
            '<div style="font-size: 40px; margin-bottom: 12px;">✅</div>' +
            '<h3 style="font-size: 20px; font-weight: 700; color: #d4af37; margin-bottom: 8px;">Pendaftaran Berhasil!</h3>' +
            '<p style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin-bottom: 18px;">' +
              'Terima kasih Kak <strong>' + name + '</strong>. Link materi & grup edukasi telah dikirimkan ke <strong>' + email + '</strong> Anda.' +
            '</p>' +
            '<a href="https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo" target="_blank" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: bold; text-decoration: none; font-size: 14px;">' +
              'Masuk ke Grup WhatsApp Sekarang →' +
            '</a>' +
          '</div>';
      })
      .catch(function(err) {
        alert('Terjadi kesalahan koneksi. Silakan coba kembali.');
        btn.disabled = false;
        btn.innerHTML = originalText;
      });
      return false;
    }
  </script>

</body>
</html>`,
  },
];

function getLocalLandingPages(): LandingPage[] {
  if (typeof window === "undefined") return DEFAULT_LANDING_PAGES;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_LANDING_PAGES));
      return DEFAULT_LANDING_PAGES;
    }
    const parsed: LandingPage[] = JSON.parse(raw);
    let updated = false;
    for (const def of DEFAULT_LANDING_PAGES) {
      const idx = parsed.findIndex((p) => p.slug === def.slug);
      if (idx === -1) {
        parsed.push(def);
        updated = true;
      } else if (
        parsed[idx]?.html_content !== def.html_content ||
        parsed[idx]?.title !== def.title
      ) {
        parsed[idx] = def;
        updated = true;
      }
    }
    if (updated) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch (_e) {
    return DEFAULT_LANDING_PAGES;
  }
}

function saveLocalLandingPages(pages: LandingPage[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(pages));
  } catch (err) {
    console.error("[LandingPageService] Gagal simpan ke localStorage:", err);
  }
}

export async function fetchLandingPages(): Promise<LandingPage[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("landing_pages")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const pages = [...(data as LandingPage[])];
        for (const def of DEFAULT_LANDING_PAGES) {
          if (!pages.some((p) => p.slug.toLowerCase() === def.slug.toLowerCase())) {
            pages.push(def);
          }
        }
        saveLocalLandingPages(pages);
        return pages;
      }
    } catch (err) {
      console.warn("[LandingPageService] Supabase fetch error, fallback to local:", err);
    }
  }
  return getLocalLandingPages();
}

export async function fetchLandingPageBySlug(slug: string): Promise<LandingPage | null> {
  if (isHiddenPage(slug)) return null;

  const sanitizedSlug = slug
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, "");

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("landing_pages")
        .select("*")
        .eq("slug", sanitizedSlug)
        .maybeSingle();

      if (!error && data) {
        if (
          sanitizedSlug === "membership-offer" &&
          (!data.html_content?.includes("social-proof-toast") ||
            !data.html_content?.includes("Audio Relaksasi Redakan Marah & Emosi"))
        ) {
          // Auto update Supabase row with the latest content
          supabase
            .from("landing_pages")
            .update({
              html_content: DEFAULT_MEMBERSHIP_LANDING_PAGE.html_content,
              updated_at: new Date().toISOString(),
            })
            .eq("id", data.id)
            .then(() => {});
          return {
            ...(data as LandingPage),
            html_content: DEFAULT_MEMBERSHIP_LANDING_PAGE.html_content,
          };
        } else if (
          sanitizedSlug === "membership" &&
          (!data.html_content?.includes("35.000") ||
            !data.html_content?.includes("99.000") ||
            !data.html_content?.includes("calm-membership-v2"))
        ) {
          // Auto update Supabase row with the latest membership plans content
          supabase
            .from("landing_pages")
            .update({
              html_content: DEFAULT_MEMBERSHIP_PLANS_PAGE.html_content,
              updated_at: new Date().toISOString(),
            })
            .eq("id", data.id)
            .then(() => {});
          return {
            ...(data as LandingPage),
            html_content: DEFAULT_MEMBERSHIP_PLANS_PAGE.html_content,
          };
        } else if (
          (sanitizedSlug === "pendampingan-3hari" || sanitizedSlug === "trial-3hari") &&
          (!data.html_content?.includes("sukses-pendampingan") ||
            !data.html_content?.includes("calm-sanctuary-v4") ||
            data.html_content?.includes("Clinical") ||
            data.html_content?.includes("clinical") ||
            data.html_content?.includes("klinis") ||
            data.html_content?.includes("Klinis"))
        ) {
          const defaultPage = DEFAULT_LANDING_PAGES.find(
            (p) => p.slug.toLowerCase() === sanitizedSlug,
          );
          if (defaultPage) {
            // Auto update Supabase row with the cleaned Meta-compliant content
            supabase
              .from("landing_pages")
              .update({
                html_content: defaultPage.html_content,
                updated_at: new Date().toISOString(),
              })
              .eq("id", data.id)
              .then(() => {});
            return {
              ...(data as LandingPage),
              html_content: defaultPage.html_content,
            };
          }
        }
        return data as LandingPage;
      }
    } catch (err) {
      console.warn("[LandingPageService] Supabase fetch by slug error:", err);
    }
  }

  // Fallback to local storage / defaults
  const localPages = getLocalLandingPages();
  const foundLocal = localPages.find(
    (p) => p.slug.toLowerCase() === sanitizedSlug,
  );
  if (foundLocal) return foundLocal;

  return (
    DEFAULT_LANDING_PAGES.find(
      (p) => p.slug.toLowerCase() === sanitizedSlug,
    ) || null
  );
}

export async function saveLandingPage(
  page: Partial<LandingPage> & { title: string; slug: string; html_content: string },
): Promise<{ success: boolean; data?: LandingPage; error?: string }> {
  const validationResult = LandingPagePayloadSchema.safeParse({
    title: page.title,
    slug: page.slug,
    prompt: page.prompt || "",
    html_content: page.html_content,
    meta_description: page.meta_description || page.title,
    is_published: page.is_published !== undefined ? page.is_published : true,
  });

  if (!validationResult.success) {
    const firstError =
      validationResult.error.errors[0]?.message || "Format data landing page tidak valid";
    return { success: false, error: firstError };
  }

  const sanitizedSlug = validationResult.data.slug;
  const existingPages = getLocalLandingPages();
  const existingId =
    page.id ||
    (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `lp-${Date.now()}`);

  const updatedPage: LandingPage = {
    id: existingId,
    title: page.title,
    slug: sanitizedSlug,
    prompt: page.prompt || "",
    html_content: page.html_content,
    meta_description: page.meta_description || page.title,
    is_published: page.is_published !== undefined ? page.is_published : true,
    created_at: page.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // Update local storage first
  const filteredLocal = existingPages.filter((p) => p.id !== updatedPage.id);
  const updatedLocal = [updatedPage, ...filteredLocal];
  saveLocalLandingPages(updatedLocal);

  // Update Supabase if available
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("landing_pages")
        .upsert(
          {
            id: updatedPage.id,
            title: updatedPage.title,
            slug: updatedPage.slug,
            prompt: updatedPage.prompt,
            html_content: updatedPage.html_content,
            meta_description: updatedPage.meta_description,
            is_published: updatedPage.is_published,
            updated_at: updatedPage.updated_at,
          },
          { onConflict: "id" },
        )
        .select()
        .single();

      if (!error && data) {
        return { success: true, data: data as LandingPage };
      } else if (error) {
        console.warn("[LandingPageService] Supabase save warning:", error.message);
      }
    } catch (err: unknown) {
      console.warn("[LandingPageService] Supabase save error:", err);
    }
  }

  return { success: true, data: updatedPage };
}

export async function deleteLandingPage(id: string): Promise<boolean> {
  const current = getLocalLandingPages();
  const updated = current.filter((p) => p.id !== id);
  saveLocalLandingPages(updated);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("landing_pages").delete().eq("id", id);
    } catch (err) {
      console.warn("[LandingPageService] Supabase delete error:", err);
    }
  }

  return true;
}

/**
 * AI Landing Page Prompt Generator Engine
 * Generates structured HTML and metadata based on user prompts.
 */
export function generateLandingPageFromPrompt(promptText: string): {
  title: string;
  slug: string;
  meta_description: string;
  html_content: string;
} {
  const lowerPrompt = promptText.toLowerCase();

  // Extract key topic from prompt
  let topic = "Pemulihan Trauma & Luka Batin";
  let slug = "landingpage-baru";
  let title = "Sembuh & Bangkit dari Luka Batin";

  if (lowerPrompt.includes("webinar")) {
    topic = "Webinar Pemulihan Trauma";
    slug =
      "webinar-" +
      (lowerPrompt
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 20) || "lukabatin");
    title = "Webinar Eksklusif: Sembuh Dari Luka Batin";
  } else if (lowerPrompt.includes("konsultasi") || lowerPrompt.includes("coaching")) {
    topic = "Sesi Sembuh 1-on-1";
    slug = "konsultasi-privat";
    title = "Konsultasi Privat Pemulihan Trauma — Aldi Wonk Aksan";
  } else if (lowerPrompt.includes("nikah") || lowerPrompt.includes("pasangan")) {
    topic = "Pemulihan Hubungan & Pernikahan";
    slug = "audit-pernikahan";
    title = "Audit Keputusan & Pemulihan Pernikahan";
  } else {
    slug =
      promptText
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, "-")
        .slice(0, 30) || "landing-page";
    title = promptText.length > 50 ? promptText.slice(0, 50) + "..." : promptText;
  }

  const activeNumber = getActiveWhatsappNumber();

  const generatedHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Archivo', sans-serif; background-color: #0b1329; color: #f4f4f6; }
    .font-serif-title { font-family: 'Fraunces', serif; }
    .gold-text { color: #d4af37; }
    .bg-gold { background-color: #d4af37; }
    .bg-gold:hover { background-color: #c29f2e; }
    .border-gold { border-color: rgba(212, 175, 55, 0.4); }
  </style>
</head>
<body class="min-h-screen flex flex-col justify-between">

  <!-- Navigation -->
  <nav class="border-b border-white/10 bg-black/40 backdrop-blur-md sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <img src="/logo.png" alt="AWA Logo" class="h-9 w-9 object-contain rounded-lg border border-amber-500/40">
        <span class="font-serif-title text-xl font-bold text-white tracking-wide">Aldi Wonk Aksan</span>
        <span class="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/40 uppercase font-mono">Official</span>
      </div>
      <a href="https://wa.me/${activeNumber}" target="_blank" class="bg-gold text-slate-950 text-xs md:text-sm font-bold px-4 py-2 rounded-md transition hover:opacity-90">
        Konsultasi WA
      </a>
    </div>
  </nav>

  <!-- Hero Section -->
  <header class="max-w-4xl mx-auto px-6 py-16 md:py-24 text-center">
    <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold bg-amber-500/10 text-amber-300 text-xs font-mono mb-6">
      <span>🔒 Ruang Aman · Privasi 100% Terjaga</span>
    </div>
    <h1 class="font-serif-title text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
      ${title}
    </h1>
    <p class="text-slate-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
      ${promptText}. Didampingi oleh Aldi Wonk Aksan (CHt, CI, C.LC) menggunakan pendekatan berbasis sains pikiran bawah sadar dan coaching terstruktur.
    </p>

    <!-- Marketing Signup Form (Autoresponder Integrated) -->
    <div id="form-container" class="bg-slate-900/95 border border-gold/40 rounded-2xl p-6 md:p-8 max-w-lg mx-auto shadow-2xl text-left my-8">
      <h2 class="font-serif-title text-xl font-semibold text-white mb-2 text-center">Daftar & Dapatkan Akses</h2>
      <p class="text-xs text-slate-300 text-center mb-6">Isi formulir untuk menerima materi panduan & link eksklusif ke email Anda.</p>
      <form onsubmit="return handleLeadSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Nama Lengkap / Panggilan</label>
          <input type="text" name="name" required placeholder="Contoh: Ibu R.S. / Aldi" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Alamat Email Aktif</label>
          <input type="email" name="email" required placeholder="email.anda@gmail.com" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Nomor WhatsApp Aktif (+62)</label>
          <input type="tel" name="phone" required placeholder="081234567890" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
        </div>
        <button type="submit" class="w-full py-3.5 bg-gold text-slate-950 font-bold rounded-lg hover:opacity-95 transition text-base shadow-lg shadow-amber-500/10 cursor-pointer">
          Daftar Sekarang & Amankan Akses →
        </button>
      </form>
      <p class="text-xs text-slate-400 text-center mt-3">🔒 Privasi 100% Terjaga · Materi dikirim seketika ke email Anda</p>
    </div>

    <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
      <a href="https://wa.me/${activeNumber}?text=Halo%20Coach%20Aldi,%20saya%20tertarik%20dengan%20${encodeURIComponent(title)}" target="_blank" class="w-full sm:w-auto bg-slate-900 border border-gold/40 text-gold font-bold px-8 py-3.5 rounded-lg text-sm hover:bg-slate-800 transition">
        Konsultasi Langsung via WhatsApp →
      </a>
    </div>
  </header>

  <!-- Features Grid -->
  <section class="border-t border-white/10 bg-slate-950/70 py-16 px-6">
    <div class="max-w-5xl mx-auto">
      <h2 class="font-serif-title text-2xl md:text-3xl font-bold text-center text-white mb-12">Mengapa Memilih Pendampingan Ini?</h2>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-slate-900/90 border border-white/10 p-6 rounded-xl">
          <div class="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold mb-4">1</div>
          <h3 class="font-serif-title font-semibold text-lg text-white mb-2">Bebas Penghakiman</h3>
          <p class="text-slate-400 text-sm leading-relaxed">Setiap sesi dirancang untuk mendengarkan tanpa menghakimi keputusan atau kondisi yang Anda alami saat ini.</p>
        </div>
        <div class="bg-slate-900/90 border border-white/10 p-6 rounded-xl">
          <div class="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold mb-4">2</div>
          <h3 class="font-serif-title font-semibold text-lg text-white mb-2">Target Langsung Bawah Sadar</h3>
          <p class="text-slate-400 text-sm leading-relaxed">Menggunakan Hipnoterapi Terapan untuk melepaskan muatan emosional negatif di tempat luka itu tersimpan.</p>
        </div>
        <div class="bg-slate-900/90 border border-white/10 p-6 rounded-xl">
          <div class="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold mb-4">3</div>
          <h3 class="font-serif-title font-semibold text-lg text-white mb-2">Aksi & Keputusan Mandiri</h3>
          <p class="text-slate-400 text-sm leading-relaxed">Membantu Anda mengambil kembali kedaulatan atas pikiran, perasaan, dan masa depan Anda sendiri.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA Box -->
  <section class="max-w-3xl mx-auto px-6 py-16 text-center">
    <div class="bg-gradient-to-b from-slate-900 to-slate-950 border border-gold/40 p-8 md:p-12 rounded-2xl shadow-2xl">
      <h2 class="font-serif-title text-2xl md:text-3xl font-bold text-white mb-4">Siap Untuk Memulai Perubahan?</h2>
      <p class="text-slate-300 text-sm md:text-base mb-8 max-w-xl mx-auto leading-relaxed">
        Jangan biarkan trauma masa lalu terus mengendalikan hari-hari Anda. Hubungi kami secara privat melalui WhatsApp.
      </p>
      <a href="https://wa.me/${activeNumber}" target="_blank" class="inline-block bg-gold text-slate-950 font-bold px-8 py-3.5 rounded-lg text-base hover:opacity-95 transition">
        Chat Whatsapp Sekarang
      </a>
    </div>
  </section>

  <!-- Footer -->
  <footer class="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500">
    <p>© 2026 Aldi Wonk Aksan (CHt, CI, C.LC) · Trauma Recovery Specialist</p>
  </footer>

  <script>
    function handleLeadSubmit(e) {
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.innerHTML;
      var name = form.querySelector('[name="name"]').value;
      var email = form.querySelector('[name="email"]').value;
      var phone = form.querySelector('[name="phone"]').value;

      btn.disabled = true;
      btn.innerHTML = 'Memproses...';

      fetch('/api/marketing/optin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email,
          phone: phone,
          sourceSlug: '${slug}',
          sourceTitle: '${title}'
        })
      })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        document.getElementById('form-container').innerHTML = 
          '<div style="text-align: center; padding: 24px 10px;">' +
            '<div style="font-size: 40px; margin-bottom: 12px;">✅</div>' +
            '<h3 style="font-size: 20px; font-weight: 700; color: #d4af37; margin-bottom: 8px;">Pendaftaran Berhasil!</h3>' +
            '<p style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin-bottom: 18px;">' +
              'Terima kasih Kak <strong>' + name + '</strong>. Link materi & grup edukasi telah dikirimkan ke <strong>' + email + '</strong> Anda.' +
            '</p>' +
            '<a href="https://wa.me/${activeNumber}" target="_blank" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: bold; text-decoration: none; font-size: 14px;">' +
              'Hubungi Konsultasi WhatsApp →' +
            '</a>' +
          '</div>';
      })
      .catch(function(err) {
        alert('Terjadi kesalahan jaringan. Silakan coba kembali.');
        btn.disabled = false;
        btn.innerHTML = originalText;
      });
      return false;
    }
  </script>

</body>
</html>`;

  return {
    title,
    slug,
    meta_description: `Landing page ${topic} — Aldi Wonk Aksan. Privasi 100% terjamin.`,
    html_content: generatedHtml,
  };
}

/**
 * Generates ready-to-paste Signup Form HTML Snippet for the Code Editor
 */
export function getSignupFormSnippet({
  title = "Daftar & Dapatkan Akses",
  slug = "landing-page",
  buttonText = "Daftar Sekarang & Amankan Akses →",
  activeWaNumber = getActiveWhatsappNumber(),
}: {
  title?: string;
  slug?: string;
  buttonText?: string;
  activeWaNumber?: string;
}): string {
  return `<!-- ================= SIGNUP FORM (EMAIL MARKETING) ================= -->
<div id="form-container" class="bg-slate-900/95 border border-gold/40 rounded-2xl p-6 md:p-8 max-w-lg mx-auto shadow-2xl text-left my-8">
  <h2 class="font-serif-title text-xl font-semibold text-white mb-2 text-center">${title}</h2>
  <p class="text-xs text-slate-300 text-center mb-6">Isi formulir untuk menerima materi & undangan eksklusif ke email Anda.</p>
  <form onsubmit="return handleLeadSubmit(event)" class="space-y-4">
    <div>
      <label class="block text-xs font-medium text-slate-300 mb-1">Nama Lengkap / Panggilan</label>
      <input type="text" name="name" required placeholder="Contoh: Ibu R.S. / Budi" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
    </div>
    <div>
      <label class="block text-xs font-medium text-slate-300 mb-1">Alamat Email Aktif</label>
      <input type="email" name="email" required placeholder="email.anda@gmail.com" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
    </div>
    <div>
      <label class="block text-xs font-medium text-slate-300 mb-1">Nomor WhatsApp Aktif (+62)</label>
      <input type="tel" name="phone" required placeholder="081234567890" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
    </div>
    <button type="submit" class="w-full py-3.5 bg-gold text-slate-950 font-bold rounded-lg hover:opacity-95 transition text-base shadow-lg shadow-amber-500/10 cursor-pointer">
      ${buttonText}
    </button>
  </form>
  <p class="text-xs text-slate-400 text-center mt-3">🔒 Privasi 100% Terjaga · Materi dikirim seketika ke email Anda</p>
</div>

<script>
  function handleLeadSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var btn = form.querySelector('button[type="submit"]');
    var originalText = btn.innerHTML;
    var name = form.querySelector('[name="name"]').value;
    var email = form.querySelector('[name="email"]').value;
    var phone = form.querySelector('[name="phone"]').value;

    btn.disabled = true;
    btn.innerHTML = 'Memproses...';

    fetch('/api/marketing/optin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name,
        email: email,
        phone: phone,
        sourceSlug: '${slug}',
        sourceTitle: '${title}'
      })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      document.getElementById('form-container').innerHTML = 
        '<div style="text-align: center; padding: 24px 10px;">' +
          '<div style="font-size: 40px; margin-bottom: 12px;">✅</div>' +
          '<h3 style="font-size: 20px; font-weight: 700; color: #d4af37; margin-bottom: 8px;">Pendaftaran Berhasil!</h3>' +
          '<p style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin-bottom: 18px;">' +
            'Terima kasih Kak <strong>' + name + '</strong>. Link materi & grup edukasi telah dikirimkan ke <strong>' + email + '</strong> Anda.' +
          '</p>' +
          '<a href="https://wa.me/${activeWaNumber}" target="_blank" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: bold; text-decoration: none; font-size: 14px;">' +
            'Hubungi Konsultasi WhatsApp →' +
          '</a>' +
        '</div>';
    })
    .catch(function(err) {
      alert('Terjadi kesalahan jaringan. Silakan coba lagi.');
      btn.disabled = false;
      btn.innerHTML = originalText;
    });
    return false;
  }
</script>
<!-- ================= END SIGNUP FORM ================= -->`;
}

/**
 * Visual Page Builder Generator (Tribelio Style Blocks)
 */
export function generateVisualLandingPageHtml(params: {
  title: string;
  slug: string;
  headline: string;
  subheadline: string;
  bannerImageUrl?: string;
  showSignupForm: boolean;
  formTitle: string;
  formButtonText: string;
  showBenefits: boolean;
  benefits?: Array<{ number: string; title: string; desc: string }>;
  showWhatsappCta: boolean;
  activeWaNumber?: string;
}): string {
  const activeNumber = params.activeWaNumber || getActiveWhatsappNumber();
  const defaultBenefits = [
    {
      number: "01",
      title: "Bebas Penghakiman",
      desc: "Setiap sesi didesain untuk mendengarkan tanpa menghakimi kondisi masa lalu Anda.",
    },
    {
      number: "02",
      title: "Target Pikiran Bawah Sadar",
      desc: "Melepaskan muatan trauma di tempat memori emosional tersimpan.",
    },
    {
      number: "03",
      title: "Pemulihan Kedaulatan Diri",
      desc: "Mengambil kembali kendali atas masa depan dan ketenangan tidur Anda.",
    },
  ];
  const benefits = params.benefits || defaultBenefits;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${params.title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Archivo', sans-serif; background-color: #0b1329; color: #f4f4f6; }
    .font-serif-title { font-family: 'Fraunces', serif; }
    .gold-accent { color: #d4af37; }
    .bg-gold { background-color: #d4af37; }
    .bg-gold:hover { background-color: #c29f2e; }
    .border-gold { border-color: rgba(212, 175, 55, 0.4); }
  </style>
</head>
<body class="min-h-screen flex flex-col justify-between">

  <!-- Header Navigation -->
  <nav class="border-b border-white/10 bg-black/40 backdrop-blur-md sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <img src="/logo.png" alt="AWA Logo" class="h-9 w-9 object-contain rounded-lg border border-amber-500/40">
        <span class="font-serif-title text-xl font-bold text-white tracking-wide">Aldi Wonk Aksan</span>
      </div>
      <a href="https://wa.me/${activeNumber}" target="_blank" class="bg-gold text-slate-950 text-xs md:text-sm font-bold px-4 py-2 rounded-md transition hover:opacity-90">
        Konsultasi WA
      </a>
    </div>
  </nav>

  <!-- Hero Section -->
  <main>
    <section class="max-w-4xl mx-auto px-6 py-14 md:py-20 text-center">
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold bg-amber-500/10 text-amber-300 text-xs font-mono mb-6">
        <span>🔒 Ruang Aman · Privasi 100% Terjaga</span>
      </div>
      <h1 class="font-serif-title text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
        ${params.headline}
      </h1>
      <p class="text-slate-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
        ${params.subheadline}
      </p>

      ${
        params.bannerImageUrl
          ? `
      <div class="max-w-2xl mx-auto mb-10 overflow-hidden rounded-xl border border-white/10 shadow-2xl">
        <img src="${params.bannerImageUrl}" alt="Banner" class="w-full h-auto object-cover max-h-[360px]">
      </div>
      `
          : ""
      }

      ${
        params.showSignupForm
          ? `
      <!-- Signup Form Block -->
      <div id="form-container" class="bg-slate-900/95 border border-gold/40 rounded-2xl p-6 md:p-8 max-w-lg mx-auto shadow-2xl text-left my-6">
        <h2 class="font-serif-title text-xl font-semibold text-white mb-2 text-center">${params.formTitle}</h2>
        <p class="text-xs text-slate-300 text-center mb-6">Isi formulir di bawah ini untuk menerima materi & panduan via email.</p>
        <form onsubmit="return handleLeadSubmit(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Nama Lengkap / Panggilan</label>
            <input type="text" name="name" required placeholder="Contoh: Ibu R.S. / Budi" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Alamat Email Aktif</label>
            <input type="email" name="email" required placeholder="email.anda@gmail.com" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Nomor WhatsApp Aktif (+62)</label>
            <input type="tel" name="phone" required placeholder="081234567890" class="w-full px-4 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400 text-sm">
          </div>
          <button type="submit" class="w-full py-3.5 bg-gold text-slate-950 font-bold rounded-lg hover:opacity-95 transition text-base shadow-lg shadow-amber-500/10 cursor-pointer">
            ${params.formButtonText}
          </button>
        </form>
        <p class="text-xs text-slate-400 text-center mt-3">🔒 Privasi 100% Terjaga · Materi dikirim seketika ke email Anda</p>
      </div>
      `
          : ""
      }
    </section>

    ${
      params.showBenefits
        ? `
    <!-- Benefits Grid -->
    <section class="border-t border-white/10 bg-slate-950/70 py-16 px-6">
      <div class="max-w-5xl mx-auto">
        <h2 class="font-serif-title text-2xl md:text-3xl font-bold text-center text-white mb-12">Poin Manfaat Utama</h2>
        <div class="grid md:grid-cols-3 gap-8">
          ${benefits
            .map(
              (b) => `
          <div class="bg-slate-900/90 border border-white/10 p-6 rounded-xl">
            <div class="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold mb-4">${b.number}</div>
            <h3 class="font-serif-title font-semibold text-lg text-white mb-2">${b.title}</h3>
            <p class="text-slate-400 text-sm leading-relaxed">${b.desc}</p>
          </div>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
    `
        : ""
    }

    ${
      params.showWhatsappCta
        ? `
    <!-- Final CTA -->
    <section class="max-w-3xl mx-auto px-6 py-16 text-center">
      <div class="bg-gradient-to-b from-slate-900 to-slate-950 border border-gold/40 p-8 md:p-12 rounded-2xl shadow-2xl">
        <h2 class="font-serif-title text-2xl md:text-3xl font-bold text-white mb-4">Ingin Berkonsultasi Langsung?</h2>
        <p class="text-slate-300 text-sm md:text-base mb-8 max-w-xl mx-auto leading-relaxed">
          Konsultasi privat 1-on-1 dilindungi NDA (Non-Disclosure Agreement) kerahasiaan penuh.
        </p>
        <a href="https://wa.me/${activeNumber}" target="_blank" class="inline-block bg-gold text-slate-950 font-bold px-8 py-3.5 rounded-lg text-base hover:opacity-95 transition">
          Konsultasi WhatsApp Sekarang →
        </a>
      </div>
    </section>
    `
        : ""
    }
  </main>

  <!-- Footer -->
  <footer class="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500">
    <p>© 2026 Aldi Wonk Aksan (CHt, CI, C.LC) · Trauma Recovery Specialist</p>
  </footer>

  <script>
    function handleLeadSubmit(e) {
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.innerHTML;
      var name = form.querySelector('[name="name"]').value;
      var email = form.querySelector('[name="email"]').value;
      var phone = form.querySelector('[name="phone"]').value;

      btn.disabled = true;
      btn.innerHTML = 'Memproses...';

      fetch('/api/marketing/optin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email,
          phone: phone,
          sourceSlug: '${params.slug}',
          sourceTitle: '${params.title}'
        })
      })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        document.getElementById('form-container').innerHTML = 
          '<div style="text-align: center; padding: 24px 10px;">' +
            '<div style="font-size: 40px; margin-bottom: 12px;">✅</div>' +
            '<h3 style="font-size: 20px; font-weight: 700; color: #d4af37; margin-bottom: 8px;">Pendaftaran Berhasil!</h3>' +
            '<p style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin-bottom: 18px;">' +
              'Terima kasih Kak <strong>' + name + '</strong>. Akses materi & grup telah dikirimkan ke <strong>' + email + '</strong> Anda.' +
            '</p>' +
            '<a href="https://wa.me/${activeNumber}" target="_blank" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: bold; text-decoration: none; font-size: 14px;">' +
              'Hubungi Konsultasi WhatsApp →' +
            '</a>' +
          '</div>';
      })
      .catch(function(err) {
        alert('Terjadi kendala jaringan. Silakan coba kembali.');
        btn.disabled = false;
        btn.innerHTML = originalText;
      });
      return false;
    }
  </script>

</body>
</html>`;
}
