import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchLandingPageBySlug, type LandingPage } from "@/lib/landing-page-service";
import { useMarketingConfig } from "@/lib/content-store";
import { getActiveWhatsappNumber, getActiveGroupInviteUrl, formatPhoneForDisplay } from "@/lib/site";
import { DEFAULT_MEMBERSHIP_LANDING_PAGE } from "@/lib/default-membership-content";
import { DEFAULT_MEMBERSHIP_PLANS_PAGE } from "@/lib/default-membership-plans";
import { DEFAULT_PENDAMPINGAN_3HARI_PAGE } from "@/lib/default-pendampingan-3hari";
import { DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE } from "@/lib/default-pendampingan-3hari-sukses";
import { DEFAULT_KONSULTASI_PRIVAT_PAGE } from "@/lib/default-konsultasi-privat";
import { DEFAULT_KONSULTASI_PRIVAT_SUKSES_PAGE } from "@/lib/default-konsultasi-privat-sukses";
import { registerTrialMember } from "@/lib/membership-service";
import { saveDiagnosticSubmission } from "@/lib/lead-service";

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => {
    const page = await fetchLandingPageBySlug(params.slug);
    return { page, slug: params.slug };
  },
  head: (ctx) => {
    const loaderData = ctx.loaderData as { page: LandingPage | null; slug: string } | undefined;
    const page = loaderData?.page;
    if (!page) {
      return {
        meta: [
          { title: "Halaman Tidak Ditemukan — 404" },
          { name: "robots", content: "noindex, nofollow" },
        ],
      };
    }
    const canonicalUrl = `/${loaderData?.slug ?? ""}`;
    const displayTitle = page.title.includes("Aldi Wonk Aksan")
      ? page.title
      : `${page.title} — Aldi Wonk Aksan`;
    return {
      meta: [
        { title: displayTitle },
        { name: "description", content: page.meta_description || page.title },
        { name: "robots", content: "index, follow, max-snippet:-1, max-image-preview:large" },
        { property: "og:site_name", content: "Aldi Wonk Aksan" },
        { property: "og:locale", content: "id_ID" },
        { property: "og:title", content: displayTitle },
        { property: "og:description", content: page.meta_description || page.title },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonicalUrl },
        { property: "og:image", content: "https://aldiwonkaksan.com/logo.png" },
        { property: "og:image:width", content: "512" },
        { property: "og:image:height", content: "512" },
        { property: "og:image:type", content: "image/png" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: displayTitle },
        { name: "twitter:description", content: page.meta_description || page.title },
        { name: "twitter:image", content: "https://aldiwonkaksan.com/logo.png" },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
    };
  },
  component: DynamicLandingPageRoute,
});

function DynamicLandingPageRoute() {
  const loaderData = Route.useLoaderData() as { page: LandingPage | null; slug: string };
  const page = loaderData?.page ?? null;
  const slug = loaderData?.slug ?? "";
  const [currentPage, setCurrentPage] = useState<LandingPage | null>(page);
  const [isLoading, setIsLoading] = useState(!page);
  const marketingConfig = useMarketingConfig();
  const activeWaNumber = getActiveWhatsappNumber(marketingConfig);

  useEffect(() => {
    if (!currentPage && slug) {
      fetchLandingPageBySlug(slug).then((res) => {
        setCurrentPage(res);
        setIsLoading(false);
      });
    }
  }, [slug, currentPage]);

  // Client-side auto-activation & CRM registration on landing on sukses-pendampingan
  useEffect(() => {
    const isSuccessSlug =
      slug === "sukses-pendampingan" ||
      slug === "sukses-pendamping" ||
      slug === "pendampingan-3hari-sukses";

    if (isSuccessSlug && typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const phone = params.get("phone") || params.get("phone_number");
      const name = params.get("name") || "Bunda";
      const issue = params.get("issue") || "";

      if (phone) {
        // 1. Ensure registered as trial member
        registerTrialMember({
          name,
          phone_number: phone,
          issue: issue || undefined,
        }).catch((err) => console.warn("[Route $slug] registerTrialMember notice:", err));

        // 2. Ensure registered in diagnostic submissions (CRM)
        saveDiagnosticSubmission({
          test_type: "pendampingan-3hari",
          initial_name: name,
          phone_number: phone,
          score: 3,
          max_score: 3,
          level_title: "Trial Pendampingan 3 Hari",
          verdict: issue || "Pendaftaran Program Pendampingan Batin 3 Hari Gratis",
          answers_json: [3, 3, 3],
        }).catch((err) => console.warn("[Route $slug] saveDiagnosticSubmission notice:", err));
      }
    }
  }, [slug]);

  // Fire Meta Pixel Purchase directly from the parent route on /sukses-konsultasi
  // so event_source_url records /sukses-konsultasi (not about:srcdoc / homepage) and each event has a unique eventID
  useEffect(() => {
    const isKonsultasiSukses =
      slug === "sukses-konsultasi" || slug === "konsultasi-privat-sukses";
    if (!isKonsultasiSukses || typeof window === "undefined") return;

    const host = window.location.hostname || "";
    if (host.includes("localhost") || host.includes("127.0.0.1")) return;

    const sp = new URLSearchParams(window.location.search);
    const tc = sp.get("test_event_code") || sp.get("testEventCode") || "";

    let pkg = "Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)";
    let val = 349000;
    try {
      const raw = localStorage.getItem("aldiwonk_last_private_booking");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          if (parsed.pkg) pkg = parsed.pkg;
          if (Number(parsed.val)) val = Number(parsed.val);
        }
      }
    } catch (_e) {}

    if (sp.get("pkg")) pkg = sp.get("pkg") || pkg;
    if (sp.get("val")) val = Number(sp.get("val")) || val;
    if (sp.get("amount")) val = Number(sp.get("amount")) || val;

    const paketParam = (sp.get("paket") || "").trim().toLowerCase();
    if (paketParam === "298" || paketParam === "reguler") {
      pkg = "Sesi Privat Bedah & Kejelasan (Rp 298.000)";
      val = 298000;
    } else if (paketParam === "349" || paketParam === "vip") {
      pkg = "Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)";
      val = 349000;
    }

    const txId = sp.get("transaction_id") || sp.get("order_id") || sp.get("id") || "";
    const firedKey = `aldiwonk_private_purchase_fired_${txId || val}`;
    let alreadyFired = false;
    try {
      alreadyFired = sessionStorage.getItem(firedKey) === "1";
    } catch (_e) {}
    if (alreadyFired && !tc) return;

    const w = window as any;
    if (!w.fbq) {
      const fbqFn: any = function () {
        fbqFn.callMethod
          ? fbqFn.callMethod.apply(fbqFn, arguments)
          : fbqFn.queue.push(arguments);
      };
      w.fbq = fbqFn;
      if (!w._fbq) w._fbq = fbqFn;
      fbqFn.push = fbqFn;
      fbqFn.loaded = true;
      fbqFn.version = "2.0";
      fbqFn.queue = [];
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(s);
    }

    const eventID = txId
      ? `kp_${txId}`
      : `kp_${val}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const purchasePayload = {
      content_name: pkg,
      content_type: "product",
      value: val,
      currency: "IDR",
    };
    const eventOptions: Record<string, string> = { eventID };
    if (tc) {
      eventOptions["test_event_code"] = tc;
    }

    w.fbq("init", "933226294972662");
    w.fbq("track", "Purchase", purchasePayload, eventOptions);

    if (!tc) {
      try {
        sessionStorage.setItem(firedKey, "1");
      } catch (_e) {}
    }
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1329] text-white font-sans">
        <div className="text-center space-y-3">
          <div className="size-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-400">Memuat landing page…</p>
        </div>
      </div>
    );
  }

  // If page not found or unpublished
  if (!currentPage || !currentPage.is_published) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1329] text-white px-4">
        <div className="max-w-md text-center">
          <h1 className="text-7xl font-bold font-serif text-amber-400">404</h1>
          <h2 className="mt-4 text-xl font-semibold">Halaman Landing Page Tidak Ditemukan</h2>
          <p className="mt-2 text-sm text-slate-400">
            Halaman dengan alamat <code className="text-amber-300 font-mono">/{slug}</code> tidak
            ditemukan atau belum diterbitkan.
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1329]"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Dynamically replace any hardcoded wa.me/XXXXXX numbers in the generated HTML with the active WhatsApp number from Dashboard
  const isSuksesPendampingan =
    slug === "sukses-pendampingan" ||
    slug === "sukses-pendamping" ||
    slug === "pendampingan-3hari-sukses";

  const effectiveWaNumber = isSuksesPendampingan ? "6285338351744" : activeWaNumber;
  const activeWaDisplay = formatPhoneForDisplay(effectiveWaNumber);
  let processedHtml = effectiveWaNumber
    ? currentPage.html_content
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay)
    : currentPage.html_content;

  const activeGroupInvite = getActiveGroupInviteUrl(marketingConfig);
  if (activeGroupInvite) {
    processedHtml = processedHtml.replace(
      /https?:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?[^\s"'>]*)?/g,
      activeGroupInvite,
    );
  }

  // Fallback guard: if slug is membership-offer and html somehow doesn't have the latest offer stack or social-proof-toast,
  // ensure it uses the latest DEFAULT_MEMBERSHIP_LANDING_PAGE content with social proof notifications and compliant copy
  if (
    slug === "membership-offer" &&
    (!processedHtml ||
      !processedHtml.includes("social-proof-toast") ||
      !processedHtml.includes("Audio Relaksasi Redakan Marah & Emosi"))
  ) {
    processedHtml = DEFAULT_MEMBERSHIP_LANDING_PAGE.html_content;
    if (effectiveWaNumber) {
      processedHtml = processedHtml
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay);
    }
  }

  // Fallback guard: membership plans
  if (
    slug === "membership" &&
    (!processedHtml ||
      !processedHtml.includes("35.000") ||
      !processedHtml.includes("99.000") ||
      !processedHtml.includes("calm-membership-v1"))
  ) {
    processedHtml = DEFAULT_MEMBERSHIP_PLANS_PAGE.html_content;
    if (effectiveWaNumber) {
      processedHtml = processedHtml
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay);
    }
  }

  // Fallback guard: konsultasi-privat 1-on-1 & sukses-konsultasi
  if (
    (slug === "konsultasi-privat" ||
      slug === "private-konsultasi" ||
      slug === "konsultasi-1on1") &&
    (!processedHtml || !processedHtml.includes("calm-private-1on1-v11"))
  ) {
    processedHtml = DEFAULT_KONSULTASI_PRIVAT_PAGE.html_content;
    if (effectiveWaNumber) {
      processedHtml = processedHtml
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay);
    }
  }

  if (
    (slug === "sukses-konsultasi" || slug === "konsultasi-privat-sukses") &&
    (!processedHtml || !processedHtml.includes("calm-private-1on1-sukses-v5"))
  ) {
    processedHtml = DEFAULT_KONSULTASI_PRIVAT_SUKSES_PAGE.html_content;
    if (effectiveWaNumber) {
      processedHtml = processedHtml
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay);
    }
  }

  // Fallback guard: pendampingan-3hari & sukses-pendampingan
  if (
    (slug === "pendampingan-3hari" || slug === "trial-3hari") &&
    (!processedHtml ||
      !processedHtml.includes("sukses-pendampingan") ||
      !processedHtml.includes("calm-sanctuary-v4") ||
      processedHtml.includes("Clinical") ||
      processedHtml.includes("clinical") ||
      processedHtml.includes("klinis") ||
      processedHtml.includes("Klinis"))
  ) {
    processedHtml = DEFAULT_PENDAMPINGAN_3HARI_PAGE.html_content;
    if (effectiveWaNumber) {
      processedHtml = processedHtml
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay);
    }
  }

  if (
    (slug === "sukses-pendampingan" ||
      slug === "sukses-pendamping" ||
      slug === "pendampingan-3hari-sukses") &&
    !processedHtml
  ) {
    processedHtml = DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE.html_content;
    if (effectiveWaNumber) {
      processedHtml = processedHtml
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${effectiveWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay);
    }
  }

  // Inject URL params into processedHtml for sukses-pendampingan so it renders immediately inside iframe
  if (isSuksesPendampingan && typeof window !== "undefined" && processedHtml) {
    try {
      const params = new URLSearchParams(window.location.search);
      const regName = params.get("name");
      const regPhone = params.get("phone") || params.get("phone_number");

      if (regName) {
        processedHtml = processedHtml.replace(
          /<strong id="display-name"[^>]*>.*?<\/strong>/gi,
          `<strong id="display-name" style="color: #ffffff;">${regName}</strong>`,
        );
      }
      if (regPhone) {
        processedHtml = processedHtml.replace(
          /href="\/belajar"/gi,
          `href="/belajar?phone=${encodeURIComponent(regPhone)}"`,
        );
      }
    } catch (_paramErr) {}
  }

  // Render HTML content safely in isolated iframe so Preview and Publish match 100% identically
  return (
    <div className="w-full min-h-screen">
      <iframe
        title={currentPage.title}
        srcDoc={processedHtml}
        className="fixed inset-0 w-full h-full border-0 z-50 bg-white"
      />
    </div>
  );
}
