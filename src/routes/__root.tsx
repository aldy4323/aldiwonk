import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { PII_URL_GUARD_JS } from "@/lib/pii-url-guard";
import { META_EVENT_TRACKER_JS } from "@/lib/meta-event-tracker";
import { DeferredTrackingPixels } from "../components/site/deferred-tracking-pixels";
import { VisitorTracker } from "../components/site/visitor-tracker";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: any; reset?: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        {(() => {
          const msg = error?.message || (typeof error === "string" ? error : null);
          return msg ? (
            <p className="mt-3 text-xs font-mono text-muted-foreground/80 bg-muted/60 p-2.5 rounded border border-border/40 break-all text-left">
              Error: {msg}
            </p>
          ) : null;
        })()}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset?.();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Aldi Wonk Aksan — Mindset & Emotional Recovery Coach" },
      {
        name: "description",
        content:
          "Layanan Pendampingan Batin, Pemulihan Emosi & Hipnoterapi Terapan bersama Mas Aldi Wonk Aksan (CHt, CI, C.LC).",
      },
      { name: "author", content: "Aldi Wonk Aksan" },
      { property: "og:site_name", content: "Aldi Wonk Aksan" },
      { property: "og:locale", content: "id_ID" },
      { property: "og:title", content: "Aldi Wonk Aksan — Mindset & Emotional Recovery Coach" },
      {
        property: "og:description",
        content:
          "Layanan Pendampingan Batin, Pemulihan Emosi & Hipnoterapi Terapan bersama Mas Aldi Wonk Aksan (CHt, CI, C.LC).",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://aldiwonkaksan.com/logo.png" },
      { property: "og:image:width", content: "512" },
      { property: "og:image:height", content: "512" },
      { property: "og:image:type", content: "image/png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Aldi Wonk Aksan — Mindset & Emotional Recovery Coach" },
      {
        name: "twitter:description",
        content:
          "Layanan Pendampingan Batin, Pemulihan Emosi & Hipnoterapi Terapan bersama Mas Aldi Wonk Aksan (CHt, CI, C.LC).",
      },
      { name: "twitter:image", content: "https://aldiwonkaksan.com/logo.png" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600&family=Fraunces:opsz,wght@9..144,400;9..144,600&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "icon", href: "/logo.png", type: "image/png", sizes: "512x512" },
      { rel: "apple-touch-icon", href: "/logo.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

import { META_PIXEL_ID, GA4_MEASUREMENT_ID } from "../lib/analytics";
import { usePixelConfig, getActiveTemplate } from "../lib/content-store";

function RootShell({ children }: { children: ReactNode }) {
  // Merge env-var pixels + dynamic admin-configured pixels
  const pixelConfig = usePixelConfig();
  const metaId = pixelConfig.metaPixelId || META_PIXEL_ID || "933226294972662";
  const metaTestEventCode = pixelConfig.metaTestEventCode || "";
  const ga4Id = pixelConfig.ga4Id || GA4_MEASUREMENT_ID;
  const tiktokId = pixelConfig.tiktokPixelId || "";
  const gtmId = pixelConfig.gtmId || "";

  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://aldiwonkaksan.com/#website",
        name: "Aldi Wonk Aksan — Mindset & Emotional Recovery Coach",
        url: "https://aldiwonkaksan.com",
        publisher: { "@id": "https://aldiwonkaksan.com/#organization" },
        inLanguage: "id",
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://aldiwonkaksan.com/#organization",
        name: "Aldi Wonk Aksan — Emotional Recovery & Certified Hypnotherapy",
        url: "https://aldiwonkaksan.com",
        logo: "https://aldiwonkaksan.com/logo.png",
        image: "https://aldiwonkaksan.com/logo.png",
        description:
          "Layanan pendampingan batin, pemulihan emosi & hipnoterapi privat untuk eksekutif & high-profile clients.",
        priceRange: "$$$",
        address: {
          "@type": "PostalAddress",
          addressCountry: "ID",
        },
        knowsLanguage: ["id", "en"],
        areaServed: "Indonesia",
      },
      {
        "@type": "Person",
        "@id": "https://aldiwonkaksan.com/#practitioner",
        name: "Aldi Wonk Aksan",
        honorificSuffix: "CHt, CI, C.LC",
        jobTitle: "Mindset & Relationship Coach, Certified Hypnotherapist",
        worksFor: {
          "@id": "https://aldiwonkaksan.com/#organization",
        },
        url: "https://aldiwonkaksan.com",
        description:
          "Praktisi pendampingan batin, pemulihan hubungan & hipnoterapi tersertifikasi.",
      },
    ],
  };

  return (
    <html lang="id">
      <head>
        {/* Must be the first script: strips personal data (name/phone/issue/...) from the URL
            before the Meta pixel, Meta's CAPI gateway or analytics read location.href. */}
        <script dangerouslySetInnerHTML={{ __html: PII_URL_GUARD_JS }} />
        {/* window.__metaTrack: Lead via pixel + CAPI with one shared event ID */}
        <script dangerouslySetInnerHTML={{ __html: META_EVENT_TRACKER_JS }} />
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
        />
      </head>
      <body>
        {/* Accessibility Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-gold focus:text-navy focus:font-semibold focus:rounded-md focus:shadow-lg focus:outline-none"
        >
          Lewati ke konten utama
        </a>

        {children}
        <Scripts />

        {/* ── Tracking Pixels (deferred loading to prevent rendering block) ── */}
        <DeferredTrackingPixels
          metaId={metaId}
          metaTestEventCode={metaTestEventCode}
          ga4Id={ga4Id}
          tiktokId={tiktokId}
          gtmId={gtmId}
        />
      </body>
    </html>
  );
}

import { Toaster } from "../components/ui/sonner";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <VisitorTracker />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
