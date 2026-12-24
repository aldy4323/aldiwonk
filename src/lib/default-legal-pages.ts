import type { LandingPage } from "./landing-page-service";

export const DEFAULT_PRIVACY_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kebijakan Privasi | Aldi Wonk Aksan</title>
  <meta name="description" content="Data yang dikumpulkan di situs Aldi Wonk Aksan, tujuan pemakaiannya, dan pihak yang memprosesnya.">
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

    <h1>Kebijakan Privasi</h1>
    <div class="last-updated">Terakhir diperbarui: 24 Desember 2026</div>

    <p>Halaman ini menjelaskan data apa yang kami kumpulkan di aldiwonkaksan.com dan aldiwonk.web.id, untuk apa dipakai, dan siapa yang ikut memprosesnya.</p>

    <h2>1. Data yang kami kumpulkan</h2>
    <ul>
      <li><strong>Latihan refleksi:</strong> nama panggilan atau inisial, pilihan jawaban, dan catatan hasilnya. Data ini disimpan saat Anda memilih lanjut ke WhatsApp.</li>
      <li><strong>Pendaftaran dan pembelian:</strong> nama, nomor WhatsApp, email bila diisi, paket yang dipilih, status pembayaran, dan masa aktif. Pada formulir tertentu, juga hal yang Anda tulis sendiri di kolom keterangan.</li>
      <li><strong>Pesan WhatsApp:</strong> isi pesan yang Anda kirim ke nomor kami atau ke asisten AI.</li>
      <li><strong>Data kunjungan:</strong> halaman yang dibuka, asal kunjungan, jenis perangkat dan browser, serta ID kunjungan acak yang disimpan di browser Anda.</li>
    </ul>

    <h2>2. Untuk apa data dipakai</h2>
    <ul>
      <li>Menjalankan layanan yang Anda pilih, termasuk mengatur jadwal, akses, dan pembayaran.</li>
      <li>Membalas pesan dan mengirim informasi atau tindak lanjut lewat WhatsApp atau email.</li>
      <li>Memahami pemakaian situs dan mengukur kinerja iklan.</li>
    </ul>

    <h2>3. Asisten AI</h2>
    <p>Sebagian pesan WhatsApp dibalas oleh asisten AI, bukan manusia. Isi pesan diproses oleh sistem kami dan penyedia layanan AI yang kami gunakan. Tim kami dapat membacanya bila diperlukan untuk menjalankan layanan. Mohon tidak mengirim nomor identitas, kata sandi, atau data keuangan.</p>

    <h2>4. Pihak yang ikut memproses data</h2>
    <ul>
      <li><strong>Supabase dan Vercel</strong> untuk penyimpanan data dan server situs.</li>
      <li><strong>Mayar</strong> untuk pembayaran. Data kartu atau rekening diproses oleh Mayar, bukan oleh kami.</li>
      <li><strong>WhatsApp</strong> untuk komunikasi, serta <strong>penyedia layanan AI</strong> dan <strong>layanan pengiriman email</strong>.</li>
      <li><strong>Meta</strong> (Facebook dan Instagram) untuk mengukur iklan, dijelaskan di bagian 5.</li>
    </ul>
    <p>Kami tidak menjual data Anda. Server penyedia di atas bisa berada di luar Indonesia.</p>

    <h2>5. Pengukuran iklan dan cookie</h2>
    <p>Situs ini memakai Meta Pixel dan Conversions API, dan dapat memakai Google Analytics. Yang dapat dikirim ke Meta adalah jenis tindakan (misalnya membuka halaman, mendaftar, atau membayar), alamat halaman, nilai transaksi, kode paket, alamat IP, informasi browser, dan ID cookie. Setelah pembelian, nomor telepon dapat ikut dikirim dalam bentuk kode acak (hash) untuk mencocokkan iklan.</p>
    <p>Jawaban latihan refleksi, isi pesan, dan cerita Anda tidak kami kirim ke Meta. Anda dapat menolak cookie lewat pengaturan browser dan mengatur preferensi iklan di akun Meta Anda.</p>

    <h2>6. Penyimpanan dan keamanan</h2>
    <p>Data disimpan selama diperlukan untuk menjalankan layanan atau sampai Anda meminta dihapus, kecuali catatan transaksi yang perlu kami simpan. Kami berupaya membatasi akses hanya untuk pihak yang membutuhkannya. Tidak ada sistem yang sepenuhnya bebas risiko, jadi bagikan seperlunya saja.</p>

    <h2>7. Hak Anda</h2>
    <p>Anda dapat meminta salinan, perbaikan, atau penghapusan data, serta berhenti menerima pesan. Sampaikan lewat <strong>halo@aldiwonkaksan.com</strong> atau nomor WhatsApp resmi kami.</p>

    <h2>8. Batas layanan</h2>
    <p>Layanan ini berupa coaching dan edukasi, bukan layanan medis, psikologis, atau psikiatri, dan bukan layanan darurat. Jika Anda merasa tidak aman, hubungi 112, SAPA 129, atau 119 ext 8.</p>

    <h2>9. Kontak dan perubahan</h2>
    <p>Pertanyaan tentang data dapat dikirim ke <strong>halo@aldiwonkaksan.com</strong>. Bila kebijakan ini berubah, tanggal di atas akan diperbarui. Situs ini tidak berafiliasi dengan Meta Platforms, Inc.</p>

    <footer>
      <p>© 2026 Coach Aldi Wonk Aksan. Mindset & Relationship Coach.</p>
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
  title: "Kebijakan Privasi | Aldi Wonk Aksan",
  slug: "privacy",
  prompt: "Kebijakan Privasi resmi layanan Coach Aldi Wonk Aksan",
  meta_description: "Data yang dikumpulkan di situs Aldi Wonk Aksan, tujuan pemakaiannya, dan pihak yang memprosesnya.",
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
