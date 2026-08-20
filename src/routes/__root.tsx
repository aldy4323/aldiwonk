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
import { SpeedInsights } from "@vercel/speed-insights/react";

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
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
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
      { title: "Aldi Wonk Aksan — Trauma Recovery Specialist" },
      {
        name: "description",
        content: "Layanan Pemulihan Trauma & Hipnoterapi Klinis bersama Mas Aldi Wonk Aksan (CHt, CI · Trauma Specialist).",
      },
      { name: "author", content: "Aldi Wonk Aksan" },
      { property: "og:site_name", content: "Aldi Wonk Aksan" },
      { property: "og:locale", content: "id_ID" },
      { property: "og:title", content: "Aldi Wonk Aksan — Trauma Recovery Specialist" },
      {
        property: "og:description",
        content: "Layanan Pemulihan Trauma & Hipnoterapi Klinis bersama Mas Aldi Wonk Aksan (CHt, CI · Trauma Specialist).",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://aldiwonkaksan.com/logo.png" },
      { property: "og:image:width", content: "512" },
      { property: "og:image:height", content: "512" },
      { property: "og:image:type", content: "image/png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Aldi Wonk Aksan — Trauma Recovery Specialist" },
      {
        name: "twitter:description",
        content: "Layanan Pemulihan Trauma & Hipnoterapi Klinis bersama Mas Aldi Wonk Aksan (CHt, CI · Trauma Specialist).",
      },
      { name: "twitter:image", content: "https://aldiwonkaksan.com/logo.png" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600&family=Fraunces:opsz,wght@9..144,400;9..144,600&display=swap",
        media: "print",
        // @ts-expect-error onLoad is valid on link elements for font swap
        onLoad: "this.media='all'",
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
import { getPixelConfig, getActiveTemplate } from "../lib/content-store";

function RootShell({ children }: { children: ReactNode }) {
  // Merge env-var pixels + localStorage admin-configured pixels
  const adminPixels = typeof window !== "undefined" ? getPixelConfig() : null;
  const metaId = adminPixels?.metaPixelId || META_PIXEL_ID;
  const ga4Id = adminPixels?.ga4Id || GA4_MEASUREMENT_ID;
  const tiktokId = adminPixels?.tiktokPixelId || "";
  const gtmId = adminPixels?.gtmId || "";

  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://aldiwonkaksan.com/#website",
        "name": "Aldi Wonk Aksan — Trauma Recovery Specialist",
        "url": "https://aldiwonkaksan.com",
        "publisher": { "@id": "https://aldiwonkaksan.com/#organization" },
        "inLanguage": "id"
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://aldiwonkaksan.com/#organization",
        "name": "Aldi Wonk Aksan — Trauma Recovery & Clinical Hypnotherapy",
        "url": "https://aldiwonkaksan.com",
        "logo": "https://aldiwonkaksan.com/logo.png",
        "image": "https://aldiwonkaksan.com/logo.png",
        "description": "Layanan pemulihan trauma perselingkuhan & hipnoterapi klinis privat untuk eksekutif & high-profile clients.",
        "priceRange": "$$$",
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "ID"
        },
        "knowsLanguage": ["id", "en"],
        "areaServed": "Indonesia"
      },
      {
        "@type": "Person",
        "@id": "https://aldiwonkaksan.com/#practitioner",
        "name": "Aldi Wonk Aksan",
        "honorificSuffix": "CHt, CI, C.LC",
        "jobTitle": "Trauma Recovery Specialist & Clinical Hypnotherapist",
        "worksFor": {
          "@id": "https://aldiwonkaksan.com/#organization"
        },
        "url": "https://aldiwonkaksan.com",
        "description": "Praktisi pemulihan trauma perselingkuhan & hipnoterapi klinis tersertifikasi."
      }
    ]
  };

  return (
    <html lang="id">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
        />
      </head>
      <body>
        {children}
        <SpeedInsights />
        <Scripts />

        {/* ── Tracking Pixels (after content to avoid render-blocking) ── */}

        {/* Meta (Facebook) Pixel */}
        {metaId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${metaId}');
                fbq('track', 'PageView');
              `,
            }}
          />
        )}
        {/* TikTok Pixel */}
        {tiktokId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                !function (w, d, t) {
                  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
                  ttq.load('${tiktokId}');
                  ttq.page();
                }(window, document, 'ttq');
              `,
            }}
          />
        )}
        {/* Google Tag Manager */}
        {gtmId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${gtmId}');
              `,
            }}
          />
        )}
        {/* Google Analytics 4 (GA4) */}
        {ga4Id && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${ga4Id}');
                `,
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
