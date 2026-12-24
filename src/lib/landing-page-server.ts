import { applyPiiUrlGuard } from "./pii-url-guard";
import { applyMetaEventTracker } from "./meta-event-tracker";
import { HIDDEN_PAGE_HTML, isHiddenPage } from "./hidden-pages";
import { supabase, isSupabaseConfigured } from "./supabase";
import {
  getActiveWhatsappNumber,
  getActiveGroupInviteUrl,
  formatPhoneForDisplay,
  DEFAULT_GROUP_INVITE_URL,
} from "./site";
import { resolveMainWhatsappNumber } from "./validation";
import { DEFAULT_LANDING_PAGES } from "./landing-page-service";
import { registerTrialMember } from "./membership-service";

interface CachedLandingPage {
  html: string;
  timestamp: number;
}

const memoryCache = new Map<string, CachedLandingPage>();
const CACHE_TTL_MS = 5 * 1000; // 5 seconds in-memory cache

let cachedGroupUrl: { url: string; timestamp: number } | null = null;
let cachedWaNumber: { phone: string; timestamp: number } | null = null;
const GROUP_URL_TTL_MS = 15 * 1000;

export async function getLatestWhatsappNumberAsync(): Promise<string> {
  const now = Date.now();
  if (cachedWaNumber && now - cachedWaNumber.timestamp < GROUP_URL_TTL_MS) {
    return cachedWaNumber.phone;
  }
  let phone = getActiveWhatsappNumber();
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from("site_settings")
        .select("whatsapp_number")
        .eq("id", "default")
        .maybeSingle();
      if (data?.whatsapp_number && typeof data.whatsapp_number === "string") {
        phone = resolveMainWhatsappNumber(data.whatsapp_number);
      }
    } catch (_e) {
      // ignore
    }
  }
  const resolved = resolveMainWhatsappNumber(phone);
  cachedWaNumber = { phone: resolved, timestamp: now };
  return resolved;
}

export async function getLatestGroupInviteUrlAsync(): Promise<string> {
  const now = Date.now();
  if (cachedGroupUrl && now - cachedGroupUrl.timestamp < GROUP_URL_TTL_MS) {
    return cachedGroupUrl.url;
  }
  let url = getActiveGroupInviteUrl();
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from("site_settings")
        .select("site_content")
        .eq("id", "default")
        .maybeSingle();
      const sc = (data?.site_content as Record<string, unknown>) || {};
      if (sc.wa_group_invite_url && typeof sc.wa_group_invite_url === "string" && sc.wa_group_invite_url.trim()) {
        url = sc.wa_group_invite_url.trim();
      }
    } catch (_e) {
      // ignore
    }
  }
  cachedGroupUrl = { url: url || DEFAULT_GROUP_INVITE_URL, timestamp: now };
  return cachedGroupUrl.url;
}

// Reserved top-level paths that MUST be handled by TanStack Start / React app
const RESERVED_PREFIXES = [
  "/api",
  "/admin",
  "/belajar",
  "/sambutan",
  "/assets",
  "/@",
  "/_",
];

/**
 * Direct Ultra-Fast Standalone Landing Page Server Handler.
 * Bypasses TanStack Start React runtime, global stylesheets, and nested iframes
 * for maximum performance (targeting 100% PageSpeed on Mobile).
 */
export async function handleLandingPageRoute(request: Request): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }

  const url = new URL(request.url);
  const pathname = url.pathname;

  // Before the reserved paths: /sambutan is a React route
  if (isHiddenPage(pathname)) {
    return new Response(HIDDEN_PAGE_HTML, {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  // Root or reserved paths
  if (pathname === "/" || RESERVED_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null;
  }

  // Static files with extensions
  if (pathname.includes(".")) {
    return null;
  }

  const slug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase().trim();
  if (!slug) {
    return null;
  }

  // Smart WhatsApp Group Instant Redirects (e.g. /join-group, /gabung-grup, /grup-wa)
  if (
    slug === "join-group" ||
    slug === "gabung-grup" ||
    slug === "grup-wa" ||
    slug === "group-wa" ||
    slug === "komunitas-wa"
  ) {
    const targetUrl = await getLatestGroupInviteUrlAsync();
    return new Response(null, {
      status: 302,
      headers: {
        Location: targetUrl,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  }

  // Purchase tracking for konsultasi privat lives on aldiwonk.web.id (Meta suppresses
  // restricted events on aldiwonkaksan.com), so send the success page there.
  if (
    (slug === "sukses-konsultasi" || slug === "konsultasi-privat-sukses") &&
    url.hostname.toLowerCase().endsWith("aldiwonkaksan.com")
  ) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://www.aldiwonk.web.id${url.pathname}${url.search}`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  }

  const isSuksesPendampingan =
    slug === "sukses-pendampingan" ||
    slug === "sukses-pendamping" ||
    slug === "pendampingan-3hari-sukses";

  // Auto-activate trial membership server-side on visit if phone query parameter is present (even on cache hit)
  if (isSuksesPendampingan) {
    const regPhone = url.searchParams.get("phone");
    const regName = url.searchParams.get("name") || "Bunda";
    const regIssue = url.searchParams.get("issue") || undefined;
    if (regPhone) {
      await registerTrialMember({
        name: regName,
        phone_number: regPhone,
        issue: regIssue,
      }).catch((e) => console.warn("[LandingPageServer] registerTrialMember error:", e));
    }
  }

  const now = Date.now();
  const cached = memoryCache.get(slug);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return createLandingPageResponse(cached.html, slug);
  }

  let htmlContent: string | null = null;

  // 1. Fetch from Supabase
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("landing_pages")
        .select("html_content, is_published")
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data && data.is_published) {
        if (
          slug === "membership-offer" &&
          (!data.html_content?.includes("Audio Relaksasi Redakan Marah & Emosi") ||
            data.html_content?.includes("Ruang Terapi Mandiri"))
        ) {
          const defaultPage = DEFAULT_LANDING_PAGES.find(
            (p) => p.slug.toLowerCase() === "membership-offer",
          );
          htmlContent = defaultPage ? defaultPage.html_content : data.html_content;
        } else if (
          slug === "membership" &&
          (!data.html_content?.includes("35.000") ||
            !data.html_content?.includes("99.000") ||
            !data.html_content?.includes("calm-membership-v2"))
        ) {
          const defaultPage = DEFAULT_LANDING_PAGES.find(
            (p) => p.slug.toLowerCase() === "membership",
          );
          htmlContent = defaultPage ? defaultPage.html_content : data.html_content;
        } else if (
          (slug === "konsultasi-privat" ||
            slug === "private-konsultasi" ||
            slug === "konsultasi-1on1") &&
          !data.html_content?.includes("calm-private-1on1-v13")
        ) {
          const defaultPage = DEFAULT_LANDING_PAGES.find(
            (p) => p.slug.toLowerCase() === slug,
          );
          htmlContent = defaultPage ? defaultPage.html_content : data.html_content;
        } else if (
          (slug === "sukses-konsultasi" || slug === "konsultasi-privat-sukses") &&
          !data.html_content?.includes("calm-private-1on1-sukses-v9")
        ) {
          const defaultPage = DEFAULT_LANDING_PAGES.find(
            (p) => p.slug.toLowerCase() === slug,
          );
          htmlContent = defaultPage ? defaultPage.html_content : data.html_content;
        } else if (
          (slug === "pendampingan-3hari" || slug === "trial-3hari") &&
          (!data.html_content?.includes("sukses-pendampingan") ||
            !data.html_content?.includes("calm-sanctuary-v4") ||
            data.html_content?.includes("Clinical") ||
            data.html_content?.includes("clinical") ||
            data.html_content?.includes("klinis") ||
            data.html_content?.includes("Klinis"))
        ) {
          const defaultPage = DEFAULT_LANDING_PAGES.find(
            (p) => p.slug.toLowerCase() === slug,
          );
          htmlContent = defaultPage ? defaultPage.html_content : data.html_content;
        } else {
          htmlContent = data.html_content;
        }
      }
    } catch (err) {
      console.warn("[LandingPageServer] Supabase fetch error:", err);
    }
  }

  // 2. Fallback to default in-memory landing pages
  if (!htmlContent) {
    const defaultPage = DEFAULT_LANDING_PAGES.find(
      (p) => p.slug.toLowerCase() === slug && p.is_published,
    );
    if (defaultPage) {
      htmlContent = defaultPage.html_content;
    }
  }

  if (!htmlContent) {
    return null; // Not a landing page, pass through to TanStack Start
  }

  // Replace dynamic WhatsApp numbers if active number is configured
  const rawActiveWa = await getLatestWhatsappNumberAsync();
  const activeWaNumber = isSuksesPendampingan ? "6285338351744" : rawActiveWa;
  const activeWaDisplay = formatPhoneForDisplay(activeWaNumber);
  const activeGroupUrl = await getLatestGroupInviteUrlAsync();

  let processedHtml = activeWaNumber
    ? htmlContent
        .replace(/wa\.me\/[0-9]+/g, `wa.me/${activeWaNumber}`)
        .replace(/0838-4448-1172|0838-2438-1172|0851-8304-1984/g, activeWaDisplay)
    : htmlContent;

  if (activeGroupUrl) {
    // Dynamically replace any WhatsApp group invite links with the activeGroupUrl
    processedHtml = processedHtml.replace(
      /https?:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(\?[^\s"'>]*)?/g,
      activeGroupUrl,
    );
  }

  // Cache in memory
  memoryCache.set(slug, {
    html: processedHtml,
    timestamp: now,
  });

  return createLandingPageResponse(processedHtml, slug);
}

function optimizeHtmlForPerformance(html: string): string {
  let optimized = html;

  // 1. Convert render-blocking Google Fonts stylesheet to asynchronous non-blocking preload
  optimized = optimized.replace(
    /<link\s+href="https:\/\/fonts\.googleapis\.com\/css2\?([^"]+)"\s+rel="stylesheet">/gi,
    `<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?$1">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?$1" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?$1"></noscript>`,
  );

  // 2. Audio preload none to prevent early bandwidth/connection usage
  optimized = optimized.replace(/<audio([^>]*)\spreload="(?:metadata|auto)"/gi, '<audio$1 preload="none"');

  // 3. Optimize Meta Pixel to non-blocking deferred loading
  optimized = optimized.replace(
    /document\s*,\s*['"]script['"]\s*,\s*['"]https:\/\/connect\.facebook\.net\/en_US\/fbevents\.js['"]\s*\);/g,
    `/* deferred */);
    function _loadFb(){if(document.getElementById('meta-pixel-script'))return;var s=document.createElement('script');s.id='meta-pixel-script';s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(s);}
    if('requestIdleCallback' in window){requestIdleCallback(_loadFb,{timeout:2500});}else{setTimeout(_loadFb,1200);}`,
  );

  return optimized;
}

function injectAnalyticsScript(html: string, slug: string): string {
  if (html.includes('data-analytics="aldiwonk-realtime-tracker"')) {
    return html;
  }

  const trackingScript = `
<!-- Realtime Analytics & Live Visitor Presence Tracker -->
<script data-analytics="aldiwonk-realtime-tracker">
(function() {
  if (typeof window === "undefined") return;

  function runAnalytics() {
    try {
      var VID_KEY = "aldiwonk_visitor_id";
      var SID_KEY = "aldiwonk_session_id";
      
      function getVid() {
        try {
          var v = localStorage.getItem(VID_KEY);
          if (!v) {
            v = "v_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
            localStorage.setItem(VID_KEY, v);
          }
          return v;
        } catch (e) {
          return "v_anon_" + Math.random().toString(36).substring(2, 10);
        }
      }

      function getSid() {
        try {
          var s = sessionStorage.getItem(SID_KEY);
          if (!s) {
            s = "s_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
            sessionStorage.setItem(SID_KEY, s);
          }
          return s;
        } catch (e) {
          return "s_anon_" + Math.random().toString(36).substring(2, 10);
        }
      }

      function getDevice() {
        var ua = navigator.userAgent || "";
        var w = window.innerWidth || (window.screen ? window.screen.width : 1024);
        if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua) || (w >= 640 && w < 1024)) {
          return "tablet";
        }
        if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(ua) || w < 640) {
          return "mobile";
        }
        return "desktop";
      }

      var pathname = window.location.pathname || "/${slug}";
      var pageTitle = document.title || "Landing Page";
      var referrer = document.referrer || "Direct / Bookmark";
      var visitorId = getVid();
      var sessionId = getSid();
      var deviceType = getDevice();
      var activeId = null;

      var payload = {
        path: pathname,
        page_title: pageTitle,
        referrer: referrer,
        user_agent: navigator.userAgent || "",
        device_type: deviceType,
        session_id: sessionId,
        visitor_id: visitorId
      };

      // 1. Send page view via first-party /api/track
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (data && data.id) {
          activeId = data.id;
        }
      })
      .catch(function() {
        // Fallback: direct Supabase REST insert
        try {
          var sbUrl = "https://gighhtxqtieuzyxdinnv.supabase.co/rest/v1/page_views";
          var sbKey = "sb_publishable_aqnDkCRPvR-UR8igtUqReQ_akh6lRgJ";
          fetch(sbUrl, {
            method: "POST",
            headers: {
              "apikey": sbKey,
              "Authorization": "Bearer " + sbKey,
              "Content-Type": "application/json",
              "Prefer": "return=representation"
            },
            body: JSON.stringify(payload)
          })
          .then(function(r) { return r.json(); })
          .then(function(d) {
            if (d && d[0] && d[0].id) {
              activeId = d[0].id;
            }
          })
          .catch(function() {});
        } catch (_err) {}
      });

      // 2. Active session heartbeat ping every 25 seconds for Realtime Live Active status
      setInterval(function() {
        var pingPayload = { id: activeId, session_id: sessionId };
        fetch("/api/track/ping", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pingPayload),
          keepalive: true
        }).catch(function() {});
      }, 25000);

    } catch (e) {
      console.warn("[Analytics] tracker error:", e);
    }
  }

  if ('requestIdleCallback' in window) {
    requestIdleCallback(runAnalytics, { timeout: 2000 });
  } else {
    setTimeout(runAnalytics, 150);
  }
})();
</script>`;

  if (html.includes("</body>")) {
    return html.replace("</body>", trackingScript + "\n</body>");
  }
  return html + "\n" + trackingScript;
}

function createLandingPageResponse(html: string, slug: string): Response {
  const optimizedHtml = applyPiiUrlGuard(applyMetaEventTracker(optimizeHtmlForPerformance(html)));
  const finalHtml = injectAnalyticsScript(optimizedHtml, slug);
  return new Response(finalHtml, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=600",
      "X-Landing-Page": slug,
      "X-Render-Mode": "standalone-fast",
    },
  });
}

/**
 * Invalidate memory cache when a landing page is updated in the dashboard.
 */
export function invalidateLandingPageCache(slug?: string) {
  if (slug) {
    memoryCache.delete(slug.toLowerCase().trim());
  } else {
    memoryCache.clear();
  }
}
