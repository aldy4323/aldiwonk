import type { LandingPage } from "./landing-page-service";

export const DEFAULT_PRIVACY_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kebijakan Privasi — Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Kebijakan Privasi perlindungan data pribadi dan komitmen kerahasiaan layanan Coach Aldi Wonk Aksan.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #050814;
      color: #faf8f2;
      line-height: 1.7;
      padding: 40px 20px 80px;
    }
    .container {
      max-width: 760px;
      margin: 0 auto;
    }
    .header-bar {
      margin-bottom: 36px;
      padding-bottom: 20px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.25);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .brand-title {
      font-family: 'Cinzel', serif;
      font-size: 20px;
      color: #e6c86e;
      letter-spacing: 0.05em;
      text-decoration: none;
      font-weight: 700;
    }
    .back-link {
      font-size: 13px;
      color: #34d399;
      text-decoration: none;
      font-weight: 600;
    }
    .back-link:hover { text-decoration: underline; }
    h1 {
      font-family: 'Cinzel', serif;
      font-size: 28px;
      color: #ffffff;
      margin-bottom: 8px;
      line-height: 1.3;
    }
    .last-updated {
      font-size: 12px;
      color: #949cb5;
      margin-bottom: 30px;
    }
    h2 {
      font-family: 'Cinzel', serif;
      font-size: 18px;
      color: #d4af37;
      margin: 28px 0 12px;
    }
    p, li {
      font-size: 14.5px;
      color: #cbd2e1;
      margin-bottom: 14px;
    }
    ul {
      padding-left: 20px;
      margin-bottom: 16px;
    }
    li { margin-bottom: 8px; }
    .box-highlight {
      background: rgba(212, 175, 55, 0.08);
      border: 1px solid rgba(212, 175, 55, 0.25);
      border-radius: 12px;
      padding: 18px 22px;
      margin: 24px 0;
    }
    .disclaimer-box {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 16px 20px;
      font-size: 12px;
      color: #838ea3;
      margin-top: 40px;
      line-height: 1.6;
    }
    footer {
      margin-top: 50px;
      padding-top: 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      text-align: center;
      font-size: 12px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-bar">
      <a href="/" class="brand-title">Aldi Wonk Aksan</a>
      <a href="/" class="back-link">← Kembali ke Beranda</a>
    </div>

    <h1>Kebijakan Privasi (Privacy Policy)</h1>
    <div class="last-updated">Terakhir diperbarui: 20 November 2026</div>

    <div class="box-highlight">
      <p style="margin: 0; color: #f7e8b8; font-weight: 600;">
        🔒 Komitmen Kerahasiaan 100%: Kami menghormati penuh privasi Anda. Seluruh data, curhat, dan informasi kontak Anda terlindungi oleh komitmen kerahasiaan ketat (Non-Disclosure). Kami tidak pernah memperjualbelikan atau membagikan data Anda kepada pihak luar.
      </p>
    </div>

    <h2>1. Informasi yang Kami Kumpulkan</h2>
    <p>Kami hanya mengumpulkan data yang Anda berikan secara sukarela ketika menggunakan fitur asesmen mandiri atau mendaftar pendampingan batin:</p>
    <ul>
      <li><strong>Nama Panggilan atau Inisial:</strong> Digunakan untuk menyapa Anda dalam komunikasi bimbingan. Anda berhak menggunakan inisial atau nama samaran.</li>
      <li><strong>Nomor WhatsApp:</strong> Digunakan untuk menghubungkan Anda dengan sistem pendampingan Teman Siaga, pengiriman materi bimbingan harian, dan konfirmasi jadwal konsultasi.</li>
      <li><strong>Hasil Refleksi/Asesmen Mandiri:</strong> Kategori beban emosi yang Anda pilih untuk mempersonalisasi materi bimbingan yang tepat sasaran.</li>
    </ul>

    <h2>2. Penggunaan Informasi</h2>
    <p>Informasi yang terkumpul digunakan semata-mata untuk:</p>
    <ul>
      <li>Menyalurkan materi panduan batin, relaksasi audio, dan bimbingan yang Anda daftarkan.</li>
      <li>Menghubungkan layanan pendampingan WhatsApp 1-on-1 secara privat.</li>
      <li>Meningkatkan kualitas materi edukasi dan kenyamanan interaksi pengguna.</li>
    </ul>

    <h2>3. Perlindungan & Keamanan Data</h2>
    <p>
      Kami menerapkan standar keamanan enkripsi digital untuk melindungi data Anda. Komunikasi berlangsung secara privat langsung antara Anda dan Coach/Sistem Pendampingan. Tidak ada grup percakapan terbuka tempat nomor Anda terlihat oleh pengguna lain.
    </p>

    <h2>4. Hak Anda Atas Data Pribadi</h2>
    <p>
      Anda berhak setiap saat meminta penghapusan nomor atau riwayat data Anda dari basis data kami. Anda cukup membalas pesan WhatsApp kami dengan mengetik <em>"STOP"</em> atau menghubungi tim kami di <strong>halo@aldiwonkaksan.com</strong>.
    </p>

    <h2>5. Kuki (Cookies) & Alat Analisis</h2>
    <p>
      Situs web ini menggunakan kuki standar industri dan tag analisis performa (seperti Meta Pixel dan Google Analytics) untuk memahami statistik pengunjung agregat tanpa mengidentifikasi identitas pribadi Anda. Anda dapat mengatur browser Anda untuk menolak kuki sewaktu-waktu.
    </p>

    <h2>6. Penafian Kebijakan Pihak Ketiga (Meta Platforms / Facebook)</h2>
    <p>
      Situs web ini dapat diakses melalui tautan iklan di platform Meta (Facebook & Instagram). Kami menegaskan bahwa situs web ini dimiliki dan dikelola secara independen oleh Coach Aldi Wonk Aksan, serta <strong>bukan merupakan bagian resmi dari Meta Platforms, Inc. atau Facebook</strong>. Facebook® adalah merek dagang terdaftar dari Meta Platforms, Inc.
    </p>

    <h2>7. Penafian Layanan Non-Medis</h2>
    <p>
      Seluruh program, artikel, materi bimbingan, dan pendampingan batin yang disediakan merupakan sarana edukasi, bimbingan mindset, dan pendampingan refleksi mandiri (*coaching & self-development* non-medis). Layanan ini <strong>bukan pengganti nasihat, diagnosis, pengobatan medis, terapi psikiatri, atau penanganan gawat darurat medis/psikologis profesional</strong>.
    </p>

    <h2>8. Kontak Layanan</h2>
    <p>
      Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini, silakan hubungi kami melalui surel di <strong>halo@aldiwonkaksan.com</strong> atau melalui nomor WhatsApp resmi yang tertera di situs web.
    </p>

    <div class="disclaimer-box">
      <strong>Penafian Hukum:</strong> Dengan mengakses situs web dan mendaftar layanan ini, Anda menyatakan telah membaca, memahami, dan menyetujui prinsip-prinsip Kebijakan Privasi ini.
    </div>

    <footer>
      <p>© 2026 Coach Aldi Wonk Aksan. Ruang Pendampingan Batin & Pemulihan Hati.</p>
    </footer>
  </div>
</body>
</html>`;

export const DEFAULT_TERMS_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Syarat & Ketentuan Layanan — Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Syarat dan ketentuan penggunaan situs web dan layanan edukasi batin Coach Aldi Wonk Aksan.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #050814;
      color: #faf8f2;
      line-height: 1.7;
      padding: 40px 20px 80px;
    }
    .container {
      max-width: 760px;
      margin: 0 auto;
    }
    .header-bar {
      margin-bottom: 36px;
      padding-bottom: 20px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.25);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .brand-title {
      font-family: 'Cinzel', serif;
      font-size: 20px;
      color: #e6c86e;
      letter-spacing: 0.05em;
      text-decoration: none;
      font-weight: 700;
    }
    .back-link {
      font-size: 13px;
      color: #34d399;
      text-decoration: none;
      font-weight: 600;
    }
    .back-link:hover { text-decoration: underline; }
    h1 {
      font-family: 'Cinzel', serif;
      font-size: 28px;
      color: #ffffff;
      margin-bottom: 8px;
      line-height: 1.3;
    }
    .last-updated {
      font-size: 12px;
      color: #949cb5;
      margin-bottom: 30px;
    }
    h2 {
      font-family: 'Cinzel', serif;
      font-size: 18px;
      color: #d4af37;
      margin: 28px 0 12px;
    }
    p, li {
      font-size: 14.5px;
      color: #cbd2e1;
      margin-bottom: 14px;
    }
    ul {
      padding-left: 20px;
      margin-bottom: 16px;
    }
    li { margin-bottom: 8px; }
    .disclaimer-box {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 16px 20px;
      font-size: 12px;
      color: #838ea3;
      margin-top: 40px;
      line-height: 1.6;
    }
    footer {
      margin-top: 50px;
      padding-top: 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      text-align: center;
      font-size: 12px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-bar">
      <a href="/" class="brand-title">Aldi Wonk Aksan</a>
      <a href="/" class="back-link">← Kembali ke Beranda</a>
    </div>

    <h1>Syarat & Ketentuan Layanan (Terms of Service)</h1>
    <div class="last-updated">Terakhir diperbarui: 20 November 2026</div>

    <h2>1. Penerimaan Ketentuan</h2>
    <p>
      Dengan mengakses situs web aldiwonkaksan.com serta menggunakan program bimbingan, formulir pendaftaran, materi relaksasi audio, atau komunikasi WhatsApp yang disediakan, Anda menyetujui untuk terikat dengan Syarat & Ketentuan ini.
    </p>

    <h2>2. Sifat Layanan (Edukasi & Coaching Mandiri)</h2>
    <p>
      Layanan yang diselenggarakan oleh Coach Aldi Wonk Aksan (CHt, CI, C.LC) merupakan program pendampingan refleksi batin, bimbingan mindset, dan edukasi pengembangan emosional (*life coaching & mindset counseling*).
    </p>

    <h2>3. Penafian Medis & Psikiatris (Penting)</h2>
    <p>
      Layanan ini <strong>BUKAN merupakan praktik kedokteran, psikoterapi medis resmi, psikiatri, atau penanganan gawat darurat kesehatan mental</strong>. Jika Anda sedang mengalami krisis kejiwaan mendesak atau memiliki kecenderungan melukai diri, mohon segera hubungi dokter spesialis kedokteran jiwa (psikiater), rumah sakit terdekat, atau layanan krisis resmi Kementerian Kesehatan RI (119).
    </p>

    <h2>4. Kerahasiaan & Non-Disclosure (NDA)</h2>
    <p>
      Kami menjunjung tinggi kerahasiaan identitas dan cerita yang Anda bagikan di sesi privat atau formulir. Kami berkomitmen tidak menyebarkan, mempublikasikan nama asli, atau membagikan detail kondisi Anda kepada siapa pun tanpa izin tertulis dari Anda.
    </p>

    <h2>5. Tanggung Jawab & Hasil</h2>
    <p>
      Tingkat kemajuan dan ketenangan batin adalah proses personal yang bergantung pada kesiapan mental, latihan mandiri, dan komitmen masing-masing individu. Materi bimbingan disajikan dengan niat tulus untuk membantu, namun tidak ada jaminan hasil absolut yang dijanjikan.
    </p>

    <h2>6. Penafian Merek Dagang Meta / Facebook</h2>
    <p>
      Situs ini tidak berafiliasi secara korporat, tidak disponsori, dan tidak di-endorse oleh Meta Platforms, Inc. Facebook® dan Instagram® adalah merek dagang terdaftar dari Meta Platforms, Inc.
    </p>

    <h2>7. Kontak</h2>
    <p>
      Untuk pertanyaan mengenai Syarat & Ketentuan ini, silakan hubungi kami melalui email di <strong>halo@aldiwonkaksan.com</strong>.
    </p>

    <div class="disclaimer-box">
      <strong>Persetujuan Pengguna:</strong> Dengan melanjutkan penggunaan layanan di aldiwonkaksan.com, Anda menyatakan telah memahami sepenuhnya ruang lingkup non-medis dari layanan ini.
    </div>

    <footer>
      <p>© 2026 Coach Aldi Wonk Aksan. Ruang Pendampingan Batin & Pemulihan Hati.</p>
    </footer>
  </div>
</body>
</html>`;

export const DEFAULT_PRIVACY_PAGE: LandingPage = {
  id: "privacy-policy-page",
  title: "Kebijakan Privasi — Coach Aldi Wonk Aksan",
  slug: "privacy",
  prompt: "Kebijakan Privasi resmi layanan Coach Aldi Wonk Aksan",
  meta_description: "Kebijakan Privasi perlindungan data pribadi dan komitmen kerahasiaan layanan Coach Aldi Wonk Aksan.",
  is_published: true,
  created_at: "2026-11-20T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_PRIVACY_HTML,
};

export const DEFAULT_TERMS_PAGE: LandingPage = {
  id: "terms-of-service-page",
  title: "Syarat & Ketentuan Layanan — Coach Aldi Wonk Aksan",
  slug: "terms",
  prompt: "Syarat dan Ketentuan penggunaan layanan Coach Aldi Wonk Aksan",
  meta_description: "Syarat dan ketentuan penggunaan situs web dan layanan edukasi batin Coach Aldi Wonk Aksan.",
  is_published: true,
  created_at: "2026-11-20T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: DEFAULT_TERMS_HTML,
};
