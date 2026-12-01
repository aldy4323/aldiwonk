import type { LandingPage } from "./landing-page-service";

export const DEFAULT_MEMBERSHIP_PLANS_HTML = `<!DOCTYPE html>
<!-- calm-membership-v1 -->
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rencana Layanan & Membership — Aldi Wonk Aksan</title>
  <meta name="description" content="Pilih paket durasi pendampingan pemulihan luka batin dan teman siaga 24 jam WhatsApp bersama Coach Aldi Wonk Aksan (7 Hari, 14 Hari, atau 30 Hari).">
  
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

  <!-- Meta Pixel (Aktif di domain produksi apa pun kecuali localhost) -->
  <script>
  if (typeof window !== 'undefined' && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init','933226294972662');
    fbq('track','PageView');
    fbq('track','ViewContent',{content_name:'paket_membership',value:99000,currency:'IDR'});
  }
  function trackCheckout(planName, val) {
    if (typeof window !== 'undefined' && window.fbq && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
      window.fbq('track', 'InitiateCheckout', { content_name: planName, value: val, currency: 'IDR' });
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
      --border-sage: rgba(61, 107, 89, 0.25);

      --sage-700: #2f5546;
      --sage-600: #3d6b59;
      --sage-500: #558471;
      --sage-100: #e9f1ec;
      --sage-50: #f3f8f5;

      --sand-warm: #a8764e;
      --sand-bg: #f6efe8;
      --sand-border: rgba(168, 118, 78, 0.25);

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
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg-linen);
      color: var(--text-primary);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      background-image:
        radial-gradient(circle at 12% 8%, rgba(85, 132, 113, 0.08) 0%, transparent 45%),
        radial-gradient(circle at 88% 24%, rgba(181, 132, 93, 0.07) 0%, transparent 45%),
        radial-gradient(circle at 50% 85%, rgba(85, 132, 113, 0.06) 0%, transparent 55%);
      padding-bottom: 60px;
    }

    .container {
      width: 100%;
      max-width: 1060px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* TOP NAVBAR */
    .nav-bar {
      border-bottom: 1px solid var(--border-soft);
      background: rgba(247, 245, 240, 0.92);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 13px 0;
      gap: 12px;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      text-decoration: none;
      color: var(--text-primary);
    }

    .nav-logo {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      object-fit: cover;
      border: 1.5px solid var(--border-sage);
    }

    .nav-title {
      font-family: "Lora", Georgia, serif;
      font-size: 16px;
      font-weight: 700;
      color: var(--sage-700);
    }

    .nav-sub {
      font-size: 11.5px;
      color: var(--text-muted);
      display: block;
    }

    .nav-action {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--sage-700);
      text-decoration: none;
      padding: 8px 15px;
      border-radius: 999px;
      background: var(--bg-card);
      border: 1px solid var(--border-sage);
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .nav-action:hover {
      background: var(--sage-100);
    }

    /* HERO SECTION */
    .hero {
      text-align: center;
      padding: 36px 0 28px;
    }

    .kicker-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--sage-700);
      background: var(--sage-100);
      border: 1px solid var(--border-sage);
      padding: 5px 15px;
      border-radius: 999px;
      margin-bottom: 16px;
    }

    h1 {
      font-family: "Lora", Georgia, serif;
      font-size: clamp(25px, 4.2vw, 36px);
      font-weight: 600;
      line-height: 1.3;
      color: var(--text-primary);
      margin-bottom: 14px;
      max-width: 760px;
      margin-left: auto;
      margin-right: auto;
    }

    h1 span {
      color: var(--sage-600);
      font-style: italic;
    }

    .hero-lead {
      font-size: 15.5px;
      color: var(--text-secondary);
      max-width: 600px;
      margin: 0 auto 22px;
      line-height: 1.65;
    }

    .trust-ribbon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 12.5px;
      color: var(--text-secondary);
    }

    .trust-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      padding: 6px 13px;
      border-radius: 999px;
    }

    .trust-item strong {
      color: var(--text-primary);
      font-weight: 600;
    }

    .trust-icon {
      color: var(--sage-600);
      font-weight: 700;
    }

    /* PRICING GRID */
    .pricing-section {
      margin: 18px 0 56px;
    }

    .pricing-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
      align-items: stretch;
    }

    /* CARD DESIGN */
    .plan-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 22px;
      padding: 30px 24px 26px;
      display: flex;
      flex-direction: column;
      position: relative;
      box-shadow: var(--shadow-card);
      transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
    }

    .plan-card:hover {
      transform: translateY(-3px);
      border-color: var(--border-sage);
      box-shadow: var(--shadow-soft);
    }

    /* HIGHLIGHTED CARD (30 HARI - BEST VALUE) */
    .plan-card.featured {
      background: linear-gradient(180deg, #ffffff 0%, #f4f8f5 100%);
      border: 2px solid var(--sage-600);
      box-shadow: 0 16px 40px rgba(61, 107, 89, 0.12);
      transform: translateY(-4px);
    }

    .plan-card.featured:hover {
      transform: translateY(-7px);
      box-shadow: 0 20px 46px rgba(61, 107, 89, 0.16);
    }

    .card-badge-wrap {
      position: absolute;
      top: -13px;
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
    }

    .badge-popular {
      background: var(--sage-600);
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      padding: 5px 15px;
      border-radius: 999px;
      letter-spacing: 0.04em;
      box-shadow: 0 4px 12px rgba(61, 107, 89, 0.25);
    }

    .badge-saver {
      background: var(--sand-bg);
      color: var(--sand-warm);
      border: 1px solid var(--sand-border);
      font-size: 11px;
      font-weight: 700;
      padding: 4px 14px;
      border-radius: 999px;
      letter-spacing: 0.04em;
    }

    .plan-header {
      margin-bottom: 18px;
    }

    .plan-category {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--sage-600);
      letter-spacing: 0.04em;
      margin-bottom: 4px;
    }

    .plan-title {
      font-family: "Lora", Georgia, serif;
      font-size: 22px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 6px;
    }

    .plan-summary {
      font-size: 13.5px;
      color: var(--text-secondary);
      line-height: 1.55;
      min-height: 42px;
    }

    /* PRICE BOX */
    .price-box {
      background: var(--bg-card-soft);
      border: 1px solid var(--border-soft);
      border-radius: 14px;
      padding: 15px 16px;
      margin-bottom: 20px;
    }

    .plan-card.featured .price-box {
      background: var(--sage-50);
      border-color: var(--border-sage);
    }

    .price-main {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }

    .price-currency {
      font-size: 15px;
      font-weight: 700;
      color: var(--sage-700);
    }

    .price-amount {
      font-size: 33px;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1;
      letter-spacing: -0.02em;
    }

    .price-period {
      font-size: 13px;
      color: var(--text-muted);
      font-weight: 500;
      margin-left: 4px;
    }

    .price-rate-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 9px;
      padding-top: 9px;
      border-top: 1px dashed var(--border-soft);
      font-size: 12px;
    }

    .daily-tag {
      color: var(--sage-700);
      font-weight: 600;
    }

    .contrast-tag {
      color: var(--sand-warm);
      font-weight: 600;
    }

    /* FEATURE LIST */
    .feature-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 11px;
      margin-bottom: 24px;
      flex-grow: 1;
    }

    .feature-item {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      font-size: 13px;
      color: var(--text-secondary);
      line-height: 1.5;
    }

    .check-icon {
      color: var(--sage-600);
      font-weight: 700;
      font-size: 14px;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .feature-item strong {
      color: var(--text-primary);
    }

    .feature-highlight {
      background: var(--sage-50);
      border: 1px solid var(--border-sage);
      border-radius: 10px;
      padding: 7px 10px;
      margin: -2px -4px;
    }

    /* CTA BUTTON */
    .btn-plan {
      display: block;
      width: 100%;
      text-align: center;
      text-decoration: none;
      padding: 14px 20px;
      border-radius: 12px;
      font-size: 14.5px;
      font-weight: 600;
      transition: all 0.2s ease;
      cursor: pointer;
    }

    .btn-plan.secondary {
      background: var(--sage-50);
      color: var(--sage-700);
      border: 1.5px solid var(--border-sage);
    }

    .btn-plan.secondary:hover {
      background: var(--sage-100);
      border-color: var(--sage-600);
      transform: translateY(-1px);
    }

    .btn-plan.primary {
      background: var(--sage-600);
      color: #ffffff;
      border: none;
      box-shadow: 0 6px 18px rgba(61, 107, 89, 0.24);
    }

    .btn-plan.primary:hover {
      background: var(--sage-700);
      box-shadow: 0 8px 22px rgba(47, 85, 70, 0.3);
      transform: translateY(-1px);
    }

    .plan-guarantee-note {
      font-size: 11.5px;
      color: var(--text-muted);
      text-align: center;
      margin-top: 11px;
    }

    /* COMPARISON TABLE */
    .comparison-section {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 22px;
      padding: 34px 28px;
      margin-bottom: 50px;
      box-shadow: var(--shadow-card);
    }

    .section-title {
      font-family: "Lora", Georgia, serif;
      font-size: 24px;
      font-weight: 600;
      color: var(--text-primary);
      text-align: center;
      margin-bottom: 8px;
    }

    .section-desc {
      text-align: center;
      font-size: 14px;
      color: var(--text-secondary);
      margin-bottom: 26px;
    }

    .comparison-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }

    .comparison-table th,
    .comparison-table td {
      padding: 13px 14px;
      text-align: left;
      border-bottom: 1px solid var(--border-soft);
    }

    .comparison-table th {
      font-weight: 700;
      color: var(--text-primary);
      font-size: 12.5px;
      letter-spacing: 0.03em;
      background: var(--bg-card-soft);
    }

    .comparison-table th.center,
    .comparison-table td.center {
      text-align: center;
    }

    .comparison-table td:first-child {
      color: var(--text-primary);
      font-weight: 500;
    }

    .comparison-table td {
      color: var(--text-secondary);
    }

    .comparison-table tr:hover td {
      background: var(--sage-50);
    }

    .table-badge-yes {
      color: var(--sage-600);
      font-weight: 700;
      font-size: 15px;
    }

    .table-badge-no {
      color: #c2cbc6;
      font-weight: 600;
    }

    /* FAQ ACCORDION */
    .faq-section {
      max-width: 780px;
      margin: 0 auto 50px;
    }

    .faq-card {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 14px;
      padding: 18px 22px;
      margin-bottom: 12px;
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
      line-height: 1.6;
    }

    /* DIRECT CONTACT HELP BOX */
    .help-box {
      background: var(--bg-oat);
      border: 1px solid var(--border-soft);
      border-radius: 22px;
      padding: 32px 26px;
      text-align: center;
      max-width: 700px;
      margin: 0 auto;
    }

    .help-title {
      font-family: "Lora", Georgia, serif;
      font-size: 20px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 8px;
    }

    .help-desc {
      font-size: 14px;
      color: var(--text-secondary);
      margin-bottom: 20px;
      max-width: 520px;
      margin-left: auto;
      margin-right: auto;
    }

    .btn-wa {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--sage-600);
      color: #ffffff;
      font-weight: 600;
      font-size: 14px;
      padding: 13px 24px;
      border-radius: 12px;
      text-decoration: none;
      transition: all 0.2s ease;
      box-shadow: 0 6px 18px rgba(61, 107, 89, 0.2);
    }

    .btn-wa:hover {
      background: var(--sage-700);
      transform: translateY(-1px);
    }

    /* FOOTER */
    footer {
      text-align: center;
      font-size: 12.5px;
      color: var(--text-muted);
      padding-top: 34px;
      border-top: 1px solid var(--border-soft);
      margin-top: 56px;
    }

    footer p {
      margin-bottom: 4px;
    }

    /* RESPONSIVE */
    @media (max-width: 900px) {
      .hero {
        padding: 24px 0 20px;
      }
      .pricing-grid {
        grid-template-columns: 1fr;
        max-width: 460px;
        margin-left: auto;
        margin-right: auto;
      }
      .plan-card.featured {
        transform: none;
      }
      .plan-card.featured:hover {
        transform: translateY(-3px);
      }
      .comparison-section {
        overflow-x: auto;
        padding: 24px 16px;
      }
      .comparison-table {
        min-width: 560px;
      }
      .nav-sub {
        display: none;
      }
    }
  </style>
</head>
<body>

  <!-- TOP NAVBAR -->
  <header class="nav-bar">
    <div class="container">
      <div class="nav-inner">
        <a href="/" class="nav-brand">
          <img src="/logo.png" alt="Aldi Wonk Aksan" class="nav-logo">
          <div>
            <div class="nav-title">Aldi Wonk Aksan</div>
            <span class="nav-sub">Emotional Recovery Coach</span>
          </div>
        </a>
        <a href="/belajar" class="nav-action">
          <span>Ruang Belajar LMS →</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container">

    <!-- HERO HEADER -->
    <section class="hero">
      <div class="kicker-badge">
        <span>🌿 Perpanjangan Pendampingan</span>
      </div>
      <h1>
        Jangan Biarkan Hati Kembali Kalut. <span>Lanjutkan Pendampingan Bunda.</span>
      </h1>
      <p class="hero-lead">
        Pilih durasi yang paling nyaman. Sisa hari aktif sebelumnya otomatis terakumulasi tanpa hangus.
      </p>

      <div class="trust-ribbon">
        <div class="trust-item">
          <span class="trust-icon">✓</span>
          <span>Sisa hari <strong>tidak hangus</strong></span>
        </div>
        <div class="trust-item">
          <span class="trust-icon">✓</span>
          <span>Aktif <strong>24 jam</strong> di WhatsApp</span>
        </div>
        <div class="trust-item">
          <span class="trust-icon">✓</span>
          <span>Nama <strong>netral</strong> di mutasi bank</span>
        </div>
      </div>
    </section>

    <!-- PRICING CARDS -->
    <section class="pricing-section">
      <div class="pricing-grid">

        <!-- PLAN 1: 7 HARI -->
        <div class="plan-card">
          <div class="plan-header">
            <div class="plan-category">Penstabilan Awal</div>
            <h2 class="plan-title">Paket 7 Hari</h2>
            <p class="plan-summary">Redakan sesak di dada dan hentikan overthinking selama seminggu penuh.</p>
          </div>

          <div class="price-box">
            <div class="price-main">
              <span class="price-currency">Rp</span>
              <span class="price-amount">35.000</span>
              <span class="price-period">/ 7 Hari</span>
            </div>
            <div class="price-rate-strip">
              <span class="daily-tag">Sekitar Rp 5.000/hari</span>
              <span style="color: var(--text-muted);">1x bayar</span>
            </div>
          </div>

          <ul class="feature-list">
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Teman Siaga AI 24 jam di WhatsApp</strong> (7 hari penuh)</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Video <strong>"Teknik 30 Menit Melepaskan Luka Batin"</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Audio <strong>"Penenang Jam 2 Pagi"</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Panduan mengurai akar luka batin tahap 1</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Curhat privat tanpa batasan jam</span>
            </li>
          </ul>

          <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-7-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_7_hari', 35000)" target="_blank" rel="noopener noreferrer">
            Pilih Paket 7 Hari →
          </a>
          <div class="plan-guarantee-note">🔒 Garansi 7 hari uang kembali</div>
        </div>

        <!-- PLAN 2: 14 HARI -->
        <div class="plan-card">
          <div class="card-badge-wrap">
            <span class="badge-saver">Terfavorit</span>
          </div>

          <div class="plan-header">
            <div class="plan-category">Penguatan Batin</div>
            <h2 class="plan-title">Paket 14 Hari</h2>
            <p class="plan-summary">Dua minggu menjaga ketenangan agar emosi tidak mudah goyah lagi.</p>
          </div>

          <div class="price-box">
            <div class="price-main">
              <span class="price-currency">Rp</span>
              <span class="price-amount">59.000</span>
              <span class="price-period">/ 14 Hari</span>
            </div>
            <div class="price-rate-strip">
              <span class="daily-tag">Sekitar Rp 4.200/hari</span>
              <span class="contrast-tag">Cuma +Rp 24rb dari 7 Hari</span>
            </div>
          </div>

          <ul class="feature-list">
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Semua fasilitas Paket 7 Hari</strong></span>
            </li>
            <li class="feature-item feature-highlight">
              <span class="check-icon">✓</span>
              <span><strong>Teman Siaga AI 24 jam di WhatsApp (14 hari penuh)</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Mengurai siklus luka &amp; overthinking mendalam</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Panduan menetapkan batas emosional yang sehat</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Durasi 2x lipat lebih tenang tanpa putus di tengah jalan</span>
            </li>
          </ul>

          <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_14_hari', 59000)" target="_blank" rel="noopener noreferrer">
            Pilih Paket 14 Hari →
          </a>
          <div class="plan-guarantee-note">🌿 Ideal untuk menjaga konsistensi tenang</div>
        </div>

        <!-- PLAN 3: 30 HARI (FEATURED - BEST VALUE) -->
        <div class="plan-card featured">
          <div class="card-badge-wrap">
            <span class="badge-popular">Paling Hemat</span>
          </div>

          <div class="plan-header">
            <div class="plan-category">Pendampingan Penuh</div>
            <h2 class="plan-title">Paket 30 Hari</h2>
            <p class="plan-summary">Satu bulan penuh didampingi agar hati pulih lebih dalam dan stabil.</p>
          </div>

          <div class="price-box">
            <div class="price-main">
              <span class="price-currency">Rp</span>
              <span class="price-amount">99.000</span>
              <span class="price-period">/ 30 Hari</span>
            </div>
            <div class="price-rate-strip">
              <span class="daily-tag">Sekitar Rp 3.300/hari</span>
              <span class="contrast-tag">Selisih Rp 40rb dari 14 Hari</span>
            </div>
          </div>

          <ul class="feature-list">
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Semua fasilitas Paket 14 Hari</strong></span>
            </li>
            <li class="feature-item feature-highlight">
              <span class="check-icon">✓</span>
              <span><strong>Teman Siaga AI 24 jam di WhatsApp (1 bulan penuh)</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Penguraian akar luka batin lebih menyeluruh</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Jalur Pesan Prioritas</strong> untuk respon asisten &amp; tim pendamping</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Bonus: <strong>Buku Saku Sikap &amp; Kejujuran Pasangan</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Biaya harian paling ringan</span>
            </li>
          </ul>

          <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin" class="btn-plan primary" onclick="trackCheckout('paket_30_hari', 99000)" target="_blank" rel="noopener noreferrer">
            Pilih Paket 30 Hari →
          </a>
          <div class="plan-guarantee-note">🛡️ Pilihan paling nyaman untuk jangka panjang</div>
        </div>

      </div>
    </section>

    <!-- DETAILED COMPARISON TABLE -->
    <section class="comparison-section">
      <h3 class="section-title">Perbandingan Paket</h3>
      <p class="section-desc">Lihat perbedaan singkat tiap durasi agar Bunda mudah memilih.</p>

      <table class="comparison-table">
        <thead>
          <tr>
            <th>Fasilitas Layanan</th>
            <th class="center">7 Hari</th>
            <th class="center">14 Hari</th>
            <th class="center" style="color: var(--sage-700);">30 Hari</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Teman Siaga AI 24 Jam di WhatsApp</td>
            <td class="center">7 Hari</td>
            <td class="center">14 Hari</td>
            <td class="center"><strong>30 Hari</strong></td>
          </tr>
          <tr>
            <td>Video Teknik 30 Menit Melepas Luka Batin</td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Audio Penenang Tidur Jam 2 Pagi</td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Penguraian Akar Luka Terpandu</td>
            <td class="center">Tahap 1</td>
            <td class="center">Mendalam</td>
            <td class="center"><strong>Menyeluruh</strong></td>
          </tr>
          <tr>
            <td>Buku Saku Sikap Menghadapi Pasangan</td>
            <td class="center"><span class="table-badge-no">—</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Panduan Membaca Kejujuran Pasangan</td>
            <td class="center"><span class="table-badge-no">—</span></td>
            <td class="center"><span class="table-badge-no">—</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Prioritas Respon</td>
            <td class="center">Standar</td>
            <td class="center">Cepat</td>
            <td class="center"><strong style="color: var(--sage-700);">Prioritas Utama</strong></td>
          </tr>
          <tr>
            <td>Biaya</td>
            <td class="center">Rp 35.000</td>
            <td class="center">Rp 59.000</td>
            <td class="center"><strong style="color: var(--text-primary); font-size: 15px;">Rp 99.000</strong></td>
          </tr>
          <tr>
            <td>Setara Harian</td>
            <td class="center">Rp 5.000/hari</td>
            <td class="center">Rp 4.200/hari</td>
            <td class="center"><strong style="color: var(--sage-700);">Rp 3.300/hari</strong></td>
          </tr>
          <tr>
            <td></td>
            <td class="center">
              <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-7-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_7_hari', 35000)" style="padding: 8px 14px; font-size: 12.5px;" target="_blank" rel="noopener noreferrer">Pilih 7 Hari</a>
            </td>
            <td class="center">
              <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_14_hari', 59000)" style="padding: 8px 14px; font-size: 12.5px;" target="_blank" rel="noopener noreferrer">Pilih 14 Hari</a>
            </td>
            <td class="center">
              <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin" class="btn-plan primary" onclick="trackCheckout('paket_30_hari', 99000)" style="padding: 8px 14px; font-size: 12.5px;" target="_blank" rel="noopener noreferrer">Pilih 30 Hari</a>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- FAQ KHUSUS PERPANJANGAN -->
    <section class="faq-section">
      <h3 class="section-title">Yang Sering Ditanyakan</h3>
      <p class="section-desc">Hal penting seputar perpanjangan dan privasi akun Bunda.</p>

      <div class="faq-card">
        <div class="faq-q">Apakah sisa hari aktif sebelumnya hangus jika perpanjang sekarang?</div>
        <div class="faq-a">Tidak. Masa aktif baru langsung ditambahkan ke sisa hari yang ada (akumulatif), jadi tidak ada hari yang terbuang.</div>
      </div>

      <div class="faq-card">
        <div class="faq-q">Apakah riwayat chat WhatsApp saya tetap tersimpan?</div>
        <div class="faq-a">Ya. Cukup gunakan nomor WhatsApp yang sama saat pembayaran, riwayat dan akses pendampingan langsung tersambung otomatis.</div>
      </div>

      <div class="faq-card">
        <div class="faq-q">Kapan paket aktif setelah pembayaran?</div>
        <div class="faq-a">Langsung aktif seketika setelah pembayaran terverifikasi, tanpa perlu konfirmasi manual.</div>
      </div>

      <div class="faq-card">
        <div class="faq-q">Apakah mutasi rekening/e-wallet aman dan netral?</div>
        <div class="faq-a">Ya, 100% netral. Mutasi hanya menampilkan nama gerbang pembayaran Mayar tanpa menyebut masalah pribadi Bunda.</div>
      </div>
    </section>

    <!-- DIRECT CONTACT HELP -->
    <section class="help-box">
      <h3 class="help-title">Masih Bingung Pilih Durasi yang Pas?</h3>
      <p class="help-desc">Ceritakan sedikit kondisi Bunda sekarang, biar kami bantu pilihkan durasi yang paling nyaman.</p>
      <a href="https://wa.me/6287858087062?text=Halo%20Coach%20Aldi%2C%20saya%20ingin%20tanya%20mengenai%20pilihan%20paket%20perpanjangan%20pendampingan." class="btn-wa" target="_blank" rel="noopener noreferrer">
        <span>💬</span>
        <span>Tanya Singkat via WhatsApp</span>
      </a>
    </section>

    <!-- FOOTER -->
    <footer>
      <p><strong>Aldi Wonk Aksan (CHt, CI, C.LC)</strong> — Mindset &amp; Emotional Recovery Coach</p>
      <p>Ruang Pendampingan Batin &amp; Pemulihan Hati</p>
      <p style="margin-top: 10px; opacity: 0.7;">© 2026 Aldi Wonk Aksan. Seluruh hak cipta dilindungi.</p>
    </footer>

  </main>

</body>
</html>
`;

export const DEFAULT_MEMBERSHIP_PLANS_PAGE: LandingPage = {
  id: "e9a667b2-65f5-46aa-b2b7-a8fa2e0d37e2",
  title: "Rencana Layanan & Membership — Aldi Wonk Aksan",
  slug: "membership",
  prompt: "Halaman planning tentang pilihan rencana layanan pendampingan pemulihan batin 7 hari, 14 hari, dan 30 hari (Membership Tiers)",
  meta_description: "Pilih rencana durasi pendampingan pemulihan luka batin bersama Coach Aldi Wonk Aksan (Paket 7 Hari, 14 Hari, dan 30 Hari).",
  is_published: true,
  created_at: "2026-10-29T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_MEMBERSHIP_PLANS_HTML,
};
