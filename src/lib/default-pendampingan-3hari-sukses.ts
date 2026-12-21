import type { LandingPage } from "./landing-page-service";

export const DEFAULT_PENDAMPINGAN_3HARI_SUKSES_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pendaftaran Berhasil — Program Pendampingan Batin 3 Hari Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Pendaftaran Anda berhasil. Buka WhatsApp sekarang untuk menghubungkan nomor Anda dengan Teman Siaga 24 Jam dan memulai panduan Hari ke-1.">
  <meta name="robots" content="noindex, nofollow">

  <!-- Google Fonts Asynchronous Load -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" media="print" onload="this.media='all'">
  <noscript>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  </noscript>

  <!-- Meta Pixel Deferred Execution -->
  <script>
  if (!window.fbq) {
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  }

  if (typeof window !== 'undefined' && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
    fbq('set', 'autoConfig', false, '933226294972662');
    fbq('init', '933226294972662');
    fbq('track', 'PageView');
    fbq('track', 'CompleteRegistration');
    fbq('track', 'Lead');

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
      --navy-card: #0e1736;
      --navy-card-hover: #142047;
      --navy-border: rgba(212, 175, 55, 0.25);
      
      --gold-500: #d4af37;
      --gold-400: #e6c86e;
      --gold-light: #f7e8b8;
      
      --ivory: #faf8f2;
      --ivory-muted: #cbd2e1;
      --ivory-dim: #949cb5;
      
      --emerald: #10b981;
      --emerald-dark: #059669;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: var(--navy-950);
      color: var(--ivory);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background-image: 
        radial-gradient(circle at 50% 10%, rgba(16, 185, 129, 0.08) 0%, transparent 55%),
        radial-gradient(circle at 15% 85%, rgba(212, 175, 55, 0.05) 0%, transparent 60%);
    }

    .container {
      width: 100%;
      max-width: 680px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* HEADER */
    .header {
      padding: 24px 0 16px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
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
    }

    /* MAIN CONTENT */
    .success-main {
      padding: 35px 0 50px;
      text-align: center;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(16, 185, 129, 0.16);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: 999px;
      padding: 6px 16px;
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.03em;
      margin-bottom: 18px;
    }
    .status-badge .check-circle {
      width: 18px;
      height: 18px;
      background: #10b981;
      color: #050814;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 900;
    }

    .page-title {
      font-family: 'Cinzel', serif;
      font-size: 30px;
      line-height: 1.3;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 12px;
    }
    .page-title span {
      background: linear-gradient(135deg, var(--gold-light) 0%, var(--gold-400) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .page-lead {
      font-size: 15.5px;
      color: var(--ivory-muted);
      max-width: 560px;
      margin: 0 auto 30px;
      line-height: 1.65;
    }

    /* ACTION CARD */
    .action-card {
      background: linear-gradient(145deg, #0e1736 0%, #090e24 100%);
      border: 1px solid rgba(212, 175, 55, 0.35);
      box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45), 0 0 30px rgba(16, 185, 129, 0.12);
      border-radius: 20px;
      padding: 32px 26px;
      text-align: left;
      position: relative;
    }

    .action-alert {
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.3);
      border-radius: 12px;
      padding: 14px 16px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 24px;
    }
    .action-alert-icon {
      font-size: 20px;
      flex-shrink: 0;
      line-height: 1;
    }
    .action-alert-text {
      font-size: 13.5px;
      color: #e6fffa;
      line-height: 1.55;
    }
    .action-alert-text strong {
      color: #34d399;
    }

    /* WHATSAPP BIG BUTTON */
    .btn-wa-action {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: linear-gradient(135deg, #25d366 0%, #1da851 100%);
      color: #ffffff;
      font-size: 16px;
      font-weight: 800;
      padding: 18px 24px;
      border-radius: 14px;
      text-decoration: none;
      box-shadow: 0 6px 25px rgba(37, 211, 102, 0.45);
      transition: all 0.25s ease;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .btn-wa-action:hover {
      filter: brightness(1.08);
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(37, 211, 102, 0.6);
    }
    .btn-wa-action svg {
      width: 24px;
      height: 24px;
      fill: currentColor;
      flex-shrink: 0;
    }
    .btn-subnote {
      text-align: center;
      font-size: 12px;
      color: #949cb5;
      margin-top: 10px;
    }

    /* 3 INSTRUCTION STEPS */
    .steps-section {
      margin-top: 32px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 24px;
    }
    .steps-heading {
      font-size: 14px;
      font-weight: 700;
      color: var(--gold-400);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 16px;
    }
    .step-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .step-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .step-num {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: rgba(212, 175, 55, 0.15);
      color: var(--gold-400);
      border: 1px solid rgba(212, 175, 55, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 800;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .step-text {
      font-size: 13.5px;
      color: var(--ivory-muted);
      line-height: 1.5;
    }
    .step-text strong {
      color: #ffffff;
    }

    /* ROADMAP SUMMARY MINI */
    .mini-roadmap {
      background: rgba(255, 255, 255, 0.025);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 16px;
      margin-top: 22px;
    }
    .mini-roadmap-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--gold-light);
      margin-bottom: 8px;
    }
    .mini-roadmap-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      font-size: 11.5px;
      color: var(--ivory-dim);
    }
    .mini-day {
      background: rgba(0, 0, 0, 0.25);
      padding: 8px 10px;
      border-radius: 8px;
      border-left: 2px solid var(--gold-400);
    }
    .mini-day strong {
      display: block;
      color: #ffffff;
      font-size: 11px;
      margin-bottom: 2px;
    }

    /* FOOTER */
    .footer {
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      padding: 24px 0;
      text-align: center;
      font-size: 11.5px;
      color: #64748b;
    }

    @media (max-width: 600px) {
      .page-title {
        font-size: 24px;
      }
      .action-card {
        padding: 24px 18px;
      }
      .btn-wa-action {
        font-size: 14.5px;
        padding: 16px 18px;
      }
      .mini-roadmap-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>

  <!-- HEADER -->
  <header class="header">
    <div class="container">
      <div class="brand-title">Aldi Wonk Aksan</div>
      <div class="brand-sub">Ruang Pendampingan Batin & Pemulihan Hati 24 Jam</div>
    </div>
  </header>

  <!-- MAIN SUCCESS BODY -->
  <main class="success-main">
    <div class="container">
      
      <div class="status-badge">
        <span class="check-circle">✓</span>
        Pendaftaran Berhasil Diterima
      </div>

      <h1 class="page-title">
        Alhamdulillah, Kursi Pendampingan <span>Bunda Telah Siap.</span>
      </h1>

      <p class="page-lead">
        Terima kasih Kak/Bunda <strong id="display-name" style="color: #ffffff;">Bunda</strong>. Satu langkah terakhir agar nomor WhatsApp Bunda terhubung ke sistem Teman Siaga 24 Jam:
      </p>

      <!-- ACTION CARD -->
      <div class="action-card">
        
        <div class="action-alert">
          <div class="action-alert-icon">⚡</div>
          <div class="action-alert-text">
            <strong>Langkah Wajib:</strong> Silakan klik tombol hijau di bawah untuk membuka WhatsApp Teman Siaga dan mengirimkan pesan konfirmasi awal.
          </div>
        </div>

        <a id="btn-wa" href="https://wa.me/6285338351744?text=Halo%20Coach%20Aldi,%20saya%20sudah%20mendaftar%20Program%20Pendampingan%20Batin%203%20Hari%20Gratis.%20Mohon%20panduan%20untuk%20memulai%20Hari%20ke-1." class="btn-wa-action" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
          <span>Buka WhatsApp & Mulai Hari ke-1 Sekarang →</span>
        </a>
        <div class="btn-subnote">
          ✓ Pesan di WhatsApp sudah tertulis otomatis, Bunda cukup tekan tombol Kirim.
        </div>

        <!-- TOMBOL ALTERNATIF KE RUANG BELAJAR (LMS FULL ACCESS) -->
        <div style="margin-top: 14px; text-align: center;">
          <a id="btn-lms" href="/belajar" style="display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 13px 18px; background: rgba(212, 175, 55, 0.1); border: 1px solid rgba(212, 175, 55, 0.45); border-radius: 12px; color: #fce8a6; font-weight: 600; font-size: 13.5px; text-decoration: none; transition: all 0.2s ease; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
            <span>🌸</span>
            <span>Buka Ruang Belajar & Audio Relaksasi Mandiri (Akses Penuh) →</span>
          </a>
        </div>

        <!-- 3 STEPS -->
        <div class="steps-section">
          <div class="steps-heading">3 Petunjuk Memulai Pendampingan:</div>
          <div class="step-list">
            <div class="step-item">
              <div class="step-num">1</div>
              <div class="step-text">
                <strong>Tekan Tombol Hijau di Atas:</strong> Aplikasi WhatsApp di handphone Bunda akan langsung terbuka secara otomatis.
              </div>
            </div>
            <div class="step-item">
              <div class="step-num">2</div>
              <div class="step-text">
                <strong>Kirim Pesan Template yang Tersedia:</strong> Jangan hapus pesan pembuka agar sistem langsung mengenali nama dan kebutuhan batin Bunda.
              </div>
            </div>
            <div class="step-item">
              <div class="step-num">3</div>
              <div class="step-text">
                <strong>Simpan Kontak Coach Aldi:</strong> Pastikan menyimpan nomor Coach Aldi di kontak handphone Bunda agar materi bimbingan harian dan audio relaksasi tidak tertunda.
              </div>
            </div>
          </div>
        </div>

        <!-- MINI ROADMAP -->
        <div class="mini-roadmap">
          <div class="mini-roadmap-title">Jadwal Singkat 3 Hari Bunda:</div>
          <div class="mini-roadmap-grid">
            <div class="mini-day">
              <strong>Hari 1</strong>
              Pelepasan sesak di dada & audio grounding pernapasan.
            </div>
            <div class="mini-day">
              <strong>Hari 2</strong>
              Memutus loop overthinking & menata tidur lelap.
            </div>
            <div class="mini-day">
              <strong>Hari 3</strong>
              Menemukan kembali ketenangan & kedaulatan batin.
            </div>
          </div>
        </div>

      </div>

    </div>
  </main>

  <!-- FOOTER -->
  <footer class="footer">
    <div class="container">
      <p>© 2026 Coach Aldi Wonk Aksan. Ruang Pendampingan Batin & Pemulihan Hati 24 Jam.</p>
      <p style="margin-top: 4px; font-size: 11px;">100% Rahasia & Dilindungi Kode Etik Kerahasiaan (NDA).</p>
    </div>
  </footer>

  <script>
    // Registrant data: from the form via sessionStorage (current flow) or, for old links, from the
    // original query string the URL guard kept in memory. Never put back into any URL.
    (function() {
      var params = new URLSearchParams(window.__originalSearch !== undefined ? window.__originalSearch : '');
      var name = params.get('name') || '';
      var phone = params.get('phone') || params.get('phone_number') || '';
      var issue = params.get('issue') || '';
      if (!phone) {
        try {
          var reg = JSON.parse(sessionStorage.getItem('aldiwonk_pendampingan_reg') || 'null');
          if (reg) { name = reg.name || ''; phone = reg.phone || ''; issue = reg.issue || ''; }
        } catch (_eR) {}
      }

      if (name) {
        var displayEl = document.getElementById('display-name');
        if (displayEl) {
          displayEl.innerText = name;
        }
      }

      var textMsg = 'Halo Coach Aldi, saya ' + (name || 'Bunda') + '. Saya baru saja mendaftar Program Pendampingan Batin 3 Hari Gratis.';
      if (issue) {
        textMsg += '\\n\\nKondisi batin saya saat ini: ' + issue + '.';
      }
      textMsg += '\\n\\nMohon panduan untuk memulai Hari ke-1.';

      var btnWa = document.getElementById('btn-wa');
      if (btnWa) {
        btnWa.href = 'https://wa.me/6285338351744?text=' + encodeURIComponent(textMsg);
      }

      // LMS login prefill without putting the phone number in the URL
      var btnLms = document.getElementById('btn-lms');
      if (btnLms && phone) {
        btnLms.addEventListener('click', function () {
          try { sessionStorage.setItem('aldiwonk_lms_phone', phone); } catch (_eL) {}
        });
      }

      // Ensure trial membership & CRM lead is confirmed in database
      if (phone) {
        var cleanPhone = phone.replace(/[^0-9]/g, '');
        if (cleanPhone.indexOf('0') === 0) cleanPhone = '62' + cleanPhone.substring(1);

        try {
          fetch('/api/membership/trial', {
            method: 'POST',
            keepalive: true,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, phone: cleanPhone, issue: issue })
          }).catch(function() {});
        } catch (_e) {}

        // Direct REST insert to Supabase diagnostic_submissions (Lead CRM)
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
              initial_name: name || 'Bunda',
              phone_number: cleanPhone,
              score: 3,
              max_score: 3,
              level_title: 'Trial Pendampingan 3 Hari',
              verdict: issue || 'Pendaftaran Program Pendampingan Batin 3 Hari Gratis',
              notes: '[Entitlement: trial_companion] Pendaftaran Trial 3 Hari' + (issue ? ' - Masalah: ' + issue : ''),
              status: 'new'
            })
          }).catch(function() {});
        } catch (_e) {}
      }
    })();
  </script>
</body>
</html>`;

export const DEFAULT_PENDAMPINGAN_3HARI_SUKSES_PAGE: LandingPage = {
  id: "pendampingan-3hari-sukses-page",
  title: "Pendaftaran Berhasil — Program Pendampingan Batin 3 Hari Coach Aldi Wonk Aksan",
  slug: "pendampingan-3hari-sukses",
  prompt: "Success page pendaftaran program pendampingan batin 3 hari gratis Coach Aldi Wonk Aksan.",
  meta_description: "Pendaftaran pendampingan 3 hari Anda berhasil diterima. Hubungkan nomor WhatsApp Anda sekarang untuk memulai Hari ke-1.",
  is_published: true,
  created_at: "2026-11-19T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_PENDAMPINGAN_3HARI_SUKSES_HTML,
};
