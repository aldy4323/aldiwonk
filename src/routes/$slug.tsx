import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchLandingPageBySlug, type LandingPage } from "@/lib/landing-page-service";
import { useMarketingConfig } from "@/lib/content-store";
import { getActiveWhatsappNumber, getActiveGroupInviteUrl, formatPhoneForDisplay } from "@/lib/site";
import { DEFAULT_MEMBERSHIP_LANDING_PAGE } from "@/lib/default-membership-content";
import { DEFAULT_PENDAMPINGAN_3HARI_PAGE } from "@/lib/default-pendampingan-3hari";
import { DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE } from "@/lib/default-pendampingan-3hari-sukses";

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
    const canonicalUrl = `https://aldiwonkaksan.com/${loaderData?.slug ?? ""}`;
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

  // Fallback guard: pendampingan-3hari & sukses-pendampingan
  if (
    (slug === "pendampingan-3hari" || slug === "trial-3hari") &&
    (!processedHtml || !processedHtml.includes("sukses-pendampingan"))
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
