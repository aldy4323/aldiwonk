import type { LandingPage } from "./landing-page-service";

export const DEFAULT_KONSULTASI_PRIVAT_SUKSES_HTML = `<!DOCTYPE html>
<!-- calm-private-1on1-sukses-v5 -->
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pembayaran Berhasil — Konfirmasi Jadwal Konsultasi Privat 1-on-1</title>
  <meta name="robots" content="noindex, nofollow">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

  <!-- Helper lokasi & data booking + Meta Pixel Purchase (mode mandiri; mode iframe ditangani parent route) -->
  <script>
  function getPageLocation() {
    var search = '';
    var host = '';
    try {
      search = window.location.search || '';
      host = window.location.hostname || '';
    } catch (_e0) {}
    if (!search || !host) {
      try {
        if (window.parent && window.parent !== window) {
          if (!search) search = window.parent.location.search || '';
          if (!host) host = window.parent.location.hostname || '';
        }
      } catch (_e1) {}
    }
    if (!search || !host) {
      try {
        if (window.top && window.top !== window) {
          if (!search) search = window.top.location.search || '';
          if (!host) host = window.top.location.hostname || '';
        }
      } catch (_e2) {}
    }
    return { search: search, host: host };
  }

  function getSavedBooking() {
    var data = { name: '', phone: '', pkg: 'Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)', val: 349000, time: 'Fleksibel' };
    try {
      var raw = localStorage.getItem('aldiwonk_last_private_booking');
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          data.name = parsed.name || data.name;
          data.phone = parsed.phone || data.phone;
          data.pkg = parsed.pkg || data.pkg;
          data.val = Number(parsed.val) || data.val;
          data.time = parsed.time || data.time;
        }
      }
    } catch (_e) {}

    try {
      var sp = new URLSearchParams(getPageLocation().search);
      if (sp.get('name')) data.name = sp.get('name');
      if (sp.get('phone')) data.phone = sp.get('phone');
      if (sp.get('pkg')) data.pkg = sp.get('pkg');
      if (sp.get('val')) data.val = Number(sp.get('val')) || data.val;
      if (sp.get('amount')) data.val = Number(sp.get('amount')) || data.val;
      if (sp.get('time')) data.time = sp.get('time');
      var paketParam = (sp.get('paket') || '').trim().toLowerCase();
      if (paketParam === '298' || paketParam === 'reguler') {
        data.pkg = 'Sesi Privat Bedah & Kejelasan (Rp 298.000)';
        data.val = 298000;
      } else if (paketParam === '349' || paketParam === 'vip') {
        data.pkg = 'Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)';
        data.val = 349000;
      }
    } catch (_e2) {}

    return data;
  }

  // Meta Pixel Purchase untuk mode halaman mandiri (dilayani langsung oleh server, tanpa React).
  // Jika halaman dirender di dalam iframe (route React $slug), parent route yang mengirim Purchase,
  // jadi blok ini dilewati agar tidak dobel.
  (function () {
    if (typeof window === 'undefined') return;
    var inIframe = false;
    try { inIframe = window.self !== window.top; } catch (_eF) { inIframe = true; }
    if (inIframe) return;

    var host = window.location.hostname || '';
    if (host.indexOf('localhost') !== -1 || host.indexOf('127.0.0.1') !== -1) return;

    var sp = new URLSearchParams(window.location.search || '');
    var tc = sp.get('test_event_code') || sp.get('testEventCode') || '';
    var booking = getSavedBooking();
    var txId = sp.get('transaction_id') || sp.get('order_id') || sp.get('id') || '';

    var firedKey = 'aldiwonk_private_purchase_fired_' + (txId || booking.val);
    var alreadyFired = false;
    try { alreadyFired = sessionStorage.getItem(firedKey) === '1'; } catch (_eS) {}

    if (!window.fbq) {
      var n = window.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    }

    window.fbq('init', '933226294972662');
    if (tc) {
      window.fbq('track', 'PageView', {}, { test_event_code: tc });
    } else {
      window.fbq('track', 'PageView');
    }

    if (alreadyFired && !tc) return;

    var eventID = txId
      ? 'kp_' + txId
      : 'kp_' + booking.val + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    var eventOptions = { eventID: eventID };
    if (tc) eventOptions.test_event_code = tc;

    window.fbq('track', 'Purchase', {
      content_name: booking.pkg,
      content_type: 'product',
      value: booking.val,
      currency: 'IDR'
    }, eventOptions);

    try { console.log('[Analytics] Meta Pixel Purchase (standalone) eventID=' + eventID + (tc ? ' test_event_code=' + tc : '')); } catch (_eL) {}

    if (!tc) {
      try { sessionStorage.setItem(firedKey, '1'); } catch (_eS2) {}
    }
  })();
  </script>

  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #FAF7F2;
      color: #232E29;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 18px;
      line-height: 1.65;
      background-image:
        radial-gradient(circle at 15% 15%, rgba(85, 130, 112, 0.10) 0%, transparent 45%),
        radial-gradient(circle at 85% 85%, rgba(184, 125, 107, 0.09) 0%, transparent 45%);
    }
    .card {
      width: 100%;
      max-width: 540px;
      background: #FFFFFF;
      border: 1.5px solid rgba(59, 102, 86, 0.20);
      border-radius: 24px;
      padding: 34px 26px;
      box-shadow: 0 18px 46px rgba(35, 46, 41, 0.08);
      text-align: center;
    }
    .check-circle {
      width: 64px;
      height: 64px;
      border-radius: 999px;
      background: #E7F0EB;
      color: #305648;
      font-size: 30px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 18px;
    }
    h1 {
      font-family: "Lora", Georgia, serif;
      font-size: 26px;
      line-height: 1.3;
      margin-bottom: 10px;
      color: #232E29;
    }
    .lead {
      font-size: 15px;
      color: #495751;
      margin-bottom: 22px;
    }
    .summary {
      background: #FAF7F2;
      border: 1px solid rgba(59, 102, 86, 0.12);
      border-radius: 14px;
      padding: 16px 18px;
      text-align: left;
      margin-bottom: 22px;
      font-size: 14px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 6px 0;
      border-bottom: 1px solid rgba(59, 102, 86, 0.08);
    }
    .summary-row:last-child { border-bottom: none; }
    .summary-label { color: #76847D; }
    .summary-val { font-weight: 700; color: #232E29; text-align: right; }
    .btn-wa {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 100%;
      padding: 16px 22px;
      border-radius: 14px;
      background: #3B6656;
      color: #FFFFFF;
      font-size: 15.5px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 10px 24px rgba(59, 102, 86, 0.22);
      transition: background 0.2s ease;
    }
    .btn-wa:hover { background: #2E5245; }
    .note {
      margin-top: 14px;
      font-size: 12.5px;
      color: #76847D;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="check-circle" aria-hidden="true">✓</div>
    <h1>Pembayaran Berhasil, Bunda <span id="bunda-name-display"></span></h1>
    <p class="lead">
      Terima kasih sudah mengambil langkah berani untuk memulihkan hati Bunda. Langkah terakhir: klik tombol di bawah untuk <strong>konfirmasi jadwal sesi 1-on-1</strong> bersama Coach Aldi.
    </p>

    <div class="summary">
      <div class="summary-row">
        <span class="summary-label">Paket Dipilih</span>
        <span class="summary-val" id="pkg-display">Sesi Privat VIP + Terapi</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Preferensi Waktu</span>
        <span class="summary-val" id="time-display">Sesuai kesepakatan di WA</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Status Privasi</span>
        <span class="summary-val">🔒 100% Rahasia</span>
      </div>
    </div>

    <a id="wa-confirm-btn" href="https://wa.me/6287858087062?text=Halo%20Coach%20Aldi%2C%20saya%20sudah%20menyelesaikan%20pembayaran%20Konsultasi%20Privat%201-on-1%20di%20Mayar.%20Mohon%20atur%20jadwal%20sesinya%20ya%20Coach.%0A%0A(Info%20darurat%3A%20119%20ext%208)" class="btn-wa">
      <span>💬 Konfirmasi Jadwal Sesi via WhatsApp →</span>
    </a>

    <p class="note">Simpan bukti transfer Mayar jika diperlukan. Coach Aldi siap mendampingi Bunda dengan tenang.</p>
  </main>

  <script>
    (function () {
      var info = getSavedBooking();
      var nameEl = document.getElementById('bunda-name-display');
      var pkgEl = document.getElementById('pkg-display');
      var timeEl = document.getElementById('time-display');
      var waBtn = document.getElementById('wa-confirm-btn');

      if (nameEl && info.name) nameEl.textContent = info.name;
      if (pkgEl && info.pkg) pkgEl.textContent = info.pkg;
      if (timeEl && info.time) timeEl.textContent = info.time;

      if (waBtn) {
        var msg =
          'Halo Coach Aldi, saya sudah menyelesaikan pembayaran Konsultasi Privat 1-on-1 melalui Mayar.\\n\\n' +
          (info.name ? 'Nama/Inisial: ' + info.name + '\\n' : '') +
          'Paket: ' + info.pkg + '\\n' +
          'Preferensi Waktu: ' + info.time + '\\n\\n' +
          'Mohon info pilihan jam sesi yang tersedia ya Coach. Terima kasih.\\n\\n' +
          'Info layanan darurat: 119 ext 8';
        var baseHref = waBtn.getAttribute('href') || 'https://wa.me/6287858087062';
        var baseWa = baseHref.split('?')[0];
        waBtn.setAttribute('href', baseWa + '?text=' + encodeURIComponent(msg));
      }
    })();
  </script>
</body>
</html>
`;

export const DEFAULT_KONSULTASI_PRIVAT_SUKSES_PAGE: LandingPage = {
  id: "konsultasi-privat-1on1-sukses",
  title: "Pembayaran Berhasil — Konsultasi Privat 1-on-1 Coach Aldi Wonk Aksan",
  slug: "sukses-konsultasi",
  prompt:
    "Halaman terima kasih pasca pembayaran Mayar untuk Konsultasi Privat 1-on-1 dengan Meta Pixel Purchase event dan tombol konfirmasi jadwal WhatsApp.",
  meta_description:
    "Konfirmasi pembayaran berhasil untuk Konsultasi Privat 1-on-1 bersama Coach Aldi Wonk Aksan.",
  is_published: true,
  created_at: "2026-12-15T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_KONSULTASI_PRIVAT_SUKSES_HTML,
};

