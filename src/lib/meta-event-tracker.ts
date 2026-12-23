// Shared InitiateCheckout / Lead tracker: one event ID, sent through both the browser pixel
// (eventID) and the Conversions API (event_id, via POST /api/capi/event) so Meta deduplicates.
//
// Landing-page HTML may come from the database, so instead of editing each template,
// applyMetaEventTracker() rewrites fbq('track', 'InitiateCheckout' | 'Lead', ...) calls to
// window.__metaTrack(...) when the page is served. Purchase has its own tracker
// (konsultasi-purchase-tracker.ts).
//
// Keep the JS ES5 and free of backticks / "${" (it is inlined into HTML).

export const META_EVENT_TRACKER_JS = `(function () {
  var w = window;
  if (w.__metaTrack) return;
  var LEAD_KEY = 'aldiwonk_lead_eid';
  var LEAD_SUCCESS_PATH = /^\\/(sukses-pendamping(an)?|pendampingan-3hari-sukses)\\/?$/;

  function pageLocation() {
    // React $slug route renders the page in an iframe srcdoc: use the real page's location.
    try { if (w.location.protocol === 'about:') return w.parent.location; } catch (_e) {}
    return w.location;
  }
  function newId(prefix) {
    var rnd = '';
    try { if (w.crypto && w.crypto.randomUUID) rnd = w.crypto.randomUUID(); } catch (_e) {}
    if (!rnd) rnd = Date.now() + '_' + Math.random().toString(36).slice(2, 12);
    return prefix + '_' + rnd;
  }
  function cookie(name) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (_e) { return ''; }
  }

  w.__metaTrack = function (name, params, options) {
    try {
      var loc = pageLocation();
      if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') return;

      // The signup form already sent this Lead; its success page (or a refresh) must not count again.
      if (name === 'Lead' && LEAD_SUCCESS_PATH.test(loc.pathname)) {
        try { if (sessionStorage.getItem(LEAD_KEY)) return; } catch (_e1) {}
      }

      var eventID = (options && options.eventID) || newId(name === 'Lead' ? 'ld' : 'ic');
      if (name === 'Lead') { try { sessionStorage.setItem(LEAD_KEY, eventID); } catch (_e2) {} }

      // 1. Browser pixel
      if (w.fbq) w.fbq('track', name, params || {}, { eventID: eventID });

      // 2. Conversions API with the same ID (keepalive: survives the redirect to checkout)
      var sp = new URLSearchParams(loc.search || '');
      var body = { event_name: name, event_id: eventID, path: loc.pathname };
      if (params && params.value) body.value = params.value;
      if (params && params.content_name) body.code = params.content_name;
      var tc = sp.get('test_event_code') || sp.get('testEventCode');
      if (tc) body.test_event_code = tc;
      var fbp = cookie('_fbp');
      if (fbp) body.fbp = fbp;
      var fbclid = sp.get('fbclid');
      var fbc = cookie('_fbc') || (fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : '');
      if (fbc) body.fbc = fbc;
      fetch('/api/capi/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true
      }).catch(function () {});
      console.log('[Analytics] ' + name + ' eventID=' + eventID);
    } catch (_e3) {}
  };
})();`;

/** Add the tracker to a landing-page document and route its InitiateCheckout / Lead calls through it. */
export function applyMetaEventTracker(html: string): string {
  const out = html.replace(
    /(?<![\w.$])(?:window\.)?fbq\(\s*(['"])track\1\s*,\s*(['"])(InitiateCheckout|Lead)\2/g,
    "window.__metaTrack($2$3$2",
  );
  if (out === html) return html;
  const script = `<script data-tracker="meta-events">${META_EVENT_TRACKER_JS}</script>`;
  // Function replacers: the script contains "$", which is special in replacement strings.
  return /<head(\s[^>]*)?>/i.test(out)
    ? out.replace(/<head(\s[^>]*)?>/i, (m) => `${m}\n  ${script}`)
    : script + out;
}
