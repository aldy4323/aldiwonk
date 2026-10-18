import { supabase, isSupabaseConfigured } from "./supabase";
import { getActiveWhatsappNumber } from "./site";
import { DEFAULT_LANDING_PAGES } from "./landing-page-service";

interface CachedLandingPage {
  html: string;
  timestamp: number;
}

const memoryCache = new Map<string, CachedLandingPage>();
const CACHE_TTL_MS = 5 * 1000; // 5 seconds in-memory cache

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
        htmlContent = data.html_content;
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
  const activeWaNumber = getActiveWhatsappNumber();
  const processedHtml = activeWaNumber
    ? htmlContent.replace(/wa\.me\/[0-9]+/g, `wa.me/${activeWaNumber}`)
    : htmlContent;

  // Cache in memory
  memoryCache.set(slug, {
    html: processedHtml,
    timestamp: now,
  });

  return createLandingPageResponse(processedHtml, slug);
}

function createLandingPageResponse(html: string, slug: string): Response {
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=30",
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
