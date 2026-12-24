/**
 * Landing pages taken off the public site. Their content is kept.
 * To bring a page back, remove its slug here (and re-add it to public/sitemap.xml).
 * The new copy for membership-offer is on the branch staging/membership-offer-copy: merge it first,
 * otherwise the old copy comes back.
 * membership.html was a static file: it now lives in archive/ and must move back to public/.
 */
const HIDDEN_PAGES = [
  "membership-offer",
  "webinar-lukabatin",
  "membership.html",
  // Not advertised, old copy (hidden 2026-12-24). /membership stays: renewals link to it.
  "komunitas-batinpulih",
  "teman-moveon",
  "leadmagnet-1",
  "thank-you",
  "pendampingan-3hari",
  "trial-3hari",
  "sukses-pendampingan",
  "sukses-pendamping",
  "pendampingan-3hari-sukses",
  "sambutan",
];

export function isHiddenPage(slug: string): boolean {
  return HIDDEN_PAGES.includes(slug.toLowerCase().replace(/^\/+|\/+$/g, "").trim());
}

export const HIDDEN_PAGE_HTML = `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Halaman Tidak Tersedia</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b1329;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:16px;box-sizing:border-box}p{color:#cbd2e1}a{color:#e6c86e}</style>
</head><body><main><h1>Halaman ini sedang tidak tersedia</h1><p><a href="/">Kembali ke beranda</a></p></main></body></html>`;
