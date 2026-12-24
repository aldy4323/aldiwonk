// Shared Meta Purchase tracker for /sukses-konsultasi (konsultasi privat 1-on-1).
//
// One source of truth, used in two places:
//  - "standalone": inlined in the success-page HTML served directly by the server
//    (src/lib/landing-page-server.ts). Skips itself when rendered inside an iframe.
//  - "parent": injected into the top window by the React route (src/routes/$slug.tsx)
//    when the page is rendered as an iframe srcdoc.
//
// What it does:
//  1. Browser pixel (fbevents.js) Purchase with a NEUTRAL payload: value, currency,
//     content_type, neutral code (sesi_60 / sesi_90) + eventID. No package names / health wording.
//  2. eventID derived from the buyer's phone (kp_ + hash). The Mayar webhook derives the same ID
//     (konsultasiEventIdFromHash below) and sends the Purchase too, so a buyer who never comes back to
//     this page is still counted, and one who does is counted once: Meta merges events with the
//     same name + ID within 48 hours. Without a phone nothing is sent from here (the webhook
//     covers it). With ?test_event_code= a per-tab ID is used so tests can be repeated.
//  3. Refresh guard: an eventID that was already sent is never sent again.
//  4. Server backup via /api/capi/purchase with the SAME eventID so Meta can deduplicate.
//
// Keep this ES5 and free of backticks / "${" because it is interpolated into HTML
// template literals.

export const KONSULTASI_PIXEL_ID = "933226294972662";

export const KONSULTASI_PRICES = {
  reguler: 298000,
  vip: 349000,
} as const;

export type KonsultasiPaket = keyof typeof KONSULTASI_PRICES;

/** Neutral codes, the only product label ever sent to Meta. */
export const KONSULTASI_META_CODES: Record<KonsultasiPaket, string> = {
  reguler: "sesi_60",
  vip: "sesi_90",
};

const EVENT_KEY_PREFIX = "kp:";

/** Text hashed into the event ID. The browser script hashes the same text. */
export function konsultasiEventKey(normalizedPhone: string): string {
  return EVENT_KEY_PREFIX + normalizedPhone;
}

/** Event ID from the SHA-256 (hex) of konsultasiEventKey(phone). */
export function konsultasiEventIdFromHash(hashHex: string): string {
  return "kp_" + hashHex.slice(0, 32);
}

export function buildKonsultasiPurchaseTrackerJs(mode: "standalone" | "parent"): string {
  return `
(function () {
  var MODE = '${mode}';
  var PIXEL_ID = '${KONSULTASI_PIXEL_ID}';
  var PRICES = { reguler: ${KONSULTASI_PRICES.reguler}, vip: ${KONSULTASI_PRICES.vip} };
  var CODES = { reguler: '${KONSULTASI_META_CODES.reguler}', vip: '${KONSULTASI_META_CODES.vip}' };
  var w = window;
  var RUN = Math.random().toString(36).slice(2, 6);

  function log(msg, data) {
    try {
      if (data === undefined) console.log('[Analytics] ' + msg + ' (run=' + RUN + ')');
      else console.log('[Analytics] ' + msg + ' (run=' + RUN + ')', data);
    } catch (_e) {}
  }

  // Buyer PII guard: Mayar redirects with ?paket=..&name=..&mobile=... Remove everything except
  // paket / test_event_code from the address bar before the pixel, Meta's gateway or analytics read
  // the URL. The original query is kept in memory only (window.__kpUrlParams) for this page.
  var KEEP_PARAMS = { paket: 1, test_event_code: 1 };
  function stripPiiFromUrl() {
    try {
      if (MODE === 'standalone' && w.self !== w.top) return;
      var current = w.location.search || '';
      if (w.__kpUrlParams === undefined) w.__kpUrlParams = w.__originalSearch !== undefined ? w.__originalSearch : current;
      var clean = new URLSearchParams();
      new URLSearchParams(current).forEach(function (v, k) { if (KEEP_PARAMS[k]) clean.append(k, v); });
      var cleanSearch = clean.toString() ? '?' + clean.toString() : '';
      if (cleanSearch !== current && w.history && w.history.replaceState) {
        w.history.replaceState(w.history.state, '', w.location.pathname + cleanSearch + (w.location.hash || ''));
      }
    } catch (_eStrip) {}
  }
  stripPiiFromUrl();

  // SHA-256 of prefix + the buyer's phone (digits only, 62 country code). Empty prefix: CAPI
  // Advanced Matching. Only hashes leave the browser; raw number and name are never sent.
  function hashedPhone(prefix) {
    try {
      var q = new URLSearchParams(w.__kpUrlParams || '');
      var raw = q.get('mobile') || q.get('phone') || '';
      if (!raw) {
        var bk = JSON.parse(localStorage.getItem('aldiwonk_last_private_booking') || 'null');
        raw = (bk && bk.phone) || '';
      }
      var digits = String(raw).replace(/[^0-9]/g, '');
      if (digits.indexOf('0') === 0) digits = '62' + digits.slice(1);
      else if (digits.indexOf('8') === 0) digits = '62' + digits;
      if (digits.indexOf('62') !== 0 || digits.length < 10 || digits.length > 15) return Promise.resolve('');
      if (!w.crypto || !w.crypto.subtle || !w.TextEncoder) return Promise.resolve('');
      return w.crypto.subtle.digest('SHA-256', new TextEncoder().encode(prefix + digits)).then(function (buf) {
        var bytes = new Uint8Array(buf); var hex = '';
        for (var b = 0; b < bytes.length; b++) hex += ('0' + bytes[b].toString(16)).slice(-2);
        return hex;
      }).catch(function () { return ''; });
    } catch (_eH) { return Promise.resolve(''); }
  }

  function run() {
  stripPiiFromUrl();
  if (MODE === 'standalone') {
    var inIframe = false;
    try { inIframe = w.self !== w.top; } catch (_eF) { inIframe = true; }
    if (inIframe) return; // parent route handles it
  }
  var host = w.location.hostname || '';
  if (host.indexOf('localhost') !== -1 || host.indexOf('127.0.0.1') !== -1) return;
  if (w.__aldiwonkKpPurchase) return;
  w.__aldiwonkKpPurchase = true;

  var sp = new URLSearchParams(w.__kpUrlParams || w.location.search || '');
  var tc = (sp.get('test_event_code') || sp.get('testEventCode') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);

  // Vercel previews only talk to Meta in test mode
  if (/[.]vercel[.]app$/.test(host) && !tc) return;

  var booking = null;
  try { booking = JSON.parse(localStorage.getItem('aldiwonk_last_private_booking') || 'null'); } catch (_eB) {}

  // Paket -> value (only the two whitelisted prices are ever sent)
  var paket = (sp.get('paket') || '').trim().toLowerCase();
  if (paket === '298') paket = 'reguler';
  if (paket === '349') paket = 'vip';
  if (!PRICES[paket]) {
    paket = booking && Number(booking.val) === PRICES.reguler ? 'reguler' : 'vip';
  }
  var value = PRICES[paket];

  // Mayar transaction id (whichever key the redirect carries)
  var TX_KEYS = ['transaction_id', 'transactionId', 'trx_id', 'trxId', 'order_id', 'orderId',
    'invoice_id', 'invoiceId', 'payment_id', 'paymentId', 'reference', 'ref', 'id'];
  var txId = '';
  for (var i = 0; i < TX_KEYS.length && !txId; i++) { txId = sp.get(TX_KEYS[i]) || ''; }
  txId = txId.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);

  if (!tc) {
    hashedPhone('${EVENT_KEY_PREFIX}').then(function (hash) {
      if (hash) send('kp_' + hash.slice(0, 32));
      else log('Purchase not sent from this page: no buyer phone. The Mayar webhook sends it.');
    });
    return;
  }
  var eventID = '';
  if (txId) {
    eventID = 'kp_' + txId;
  } else {
    var eidKey = 'aldiwonk_kp_eid:' + paket + ':' + (w.location.search || '');
    try { eventID = sessionStorage.getItem(eidKey) || ''; } catch (_eS) {}
    if (!eventID) {
      eventID = 'kp_' + paket + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      try { sessionStorage.setItem(eidKey, eventID); } catch (_eS2) {}
    }
  }
  send(eventID);

  function send(eventID) {

  // Refresh / re-open guard: each eventID is sent at most once per browser
  var SENT_KEY = 'aldiwonk_kp_sent_events';
  var sent = {};
  try { sent = JSON.parse(localStorage.getItem(SENT_KEY) || '{}') || {}; } catch (_eL) { sent = {}; }
  var sessionSent = false;
  try { sessionSent = sessionStorage.getItem('aldiwonk_kp_sent:' + eventID) === '1'; } catch (_eL2) {}
  var cookieName = 'kp_sent_' + eventID;
  var cookieSent = (document.cookie || '').indexOf(cookieName + '=1') !== -1;
  if (sent[eventID] || sessionSent || cookieSent) {
    log('Purchase already sent for eventID=' + eventID + ', not sending again');
    return;
  }
  var now = Date.now();
  var keep = {};
  for (var k in sent) { if (sent.hasOwnProperty(k) && now - sent[k] < 30 * 24 * 3600 * 1000) keep[k] = sent[k]; }
  keep[eventID] = now;
  try { localStorage.setItem(SENT_KEY, JSON.stringify(keep)); } catch (_eL3) {}
  try { sessionStorage.setItem('aldiwonk_kp_sent:' + eventID, '1'); } catch (_eL4) {}
  try { document.cookie = cookieName + '=1; max-age=2592000; path=/; SameSite=Lax'; } catch (_eL5) {}

  // 1. Browser pixel
  if (!w.fbq) {
    var n = w.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!w._fbq) w._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    w.fbq('set', 'autoConfig', false, PIXEL_ID);
  }
  w.fbq('init', PIXEL_ID);
  if (MODE === 'standalone') w.fbq('track', 'PageView');
  w.fbq('track', 'Purchase', { content_name: CODES[paket], value: value, currency: 'IDR', content_type: 'product' }, { eventID: eventID });
  log('Meta Pixel Purchase eventID=' + eventID + ' value=' + value + (tc ? ' (test mode)' : ''));

  // Diagnostic: confirm the Purchase request really left the browser (resource timing)
  try {
    var seenTr = false;
    var po = new PerformanceObserver(function (list) {
      var entries = list.getEntries();
      for (var j = 0; j < entries.length; j++) {
        var name = entries[j].name || '';
        if (!seenTr && name.indexOf('facebook.com/tr') !== -1 && name.indexOf('ev=Purchase') !== -1 &&
            name.indexOf('eid=' + eventID) !== -1) {
          seenTr = true;
          log('Purchase request sent to Meta eventID=' + eventID);
          try { po.disconnect(); } catch (_eD) {}
        }
      }
    });
    po.observe({ type: 'resource', buffered: true });
    setTimeout(function () {
      if (!seenTr) {
        log('WARNING: no Purchase request to Meta seen after 10s (blocked by browser or extension?) eventID=' + eventID);
        try { po.disconnect(); } catch (_eD2) {}
      }
    }, 10000);
  } catch (_eP) {}

  // 2. Server backup (CAPI) with the same eventID
  function getCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  function sendCapi(attempt) {
    var fbp = getCookie('_fbp');
    if (!fbp && attempt < 6) { setTimeout(function () { sendCapi(attempt + 1); }, 500); return; }
    var fbc = getCookie('_fbc');
    var fbclid = sp.get('fbclid');
    if (!fbc && fbclid) fbc = 'fb.1.' + Date.now() + '.' + fbclid;
    var body = { event_id: eventID, paket: paket, event_source_url: w.location.origin + w.location.pathname };
    if (tc) body.test_event_code = tc;
    if (fbp) body.fbp = fbp;
    if (fbc) body.fbc = fbc;
    hashedPhone('').then(function (ph) {
      if (ph) body.ph = ph;
      return fetch('/api/capi/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true
      });
    }).then(function (r) {
      return r.json().then(function (j) { log('CAPI Purchase HTTP ' + r.status, j); });
    }).catch(function (e) { log('CAPI Purchase request failed', String(e)); });
  }
  setTimeout(function () { sendCapi(0); }, 300);
  }
  }

  // Never fire from a Chrome prerender (page fetched while the URL is typed): wait until the
  // page is actually shown, otherwise the event can be sent for a page view that never happened.
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', run, { once: true });
  } else {
    run();
  }
})();
`;
}
