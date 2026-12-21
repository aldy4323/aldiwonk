import type { LandingPage } from "./landing-page-service";

// Payment Link Mayar Coach Aldi (Published + Redirect URL ke /sukses-konsultasi)
export const MAYAR_LINK_REGULER_298 =
  "https://aldi-wonk-aksan.myr.id/pl/konsultasi-privat-1-on-1-bedah-masalah-langkah-jelas";
export const MAYAR_LINK_VIP_349 =
  "https://aldi-wonk-aksan.myr.id/pl/konsultasi-privat-1-on-1-vip-terapi-rilis-luka-quantum";

export const DEFAULT_KONSULTASI_PRIVAT_HTML = `<!DOCTYPE html>
<!-- calm-private-1on1-v11 -->
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Konsultasi Privat 1-on-1 Pemulihan Luka Perselingkuhan — Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Sesi konsultasi privat 1-on-1 untuk ibu yang sedang memulihkan luka batin akibat perselingkuhan. Rilis luka batin, langkah praktis hadapi suami selingkuh/toxic, dan ikhtiar batin metode Quantum.">

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" media="print" onload="this.media='all'">
  <noscript>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  </noscript>

  <!-- Meta Pixel (Aktif di domain produksi kecuali localhost) -->
  <script>
  if (!window.fbq) {
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  }

  function trackCheckoutStart(label, val) {
    if (typeof window !== 'undefined' && window.fbq && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
      var tc = (new URLSearchParams(window.location.search)).get('test_event_code');
      if (tc) { window.fbq('option', 'testEventCode', tc); }
      window.fbq('track', 'InitiateCheckout', {
        content_name: label || 'konsultasi_privat_1on1',
        value: val || 349000,
        currency: 'IDR'
      });
    }
  }

  function trackWaContact() {
    if (typeof window !== 'undefined' && window.fbq && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
      var tc = (new URLSearchParams(window.location.search)).get('test_event_code');
      if (tc) { window.fbq('option', 'testEventCode', tc); }
      window.fbq('track', 'Contact', {
        content_name: 'tanya_wa_konsultasi_privat'
      });
    }
  }

  if (typeof window !== 'undefined' && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
    fbq('init', '933226294972662');
    var tc = (new URLSearchParams(window.location.search)).get('test_event_code');
    if (tc) { fbq('option', 'testEventCode', tc); }
    fbq('track', 'PageView');
    fbq('track', 'ViewContent', { content_name: 'konsultasi_privat_1on1', value: 349000, currency: 'IDR' });

    function loadMetaScript() {
      if (document.getElementById('meta-pixel-script')) return;
      var s = document.createElement('script');
      s.id = 'meta-pixel-script';
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    }
    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadMetaScript, { timeout: 2500 });
    } else {
      setTimeout(loadMetaScript, 1200);
    }
  }
  </script>

  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    :root {
      --bg-cream: #FAF7F2;
      --bg-oat: #F3EDE4;
      --bg-blush: #FBF1EC;
      --bg-sage-tint: #F1F6F3;
      --bg-card: #FFFFFF;

      --border-soft: rgba(59, 102, 86, 0.11);
      --border-blush: rgba(184, 125, 107, 0.22);
      --border-sage: rgba(59, 102, 86, 0.24);

      --sage-800: #254338;
      --sage-700: #305648;
      --sage-600: #3B6656;
      --sage-500: #558270;
      --sage-100: #E7F0EB;

      --rose-600: #A36857;
      --rose-500: #B87D6B;
      --rose-100: #F7E8E1;

      --text-primary: #232E29;
      --text-body: #495751;
      --text-muted: #76847D;

      --shadow-xs: 0 2px 10px rgba(35, 46, 41, 0.04);
      --shadow-sm: 0 8px 24px rgba(35, 46, 41, 0.05);
      --shadow-md: 0 16px 40px rgba(35, 46, 41, 0.08);
      --radius-lg: 20px;
      --radius-md: 14px;
    }

    html { scroll-behavior: smooth; }

    body {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg-cream);
      color: var(--text-primary);
      font-size: 15.5px;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      background-image:
        radial-gradient(circle at 10% 6%, rgba(184, 125, 107, 0.08) 0%, transparent 42%),
        radial-gradient(circle at 90% 18%, rgba(85, 130, 112, 0.07) 0%, transparent 45%);
      padding-bottom: 88px;
    }

    /* Reading Progress */
    .progress-track {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background: rgba(59, 102, 86, 0.08);
      z-index: 100;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, var(--rose-500), var(--sage-600));
      transition: width 0.12s ease-out;
    }

    .container {
      width: 100%;
      max-width: 720px;
      margin: 0 auto;
      padding: 0 20px;
    }

    .container-wide {
      width: 100%;
      max-width: 880px;
      margin: 0 auto;
      padding: 0 20px;
    }

    h1, h2, h3 {
      font-family: "Lora", Georgia, serif;
      color: var(--text-primary);
      letter-spacing: -0.01em;
    }

    /* Header */
    .topbar {
      position: sticky;
      top: 3px;
      z-index: 50;
      background: rgba(250, 247, 242, 0.94);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-soft);
    }

    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      max-width: 880px;
      margin: 0 auto;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text-primary);
    }

    .brand-logo {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      object-fit: contain;
      background: #ffffff;
      border: 1px solid var(--border-soft);
      padding: 3px;
    }

    .brand-name {
      font-family: "Lora", Georgia, serif;
      font-weight: 600;
      font-size: 15px;
      display: block;
      line-height: 1.2;
    }

    .brand-sub {
      font-size: 11px;
      color: var(--text-muted);
      display: block;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .privacy-pill {
      display: none;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 600;
      color: var(--sage-700);
      background: var(--sage-100);
      padding: 5px 11px;
      border-radius: 999px;
    }

    .btn-top {
      padding: 8px 15px;
      border-radius: 999px;
      background: var(--sage-600);
      color: #ffffff;
      font-size: 12.5px;
      font-weight: 600;
      text-decoration: none;
      transition: background 0.2s ease;
    }
    .btn-top:hover { background: var(--sage-700); }

    /* Buttons */
    .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 15px 22px;
      border-radius: 14px;
      background: var(--sage-600);
      color: #ffffff;
      font-size: 15.5px;
      font-weight: 700;
      text-decoration: none;
      border: none;
      cursor: pointer;
      box-shadow: 0 10px 24px rgba(59, 102, 86, 0.20);
      transition: background 0.2s ease, transform 0.15s ease;
    }
    .btn-primary:hover {
      background: var(--sage-700);
      transform: translateY(-1px);
    }

    .btn-soft {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 13px 20px;
      border-radius: 14px;
      background: var(--bg-card);
      color: var(--sage-700);
      font-size: 14.8px;
      font-weight: 600;
      text-decoration: none;
      border: 1.5px solid var(--border-sage);
      cursor: pointer;
      transition: background 0.2s ease;
    }
    .btn-soft:hover { background: var(--bg-sage-tint); }

    /* Hero */
    .hero {
      padding: 36px 0 34px;
      text-align: center;
    }

    .eyebrow-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 14px;
      border-radius: 999px;
      background: var(--bg-blush);
      border: 1px solid var(--border-blush);
      color: var(--rose-600);
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 16px;
    }

    .hero h1 {
      font-size: 28px;
      line-height: 1.28;
      font-weight: 600;
      margin-bottom: 14px;
    }

    .hero h1 em {
      font-style: italic;
      color: var(--rose-600);
      font-weight: 500;
    }

    .hero-lead {
      font-size: 15.8px;
      color: var(--text-body);
      max-width: 580px;
      margin: 0 auto 24px;
    }

    .hero-cta-wrap {
      max-width: 400px;
      margin: 0 auto;
    }

    .hero-reassurance {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px 16px;
      margin-top: 14px;
      font-size: 12.5px;
      color: var(--text-muted);
    }

    /* Sections */
    .section { padding: 38px 0; }

    .section-tinted {
      background: var(--bg-oat);
      border-top: 1px solid var(--border-soft);
      border-bottom: 1px solid var(--border-soft);
    }

    .section-sage {
      background: var(--bg-sage-tint);
      border-top: 1px solid var(--border-soft);
      border-bottom: 1px solid var(--border-soft);
    }

    .section-tag {
      display: inline-block;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--sage-600);
      margin-bottom: 8px;
    }

    .section-title {
      font-size: 23px;
      line-height: 1.3;
      font-weight: 600;
      margin-bottom: 10px;
    }

    .section-subtitle {
      font-size: 15px;
      color: var(--text-body);
      margin-bottom: 20px;
    }

    /* Pain List */
    .pain-list {
      display: grid;
      gap: 10px;
      margin-bottom: 18px;
    }

    .pain-item {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: var(--radius-md);
      padding: 13px 16px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      box-shadow: var(--shadow-xs);
    }

    .pain-dot {
      flex-shrink: 0;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: var(--rose-100);
      color: var(--rose-600);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      margin-top: 2px;
    }

    .pain-item p {
      font-size: 14.8px;
      color: var(--text-primary);
    }

    .empathy-callout {
      background: var(--bg-blush);
      border-left: 3.5px solid var(--rose-500);
      border-radius: 0 var(--radius-md) var(--radius-md) 0;
      padding: 16px 18px;
      font-size: 14.8px;
      color: var(--text-primary);
    }

    .empathy-callout strong { color: var(--rose-600); }

    /* 4 Pillars Grid */
    .pillars-grid {
      display: grid;
      gap: 12px;
      margin-bottom: 18px;
    }

    .pillar-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: var(--radius-md);
      padding: 18px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      box-shadow: var(--shadow-xs);
    }

    .pillar-num {
      flex-shrink: 0;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--sage-100);
      color: var(--sage-700);
      font-family: "Lora", Georgia, serif;
      font-weight: 700;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .pillar-card h3 {
      font-size: 16.5px;
      margin-bottom: 4px;
    }

    .pillar-card p {
      font-size: 14.2px;
      color: var(--text-body);
    }

    /* Facts Strip */
    .facts-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }

    .fact-box {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 12px;
      padding: 12px 14px;
    }

    .fact-label { font-size: 11.5px; color: var(--text-muted); }
    .fact-value { font-size: 14px; font-weight: 700; color: var(--text-primary); }

    /* Coach + Mini Proof */
    .coach-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: var(--radius-lg);
      padding: 20px;
      box-shadow: var(--shadow-sm);
      display: grid;
      gap: 18px;
      margin-bottom: 18px;
    }

    .coach-photo-wrap {
      width: 100%;
      aspect-ratio: 4 / 3;
      border-radius: 14px;
      overflow: hidden;
      background: var(--bg-oat);
    }

    .coach-photo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 22%;
      display: block;
    }

    .coach-name { font-size: 20px; font-weight: 600; margin-bottom: 2px; }
    .coach-cred { font-size: 12.5px; font-weight: 600; color: var(--sage-600); margin-bottom: 10px; }
    .coach-bio { font-size: 14.5px; color: var(--text-body); margin-bottom: 12px; }

    .coach-quote {
      background: var(--bg-cream);
      border-radius: 10px;
      padding: 12px 14px;
      font-family: "Lora", Georgia, serif;
      font-style: italic;
      font-size: 14.5px;
      border-left: 3px solid var(--sage-500);
    }

    .testi-grid {
      display: grid;
      gap: 12px;
    }

    .testi-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: var(--radius-md);
      padding: 18px;
      box-shadow: var(--shadow-xs);
    }

    .testi-text {
      font-size: 14.3px;
      color: var(--text-body);
      margin-bottom: 10px;
    }

    .testi-author {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--sage-700);
    }

    /* Pricing */
    .pricing-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .price-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 20px;
      padding: 24px 22px;
      box-shadow: var(--shadow-xs);
      display: flex;
      flex-direction: column;
    }

    .price-card.featured {
      border: 1.5px solid #B5924C;
      background: linear-gradient(180deg, #FFFDF9 0%, #F7FAF7 100%);
      box-shadow: 0 18px 42px rgba(35, 46, 41, 0.09);
    }

    .price-badge {
      display: inline-flex;
      align-items: center;
      align-self: flex-start;
      font-size: 11.5px;
      font-weight: 700;
      padding: 5px 11px;
      border-radius: 999px;
      margin-bottom: 12px;
    }

    .price-badge.soft { background: var(--bg-oat); color: var(--text-body); }
    .price-badge.best {
      background: linear-gradient(135deg, #9F7B38, #B8934D);
      color: #ffffff;
    }

    .price-title { font-size: 19.5px; font-weight: 600; margin-bottom: 4px; }
    .price-desc { font-size: 13.8px; color: var(--text-muted); margin-bottom: 14px; }

    .price-amount-wrap {
      padding: 14px 0;
      border-top: 1px solid var(--border-soft);
      border-bottom: 1px solid var(--border-soft);
      margin-bottom: 16px;
    }

    .price-strike {
      font-size: 13px;
      color: var(--text-muted);
      text-decoration: line-through;
    }

    .price-main {
      display: flex;
      align-items: baseline;
      gap: 5px;
      margin-top: 2px;
    }

    .price-currency { font-size: 14px; font-weight: 700; color: var(--sage-700); }
    .price-number { font-family: "Lora", Georgia, serif; font-size: 32px; font-weight: 700; line-height: 1.1; }
    .price-unit { font-size: 13px; color: var(--text-muted); }

    .diff-nudge {
      margin-top: 10px;
      padding: 8px 11px;
      border-radius: 10px;
      background: #FBF5E8;
      border: 1px solid rgba(181, 146, 76, 0.28);
      font-size: 12.2px;
      color: #7D5D22;
      font-weight: 600;
    }

    .price-features {
      list-style: none;
      display: grid;
      gap: 9px;
      margin-bottom: 20px;
      flex: 1;
    }

    .price-features li {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      font-size: 14px;
      line-height: 1.5;
      color: var(--text-body);
    }

    .price-features li .feat-icon {
      color: var(--sage-600);
      font-weight: 700;
      flex-shrink: 0;
    }

    .price-features li .feat-text {
      flex: 1;
      min-width: 0;
    }

    .price-features li.muted-item { color: var(--text-muted); }
    .price-features li.muted-item .feat-icon { color: #B47E73; }

    .price-note {
      margin-top: 14px;
      text-align: center;
      font-size: 12.8px;
      color: var(--text-muted);
    }

    /* Booking Box */
    .booking-box {
      background: var(--bg-card);
      border: 1.5px solid var(--border-sage);
      border-radius: 22px;
      padding: 26px 20px;
      box-shadow: var(--shadow-md);
    }

    .booking-header { text-align: center; margin-bottom: 20px; }

    .form-group { margin-bottom: 14px; }

    .form-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 5px;
    }

    .form-input, .form-select {
      width: 100%;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1.5px solid rgba(59, 102, 86, 0.18);
      background: #FCFBF9;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 14.5px;
    }

    .form-input:focus, .form-select:focus {
      outline: none;
      border-color: var(--sage-600);
      background: #FFFFFF;
    }

    .time-options {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .time-chip input { position: absolute; opacity: 0; pointer-events: none; }

    .time-chip label {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 9px 6px;
      border-radius: 11px;
      border: 1.5px solid rgba(59, 102, 86, 0.16);
      background: #FCFBF9;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-body);
      cursor: pointer;
    }

    .time-chip label span {
      font-size: 10.5px;
      font-weight: 400;
      color: var(--text-muted);
    }

    .time-chip input:checked + label {
      border-color: var(--sage-600);
      background: var(--sage-100);
      color: var(--sage-800);
    }

    .divider-or {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 16px 0 12px;
      color: var(--text-muted);
      font-size: 12px;
    }
    .divider-or::before, .divider-or::after {
      content: "";
      flex: 1;
      height: 1px;
      background: var(--border-soft);
    }

    /* FAQ */
    .faq-list { display: grid; gap: 8px; }

    .faq-item {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 12px;
    }

    .faq-item summary {
      list-style: none;
      padding: 14px 18px;
      font-size: 14.5px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .faq-item summary::-webkit-details-marker { display: none; }

    .faq-plus {
      flex-shrink: 0;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: var(--sage-100);
      color: var(--sage-700);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      transition: transform 0.2s ease;
    }
    .faq-item[open] .faq-plus { transform: rotate(45deg); }

    .faq-answer {
      padding: 0 18px 14px;
      font-size: 14px;
      color: var(--text-body);
    }

    footer {
      text-align: center;
      padding: 28px 20px 20px;
      font-size: 12.5px;
      color: var(--text-muted);
      border-top: 1px solid var(--border-soft);
    }
    footer strong { color: var(--text-primary); }

    /* Sticky Mobile CTA */
    .sticky-cta {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 60;
      background: rgba(250, 247, 242, 0.96);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-top: 1px solid var(--border-soft);
      padding: 11px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-shadow: 0 -8px 22px rgba(35, 46, 41, 0.06);
      transform: translateY(110%);
      transition: transform 0.25s ease;
    }
    .sticky-cta.visible { transform: translateY(0); }

    .sticky-title { font-size: 13px; font-weight: 700; display: block; }
    .sticky-sub { font-size: 11px; color: var(--text-muted); display: block; }
    .sticky-btn {
      flex-shrink: 0;
      padding: 10px 16px;
      border-radius: 11px;
      background: var(--sage-600);
      color: #ffffff;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
    }

    @media (min-width: 720px) {
      body { padding-bottom: 32px; }
      .privacy-pill { display: inline-flex; }
      .hero { padding: 54px 0 44px; }
      .hero h1 { font-size: 38px; line-height: 1.24; }
      .section { padding: 52px 0; }
      .section-title { font-size: 28px; }
      .pillars-grid { grid-template-columns: 1fr 1fr; }
      .facts-grid { grid-template-columns: repeat(4, 1fr); }
      .coach-card { grid-template-columns: 210px 1fr; align-items: center; padding: 24px; gap: 24px; }
      .coach-photo-wrap { aspect-ratio: 3 / 4; }
      .testi-grid { grid-template-columns: 1fr 1fr; }
      .pricing-grid { grid-template-columns: 1fr 1fr; align-items: stretch; }
      .booking-box { padding: 34px 32px; }
      .sticky-cta { display: none; }
    }
  </style>
</head>
<body>

  <div class="progress-track" aria-hidden="true">
    <div class="progress-fill" id="progress-fill"></div>
  </div>

  <!-- Header -->
  <header class="topbar">
    <div class="topbar-inner">
      <a href="#top" class="brand">
        <img src="/logo.png" alt="Aldi Wonk Aksan" class="brand-logo">
        <div>
          <span class="brand-name">Aldi Wonk Aksan</span>
          <span class="brand-sub">Konsultasi Privat 1-on-1</span>
        </div>
      </a>
      <div class="topbar-right">
        <span class="privacy-pill">🔒 100% Rahasia</span>
        <a href="#harga" class="btn-top">Lihat Paket</a>
      </div>
    </div>
  </header>

  <main id="top">

    <!-- 1. HERO -->
    <section class="hero">
      <div class="container">
        <div class="eyebrow-badge">🌿 Ruang Aman Privat 1-on-1 · 100% Rahasia</div>

        <h1>
          Muak dan Jijik Melihat Suami Karena Pernah Selingkuh —<br>
          <em>Tapi Masih Harus Satu Rumah Demi Anak?</em>
        </h1>

        <p class="hero-lead">
          Bukan cuma didengarkan lalu pulang tetap bingung. Di sini Bunda dibantu <strong>rilis luka batin</strong>, dapat <strong>langkah praktis hadapi suami selingkuh/toxic (NPD)</strong>, plus <strong>ikhtiar batin metode Quantum</strong>.
        </p>

        <div class="hero-cta-wrap">
          <a href="#harga" class="btn-primary">
            <span>Lihat Paket &amp; Jadwal Sesi</span>
            <span aria-hidden="true">→</span>
          </a>
          <div class="hero-reassurance">
            <span>🔒 Privasi Penuh</span>
            <span>🎙️ Boleh Off-Cam</span>
            <span>🗓️ Mulai Rp 298rb</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. VALIDASI LUKA (4 POIN TAJAM) -->
    <section class="section section-tinted">
      <div class="container">
        <span class="section-tag">Apakah Ini yang Bunda Rasakan?</span>
        <h2 class="section-title">Dari Luar Terlihat Kuat, Tapi di Dalam Sudah Terlalu Lelah</h2>

        <div class="pain-list">
          <div class="pain-item">
            <div class="pain-dot">✓</div>
            <p><strong>Malam susah tidur</strong> — bayangan pengkhianatan terus berputar di kepala.</p>
          </div>
          <div class="pain-item">
            <div class="pain-dot">✓</div>
            <p><strong>Siang pura-pura tersenyum depan anak</strong>, tapi sendirian air mata jatuh terus.</p>
          </div>
          <div class="pain-item">
            <div class="pain-dot">✓</div>
            <p><strong>Suami masih selingkuh, toxic, atau membalikkan fakta</strong> — sampai Bunda bingung harus bersikap bagaimana.</p>
          </div>
          <div class="pain-item">
            <div class="pain-dot">✓</div>
            <p><strong>Sudah pernah curhat/konsultasi</strong>, tapi cuma didengarkan dan dibilang <em>"sabar Bu"</em> — pulang tetap buntu.</p>
          </div>
        </div>

        <div class="empathy-callout">
          <strong>Bunda tidak lemah.</strong> Yang Bunda butuhkan bukan sekadar nasihat untuk "ikhlas", tapi ruang aman untuk <strong>benar-benar merilis lukanya dan tahu langkah jelasnya.</strong>
        </div>
      </div>
    </section>

    <!-- 3. BEDA SESI INI: 4 HASIL NYATA -->
    <section class="section section-sage">
      <div class="container-wide">
        <div style="max-width: 680px; margin: 0 auto 20px;">
          <span class="section-tag">Kenapa Sesi Ini Berbeda</span>
          <h2 class="section-title">Bukan Cuma Curhat — Ini 4 Hal yang Bunda Bawa Pulang</h2>
        </div>

        <div class="pillars-grid">
          <div class="pillar-card">
            <div class="pillar-num">1</div>
            <div>
              <h3>Terapi Rilis Luka Batin</h3>
              <p>Melepaskan rasa muak, jijik, marah, dan sesak dari akarnya agar dada plong dan tidur nyenyak.</p>
            </div>
          </div>

          <div class="pillar-card">
            <div class="pillar-num">2</div>
            <div>
              <h3>Kejelasan Tanpa Dihakimi</h3>
              <p>Menjawab pertanyaan yang mengganjal di kepala secara netral — tidak dipaksa cerai atau bertahan.</p>
            </div>
          </div>

          <div class="pillar-card">
            <div class="pillar-num">3</div>
            <div>
              <h3>Langkah Praktis Hadapi Suami Toxic / NPD</h3>
              <p>Poin sikap nyata menghadapi suami yang masih selingkuh atau manipulatif sambil menjaga mental diri &amp; anak.</p>
            </div>
          </div>

          <div class="pillar-card">
            <div class="pillar-num">4</div>
            <div>
              <h3>Ikhtiar Batin Metode Quantum</h3>
              <p>Menata ketenangan hati di tengah ketidakpastian hidup untuk berserah secara berdaya &amp; menjemput pertolongan Tuhan.</p>
            </div>
          </div>
        </div>

        <div class="facts-grid">
          <div class="fact-box">
            <div class="fact-label">Format</div>
            <div class="fact-value">Online Privat 1-on-1</div>
          </div>
          <div class="fact-box">
            <div class="fact-label">Durasi</div>
            <div class="fact-value">60 – 90 Menit</div>
          </div>
          <div class="fact-box">
            <div class="fact-label">Kenyamanan</div>
            <div class="fact-value">Boleh Off-Cam / Voice</div>
          </div>
          <div class="fact-box">
            <div class="fact-label">Privasi</div>
            <div class="fact-value">100% Dijaga Penuh</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. PENDAMPING & CERITA KLIEN -->
    <section class="section">
      <div class="container-wide">
        <span class="section-tag">Didampingi Langsung</span>
        <h2 class="section-title" style="margin-bottom: 18px;">Coach Aldi Wonk Aksan</h2>

        <div class="coach-card">
          <div class="coach-photo-wrap">
            <img src="/coach-aldi.jpg" alt="Coach Aldi Wonk Aksan" loading="lazy">
          </div>
          <div>
            <h3 class="coach-name">Aldi Wonk Aksan</h3>
            <div class="coach-cred">CHt, CI, C.LC · Mindset &amp; Emotional Recovery Coach</div>
            <p class="coach-bio">
              Ribuan klien sudah saya bantu pulih dari luka perselingkuhan dengan bahasa yang lembut, netral, dan fokus pada hasil nyata.
            </p>
            <div class="coach-quote">
              "Bunda berhak kembali tenang dan tidur nyenyak — apa pun keputusan rumah tangga yang nanti Bunda pilih."
            </div>
          </div>
        </div>

        <div class="testi-grid">
          <div class="testi-card">
            <p class="testi-text">
              "Sudah bolak-balik konsultasi sebelumnya tapi cuma divalidasi, pulang tetap bingung hadapi suami yang masih selingkuh. Di sesi Coach Aldi, dada benar-benar plong dan saya dapat langkah jelas hadapi sifat manipulatifnya."
            </p>
            <div class="testi-author">Ibu R., 36 th — Jakarta (nama disamarkan)</div>
          </div>

          <div class="testi-card">
            <p class="testi-text">
              "Selain strategi hadapi suami toxic, bimbingan ikhtiar batin Quantum-nya bikin hati saya jauh lebih tenang dan pasrah menjemput pertolongan Tuhan. Malam itu pertama kalinya saya tidur pulas lagi."
            </p>
            <div class="testi-author">Ibu D., 41 th — Surabaya (nama disamarkan)</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. PILIHAN PAKET HARGA -->
    <section class="section section-tinted" id="harga">
      <div class="container-wide">
        <div style="text-align: center; max-width: 620px; margin: 0 auto 22px;">
          <span class="section-tag">Investasi Sesi Privat</span>
          <h2 class="section-title">Pilih Paket yang Paling Bunda Butuhkan</h2>
          <p class="section-subtitle" style="margin-bottom: 0;">Transparan sejak awal. Pembayaran aman via Mayar (QRIS, VA Bank, E-Wallet).</p>
        </div>

        <div class="pricing-grid">
          <!-- Paket 1: 298rb -->
          <div class="price-card">
            <span class="price-badge soft">Sesi Reguler</span>
            <h3 class="price-title">Bedah Masalah &amp; Langkah Jelas</h3>
            <p class="price-desc">Fokus menjawab kebingungan di kepala &amp; strategi sikap di rumah.</p>

            <div class="price-amount-wrap">
              <div class="price-strike">Normal Rp 600.000</div>
              <div class="price-main">
                <span class="price-currency">Rp</span>
                <span class="price-number">298.000</span>
                <span class="price-unit">/ 60 menit</span>
              </div>
            </div>

            <ul class="price-features">
              <li><span class="feat-icon">✓</span><div class="feat-text"><strong>Sesi Privat 1-on-1</strong> via Zoom / WA Call (boleh off-cam)</div></li>
              <li><span class="feat-icon">✓</span><div class="feat-text">Urai kebingungan &amp; peta langkah hadapi suami selingkuh / toxic</div></li>
              <li><span class="feat-icon">✓</span><div class="feat-text">Privasi 100% aman (boleh pakai inisial)</div></li>
              <li class="muted-item"><span class="feat-icon">✕</span><div class="feat-text">Belum termasuk Terapi Rilis Luka Batin</div></li>
              <li class="muted-item"><span class="feat-icon">✕</span><div class="feat-text">Belum termasuk Ikhtiar Batin Metode Quantum</div></li>
            </ul>

            <button type="button" class="btn-soft" onclick="selectPackage('Sesi Privat Bedah & Kejelasan (Rp 298.000)')">
              <span>Pilih Sesi Rp 298.000 →</span>
            </button>
          </div>

          <!-- Paket 2: 349rb -->
          <div class="price-card featured">
            <span class="price-badge best">✦ Paling Banyak Dipilih · Lengkap dengan Terapi</span>
            <h3 class="price-title">VIP: Terapi Rilis Luka + Quantum</h3>
            <p class="price-desc">Solusi tuntas: rilis rasa muak &amp; jijik, dapat langkah jelas, plus bimbingan Quantum.</p>

            <div class="price-amount-wrap">
              <div class="price-strike">Normal Rp 1.200.000</div>
              <div class="price-main">
                <span class="price-currency">Rp</span>
                <span class="price-number">349.000</span>
                <span class="price-unit">/ 90 menit</span>
              </div>
              <div class="diff-nudge">
                ✨ Cuma tambah Rp 51.000, sudah dapat Terapi Rilis Luka + Metode Quantum!
              </div>
            </div>

            <ul class="price-features">
              <li><span class="feat-icon">✓</span><div class="feat-text"><strong>Sesi Privat VIP 1-on-1</strong> (90 menit penuh, boleh off-cam)</div></li>
              <li><span class="feat-icon">✓</span><div class="feat-text"><strong>Terapi Rilis Luka Batin</strong> — lepaskan rasa muak, jijik &amp; sesak di dada</div></li>
              <li><span class="feat-icon">✓</span><div class="feat-text"><strong>Langkah Praktis</strong> hadapi suami selingkuh / toxic (NPD)</div></li>
              <li><span class="feat-icon">✓</span><div class="feat-text"><strong>Ikhtiar Batin Metode Quantum</strong> untuk menjemput pertolongan Tuhan</div></li>
              <li><span class="feat-icon">✓</span><div class="feat-text"><strong>Bonus:</strong> Audio Relaksasi Tidur Nyenyak + Prioritas Jadwal</div></li>
            </ul>

            <button type="button" class="btn-primary" onclick="selectPackage('Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)')">
              <span>Ambil Paket + Terapi (Rp 349.000) →</span>
            </button>
          </div>
        </div>

        <p class="price-note">🔒 Mutasi transfer Mayar aman &amp; netral · Tidak menyebut masalah pribadi Bunda.</p>
      </div>
    </section>

    <!-- 6. FORM BOOKING SINGKAT -->
    <section class="section section-sage" id="booking">
      <div class="container">
        <div class="booking-box">
          <div class="booking-header">
            <h2 class="section-title" style="margin-bottom: 6px;">Amankan Slot &amp; Lanjut ke Pembayaran</h2>
            <p class="section-subtitle" style="margin-bottom: 0;">Isi data singkat untuk jadwal, lalu Bunda langsung diarahkan ke pembayaran aman Mayar.</p>
          </div>

          <form id="private-booking-form" onsubmit="return handlePrivateBooking(event)">
            <div class="form-group">
              <label class="form-label" for="bunda-name">Nama Panggilan / Inisial</label>
              <input type="text" id="bunda-name" name="name" class="form-input" placeholder="Contoh: Bunda R" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="bunda-phone">Nomor WhatsApp Aktif</label>
              <input type="tel" id="bunda-phone" name="phone" class="form-input" placeholder="Contoh: 081234567890" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="bunda-package">Pilihan Sesi</label>
              <select id="bunda-package" name="package" class="form-select" required>
                <option value="Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)">VIP: Terapi Rilis Luka + Quantum — Rp 349.000 (Rekomendasi)</option>
                <option value="Sesi Privat Bedah & Kejelasan (Rp 298.000)">Reguler: Bedah Masalah &amp; Langkah Jelas — Rp 298.000</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Waktu yang Nyaman</label>
              <div class="time-options">
                <div class="time-chip">
                  <input type="radio" id="time-pagi" name="preferred_time" value="Pagi (09.00 - 12.00)">
                  <label for="time-pagi">Pagi<span>09–12</span></label>
                </div>
                <div class="time-chip">
                  <input type="radio" id="time-siang" name="preferred_time" value="Siang/Sore (13.00 - 17.00)" checked>
                  <label for="time-siang">Siang/Sore<span>13–17</span></label>
                </div>
                <div class="time-chip">
                  <input type="radio" id="time-malam" name="preferred_time" value="Malam (19.30 - 21.30)">
                  <label for="time-malam">Malam<span>19.30–21.30</span></label>
                </div>
              </div>
            </div>

            <button type="submit" id="booking-submit-btn" class="btn-primary">
              <span>Amankan Slot &amp; Bayar via Mayar →</span>
            </button>
          </form>

          <div class="divider-or">masih ingin tanya dulu?</div>

          <a
            href="https://wa.me/6287858087062?text=Halo%20Coach%20Aldi%2C%20saya%20ingin%20tanya%20jadwal%20Konsultasi%20Privat%201-on-1."
            target="_blank"
            rel="noopener noreferrer"
            onclick="trackWaContact()"
            class="btn-soft"
          >
            <span>💬 Tanya Singkat Dulu via WhatsApp</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 7. FAQ MINI (3 POIN UTAMA) -->
    <section class="section">
      <div class="container">
        <span class="section-tag">Tanya Jawab Singkat</span>
        <h2 class="section-title" style="margin-bottom: 16px;">Hal yang Sering Bunda Tanyakan</h2>

        <div class="faq-list">
          <details class="faq-item" open>
            <summary>
              <span>Apakah rahasia saya aman &amp; boleh tanpa kamera?</span>
              <span class="faq-plus">+</span>
            </summary>
            <div class="faq-answer">
              100% aman. Bunda boleh pakai nama inisial dan boleh pilih suara saja (voice call / off-cam) kalau lebih nyaman.
            </div>
          </details>

          <details class="faq-item">
            <summary>
              <span>Apakah saya akan disuruh cerai atau dipaksa bertahan?</span>
              <span class="faq-plus">+</span>
            </summary>
            <div class="faq-answer">
              Tidak. Sesi ini 100% netral. Kita bantu hati Bunda tenang dan jernih dulu supaya keputusan apa pun murni datang dari Bunda sendiri.
            </div>
          </details>

          <details class="faq-item">
            <summary>
              <span>Bagaimana cara pembayaran &amp; apakah mutasi transfer aman?</span>
              <span class="faq-plus">+</span>
            </summary>
            <div class="faq-answer">
              Pembayaran aman lewat Mayar (QRIS, Virtual Account Bank, dan E-Wallet). Mutasi hanya menampilkan gerbang pembayaran Mayar — 100% netral tanpa menyebut masalah pribadi Bunda. Setelah bayar, Bunda langsung diarahkan ke WA Coach Aldi untuk mengunci jam sesi.
            </div>
          </details>
        </div>
      </div>
    </section>

  </main>

  <footer>
    <p><strong>Aldi Wonk Aksan (CHt, CI, C.LC)</strong> — Mindset &amp; Emotional Recovery Coach</p>
    <p style="margin-top: 8px;">Bila dalam kondisi darurat atau merasa tidak aman, silakan hubungi <strong>Hotline Kesehatan Jiwa: <a href="tel:119" style="color: inherit; text-decoration: underline;">119 ext 8</a></strong>.</p>
    <p style="margin-top: 6px; opacity: 0.75;">© 2026 Aldi Wonk Aksan. Privasi 100% Terjaga.</p>
  </footer>

  <!-- Sticky Mobile CTA -->
  <div class="sticky-cta" id="sticky-cta">
    <div>
      <span class="sticky-title">Privat 1-on-1 · Mulai Rp 298rb</span>
      <span class="sticky-sub">✦ Paket + Terapi cuma Rp 349rb</span>
    </div>
    <a href="#booking" class="sticky-btn">Cek Jadwal →</a>
  </div>

  <script>
    (function () {
      var progressFill = document.getElementById('progress-fill');
      var stickyCta = document.getElementById('sticky-cta');
      var bookingSection = document.getElementById('booking');

      function onScroll() {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var scrolled = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        if (progressFill) progressFill.style.width = scrolled + '%';
        if (stickyCta) {
          var pastHero = window.scrollY > 300;
          var inBooking = false;
          if (bookingSection) {
            var rect = bookingSection.getBoundingClientRect();
            inBooking = rect.top < window.innerHeight - 80 && rect.bottom > 80;
          }
          stickyCta.classList.toggle('visible', pastHero && !inBooking);
        }
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    })();

    function selectPackage(pkgValue) {
      var pkgSelect = document.getElementById('bunda-package');
      if (pkgSelect) pkgSelect.value = pkgValue;
      var bookingEl = document.getElementById('booking');
      if (bookingEl) bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () {
        var nameInput = document.getElementById('bunda-name');
        if (nameInput) nameInput.focus();
      }, 400);
    }

    function handlePrivateBooking(event) {
      event.preventDefault();
      var nameInput = document.getElementById('bunda-name');
      var phoneInput = document.getElementById('bunda-phone');
      var pkgInput = document.getElementById('bunda-package');
      var timeChecked = document.querySelector('input[name="preferred_time"]:checked');
      var btn = document.getElementById('booking-submit-btn');

      var name = nameInput ? nameInput.value.trim() : '';
      var phone = phoneInput ? phoneInput.value.trim() : '';
      var selectedPkg = pkgInput ? pkgInput.value : 'Sesi Privat VIP Terapi Rilis Luka + Quantum (Rp 349.000)';
      var preferredTime = timeChecked ? timeChecked.value : 'Fleksibel';

      if (!name || !phone) return false;

      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>Mengarahkan ke Pembayaran Aman...</span>';
      }

      var isReguler = selectedPkg.indexOf('298.000') !== -1;
      var leadVal = isReguler ? 298000 : 349000;
      trackCheckoutStart(selectedPkg, leadVal);

      var cleanPhone = phone.replace(/[^0-9]/g, '');
      if (cleanPhone.indexOf('0') === 0) cleanPhone = '62' + cleanPhone.substring(1);

      // Simpan ke localStorage agar halaman /sukses-konsultasi otomatis baca nama, paket & nominal Purchase
      try {
        localStorage.setItem('aldiwonk_last_private_booking', JSON.stringify({
          name: name,
          phone: cleanPhone,
          pkg: selectedPkg,
          val: leadVal,
          time: preferredTime,
          ts: Date.now()
        }));
      } catch (_lsErr) {}

      // Simpan lead ke CRM (jika batal bayar, tetap bisa di-follow up via WA)
      try {
        fetch('https://gighhtxqtieuzyxdinnv.supabase.co/rest/v1/diagnostic_submissions', {
          method: 'POST',
          keepalive: true,
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'sb_publishable_aqnDkCRPvR-UR8igtUqReQ_akh6lRgJ',
            'Authorization': 'Bearer sb_publishable_aqnDkCRPvR-UR8igtUqReQ_akh6lRgJ',
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify({
            test_type: 'konsultasi-privat-1on1',
            initial_name: name,
            phone_number: cleanPhone,
            score: 1,
            max_score: 1,
            level_title: selectedPkg,
            verdict: 'Checkout Mayar — Konsultasi Privat 1-on-1',
            notes: '[Checkout Mayar] Paket: ' + selectedPkg + ' | Waktu: ' + preferredTime,
            status: 'new'
          })
        }).catch(function () {});
      } catch (_e) {}

      var mayarReguler = '${MAYAR_LINK_REGULER_298}';
      var mayarVip = '${MAYAR_LINK_VIP_349}';
      var targetMayar = isReguler ? mayarReguler : mayarVip;

      var targetUrl = '';
      if (targetMayar && targetMayar.indexOf('http') === 0) {
        var sep = targetMayar.indexOf('?') === -1 ? '?' : '&';
        targetUrl = targetMayar + sep + 'name=' + encodeURIComponent(name) + '&mobile=' + encodeURIComponent(cleanPhone);
      } else {
        var waMessage =
          'Halo Coach Aldi, saya ingin mendaftar & menyelesaikan pembayaran Konsultasi Privat 1-on-1.\\n\\n' +
          'Nama/Inisial: ' + name + '\\n' +
          'Pilihan Paket: ' + selectedPkg + '\\n' +
          'Waktu yang nyaman: ' + preferredTime + '\\n\\n' +
          'Mohon kirimkan link pembayaran Mayar & jadwal kosongnya ya Coach. Terima kasih.';
        targetUrl = 'https://wa.me/6287858087062?text=' + encodeURIComponent(waMessage);
      }

      try {
        if (window.top && window.top !== window) {
          window.top.location.href = targetUrl;
          return false;
        }
      } catch (_err) {}
      window.location.href = targetUrl;
      return false;
    }
  </script>

</body>
</html>
`;

export const DEFAULT_KONSULTASI_PRIVAT_PAGE: LandingPage = {
  id: "konsultasi-privat-1on1",
  title: "Konsultasi Privat 1-on-1 Pemulihan Luka Perselingkuhan — Coach Aldi Wonk Aksan",
  slug: "konsultasi-privat",
  prompt:
    "Landing page ringkas, soft, dan on-point untuk Konsultasi Privat 1-on-1 pemulihan luka batin akibat perselingkuhan.",
  meta_description:
    "Sesi konsultasi privat 1-on-1 untuk ibu yang sedang memulihkan luka batin akibat perselingkuhan. Rilis luka batin, langkah praktis hadapi suami selingkuh/toxic, dan ikhtiar batin metode Quantum.",
  is_published: true,
  created_at: "2026-12-15T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_KONSULTASI_PRIVAT_HTML,
};
