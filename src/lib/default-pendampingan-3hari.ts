import type { LandingPage } from "./landing-page-service";

export const DEFAULT_PENDAMPINGAN_3HARI_HTML = `<!DOCTYPE html>
<!-- calm-sanctuary-v4 -->
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Program Pendampingan Batin 3 Hari (Gratis) — Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Ikuti program pendampingan batin 3 hari gratis langsung di WhatsApp. Teman siaga 24 jam untuk meredakan overthinking, memulihkan luka hati, dan menenangkan jiwa bersama Coach Aldi Wonk Aksan.">
  
  <!-- Google Fonts Asynchronous Load -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" media="print" onload="this.media='all'">
  <noscript>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  </noscript>

  <!-- Meta Pixel -->
  <script>
  if (!window.fbq) {
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  }

  function trackLead(name) {
    if (typeof window !== 'undefined' && window.fbq && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
      window.fbq('track', 'Lead');
    }
  }

  if (typeof window !== 'undefined' && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
    fbq('set', 'autoConfig', false, '933226294972662');
    fbq('init', '933226294972662');
    fbq('track', 'PageView');
    fbq('track', 'ViewContent');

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
      --bg-linen: #f7f5f0;
      --bg-oat: #efeae1;
      --bg-card: #ffffff;
      --bg-card-soft: #faf9f6;

      --border-soft: rgba(45, 68, 57, 0.11);
      --border-sage: rgba(61, 107, 89, 0.24);

      --sage-700: #2f5546;
      --sage-600: #3d6b59;
      --sage-500: #558471;
      --sage-100: #e9f1ec;
      --sage-50: #f3f8f5;

      --sand-warm: #b5845d;
      --sand-bg: #f6efe8;

      --text-primary: #1f2d27;
      --text-secondary: #4e5f57;
      --text-muted: #74837c;

      --shadow-soft: 0 12px 36px rgba(31, 45, 39, 0.06);
      --shadow-card: 0 6px 24px rgba(31, 45, 39, 0.04);
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: var(--bg-linen);
      color: var(--text-primary);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
      background-image:
        radial-gradient(circle at 12% 8%, rgba(85, 132, 113, 0.08) 0%, transparent 45%),
        radial-gradient(circle at 88% 22%, rgba(181, 132, 93, 0.07) 0%, transparent 45%),
        radial-gradient(circle at 50% 85%, rgba(85, 132, 113, 0.06) 0%, transparent 55%);
    }

    .font-serif-calm {
      font-family: 'Lora', Georgia, serif;
    }

    .container {
      width: 100%;
      max-width: 980px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* TOP REASSURANCE STRIP */
    .top-strip {
      background: rgba(247, 245, 240, 0.9);
      border-bottom: 1px solid var(--border-soft);
      padding: 10px 16px;
      font-size: 13px;
      color: var(--text-secondary);
      text-align: center;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(12px);
    }
    .top-strip-inner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .badge-calm {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: var(--sage-100);
      color: var(--sage-700);
      border: 1px solid var(--border-sage);
      border-radius: 999px;
      padding: 3px 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .calm-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--sage-500);
      animation: breathe-dot 3.6s ease-in-out infinite;
    }
    @keyframes breathe-dot {
      0%, 100% { transform: scale(0.95); opacity: 0.7; }
      50% { transform: scale(1.2); opacity: 1; }
    }

    /* HEADER */
    .header {
      padding: 26px 0 12px;
      text-align: center;
    }
    .brand-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 20px;
      font-weight: 700;
      color: var(--sage-700);
      letter-spacing: 0.02em;
    }
    .brand-sub {
      font-size: 12.5px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    /* HERO SECTION */
    .hero-section {
      padding: 24px 0 54px;
      text-align: center;
    }
    .eyebrow-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      background: var(--sage-100);
      border: 1px solid var(--border-sage);
      border-radius: 999px;
      color: var(--sage-700);
      font-size: 12.5px;
      font-weight: 600;
      margin-bottom: 20px;
    }
    .hero-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 34px;
      line-height: 1.3;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 18px;
      max-width: 780px;
      margin-left: auto;
      margin-right: auto;
    }
    .hero-title span {
      color: var(--sage-600);
      font-style: italic;
    }
    .hero-desc {
      font-size: 16px;
      color: var(--text-secondary);
      max-width: 650px;
      margin: 0 auto 28px;
      line-height: 1.75;
    }

    .hero-trust-row {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 36px;
    }
    .trust-chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 13px;
      color: var(--text-secondary);
      background: var(--bg-card);
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid var(--border-soft);
      box-shadow: 0 2px 8px rgba(31, 45, 39, 0.03);
    }
    .trust-chip svg {
      color: var(--sage-600);
      flex-shrink: 0;
    }

    /* CARD FORM */
    .form-hero-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      box-shadow: var(--shadow-soft);
      border-radius: 22px;
      padding: 34px 30px;
      max-width: 560px;
      margin: 0 auto;
      text-align: left;
      position: relative;
    }
    .form-badge-free {
      display: inline-block;
      background: var(--sage-100);
      color: var(--sage-700);
      border: 1px solid var(--border-sage);
      font-size: 11.5px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 999px;
      letter-spacing: 0.03em;
      margin-bottom: 14px;
    }
    .form-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 23px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 8px;
      line-height: 1.35;
    }
    .form-sub {
      font-size: 13.5px;
      color: var(--text-secondary);
      margin-bottom: 24px;
      line-height: 1.6;
    }

    .form-group {
      margin-bottom: 18px;
    }
    .form-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 7px;
    }
    .form-control {
      width: 100%;
      background: var(--bg-card-soft);
      border: 1px solid #d9deda;
      border-radius: 12px;
      padding: 13px 15px;
      color: var(--text-primary);
      font-size: 14.5px;
      font-family: inherit;
      transition: all 0.2s ease;
    }
    .form-control:focus {
      outline: none;
      border-color: var(--sage-500);
      box-shadow: 0 0 0 3px rgba(61, 107, 89, 0.14);
      background: #ffffff;
    }
    .form-control::placeholder {
      color: #96a29c;
    }

    .radio-pill-group {
      display: grid;
      grid-template-columns: 1fr;
      gap: 9px;
    }
    .radio-card {
      display: flex;
      align-items: center;
      gap: 11px;
      background: var(--bg-card-soft);
      border: 1px solid var(--border-soft);
      border-radius: 12px;
      padding: 11px 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 13.5px;
      color: var(--text-secondary);
    }
    .radio-card:hover {
      background: var(--sage-50);
      border-color: var(--border-sage);
    }
    .radio-card:has(input[type="radio"]:checked) {
      background: var(--sage-50);
      border-color: var(--sage-500);
      color: var(--text-primary);
      font-weight: 500;
    }
    .radio-card input[type="radio"] {
      accent-color: var(--sage-600);
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }

    .btn-submit-main {
      width: 100%;
      background: var(--sage-600);
      color: #ffffff;
      font-weight: 600;
      font-size: 15px;
      padding: 16px 20px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(61, 107, 89, 0.22);
      transition: all 0.25s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 22px;
    }
    .btn-submit-main:hover {
      background: var(--sage-700);
      transform: translateY(-1px);
      box-shadow: 0 8px 22px rgba(47, 85, 70, 0.28);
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
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 14px;
      text-align: center;
    }

    /* DIRECT WHATSAPP LINK */
    .direct-wa-wrap {
      text-align: center;
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px dashed var(--border-soft);
    }
    .direct-wa-link {
      font-size: 13.5px;
      color: var(--sage-600);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }
    .direct-wa-link:hover {
      color: var(--sage-700);
      text-decoration: underline;
    }

    /* SIMULATOR SECTION */
    .section-simulator {
      padding: 52px 0 64px;
    }
    .sec-badge {
      text-align: center;
      margin-bottom: 12px;
    }
    .sec-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 27px;
      font-weight: 600;
      color: var(--text-primary);
      text-align: center;
      margin-bottom: 12px;
      line-height: 1.35;
    }
    .sec-sub {
      text-align: center;
      font-size: 15px;
      color: var(--text-secondary);
      max-width: 600px;
      margin: 0 auto 36px;
      line-height: 1.7;
    }

    /* WHATSAPP CHAT PREVIEW (CALM LIGHT MODE) */
    .wa-mock-container {
      max-width: 440px;
      margin: 0 auto;
      background: #efeae2;
      border-radius: 22px;
      overflow: hidden;
      border: 1px solid var(--border-soft);
      box-shadow: var(--shadow-soft);
    }
    .wa-mock-header {
      background: var(--sage-700);
      padding: 14px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .wa-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--sage-100);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: var(--sage-700);
      font-size: 16px;
      font-family: 'Lora', Georgia, serif;
      border: 2px solid rgba(255, 255, 255, 0.65);
    }
    .wa-header-info {
      flex: 1;
    }
    .wa-header-name {
      font-size: 14.5px;
      font-weight: 600;
      color: #ffffff;
    }
    .wa-header-status {
      font-size: 11.5px;
      color: #d6ebe0;
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .wa-mock-body {
      padding: 18px 14px;
      background: #efeae2;
      min-height: 360px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .wa-msg {
      max-width: 85%;
      padding: 11px 14px;
      border-radius: 14px;
      font-size: 13.5px;
      line-height: 1.5;
      position: relative;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
    }
    .wa-msg-user {
      align-self: flex-end;
      background: #d9fdd3;
      color: #1f2d27;
      border-bottom-right-radius: 4px;
    }
    .wa-msg-bot {
      align-self: flex-start;
      background: #ffffff;
      color: #1f2d27;
      border-bottom-left-radius: 4px;
      border-left: 3px solid var(--sage-500);
    }
    .wa-msg-audio {
      background: var(--sage-50);
      border-left: 3px solid var(--sage-600);
    }
    .wa-msg-time {
      font-size: 10.5px;
      color: #74837c;
      text-align: right;
      margin-top: 5px;
      display: block;
    }

    /* 3-DAY ROADMAP SECTION */
    .section-roadmap {
      padding: 58px 0 68px;
      background: var(--bg-oat);
      border-top: 1px solid var(--border-soft);
      border-bottom: 1px solid var(--border-soft);
    }
    .roadmap-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-top: 36px;
    }
    .roadmap-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 18px;
      padding: 26px 22px;
      position: relative;
      box-shadow: var(--shadow-card);
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .roadmap-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow-soft);
    }
    .day-pill {
      display: inline-block;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--sage-700);
      background: var(--sage-100);
      border: 1px solid var(--border-sage);
      border-radius: 999px;
      padding: 3px 11px;
      margin-bottom: 14px;
      letter-spacing: 0.03em;
    }
    .roadmap-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 18.5px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 10px;
      line-height: 1.35;
    }
    .roadmap-desc {
      font-size: 13.5px;
      color: var(--text-secondary);
      line-height: 1.65;
    }
    .roadmap-list {
      list-style: none;
      margin-top: 15px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .roadmap-list li {
      font-size: 13px;
      color: var(--text-secondary);
      display: flex;
      align-items: flex-start;
      gap: 8px;
      line-height: 1.5;
    }
    .roadmap-list li span.check {
      color: var(--sage-600);
      font-weight: 700;
      flex-shrink: 0;
    }

    /* WHY FREE SECTION */
    .section-why-free {
      padding: 58px 0;
      text-align: center;
    }
    .why-free-box {
      background: var(--bg-card);
      border: 1px solid var(--border-sage);
      box-shadow: var(--shadow-soft);
      border-radius: 20px;
      padding: 34px 30px;
      max-width: 720px;
      margin: 0 auto;
      text-align: left;
    }
    .why-free-box h3 {
      font-family: 'Lora', Georgia, serif;
      font-size: 22px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .why-free-box p {
      font-size: 14.5px;
      color: var(--text-secondary);
      line-height: 1.75;
      margin-bottom: 14px;
    }
    .why-free-note {
      margin-bottom: 0 !important;
      font-size: 13.5px !important;
      color: var(--sage-700) !important;
      background: var(--sage-50);
      padding: 12px 16px;
      border-radius: 12px;
      border: 1px solid var(--border-sage);
      font-weight: 500;
    }

    /* PRAKTISI SECTION */
    .section-practitioner {
      padding: 30px 0 54px;
    }
    .practitioner-card {
      display: flex;
      align-items: center;
      gap: 28px;
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      box-shadow: var(--shadow-card);
      border-radius: 20px;
      padding: 30px;
      max-width: 780px;
      margin: 0 auto;
    }
    .practitioner-img {
      width: 124px;
      height: 124px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid var(--sage-100);
      outline: 1px solid var(--border-sage);
      flex-shrink: 0;
    }
    .practitioner-info h3 {
      font-family: 'Lora', Georgia, serif;
      font-size: 21px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 4px;
    }
    .practitioner-info .credentials {
      font-size: 13px;
      color: var(--sage-600);
      font-weight: 600;
      margin-bottom: 10px;
    }
    .practitioner-info p {
      font-size: 14px;
      color: var(--text-secondary);
      line-height: 1.7;
    }

    /* TESTIMONIALS */
    .section-testi {
      padding: 54px 0;
      text-align: center;
      background: var(--bg-oat);
      border-top: 1px solid var(--border-soft);
      border-bottom: 1px solid var(--border-soft);
    }
    .testi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-top: 32px;
      text-align: left;
    }
    .testi-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 16px;
      padding: 22px;
      box-shadow: var(--shadow-card);
    }
    .testi-stars {
      color: var(--sand-warm);
      font-size: 14px;
      margin-bottom: 10px;
      letter-spacing: 2px;
    }
    .testi-text {
      font-size: 13.5px;
      color: var(--text-secondary);
      line-height: 1.65;
      margin-bottom: 14px;
      font-style: italic;
    }
    .testi-author {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .testi-city {
      font-size: 11.5px;
      color: var(--text-muted);
    }

    /* FAQ */
    .section-faq {
      padding: 56px 0 72px;
    }
    .faq-list {
      max-width: 680px;
      margin: 32px auto 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .faq-item {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 14px;
      padding: 18px 22px;
      box-shadow: 0 2px 10px rgba(31, 45, 39, 0.025);
    }
    .faq-q {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 6px;
    }
    .faq-a {
      font-size: 13.5px;
      color: var(--text-secondary);
      line-height: 1.65;
    }

    /* FOOTER */
    .footer {
      border-top: 1px solid var(--border-soft);
      padding: 34px 0 90px;
      text-align: center;
      font-size: 12.5px;
      color: var(--text-muted);
      background: var(--bg-linen);
    }

    /* STICKY BOTTOM BAR (MOBILE ONLY) */
    .mobile-sticky-cta {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(247, 245, 240, 0.96);
      border-top: 1px solid var(--border-soft);
      padding: 12px 18px;
      z-index: 99;
      backdrop-filter: blur(12px);
    }
    .mobile-sticky-btn {
      width: 100%;
      background: var(--sage-600);
      color: #ffffff;
      font-weight: 600;
      font-size: 14.5px;
      padding: 14px;
      border-radius: 12px;
      text-align: center;
      text-decoration: none;
      display: block;
      box-shadow: 0 4px 14px rgba(61, 107, 89, 0.22);
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .top-strip {
        padding: 7px 12px;
        font-size: 11.5px;
      }
      .top-strip-extra {
        display: none;
      }
      .header {
        padding: 14px 0 6px;
      }
      .hero-section {
        padding: 14px 0 38px;
      }
      .eyebrow-pill {
        margin-bottom: 14px;
        font-size: 12px;
      }
      .hero-title {
        font-size: 25px;
        line-height: 1.28;
        margin-bottom: 12px;
      }
      .hero-desc {
        font-size: 14.5px;
        margin-bottom: 18px;
        line-height: 1.6;
      }
      .hero-trust-row {
        gap: 8px;
        margin-bottom: 22px;
      }
      .trust-chip {
        font-size: 12px;
        padding: 6px 11px;
      }
      .sec-title {
        font-size: 23px;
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

  <!-- 1. TOP REASSURANCE STRIP -->
  <div class="top-strip">
    <div class="top-strip-inner">
      <span class="badge-calm">
        <span class="calm-dot"></span>
        Ruang Aman &amp; Privat 1-on-1
      </span>
      <span class="top-strip-extra">Pendampingan Batin 3 Hari Gratis · Terjaga Kerahasiaannya</span>
    </div>
  </div>

  <!-- 2. BRAND HEADER -->
  <header class="header">
    <div class="container">
      <div class="brand-title">Aldi Wonk Aksan</div>
      <div class="brand-sub">Certified Hypnotherapist &amp; Emotional Recovery Coach</div>
    </div>
  </header>

  <!-- 3. HERO SECTION WITH EMBEDDED FAST-OPTIN FORM -->
  <section class="hero-section">
    <div class="container">
      <div class="eyebrow-pill">
        <span>🌿 Teman Siaga 24 Jam · Gratis 3 Hari</span>
      </div>

      <h1 class="hero-title">
        Dada Sesak &amp; Pikiran Kalut? <span>Kami Temani 3 Hari di WhatsApp.</span>
      </h1>

      <p class="hero-desc">
        Curhat kapan saja tanpa dihakimi (termasuk jam 2 pagi), ditemani audio penenang dari Coach Aldi. <strong>100% Gratis &amp; Privat.</strong>
      </p>

      <div class="hero-trust-row">
        <div class="trust-chip">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v4a1 1 0 102 0V7z" clip-rule="evenodd"/></svg>
          Privasi 100% Anonim &amp; Aman
        </div>
        <div class="trust-chip">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>
          Respons Tenang 24 Jam
        </div>
        <div class="trust-chip">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
          Gratis Tanpa Biaya Tersembunyi
        </div>
      </div>

      <!-- FORM CARD -->
      <div id="form-container" class="form-hero-card">
        <span class="form-badge-free">Akses 100% Gratis</span>
        <h2 class="form-title">Amankan Pendampingan 3 Hari</h2>
        <p class="form-sub">Isi data singkat ini agar Teman Siaga terhubung ke WhatsApp Bunda.</p>

        <form id="optin-form" action="/sukses-pendampingan" method="GET" onsubmit="return handleFormSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="name">Nama Panggilan</label>
            <input type="text" id="name" name="name" required placeholder="Contoh: Bunda R / Sarah" class="form-control">
          </div>

          <div class="form-group">
            <label class="form-label" for="phone">Nomor WhatsApp Aktif</label>
            <input type="tel" id="phone" name="phone" required placeholder="Contoh: 081234567890" class="form-control">
            <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 5px;">*Akses chat langsung dikirim ke nomor ini.</div>
          </div>

          <div class="form-group">
            <label class="form-label">Yang paling terasa berat saat ini:</label>
            <div class="radio-pill-group">
              <label class="radio-card">
                <input type="radio" name="issue" value="overthinking" checked>
                <span>Overthinking parah &amp; susah tidur</span>
              </label>
              <label class="radio-card">
                <input type="radio" name="issue" value="sesak_luka">
                <span>Dada sesak teringat luka/pengkhianatan</span>
              </label>
              <label class="radio-card">
                <input type="radio" name="issue" value="marah_kecewa">
                <span>Sering marah, kecewa, atau menangis tiba-tiba</span>
              </label>
              <label class="radio-card">
                <input type="radio" name="issue" value="bingung">
                <span>Bingung harus ambil langkah apa ke depan</span>
              </label>
            </div>
          </div>

          <button type="submit" id="btn-submit" class="btn-submit-main">
            <span>Mulai Pendampingan 3 Hari Gratis</span>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </button>

          <div class="privacy-notice">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/></svg>
            100% rahasia &amp; chat privat. Tanpa grup terbuka.
          </div>

          <div class="direct-wa-wrap">
            <a href="https://wa.me/6287858087062?text=Halo%20Coach%20Aldi,%20saya%20ingin%20mengikuti%20Program%20Pendampingan%20Batin%203%20Hari%20Gratis." class="direct-wa-link" target="_blank" rel="noopener" onclick="if (typeof window !== 'undefined' && window.fbq && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) { window.fbq('track', 'Contact'); }">
              💬 Atau langsung chat WA tanpa isi formulir →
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
        <span class="eyebrow-pill">Simulasi di WhatsApp</span>
      </div>
      <h2 class="sec-title">Saat Jam 02:15 Pagi Dada Terasa Sesak...</h2>
      <p class="sec-sub">Tak perlu menahan tangis sendirian. Teman Siaga 24 Jam siap mendengarkan dan menuntun napas Bunda kembali tenang.</p>

      <div class="wa-mock-container">
        <div class="wa-mock-header">
          <div class="wa-avatar">A</div>
          <div class="wa-header-info">
            <div class="wa-header-name">Teman Siaga Coach Aldi</div>
            <div class="wa-header-status">
              <span class="calm-dot" style="width: 6px; height: 6px; background: #a8e0c2;"></span>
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

          <div class="wa-msg wa-msg-bot wa-msg-audio">
            🎵 <em>Audio Relaksasi Grounding: Melepaskan Beban di Dada (3:12)</em>
            <br><span style="font-size: 11.5px; color: var(--text-muted);">▶️ Otomatis aktif di WhatsApp Bunda</span>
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
        <span class="eyebrow-pill" style="background: var(--bg-card);">Alur 3 Hari</span>
      </div>
      <h2 class="sec-title">Apa yang Bunda Rasakan Selama 3 Hari?</h2>
      <p class="sec-sub">Bertahap, lembut, dan fokus menenangkan hati serta meredakan overthinking.</p>

      <div class="roadmap-grid">
        <!-- HARI 1 -->
        <div class="roadmap-card">
          <span class="day-pill">Hari ke-1</span>
          <h3 class="roadmap-title">Redakan Sesak &amp; Emosi</h3>
          <p class="roadmap-desc">Lepaskan beban pikiran dan uneg-uneg yang mengganjal di dada.</p>
          <ul class="roadmap-list">
            <li><span class="check">✓</span> Curhat bebas tanpa takut dihakimi</li>
            <li><span class="check">✓</span> Audio relaksasi untuk melegakan napas</li>
            <li><span class="check">✓</span> Pemetaan beban emosi bawah sadar</li>
          </ul>
        </div>

        <!-- HARI 2 -->
        <div class="roadmap-card">
          <span class="day-pill">Hari ke-2</span>
          <h3 class="roadmap-title">Putus Overthinking Malam</h3>
          <p class="roadmap-desc">Hentikan pikiran berputar <em>"kenapa dia tega?"</em> yang menguras tenaga.</p>
          <ul class="roadmap-list">
            <li><span class="check">✓</span> Reframing pikiran bawah sadar</li>
            <li><span class="check">✓</span> Lepas rasa bersalah palsu (<em>false-guilt</em>)</li>
            <li><span class="check">✓</span> Panduan tidur nyenyak tanpa bayangan luka</li>
          </ul>
        </div>

        <!-- HARI 3 -->
        <div class="roadmap-card">
          <span class="day-pill">Hari ke-3</span>
          <h3 class="roadmap-title">Pulihkan Kendali Diri</h3>
          <p class="roadmap-desc">Tata ulang ketenangan agar hati tak mudah goyah oleh situasi sekitar.</p>
          <ul class="roadmap-list">
            <li><span class="check">✓</span> Bangun batas emosional yang sehat</li>
            <li><span class="check">✓</span> Pikiran lebih jernih menentukan langkah</li>
            <li><span class="check">✓</span> Rangkuman perkembangan bersama Coach</li>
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
          <svg width="24" height="24" fill="none" stroke="#3d6b59" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          Kenapa Pendampingan Ini Gratis?
        </h3>
        <p>
          Saat hati sedang lelah, <strong>Bunda butuh tempat bersandar tanpa terbebani biaya di awal.</strong>
        </p>
        <p>
          Program 3 hari ini kami buka gratis agar Bunda bisa merasakan langsung nyamannya punya ruang aman—sebelum memutuskan melangkah lebih jauh.
        </p>
        <p class="why-free-note">
          🌿 Tanpa kartu kredit. Tanpa tagihan otomatis. Murni untuk ketenangan Bunda.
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
          <div class="credentials">CHt, CI, C.LC — Hypnotherapist &amp; Emotional Recovery Coach</div>
          <p>
            Mendampingi ratusan istri dan individu pulih dari luka pengkhianatan serta overthinking berkepanjangan. Pendekatan lembut berbasis pikiran bawah sadar—tanpa penghakiman atau nasihat klise.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- 8. TESTIMONIALS -->
  <section class="section-testi">
    <div class="container">
      <div class="sec-badge">
        <span class="eyebrow-pill" style="background: var(--bg-card);">Kisah Pemulihan</span>
      </div>
      <h2 class="sec-title">Mereka yang Sudah Lebih Tenang</h2>
      
      <div class="testi-grid">
        <div class="testi-card">
          <div class="testi-stars">★★★★★</div>
          <p class="testi-text">"Biasanya jam 1 pagi saya nangis di kamar mandi tahan suara biar anak gak bangun. Hari kedua pendampingan, dada langsung enteng dan bisa tidur pulas."</p>
          <div class="testi-author">Bunda D.</div>
          <div class="testi-city">Surabaya · Ibu 2 Anak</div>
        </div>

        <div class="testi-card">
          <div class="testi-stars">★★★★★</div>
          <p class="testi-text">"Awalnya ragu karena gratis, tapi pas curhat jam 2 pagi langsung dibalas dan dipandu latihan napas. Rasanya ada yang peduli tanpa nge-judge."</p>
          <div class="testi-author">Bunda R.</div>
          <div class="testi-city">Jakarta Selatan · Wiraswasta</div>
        </div>

        <div class="testi-card">
          <div class="testi-stars">★★★★★</div>
          <p class="testi-text">"Pikiran yang biasanya mutar mikirin kejadian buruk akhirnya berhenti. Coach Aldi tahu cara menuntun pikiran kalut jadi tenang lagi."</p>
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
        <span class="eyebrow-pill">Tanya Jawab</span>
      </div>
      <h2 class="sec-title">Yang Sering Ditanyakan</h2>

      <div class="faq-list">
        <div class="faq-item">
          <div class="faq-q">Apakah benar-benar 100% gratis?</div>
          <div class="faq-a">Ya, 100% gratis selama 3 hari tanpa biaya pendaftaran atau perpanjangan otomatis.</div>
        </div>
        <div class="faq-item">
          <div class="faq-q">Apakah cerita dan identitas saya aman?</div>
          <div class="faq-a">Sangat aman. Chat berlangsung privat 1-on-1 di WhatsApp dan dijaga kerahasiaannya (NDA).</div>
        </div>
        <div class="faq-item">
          <div class="faq-q">Bagaimana jika overthinking datang tengah malam?</div>
          <div class="faq-a">Teman Siaga aktif 24 jam. Bunda bisa chat jam berapa pun dan langsung mendapat panduan penenang.</div>
        </div>
        <div class="faq-item">
          <div class="faq-q">Apakah perlu install aplikasi baru?</div>
          <div class="faq-a">Tidak perlu. Semua berlangsung langsung di WhatsApp Bunda.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- 10. FOOTER -->
  <footer class="footer">
    <div class="container">
      <p>© 2026 Coach Aldi Wonk Aksan. Ruang Pendampingan Batin &amp; Pemulihan Hati 24 Jam.</p>
      <p style="margin-top: 6px; font-size: 11.5px;">Privasi Dilindungi Hukum · Layanan Edukasi &amp; Pendampingan Emosi Bawah Sadar</p>
      <p style="margin-top: 10px; font-size: 11px; color: var(--text-muted); line-height: 1.55; max-width: 650px; margin-left: auto; margin-right: auto;">Penafian: Program ini merupakan sarana edukasi, bimbingan mindset, dan pendampingan refleksi emosi mandiri (coaching &amp; self-development), bukan pengganti nasihat, diagnosis, pengobatan medis, atau terapi psikologis profesional.</p>
    </div>
  </footer>

  <!-- 11. MOBILE STICKY CTA -->
  <div class="mobile-sticky-cta">
    <a href="#form-container" class="mobile-sticky-btn">
      🌿 Mulai Pendampingan 3 Hari Gratis →
    </a>
  </div>

  <script>
    // Registrant data is handed to the success page via sessionStorage, never via the URL
    // (URLs end up in request logs, analytics and Meta). Kept only in this browser tab.
    function saveRegistrant(name, phone, issue) {
      try {
        sessionStorage.setItem('aldiwonk_pendampingan_reg', JSON.stringify({ name: name, phone: phone, issue: issue, ts: Date.now() }));
      } catch (_eS) {}
    }

    // Auto-forward if user lands with submitted query parameters (e.g. from fallback submission).
    // The global URL guard already removed them from the address bar; read the in-memory copy.
    (function() {
      try {
        var params = new URLSearchParams(window.__originalSearch !== undefined ? window.__originalSearch : window.location.search);
        if (params.get('name') && params.get('phone')) {
          saveRegistrant(params.get('name'), params.get('phone'), params.get('issue') || '');
          window.location.replace('/sukses-pendampingan' + window.location.search);
        }
      } catch (_e) {}
    })();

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
      saveRegistrant(name, cleanPhone, issueLabel);
      var targetUrl = '/sukses-pendampingan' + (extra ? '?' + extra.substring(1) : '');

      // Redirect only once: the trial POST (.finally) and the 1.5s safety timer both call this,
      // which used to load the success page twice (duplicate Lead/CompleteRegistration + CRM rows).
      var redirected = false;
      function performRedirect() {
        if (redirected) return;
        redirected = true;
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
