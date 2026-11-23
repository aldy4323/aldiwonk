import type { LandingPage } from "./landing-page-service";

export const DEFAULT_MEMBERSHIP_PLANS_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rencana Layanan & Membership — Aldi Wonk Aksan</title>
  <meta name="description" content="Pilih paket durasi pendampingan pemulihan luka batin dan teman siaga 24 jam WhatsApp bersama Coach Aldi Wonk Aksan (7 Hari, 14 Hari, atau 30 Hari).">
  
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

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
      --navy-950: #060a19;
      --navy-900: #0a1128;
      --navy-800: #0f1938;
      --navy-card: #0e1836;
      --navy-card-hover: #142147;
      --navy-border: rgba(212, 175, 55, 0.22);
      --navy-border-subtle: rgba(255, 255, 255, 0.08);
      
      --gold-500: #d4af37;
      --gold-400: #e6c86e;
      --gold-light: #f7e8b8;
      --gold-glow: rgba(212, 175, 55, 0.22);
      
      --ivory: #faf8f2;
      --ivory-muted: #cbcfdc;
      --ivory-dim: #8e95b0;
      
      --rose: #f43f5e;
      --emerald: #10b981;
      --emerald-bg: rgba(16, 185, 129, 0.12);
    }

    body {
      font-family: "Plus Jakarta Sans", sans-serif;
      background-color: var(--navy-950);
      color: var(--ivory);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      background-image: 
        radial-gradient(circle at 15% 10%, rgba(212, 175, 55, 0.06) 0%, transparent 45%),
        radial-gradient(circle at 85% 30%, rgba(16, 185, 129, 0.04) 0%, transparent 50%),
        radial-gradient(circle at 50% 80%, rgba(212, 175, 55, 0.04) 0%, transparent 60%);
      padding-bottom: 60px;
    }

    .container {
      width: 100%;
      max-width: 1080px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* TOP NAVBAR */
    .nav-bar {
      border-bottom: 1px solid var(--navy-border-subtle);
      background: rgba(6, 10, 25, 0.85);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 0;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: #fff;
    }

    .nav-logo {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      object-fit: cover;
      border: 1.5px solid var(--gold-500);
    }

    .nav-title {
      font-family: "Cinzel", Georgia, serif;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #fff;
    }

    .nav-sub {
      font-size: 11px;
      color: var(--gold-light);
      display: block;
      letter-spacing: 0.04em;
    }

    .nav-action {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ivory-muted);
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--navy-border-subtle);
      transition: all 0.2s ease;
    }

    .nav-action:hover {
      background: rgba(212, 175, 55, 0.12);
      border-color: var(--gold-500);
      color: var(--gold-light);
    }

    /* HERO SECTION */
    .hero {
      text-align: center;
      padding: 56px 0 36px;
    }

    .kicker-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 700;
      color: var(--gold-light);
      background: rgba(212, 175, 55, 0.1);
      border: 1px solid rgba(212, 175, 55, 0.35);
      padding: 6px 16px;
      border-radius: 30px;
      margin-bottom: 20px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    h1 {
      font-family: "Cinzel", Georgia, serif;
      font-size: clamp(26px, 4.5vw, 40px);
      line-height: 1.28;
      color: #fff;
      margin-bottom: 16px;
      max-width: 820px;
      margin-left: auto;
      margin-right: auto;
    }

    h1 span {
      background: linear-gradient(135deg, #fff4d6 0%, #d4af37 60%, #b89124 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: inline;
    }

    .hero-lead {
      font-size: 16px;
      color: var(--ivory-muted);
      max-width: 680px;
      margin: 0 auto 28px;
      line-height: 1.65;
    }

    .trust-ribbon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 12.5px;
      color: var(--ivory-dim);
    }

    .trust-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .trust-item strong {
      color: var(--ivory);
      font-weight: 600;
    }

    .trust-icon {
      color: #5cf095;
    }

    /* PRICING GRID */
    .pricing-section {
      margin: 20px 0 60px;
    }

    .pricing-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      align-items: stretch;
    }

    /* CARD DESIGN */
    .plan-card {
      background: var(--navy-card);
      border: 1px solid var(--navy-border-subtle);
      border-radius: 22px;
      padding: 32px 26px 28px;
      display: flex;
      flex-direction: column;
      position: relative;
      transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
    }

    .plan-card:hover {
      transform: translateY(-4px);
      border-color: rgba(212, 175, 55, 0.4);
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
    }

    /* HIGHLIGHTED CARD (30 HARI - BEST VALUE) */
    .plan-card.featured {
      background: linear-gradient(180deg, #131f47 0%, #0d1633 100%);
      border: 2px solid var(--gold-500);
      box-shadow: 0 20px 50px rgba(212, 175, 55, 0.16), 0 10px 30px rgba(0, 0, 0, 0.6);
      transform: translateY(-6px);
    }

    .plan-card.featured:hover {
      transform: translateY(-9px);
      box-shadow: 0 24px 60px rgba(212, 175, 55, 0.25), 0 12px 36px rgba(0, 0, 0, 0.7);
    }

    .card-badge-wrap {
      position: absolute;
      top: -13px;
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
    }

    .badge-popular {
      background: linear-gradient(135deg, #fff2d1 0%, #d4af37 100%);
      color: #060a19;
      font-size: 11px;
      font-weight: 800;
      padding: 5px 14px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      box-shadow: 0 4px 14px rgba(212, 175, 55, 0.4);
    }

    .badge-saver {
      background: linear-gradient(135deg, #f43f5e 0%, #e11d48 100%);
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      padding: 5px 14px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      box-shadow: 0 4px 14px rgba(244, 63, 94, 0.35);
    }

    .plan-header {
      margin-bottom: 20px;
    }

    .plan-category {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--gold-400);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 6px;
    }

    .plan-title {
      font-family: "Cinzel", Georgia, serif;
      font-size: 21px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 6px;
    }

    .plan-summary {
      font-size: 13px;
      color: var(--ivory-dim);
      line-height: 1.5;
      min-height: 40px;
    }

    /* PRICE BOX */
    .price-box {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--navy-border-subtle);
      border-radius: 14px;
      padding: 14px 16px;
      margin-bottom: 22px;
    }

    .plan-card.featured .price-box {
      background: rgba(212, 175, 55, 0.08);
      border-color: rgba(212, 175, 55, 0.3);
    }

    .price-main {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }

    .price-currency {
      font-size: 16px;
      font-weight: 700;
      color: var(--gold-light);
    }

    .price-amount {
      font-size: 34px;
      font-weight: 800;
      color: #fff;
      line-height: 1;
      letter-spacing: -0.02em;
    }

    .price-period {
      font-size: 13px;
      color: var(--ivory-dim);
      font-weight: 500;
      margin-left: 4px;
    }

    .price-rate-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed rgba(255, 255, 255, 0.08);
      font-size: 11.5px;
    }

    .daily-tag {
      color: #5cf095;
      font-weight: 700;
    }

    .contrast-tag {
      color: var(--gold-light);
      font-weight: 600;
    }

    /* FEATURE LIST */
    .feature-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 28px;
      flex-grow: 1;
    }

    .feature-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13px;
      color: var(--ivory-muted);
      line-height: 1.48;
    }

    .check-icon {
      color: #5cf095;
      font-weight: 800;
      font-size: 14px;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .feature-item strong {
      color: #fff;
    }

    .feature-highlight {
      background: rgba(212, 175, 55, 0.08);
      border: 1px solid rgba(212, 175, 55, 0.2);
      border-radius: 8px;
      padding: 6px 8px;
      margin: -2px -4px;
    }

    /* CTA BUTTON */
    .btn-plan {
      display: block;
      width: 100%;
      text-align: center;
      text-decoration: none;
      padding: 14px 20px;
      border-radius: 30px;
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      transition: all 0.2s ease;
      cursor: pointer;
    }

    .btn-plan.secondary {
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
      border: 1.5px solid var(--navy-border);
    }

    .btn-plan.secondary:hover {
      background: rgba(212, 175, 55, 0.15);
      border-color: var(--gold-500);
      color: var(--gold-light);
      transform: translateY(-2px);
    }

    .btn-plan.primary {
      background: linear-gradient(135deg, #f7e8b8 0%, #d4af37 100%);
      color: #060a19;
      border: none;
      box-shadow: 0 6px 20px rgba(212, 175, 55, 0.35);
    }

    .btn-plan.primary:hover {
      background: linear-gradient(135deg, #fff2cb 0%, #deb844 100%);
      box-shadow: 0 10px 28px rgba(212, 175, 55, 0.5);
      transform: translateY(-2px);
    }

    .plan-guarantee-note {
      font-size: 11px;
      color: var(--ivory-dim);
      text-align: center;
      margin-top: 12px;
    }

    /* COMPARISON TABLE */
    .comparison-section {
      background: var(--navy-card);
      border: 1px solid var(--navy-border-subtle);
      border-radius: 20px;
      padding: 36px 30px;
      margin-bottom: 50px;
    }

    .section-title {
      font-family: "Cinzel", Georgia, serif;
      font-size: 22px;
      color: #fff;
      text-align: center;
      margin-bottom: 8px;
    }

    .section-desc {
      text-align: center;
      font-size: 13.5px;
      color: var(--ivory-dim);
      margin-bottom: 26px;
    }

    .comparison-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }

    .comparison-table th,
    .comparison-table td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .comparison-table th {
      font-weight: 700;
      color: var(--gold-light);
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .comparison-table th.center,
    .comparison-table td.center {
      text-align: center;
    }

    .comparison-table td:first-child {
      color: var(--ivory);
      font-weight: 500;
    }

    .comparison-table tr:hover td {
      background: rgba(255, 255, 255, 0.02);
    }

    .table-badge-yes {
      color: #5cf095;
      font-weight: bold;
      font-size: 16px;
    }

    .table-badge-no {
      color: rgba(255, 255, 255, 0.2);
      font-weight: bold;
    }

    /* FAQ ACCORDION */
    .faq-section {
      max-width: 820px;
      margin: 0 auto 50px;
    }

    .faq-card {
      background: var(--navy-card);
      border: 1px solid var(--navy-border-subtle);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 14px;
    }

    .faq-q {
      font-size: 15px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .faq-a {
      font-size: 13.5px;
      color: var(--ivory-muted);
      line-height: 1.6;
    }

    /* DIRECT CONTACT HELP BOX */
    .help-box {
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.08) 0%, rgba(15, 25, 56, 0.8) 100%);
      border: 1px solid var(--navy-border);
      border-radius: 20px;
      padding: 30px;
      text-align: center;
      max-width: 720px;
      margin: 0 auto;
    }

    .help-title {
      font-size: 18px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 8px;
    }

    .help-desc {
      font-size: 13.5px;
      color: var(--ivory-muted);
      margin-bottom: 20px;
    }

    .btn-wa {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #25d366;
      color: #060a19;
      font-weight: 700;
      font-size: 14px;
      padding: 12px 24px;
      border-radius: 30px;
      text-decoration: none;
      transition: all 0.2s ease;
    }

    .btn-wa:hover {
      background: #20ba5a;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(37, 211, 102, 0.35);
    }

    /* FOOTER */
    footer {
      text-align: center;
      font-size: 12px;
      color: var(--ivory-dim);
      padding-top: 40px;
      border-top: 1px solid var(--navy-border-subtle);
      margin-top: 60px;
    }

    footer p {
      margin-bottom: 4px;
    }

    /* RESPONSIVE */
    @media (max-width: 900px) {
      .pricing-grid {
        grid-template-columns: 1fr;
        max-width: 480px;
        margin-left: auto;
        margin-right: auto;
      }
      .plan-card.featured {
        transform: none;
      }
      .plan-card.featured:hover {
        transform: translateY(-4px);
      }
      .comparison-section {
        overflow-x: auto;
        padding: 24px 16px;
      }
      .comparison-table {
        min-width: 580px;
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
            <span class="nav-sub">Trauma Recovery Specialist</span>
          </div>
        </a>
        <a href="/belajar" class="nav-action">
          <span>Masuk Ruang Belajar LMS →</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container">

    <!-- HERO HEADER -->
    <section class="hero">
      <div class="kicker-badge">
        <span>✨</span>
        <span>Rencana Layanan & Perpanjangan Pendampingan</span>
      </div>
      <h1>
        Lanjutkan Perjalanan Menuju <span>Ketenangan Batin yang Seutuhnya</span>
      </h1>
      <p class="hero-lead">
        Pilih rencana durasi pendampingan yang tepat untuk mengunci kestabilan emosi Anda. Masa aktif akan langsung ditambahkan secara akumulatif ke akun Anda.
      </p>

      <div class="trust-ribbon">
        <div class="trust-item">
          <span class="trust-icon">✓</span>
          <span>Perpanjangan <strong>Akumulatif</strong> (Sisa hari tidak hangus)</span>
        </div>
        <div class="trust-item">
          <span class="trust-icon">✓</span>
          <span>Akses <strong>Instan 24 Jam</strong> ke WhatsApp</span>
        </div>
        <div class="trust-item">
          <span class="trust-icon">✓</span>
          <span>Privasi <strong>100% Aman & Netral</strong> di Mutasi</span>
        </div>
      </div>
    </section>

    <!-- PRICING CARDS -->
    <section class="pricing-section">
      <div class="pricing-grid">

        <!-- PLAN 1: 7 HARI -->
        <div class="plan-card">
          <div class="plan-header">
            <div class="plan-category">Fase Darurat & Penstabilan</div>
            <h2 class="plan-title">Paket 7 Hari</h2>
            <p class="plan-summary">Pertolongan intensif untuk meredakan sesak di dada dan menghentikan overthinking.</p>
          </div>

          <div class="price-box">
            <div class="price-main">
              <span class="price-currency">Rp</span>
              <span class="price-amount">35.000</span>
              <span class="price-period">/ 7 Hari</span>
            </div>
            <div class="price-rate-strip">
              <span class="daily-tag">⚡ Sekitar Rp 5.000 per hari</span>
              <span style="color: var(--ivory-dim);">1x bayar</span>
            </div>
          </div>

          <ul class="feature-list">
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Asisten AI aktif 24 jam di WhatsApp</strong> selama 7 Hari Penuh</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Akses Video <strong>"Teknik 30 Menit Melepaskan Luka Batin"</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Audio Pemrograman Pikiran <strong>"Penenang Jam 2 Pagi"</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Pendampingan Mengurai Akar Luka Batin Tahap 1</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Akses privat tanpa batasan jam curhat</span>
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
            <span class="badge-saver">FAVORIT</span>
          </div>

          <div class="plan-header">
            <div class="plan-category">Fase Penguatan Mental</div>
            <h2 class="plan-title">Paket 14 Hari</h2>
            <p class="plan-summary">Dua minggu pendampingan untuk mengunci ketenangan agar emosi tidak mudah drop kembali.</p>
          </div>

          <div class="price-box">
            <div class="price-main">
              <span class="price-currency">Rp</span>
              <span class="price-amount">59.000</span>
              <span class="price-period">/ 14 Hari</span>
            </div>
            <div class="price-rate-strip">
              <span class="daily-tag">⚡ Sekitar Rp 4.200 per hari</span>
              <span class="contrast-tag">Cuma +Rp 24rb dari 7 Hari</span>
            </div>
          </div>

          <ul class="feature-list">
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Semua fasilitas di Paket 7 Hari</strong></span>
            </li>
            <li class="feature-item feature-highlight">
              <span class="check-icon">✓</span>
              <span><strong>Asisten AI aktif 24 jam di WhatsApp (14 Hari Penuh)</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Pendampingan Mengurai Siklus Trauma Mendalam</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Panduan Menetapkan Batasan Diri yang Tegas</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Durasi 2x lipat lebih tenang tanpa khawatir masa aktif habis</span>
            </li>
          </ul>

          <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_14_hari', 59000)" target="_blank" rel="noopener noreferrer">
            Pilih Paket 14 Hari →
          </a>
          <div class="plan-guarantee-note">✨ Opsi ideal untuk konsistensi pemulihan</div>
        </div>

        <!-- PLAN 3: 30 HARI (FEATURED - BEST VALUE) -->
        <div class="plan-card featured">
          <div class="card-badge-wrap">
            <span class="badge-popular">BEST VALUE</span>
          </div>

          <div class="plan-header">
            <div class="plan-category">Pendampingan Lebih Panjang</div>
            <h2 class="plan-title">Paket 30 Hari</h2>
            <p class="plan-summary">Satu bulan penuh didampingi intensif untuk mencabut luka trauma hingga ke akarnya.</p>
          </div>

          <div class="price-box">
            <div class="price-main">
              <span class="price-currency">Rp</span>
              <span class="price-amount">99.000</span>
              <span class="price-period">/ 30 Hari</span>
            </div>
            <div class="price-rate-strip">
              <span class="daily-tag">⚡ Sekitar Rp 3.300 per hari</span>
              <span class="contrast-tag">Selisih Cuma Rp 40rb dari 14 Hari</span>
            </div>
          </div>

          <ul class="feature-list">
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Semua fasilitas di Paket 14 Hari</strong></span>
            </li>
            <li class="feature-item feature-highlight">
              <span class="check-icon">✓</span>
              <span><strong>Asisten AI aktif 24 jam di WhatsApp (30 Hari / 1 Bulan)</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Pendampingan Mengurai Akar Luka Batin Lebih Panjang</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span><strong>Jalur Pesan Prioritas</strong> untuk respon asisten AI dan pengecekan tim pendamping</span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Bonus: <strong>Buku Saku Sikap & Panduan Kejujuran Pasangan</strong></span>
            </li>
            <li class="feature-item">
              <span class="check-icon">✓</span>
              <span>Paling hemat untuk pendampingan lebih panjang</span>
            </li>
          </ul>

          <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin" class="btn-plan primary" onclick="trackCheckout('paket_30_hari', 99000)" target="_blank" rel="noopener noreferrer">
            Pilih Paket 30 Hari (Best Value) →
          </a>
          <div class="plan-guarantee-note">🛡️ Investasi terbaik untuk pendampingan lebih panjang</div>
        </div>

      </div>
    </section>

    <!-- DETAILED COMPARISON TABLE -->
    <section class="comparison-section">
      <h3 class="section-title">Perbandingan Fitur Layanan</h3>
      <p class="section-desc">Pahami perbedaan setiap rencana layanan untuk menentukan durasi yang paling tepat bagi Anda.</p>

      <table class="comparison-table">
        <thead>
          <tr>
            <th>Fasilitas Layanan</th>
            <th class="center">Paket 7 Hari</th>
            <th class="center">Paket 14 Hari</th>
            <th class="center" style="color: var(--gold-400);">Paket 30 Hari</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Durasi Asisten AI Aktif 24 Jam di WhatsApp</td>
            <td class="center">7 Hari</td>
            <td class="center">14 Hari</td>
            <td class="center"><strong>30 Hari (1 Bulan)</strong></td>
          </tr>
          <tr>
            <td>Akses LMS Video Teknik 30 Menit Melepas Luka Batin</td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Audio Pemrograman Pikiran Penenang Tidur Jam 2 Pagi</td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Penguraian Akar Luka Batin Terpandu di Chat</td>
            <td class="center">Tahap 1</td>
            <td class="center">Mendalam</td>
            <td class="center"><strong>Lebih Panjang & Menyeluruh</strong></td>
          </tr>
          <tr>
            <td>Buku Saku Sikap Menghadapi Pasangan</td>
            <td class="center"><span class="table-badge-no">—</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Panduan Membaca Kejujuran Sikap Suami</td>
            <td class="center"><span class="table-badge-no">—</span></td>
            <td class="center"><span class="table-badge-no">—</span></td>
            <td class="center"><span class="table-badge-yes">✓</span></td>
          </tr>
          <tr>
            <td>Prioritas Respon Japri Nomor Khusus</td>
            <td class="center">Standar</td>
            <td class="center">Cepat</td>
            <td class="center"><strong style="color: var(--gold-400);">Prioritas Utama</strong></td>
          </tr>
          <tr>
            <td>Investasi</td>
            <td class="center">Rp 35.000</td>
            <td class="center">Rp 59.000</td>
            <td class="center"><strong style="color: #fff; font-size: 15px;">Rp 99.000</strong></td>
          </tr>
          <tr>
            <td>Biaya Harian Setara</td>
            <td class="center">Sekitar Rp 5.000/hari</td>
            <td class="center">Sekitar Rp 4.200/hari</td>
            <td class="center"><strong style="color: #5cf095;">Sekitar Rp 3.300/hari</strong></td>
          </tr>
          <tr>
            <td></td>
            <td class="center">
              <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-7-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_7_hari', 35000)" style="padding: 8px 14px; font-size: 12px;" target="_blank" rel="noopener noreferrer">Pilih 7 Hari</a>
            </td>
            <td class="center">
              <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin" class="btn-plan secondary" onclick="trackCheckout('paket_14_hari', 59000)" style="padding: 8px 14px; font-size: 12px;" target="_blank" rel="noopener noreferrer">Pilih 14 Hari</a>
            </td>
            <td class="center">
              <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin" class="btn-plan primary" onclick="trackCheckout('paket_30_hari', 99000)" style="padding: 8px 14px; font-size: 12px;" target="_blank" rel="noopener noreferrer">Pilih 30 Hari</a>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- FAQ KHUSUS PERPANJANGAN -->
    <section class="faq-section">
      <h3 class="section-title">Pertanyaan Seputar Perpanjangan</h3>
      <p class="section-desc">Informasi penting mengenai sistem perpanjangan dan aktivasi paket.</p>

      <div class="faq-card">
        <div class="faq-q"><span>❓</span> Jika saya perpanjang sekarang sementara masa aktif masih tersisa, apakah sisa hari saya hangus?</div>
        <div class="faq-a">Tidak. Sistem kami menghitung masa aktif secara akumulatif. Durasi paket baru akan otomatis ditambahkan ke tanggal kedaluwarsa Anda saat ini. Tidak ada satu hari pun yang terbuang.</div>
      </div>

      <div class="faq-card">
        <div class="faq-q"><span>❓</span> Apakah riwayat chat dan nomor WhatsApp saya sebelumnya tetap tersimpan?</div>
        <div class="faq-a">Ya. Selama Anda memasukkan nomor WhatsApp yang sama pada saat pembayaran di Mayar, riwayat dan akses bot konsultasi Anda akan langsung tersambung kembali secara otomatis.</div>
      </div>

      <div class="faq-card">
        <div class="faq-q"><span>❓</span> Kapan masa perpanjangan mulai aktif setelah saya membayar?</div>
        <div class="faq-a">Detik itu juga. Webhook Mayar kami terhubung secara real-time ke sistem, sehingga akun Anda langsung aktif seketika setelah pembayaran terverifikasi tanpa perlu konfirmasi manual.</div>
      </div>

      <div class="faq-card">
        <div class="faq-q"><span>❓</span> Apakah transaksi ini akan muncul dengan nama netral di mutasi rekening bank?</div>
        <div class="faq-a">Ya, 100% privat dan aman. Mutasi rekening atau e-wallet hanya menampilkan nama gerbang pembayaran Mayar resmi secara netral tanpa menyebutkan nama masalah pribadi atau luka perselingkuhan.</div>
      </div>
    </section>

    <!-- DIRECT CONTACT HELP -->
    <section class="help-box">
      <h3 class="help-title">Masih Ragu Menentukan Paket yang Tepat?</h3>
      <p class="help-desc">Jika Anda membutuhkan rekomendasi khusus mengenai durasi yang paling tepat untuk kondisi Anda saat ini, silakan konsultasikan langsung dengan Coach Aldi via WhatsApp.</p>
      <a href="https://wa.me/6287858087062?text=Halo%20Coach%20Aldi%2C%20saya%20ingin%20tanya%20mengenai%20pilihan%20paket%20perpanjangan%20pendampingan." class="btn-wa" target="_blank" rel="noopener noreferrer">
        <span>💬</span>
        <span>Konsultasi Singkat via WhatsApp</span>
      </a>
    </section>

    <!-- FOOTER -->
    <footer>
      <p><strong>Aldi Wonk Aksan (CHt, CI, C.LC)</strong> — Mindset & Emotional Recovery Coach</p>
      <p>Pusat Pendampingan Batin & Pemulihan Hati Khusus Wanita</p>
      <p style="margin-top: 10px; opacity: 0.6;">© 2026 Aldi Wonk Aksan. Seluruh hak cipta dilindungi undang-undang.</p>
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
