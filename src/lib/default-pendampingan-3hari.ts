import type { LandingPage } from "./landing-page-service";

export const DEFAULT_PENDAMPINGAN_3HARI_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Program Pendampingan Batin 3 Hari (Gratis) — Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Ikuti program pendampingan batin 3 hari gratis langsung di WhatsApp. Teman siaga 24 jam untuk meredakan overthinking, memulihkan luka hati, dan menenangkan jiwa bersama Coach Aldi Wonk Aksan.">
  
  <!-- Google Fonts Asynchronous Load -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" media="print" onload="this.media='all'">
  <noscript>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  </noscript>

  <!-- Meta Pixel -->
  <script>
  window.fbq = window.fbq || function() {
    (window.fbq.q = window.fbq.q || []).push(arguments);
  };
  window.fbq.push = window.fbq;
  window.fbq.loaded = true;
  window.fbq.version = '2.0';
  window.fbq.queue = [];

  function trackLead(name) {
    if (typeof window !== 'undefined' && window.fbq && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
      var tc = (new URLSearchParams(window.location.search)).get('test_event_code');
      if (tc) { window.fbq('option', 'testEventCode', tc); }
      window.fbq('track', 'Lead', { content_name: 'pendampingan_3_hari_gratis', value: 0, currency: 'IDR' });
    }
  }

  if (typeof window !== 'undefined' && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
    fbq('init', '933226294972662');
    var tc = (new URLSearchParams(window.location.search)).get('test_event_code');
    if (tc) { fbq('option', 'testEventCode', tc); }
    fbq('track', 'PageView');
    fbq('track', 'ViewContent', { content_name: 'pendampingan_3_hari_gratis', value: 0, currency: 'IDR' });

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
      --navy-950: #050814;
      --navy-900: #0a1024;
      --navy-card: #0f1733;
      --navy-card-hover: #152047;
      --navy-border: rgba(212, 175, 55, 0.22);
      
      --gold-500: #d4af37;
      --gold-400: #e6c86e;
      --gold-light: #f7e8b8;
      --gold-glow: rgba(212, 175, 55, 0.25);
      
      --ivory: #faf8f2;
      --ivory-muted: #cbd2e1;
      --ivory-dim: #949cb5;
      
      --emerald: #10b981;
      --emerald-bg: rgba(16, 185, 129, 0.12);
      --rose: #f43f5e;
      --rose-bg: rgba(244, 63, 94, 0.1);
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: var(--navy-950);
      color: var(--ivory);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
      background-image: 
        radial-gradient(circle at 10% 8%, rgba(212, 175, 55, 0.08) 0%, transparent 45%),
        radial-gradient(circle at 90% 25%, rgba(16, 185, 129, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 50% 85%, rgba(212, 175, 55, 0.05) 0%, transparent 60%);
    }

    .font-cinzel {
      font-family: 'Cinzel', serif;
    }

    .container {
      width: 100%;
      max-width: 980px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* TOP URGENCY STRIP */
    .top-strip {
      background: linear-gradient(90deg, #101c3d 0%, #172856 50%, #101c3d 100%);
      border-bottom: 1px solid var(--navy-border);
      padding: 10px 16px;
      font-size: 13px;
      text-align: center;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(10px);
    }
    .top-strip-inner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .badge-live {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 12px;
      font-weight: 600;
    }
    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      animation: pulse-ring 2s infinite;
    }
    @keyframes pulse-ring {
      0% { transform: scale(0.9); opacity: 1; }
      50% { transform: scale(1.3); opacity: 0.5; }
      100% { transform: scale(0.9); opacity: 1; }
    }

    /* HEADER */
    .header {
      padding: 22px 0 16px;
      text-align: center;
    }
    .brand-title {
      font-family: 'Cinzel', serif;
      font-size: 19px;
      font-weight: 700;
      color: var(--gold-400);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .brand-sub {
      font-size: 12px;
      color: var(--ivory-dim);
      letter-spacing: 0.04em;
    }

    /* HERO SECTION */
    .hero-section {
      padding: 30px 0 45px;
      text-align: center;
    }
    .eyebrow-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      background: rgba(212, 175, 55, 0.12);
      border: 1px solid var(--navy-border);
      border-radius: 999px;
      color: var(--gold-light);
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 20px;
      letter-spacing: 0.03em;
    }
    .hero-title {
      font-family: 'Cinzel', serif;
      font-size: 32px;
      line-height: 1.25;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 18px;
      max-width: 820px;
      margin-left: auto;
      margin-right: auto;
    }
    .hero-title span {
      background: linear-gradient(135deg, var(--gold-light) 0%, var(--gold-400) 60%, var(--gold-500) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-desc {
      font-size: 16px;
      color: var(--ivory-muted);
      max-width: 680px;
      margin: 0 auto 30px;
      line-height: 1.7;
    }

    .hero-trust-row {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 35px;
    }
    .trust-chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 13px;
      color: var(--ivory-dim);
      background: rgba(255, 255, 255, 0.03);
      padding: 6px 14px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.06);
    }
    .trust-chip svg {
      color: var(--gold-400);
      flex-shrink: 0;
    }

    /* CARD FORM */
    .form-hero-card {
      background: linear-gradient(145deg, #0d1633 0%, #090e24 100%);
      border: 1px solid rgba(212, 175, 55, 0.35);
      box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45), 0 0 35px rgba(212, 175, 55, 0.12);
      border-radius: 20px;
      padding: 32px 28px;
      max-width: 580px;
      margin: 0 auto;
      text-align: left;
      position: relative;
    }
    .form-hero-card::before {
      content: '';
      position: absolute;
      top: -1px;
      left: 15%;
      right: 15%;
      height: 2px;
      background: linear-gradient(90deg, transparent, var(--gold-400), transparent);
    }

    .form-badge-free {
      display: inline-block;
      background: #10b981;
      color: #042416;
      font-size: 11px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 12px;
    }
    .form-title {
      font-family: 'Cinzel', serif;
      font-size: 22px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 6px;
    }
    .form-sub {
      font-size: 13px;
      color: var(--ivory-dim);
      margin-bottom: 22px;
      line-height: 1.5;
    }

    .form-group {
      margin-bottom: 16px;
    }
    .form-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--ivory-muted);
      margin-bottom: 7px;
      letter-spacing: 0.02em;
    }
    .form-control {
      width: 100%;
      background: rgba(4, 7, 18, 0.7);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      padding: 13px 15px;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.2s ease;
    }
    .form-control:focus {
      outline: none;
      border-color: var(--gold-400);
      box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2);
      background: rgba(4, 7, 18, 0.95);
    }
    .form-control::placeholder {
      color: #64748b;
    }

    .radio-pill-group {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }
    .radio-card {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      padding: 10px 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 13px;
      color: var(--ivory-muted);
    }
    .radio-card:hover {
      background: rgba(212, 175, 55, 0.05);
      border-color: rgba(212, 175, 55, 0.3);
    }
    .radio-card input[type="radio"] {
      accent-color: var(--gold-400);
    }

    .btn-submit-main {
      width: 100%;
      background: linear-gradient(135deg, #e6c86e 0%, #d4af37 50%, #b89327 100%);
      color: #060a19;
      font-weight: 800;
      font-size: 15px;
      padding: 16px 20px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(212, 175, 55, 0.3);
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 22px;
    }
    .btn-submit-main:hover {
      filter: brightness(1.08);
      transform: translateY(-1px);
      box-shadow: 0 8px 26px rgba(212, 175, 55, 0.45);
    }
    .btn-submit-main:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }

    .privacy-notice {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 11px;
      color: #838ea3;
      margin-top: 14px;
      text-align: center;
    }

    /* DIRECT WHATSAPP LINK */
    .direct-wa-wrap {
      text-align: center;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px dashed rgba(255, 255, 255, 0.1);
    }
    .direct-wa-link {
      font-size: 13px;
      color: #34d399;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }
    .direct-wa-link:hover {
      text-decoration: underline;
    }

    /* SIMULATOR SECTION */
    .section-simulator {
      padding: 45px 0 60px;
    }
    .sec-badge {
      text-align: center;
      margin-bottom: 10px;
    }
    .sec-title {
      font-family: 'Cinzel', serif;
      font-size: 26px;
      color: #ffffff;
      text-align: center;
      margin-bottom: 12px;
    }
    .sec-sub {
      text-align: center;
      font-size: 15px;
      color: var(--ivory-dim);
      max-width: 620px;
      margin: 0 auto 35px;
    }

    /* WHATSAPP CHAT PREVIEW */
    .wa-mock-container {
      max-width: 440px;
      margin: 0 auto;
      background: #0b141a;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
    }
    .wa-mock-header {
      background: #1f2c34;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }
    .wa-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #d4af37;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      color: #060a19;
      font-size: 16px;
      border: 2px solid #34d399;
    }
    .wa-header-info {
      flex: 1;
    }
    .wa-header-name {
      font-size: 14px;
      font-weight: 700;
      color: #e9edef;
    }
    .wa-header-status {
      font-size: 11px;
      color: #25d366;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .wa-mock-body {
      padding: 18px 14px;
      background: #0b141a url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" opacity="0.03"><path d="M10 10 L90 90" stroke="white" stroke-width="1"/></svg>');
      min-height: 380px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .wa-msg {
      max-width: 84%;
      padding: 10px 13px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.45;
      position: relative;
    }
    .wa-msg-user {
      align-self: flex-end;
      background: #005c4b;
      color: #e9edef;
      border-bottom-right-radius: 2px;
    }
    .wa-msg-bot {
      align-self: flex-start;
      background: #202c33;
      color: #e9edef;
      border-bottom-left-radius: 2px;
      border-left: 3px solid var(--gold-400);
    }
    .wa-msg-time {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.45);
      text-align: right;
      margin-top: 4px;
      display: block;
    }
    .typing-indicator {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 8px 14px;
      background: #202c33;
      border-radius: 12px;
      align-self: flex-start;
      border-bottom-left-radius: 2px;
    }
    .typing-dot {
      width: 6px;
      height: 6px;
      background: #8696a0;
      border-radius: 50%;
      animation: typing-anim 1.4s infinite ease-in-out;
    }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typing-anim {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-4px); }
    }

    /* 3-DAY ROADMAP SECTION */
    .section-roadmap {
      padding: 50px 0 65px;
      background: rgba(255, 255, 255, 0.015);
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }
    .roadmap-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-top: 35px;
    }
    .roadmap-card {
      background: var(--navy-card);
      border: 1px solid var(--navy-border);
      border-radius: 16px;
      padding: 26px 22px;
      position: relative;
      transition: all 0.3s ease;
    }
    .roadmap-card:hover {
      transform: translateY(-4px);
      border-color: var(--gold-400);
      background: var(--navy-card-hover);
    }
    .day-pill {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      color: var(--gold-400);
      background: rgba(212, 175, 55, 0.12);
      border: 1px solid rgba(212, 175, 55, 0.25);
      border-radius: 6px;
      padding: 3px 9px;
      margin-bottom: 14px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .roadmap-title {
      font-family: 'Cinzel', serif;
      font-size: 18px;
      color: #ffffff;
      margin-bottom: 10px;
      line-height: 1.35;
    }
    .roadmap-desc {
      font-size: 13.5px;
      color: var(--ivory-muted);
      line-height: 1.6;
    }
    .roadmap-list {
      list-style: none;
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .roadmap-list li {
      font-size: 12.5px;
      color: var(--ivory-dim);
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .roadmap-list li span.check {
      color: var(--emerald);
      font-weight: bold;
    }

    /* WHY FREE SECTION */
    .section-why-free {
      padding: 55px 0;
      text-align: center;
    }
    .why-free-box {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(10, 16, 36, 0.8) 100%);
      border: 1px solid rgba(16, 185, 129, 0.25);
      border-radius: 18px;
      padding: 32px 28px;
      max-width: 720px;
      margin: 0 auto;
      text-align: left;
    }
    .why-free-box h3 {
      font-family: 'Cinzel', serif;
      font-size: 21px;
      color: #ffffff;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .why-free-box p {
      font-size: 14.5px;
      color: var(--ivory-muted);
      line-height: 1.7;
      margin-bottom: 14px;
    }

    /* PRAKTISI SECTION */
    .section-practitioner {
      padding: 50px 0;
    }
    .practitioner-card {
      display: flex;
      align-items: center;
      gap: 30px;
      background: var(--navy-card);
      border: 1px solid var(--navy-border);
      border-radius: 20px;
      padding: 30px;
      max-width: 780px;
      margin: 0 auto;
    }
    .practitioner-img {
      width: 130px;
      height: 130px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid var(--gold-400);
      flex-shrink: 0;
      box-shadow: 0 0 25px rgba(212, 175, 55, 0.2);
    }
    .practitioner-info h3 {
      font-family: 'Cinzel', serif;
      font-size: 20px;
      color: #ffffff;
      margin-bottom: 4px;
    }
    .practitioner-info .credentials {
      font-size: 13px;
      color: var(--gold-400);
      font-weight: 600;
      margin-bottom: 10px;
    }
    .practitioner-info p {
      font-size: 13.5px;
      color: var(--ivory-muted);
      line-height: 1.6;
    }

    /* TESTIMONIALS */
    .section-testi {
      padding: 50px 0;
      text-align: center;
    }
    .testi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-top: 30px;
      text-align: left;
    }
    .testi-card {
      background: rgba(255, 255, 255, 0.025);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 20px;
    }
    .testi-stars {
      color: #f59e0b;
      font-size: 14px;
      margin-bottom: 10px;
    }
    .testi-text {
      font-size: 13px;
      color: var(--ivory-muted);
      line-height: 1.6;
      margin-bottom: 12px;
      font-style: italic;
    }
    .testi-author {
      font-size: 12px;
      font-weight: 700;
      color: #ffffff;
    }
    .testi-city {
      font-size: 11px;
      color: var(--ivory-dim);
    }

    /* FAQ */
    .section-faq {
      padding: 50px 0 70px;
    }
    .faq-list {
      max-width: 680px;
      margin: 30px auto 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .faq-item {
      background: var(--navy-card);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 16px 20px;
    }
    .faq-q {
      font-size: 14.5px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 6px;
    }
    .faq-a {
      font-size: 13.5px;
      color: var(--ivory-dim);
      line-height: 1.6;
    }

    /* FOOTER */
    .footer {
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding: 30px 0 90px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
    }

    /* STICKY BOTTOM BAR (MOBILE ONLY) */
    .mobile-sticky-cta {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(6, 10, 25, 0.95);
      border-top: 1px solid var(--navy-border);
      padding: 12px 18px;
      z-index: 99;
      backdrop-filter: blur(12px);
    }
    .mobile-sticky-btn {
      width: 100%;
      background: linear-gradient(135deg, #e6c86e 0%, #d4af37 100%);
      color: #060a19;
      font-weight: 800;
      font-size: 14px;
      padding: 14px;
      border-radius: 10px;
      text-align: center;
      text-decoration: none;
      display: block;
      box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .hero-title {
        font-size: 25px;
      }
      .roadmap-grid, .testi-grid {
        grid-template-columns: 1fr;
      }
      .practitioner-card {
        flex-direction: column;
        text-align: center;
      }
      .form-hero-card {
        padding: 24px 18px;
      }
      .mobile-sticky-cta {
        display: block;
      }
    }
  </style>
</head>
<body>

  <!-- 1. TOP STRIP URGENCY & SEATS -->
  <div class="top-strip">
    <div class="top-strip-inner">
      <span class="badge-live">
        <span class="pulse-dot"></span>
        Batch Pendampingan Terbuka
      </span>
      <span>⚡ Kuota Bimbingan Gratis Minggu Ini: <strong>Sisa 6 Kursi</strong></span>
      <span style="color: var(--ivory-dim);">· <span id="visitor-count">41</span> Bunda sedang melihat</span>
    </div>
  </div>

  <!-- 2. BRAND HEADER -->
  <header class="header">
    <div class="container">
      <div class="brand-title">Aldi Wonk Aksan</div>
      <div class="brand-sub">Certified Hypnotherapist & Emotional Recovery Coach</div>
    </div>
  </header>

  <!-- 3. HERO SECTION WITH EMBEDDED FAST-OPTIN FORM -->
  <section class="hero-section">
    <div class="container">
      <div class="eyebrow-pill">
        <span>✨ Ruang Tenang Batin & Teman Siaga 24 Jam</span>
      </div>

      <h1 class="hero-title">
        Dada Sesak & Pikiran Tak Bisa Tenang? Ikuti <span>Pendampingan Batin 3 Hari</span> Langsung di WhatsApp.
      </h1>

      <p class="hero-desc">
        Bebas curhat kapan pun rasa sesak atau overthinking menyerang (termasuk jam 2 pagi). Didukung AI Teman Siaga 24 Jam & bimbingan audio eksklusif Coach Aldi Wonk Aksan. <strong>100% Gratis & Rahasia (NDA Protected).</strong>
      </p>

      <div class="hero-trust-row">
        <div class="trust-chip">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v4a1 1 0 102 0V7z" clip-rule="evenodd"/></svg>
          Privasi 100% Anonim & Aman
        </div>
        <div class="trust-chip">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>
          Respons Cepat 24 Jam Nonstop
        </div>
        <div class="trust-chip">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
          Gratis Tanpa Biaya Tersembunyi
        </div>
      </div>

      <!-- FORM CARD -->
      <div id="form-container" class="form-hero-card">
        <span class="form-badge-free">Akses 100% Gratis</span>
        <h2 class="form-title">Amankan Pendampingan 3 Hari Bunda</h2>
        <p class="form-sub">Isi data di bawah ini untuk menghubungkan nomor WhatsApp Bunda ke sistem Teman Siaga & menerima panduan batin Hari ke-1.</p>

        <form id="optin-form" action="/sukses-pendampingan" method="GET" onsubmit="return handleFormSubmit(event)">
          <div class="form-group">
            <label class="form-label">Nama Panggilan Bunda</label>
            <input type="text" id="name" name="name" required placeholder="Contoh: Bunda R / Sarah" class="form-control">
          </div>

          <div class="form-group">
            <label class="form-label">Nomor WhatsApp Aktif</label>
            <input type="tel" id="phone" name="phone" required placeholder="Contoh: 081234567890" class="form-control">
            <div style="font-size: 11px; color: #838ea3; margin-top: 4px;">*Akses chat pendampingan akan langsung dibuka ke nomor ini.</div>
          </div>

          <div class="form-group">
            <label class="form-label">Kondisi yang Paling Menyesakkan Batin Saat Ini:</label>
            <div class="radio-pill-group">
              <label class="radio-card">
                <input type="radio" name="issue" value="overthinking" checked>
                <span>Overthinking parah & susah memejamkan mata</span>
              </label>
              <label class="radio-card">
                <input type="radio" name="issue" value="sesak_luka">
                <span>Dada sesak mendadak teringat bayangan luka/pengkhianatan</span>
              </label>
              <label class="radio-card">
                <input type="radio" name="issue" value="marah_kecewa">
                <span>Rasa marah, kecewa, dan menangis tiba-tiba</span>
              </label>
              <label class="radio-card">
                <input type="radio" name="issue" value="bingung">
                <span>Bingung harus mengambil keputusan apa ke depan</span>
              </label>
            </div>
          </div>

          <button type="submit" id="btn-submit" class="btn-submit-main">
            <span>Klaim Akses Pendampingan 3 Hari Gratis</span>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </button>

          <div class="privacy-notice">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/></svg>
            Data & nomor Bunda dirahasiakan ketat. Tidak ada grup terbuka, murni chat privat.
          </div>

          <div class="direct-wa-wrap">
            <a href="https://wa.me/6287858087062?text=Halo%20Coach%20Aldi,%20saya%20ingin%20mengikuti%20Program%20Pendampingan%20Batin%203%20Hari%20Gratis." class="direct-wa-link" target="_blank" rel="noopener">
              💬 Atau langsung chat WhatsApp tanpa isi formulir →
            </a>
          </div>
        </form>
      </div>

    </div>
  </section>

  <!-- 4. LIVE SIMULATOR: BAGAIMANA TEMAN SIAGA MENENANGKAN DI JAM 2 MALAM -->
  <section class="section-simulator">
    <div class="container">
      <div class="sec-badge">
        <span class="badge-live" style="background: rgba(212, 175, 55, 0.15); color: var(--gold-light); border-color: var(--navy-border);">
          Simulasi Nyata di WhatsApp
        </span>
      </div>
      <h2 class="sec-title">Ketika Jam 02:15 Pagi Dada Terasa Sesak...</h2>
      <p class="sec-sub">Bunda tidak perlu lagi menahan tangis sendirian. Teman Siaga 24 Jam siap mendengarkan tanpa menghakimi dan menuntun napas Bunda kembali teratur.</p>

      <div class="wa-mock-container">
        <div class="wa-mock-header">
          <div class="wa-avatar">A</div>
          <div class="wa-header-info">
            <div class="wa-header-name">Teman Siaga Coach Aldi</div>
            <div class="wa-header-status">
              <span class="pulse-dot" style="width: 6px; height: 6px;"></span>
              Online 24 Jam Siap Mendengarkan
            </div>
          </div>
        </div>

        <div class="wa-mock-body" id="chat-stream">
          <div class="wa-msg wa-msg-user">
            Coach, jam 2 pagi ini dada saya tiba-tiba sesak banget... Pikiran saya terus memutar kejadian itu dan saya gak bisa tidur sama sekali 😭
            <span class="wa-msg-time">02:15</span>
          </div>

          <div class="wa-msg wa-msg-bot">
            Tarik napas perlahan ya Bunda... Taruh telapak tangan kanan Bunda di dada sekarang. Bunda aman di sini, tidak ada yang menghakimi perasaan Bunda.
            <br><br>
            Sesak itu adalah alarm tubuh yang kelelahan menahan beban. Ikuti panduan audio 3 menit yang saya kirimkan ini, pejamkan mata perlahan...
            <span class="wa-msg-time">02:15</span>
          </div>

          <div class="wa-msg wa-msg-bot" style="background: #17242d; border-left-color: #10b981;">
            🎵 <em>Audio Relaksasi Grounding: Melepaskan Beban di Dada (3:12)</em>
            <br><span style="font-size: 11px; color: #8696a0;">▶️ Otomatis aktif di WhatsApp Bunda</span>
            <span class="wa-msg-time">02:16</span>
          </div>

          <div class="wa-msg wa-msg-user">
            Alhamdulillah dada sudah mulai longgar Coach... terima kasih sudah langsung merespons di jam segini 🤍
            <span class="wa-msg-time">02:22</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. ROADMAP 3 HARI PENDAMPINGAN -->
  <section class="section-roadmap">
    <div class="container">
      <div class="sec-badge">
        <span class="eyebrow-pill">Kurikulum Pendampingan</span>
      </div>
      <h2 class="sec-title">Apa yang Terjadi Selama 3 Hari ke Depan?</h2>
      <p class="sec-sub">Pendampingan dirancang bertahap untuk memberikan rasa tenang instan dan memutus putaran overthinking yang melelahkan.</p>

      <div class="roadmap-grid">
        <!-- HARI 1 -->
        <div class="roadmap-card">
          <span class="day-pill">Hari ke-1</span>
          <h3 class="roadmap-title">Pelepasan Sesak & Ketenangan Emosi</h3>
          <p class="roadmap-desc">Fokus melepaskan ketegangan pikiran dan mengeluarkan uneg-uneg yang mengganjal di dada.</p>
          <ul class="roadmap-list">
            <li><span class="check">✓</span> Akses curhat bebas tanpa sensor & tanpa takut dihakimi</li>
            <li><span class="check">✓</span> Audio relaksasi instan untuk melegakan napas dan menenangkan detak dada</li>
            <li><span class="check">✓</span> Evaluasi tingkat muatan beban emosi bawah sadar</li>
          </ul>
        </div>

        <!-- HARI 2 -->
        <div class="roadmap-card">
          <span class="day-pill">Hari ke-2</span>
          <h3 class="roadmap-title">Memutus Rantai Overthinking Malam</h3>
          <p class="roadmap-desc">Menghentikan pertanyaan berputar *"Kenapa dia tega?"* atau *"Kurang apa saya?"* yang menguras energi batin.</p>
          <ul class="roadmap-list">
            <li><span class="check">✓</span> Teknik reframing pikiran bawah sadar</li>
            <li><span class="check">✓</span> Menghilangkan *false-guilt* (rasa bersalah palsu)</li>
            <li><span class="check">✓</span> Panduan tidur lelap tanpa dihantui bayangan masa lalu</li>
          </ul>
        </div>

        <!-- HARI 3 -->
        <div class="roadmap-card">
          <span class="day-pill">Hari ke-3</span>
          <h3 class="roadmap-title">Mengembalikan Kedaulatan & Ketenangan</h3>
          <p class="roadmap-desc">Menata ulang kendali batin agar Bunda tidak mudah goyah atau dipicu oleh kata-kata dan situasi orang lain.</p>
          <ul class="roadmap-list">
            <li><span class="check">✓</span> Membangun benteng batas emosional (*healthy boundary*)</li>
            <li><span class="check">✓</span> Kejernihan logika untuk menentukan langkah ke depan</li>
            <li><span class="check">✓</span> Ringkasan perkembangan batin Bunda bersama Coach</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- 6. KENAPA INI 100% GRATIS? -->
  <section class="section-why-free">
    <div class="container">
      <div class="why-free-box">
        <h3>
          <svg width="24" height="24" fill="none" stroke="#10b981" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          Mengapa Program Pendampingan 3 Hari Ini Gratis?
        </h3>
        <p>
          Kami paham betul: <strong>saat hati sedang kalut dan lelah, Bunda butuh teman pendampingan tanpa beban keraguan finansial.</strong>
        </p>
        <p>
          Banyak orang yang sudah kelelahan mencoba berbagai cara namun tidak berhasil, sehingga takut kembali kecewa. Program 3 hari ini kami sediakan 100% gratis agar Bunda bisa langsung merasakan sendiri bagaimana rasanya memiliki ruang aman dan penopang batin sebelum memutuskan komitmen pemulihan jangka panjang.
        </p>
        <p style="margin-bottom: 0; font-size: 13.5px; color: var(--gold-light);">
          ✨ Tidak ada kartu kredit. Tidak ada tagihan otomatis. Murni ruang aman untuk ketenangan Bunda.
        </p>
      </div>
    </div>
  </section>

  <!-- 7. PROFIL PRAKTISI -->
  <section class="section-practitioner">
    <div class="container">
      <div class="practitioner-card">
        <img src="/logo.png" alt="Coach Aldi Wonk Aksan" class="practitioner-img">
        <div class="practitioner-info">
          <h3>Aldi Wonk Aksan</h3>
          <div class="credentials">CHt, CI, C.LC — Certified Hypnotherapist & Emotional Recovery Coach</div>
          <p>
            Berpengalaman mendampingi ratusan istri dan individu yang menghadapi luka pengkhianatan, overthinking berkepanjangan, serta beban emosi mendalam. Menggunakan pendekatan pemrograman pikiran bawah sadar dan pemulihan ketenangan batin alami tanpa penghakiman moral atau nasihat klise.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- 8. TESTIMONIALS -->
  <section class="section-testi">
    <div class="container">
      <div class="sec-badge">
        <span class="eyebrow-pill">Kisah Pemulihan</span>
      </div>
      <h2 class="sec-title">Mereka yang Sudah Menemukan Ketenangan</h2>
      
      <div class="testi-grid">
        <div class="testi-card">
          <div class="testi-stars">★★★★★</div>
          <p class="testi-text">"Biasanya jam 1 pagi saya menangis di kamar mandi sambil tahan suara biar anak gak bangun. Baru di hari kedua pendampingan, dada saya enteng banget dan bisa tidur pulas."</p>
          <div class="testi-author">Bunda D.</div>
          <div class="testi-city">Surabaya · Ibu 2 Anak</div>
        </div>

        <div class="testi-card">
          <div class="testi-stars">★★★★★</div>
          <p class="testi-text">"Saya skeptis awalnya karena gratis, tapi pas curhat jam 2 pagi di WA langsung dibalas dan dipandu latihan napas. Rasanya seperti ada yang benar-benar peduli tanpa nge-judge."</p>
          <div class="testi-author">Bunda R.</div>
          <div class="testi-city">Jakarta Selatan · Wiraswasta</div>
        </div>

        <div class="testi-card">
          <div class="testi-stars">★★★★★</div>
          <p class="testi-text">"Pikiran saya yang biasanya mutar mikirin kejadian buruk akhirnya bisa berhenti. Coach Aldi bener-bener tahu cara menuntun pikiran yang kalut kembali tenang dan damai."</p>
          <div class="testi-author">Bunda N.</div>
          <div class="testi-city">Bandung · Karyawati</div>
        </div>
      </div>
    </div>
  </section>

  <!-- 9. FAQ -->
  <section class="section-faq">
    <div class="container">
      <div class="sec-badge">
        <span class="eyebrow-pill">Pertanyaan Umum</span>
      </div>
      <h2 class="sec-title">Pertanyaan yang Sering Diajukan</h2>

      <div class="faq-list">
        <div class="faq-item">
          <div class="faq-q">Apakah benar-benar 100% gratis?</div>
          <div class="faq-a">Ya, benar-benar gratis tanpa dipungut biaya apa pun selama 3 hari pendampingan. Tidak ada biaya pendaftaran maupun perpanjangan otomatis.</div>
        </div>
        <div class="faq-item">
          <div class="faq-q">Apakah cerita dan identitas saya aman?</div>
          <div class="faq-a">Sangat aman. Komunikasi berlangsung secara privat 1-on-1 di WhatsApp, dilindungi oleh kode etik kerahasiaan profesi (NDA). Kami tidak akan mempublikasikan cerita Bunda.</div>
        </div>
        <div class="faq-item">
          <div class="faq-q">Bagaimana jika saya overthinking tengah malam?</div>
          <div class="faq-a">Teman Siaga WhatsApp aktif 24 jam nonstop. Bunda bisa mengirim pesan jam berapa pun dan sistem akan langsung merespons dengan panduan penenang.</div>
        </div>
        <div class="faq-item">
          <div class="faq-q">Apakah saya harus mendownload aplikasi baru?</div>
          <div class="faq-a">Tidak perlu. Seluruh sesi pendampingan berlangsung langsung di WhatsApp yang sudah terpasang di handphone Bunda.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- 10. FOOTER -->
  <footer class="footer">
    <div class="container">
      <p>© 2026 Coach Aldi Wonk Aksan. Ruang Pendampingan Batin & Pemulihan Hati 24 Jam.</p>
      <p style="margin-top: 6px; font-size: 11px;">Privasi Dilindungi Hukum · Layanan Edukasi & Pendampingan Emosi Bawah Sadar</p>
      <p style="margin-top: 10px; font-size: 11px; color: #64748b; line-height: 1.5; max-width: 650px; margin-left: auto; margin-right: auto;">Penafian: Program ini merupakan sarana edukasi, bimbingan mindset, dan pendampingan refleksi emosi mandiri (coaching & self-development), bukan pengganti nasihat, diagnosis, pengobatan medis, atau terapi psikologis profesional.</p>
    </div>
  </footer>

  <!-- 11. MOBILE STICKY CTA -->
  <div class="mobile-sticky-cta">
    <a href="#form-container" class="mobile-sticky-btn">
      ✨ Klaim Pendampingan 3 Hari Gratis →
    </a>
  </div>

  <script>
    // Auto-forward if user lands with submitted query parameters (e.g. from fallback submission)
    (function() {
      try {
        var params = new URLSearchParams(window.location.search);
        if (params.get('name') && params.get('phone')) {
          window.location.replace('/sukses-pendampingan' + window.location.search);
        }
      } catch (_e) {}
    })();

    // Live visitor counter variation
    var visitorEl = document.getElementById('visitor-count');
    if (visitorEl) {
      setInterval(function() {
        var base = 38 + Math.floor(Math.random() * 9);
        visitorEl.innerText = base;
      }, 7000);
    }

    // Form Submission Handler
    function handleFormSubmit(e) {
      if (e && e.preventDefault) e.preventDefault();
      var form = e && e.target ? e.target : document.getElementById('optin-form');
      var btn = document.getElementById('btn-submit');
      var nameInput = document.getElementById('name');
      var phoneInput = document.getElementById('phone');
      var name = nameInput ? nameInput.value.trim() : '';
      var phone = phoneInput ? phoneInput.value.trim() : '';
      var issueEl = form ? form.querySelector('input[name="issue"]:checked') : null;
      var issue = issueEl ? issueEl.value : 'overthinking';

      if (!name || !phone) {
        alert('Mohon isi nama panggilan dan nomor WhatsApp Bunda.');
        return false;
      }

      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>Menghubungkan ke WhatsApp...</span>';
      }

      // Meta Pixel Event
      trackLead(name);

      // Clean phone number
      var cleanPhone = phone.replace(/[^0-9]/g, '');
      if (cleanPhone.indexOf('0') === 0) {
        cleanPhone = '62' + cleanPhone.substring(1);
      }

      var issueTextMap = {
        'overthinking': 'Overthinking parah & susah memejamkan mata',
        'sesak_luka': 'Dada sesak mendadak teringat luka/pengkhianatan',
        'marah_kecewa': 'Rasa marah, kecewa, dan menangis tiba-tiba',
        'bingung': 'Bingung harus mengambil keputusan apa ke depan'
      };
      var issueLabel = issueTextMap[issue] || issue;

      // Preserve query params safely without regex
      var currentSearch = window.location.search || '';
      var extra = '';
      if (currentSearch && currentSearch.length > 1) {
        var cleanSearch = currentSearch.charAt(0) === '?' ? currentSearch.substring(1) : currentSearch;
        extra = '&' + cleanSearch;
      }
      var targetUrl = '/sukses-pendampingan?name=' + encodeURIComponent(name) + '&phone=' + encodeURIComponent(cleanPhone) + '&issue=' + encodeURIComponent(issueLabel) + extra;

      function performRedirect() {
        try {
          if (window.top && window.top !== window) {
            window.top.location.href = targetUrl;
            return;
          }
        } catch (_err) {}
        window.location.href = targetUrl;
      }

      // Direct REST insert to Supabase diagnostic_submissions as ironclad intake (Lead CRM)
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
            test_type: 'pendampingan-3hari',
            initial_name: name,
            phone_number: cleanPhone,
            score: 3,
            max_score: 3,
            level_title: 'Trial Pendampingan 3 Hari',
            verdict: issueLabel,
            notes: '[Entitlement: trial_companion] Pendaftaran Trial 3 Hari - Masalah: ' + issueLabel,
            status: 'new'
          })
        }).catch(function() {});
      } catch (_e) {}

      // Send directly to dedicated trial registration endpoint
      try {
        fetch('/api/membership/trial', {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            phone: cleanPhone,
            issue: issueLabel,
            source: 'pendampingan-3hari'
          })
        }).finally(function() {
          performRedirect();
        });
      } catch (err) {
        performRedirect();
      }

      // Safety fallback timer to ensure redirect happens smoothly
      setTimeout(performRedirect, 1500);

      return false;
    }
  </script>
</body>
</html>`;

export const DEFAULT_PENDAMPINGAN_3HARI_PAGE: LandingPage = {
  id: "pendampingan-3hari-gratis",
  title: "Program Pendampingan Batin 3 Hari (Gratis) — Coach Aldi Wonk Aksan",
  slug: "pendampingan-3hari",
  prompt: "Landing page pendampingan batin 3 hari gratis untuk meredakan overthinking, memulihkan luka hati, dan teman siaga 24 jam WhatsApp.",
  meta_description: "Ikuti program pendampingan batin 3 hari gratis langsung di WhatsApp. Teman siaga 24 jam untuk meredakan overthinking, memulihkan luka hati, dan menenangkan jiwa bersama Coach Aldi Wonk Aksan.",
  is_published: true,
  created_at: "2026-11-19T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_PENDAMPINGAN_3HARI_HTML,
};
