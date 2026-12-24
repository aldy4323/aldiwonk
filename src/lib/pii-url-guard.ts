// Global URL privacy guard.
//
// Runs as the FIRST script in <head> of every page (standalone landing pages via
// landing-page-server.ts, React pages via __root.tsx). It removes personal data query params
// (name, phone, mobile, issue, email, ...) from the address bar with history.replaceState before
// the Meta pixel, Meta's Conversions API gateway (tw-…on.aws, which forwards location.href) or our
// analytics read the URL. Non-personal params (paket, utm_*, fbclid, test_event_code, ...) stay.
//
// The original query string is kept in memory only, as window.__originalSearch, so the page's own
// scripts can still greet the visitor by name, prefill a login, etc.
//
// It also deletes quiz results that older versions of the site left in localStorage.
//
// Keep ES5, no backticks / "${" (it is inlined into HTML template strings).

export const PII_QUERY_KEYS = [
  "name",
  "nama",
  "full_name",
  "fullname",
  "first_name",
  "last_name",
  "phone",
  "phone_number",
  "mobile",
  "hp",
  "no_hp",
  "nohp",
  "wa",
  "whatsapp",
  "email",
  "issue",
  "problem",
  "keluhan",
  "masalah",
  "alamat",
  "address",
  "message",
  "pesan",
  "jawaban",
  "answers",
  "catatan",
  "notes",
] as const;

/** Quiz results that older versions of the site stored in the visitor's browser. */
export const LEGACY_QUIZ_STORAGE_KEYS = [
  "aldiwonk_diagnostic_submissions_v1",
  "aldiwonk_leads_v1",
] as const;

export const PII_URL_GUARD_JS = `(function () {
  try {
    var w = window;
    if (w.__piiUrlGuard) return;
    w.__piiUrlGuard = true;
    try {
      ${JSON.stringify(LEGACY_QUIZ_STORAGE_KEYS)}.forEach(function (k) { w.localStorage.removeItem(k); });
    } catch (_eP) {}
    var BLOCK = {};
    var keys = ${JSON.stringify(PII_QUERY_KEYS)};
    for (var i = 0; i < keys.length; i++) BLOCK[keys[i]] = 1;
    function strip() {
      try {
        var current = w.location.search || '';
        if (w.__originalSearch === undefined) w.__originalSearch = current;
        if (!current) return;
        var clean = new URLSearchParams();
        var changed = false;
        new URLSearchParams(current).forEach(function (v, k) {
          if (BLOCK[String(k).toLowerCase()]) changed = true; else clean.append(k, v);
        });
        if (!changed) return;
        var qs = clean.toString();
        w.history.replaceState(w.history.state, '', w.location.pathname + (qs ? '?' + qs : '') + (w.location.hash || ''));
      } catch (_e) {}
    }
    strip();
    if (document.prerendering) document.addEventListener('prerenderingchange', strip, { once: true });
  } catch (_e0) {}
})();`;

/** Expression for page scripts: the original query string (before the guard stripped it). */
export const ORIGINAL_SEARCH_EXPR =
  "(window.__originalSearch !== undefined ? window.__originalSearch : window.location.search)";

// In an iframe srcdoc (React $slug route) the page's own location is about:srcdoc, so take the
// original query from the top window, whose guard already ran in __root.tsx.
const IFRAME_ORIGINAL_SEARCH_JS =
  "try { if (window.__originalSearch === undefined) window.__originalSearch = (window.parent && window.parent.__originalSearch) || ''; } catch (_e) { window.__originalSearch = ''; }";

/**
 * Prepare a landing-page HTML document:
 *  - inject the guard as the very first script in <head> (iframe: inherit the parent's original query)
 *  - make page scripts that read `new URLSearchParams(window.location.search)` read the original
 *    in-memory query instead, so greetings / prefills keep working after the URL is cleaned.
 */
export function applyPiiUrlGuard(html: string, options: { iframe?: boolean } = {}): string {
  if (html.includes("__piiUrlGuardInjected")) return html;
  let out = html.replace(
    /new URLSearchParams\(\s*window\.location\.search\s*\)/g,
    `new URLSearchParams(${ORIGINAL_SEARCH_EXPR})`,
  );
  const script = `<script data-guard="__piiUrlGuardInjected">${
    options.iframe ? IFRAME_ORIGINAL_SEARCH_JS : PII_URL_GUARD_JS
  }</script>`;
  if (/<head(\s[^>]*)?>/i.test(out)) {
    out = out.replace(/<head(\s[^>]*)?>/i, (m) => `${m}\n  ${script}`);
  } else {
    out = script + out;
  }
  return out;
}
