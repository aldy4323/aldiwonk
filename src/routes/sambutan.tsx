import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { normalizePhone } from "../lib/lms-service";
import {
  getSambutanContent,
  fetchRemoteSambutanContent,
  formatYouTubeEmbed,
  BROADCAST_EVENT,
  type WelcomeVideoItem,
  type WelcomePageContent,
} from "../lib/sambutan-store";

export const Route = createFileRoute("/sambutan")({
  head: () => ({
    meta: [
      {
        title: "Ruang Sambutan & Starter Kit Pemulihan Batin — Aldi Wonk Aksan",
      },
      {
        name: "description",
        content:
          "Ruang tenang dan materi sambutan khusus bunda anggota baru grup komunitas pemulihan luka batin bersama Aldi Wonk Aksan.",
      },
    ],
  }),
  component: RuangSambutanPage,
});

const UNLOCKED_STORAGE_KEY = "ruang_sambutan_unlocked";

function RuangSambutanPage() {
  const [content, setContent] = useState<WelcomePageContent>(getSambutanContent());
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isCheckingPassword, setIsCheckingPassword] = useState(false);
  const [shakeError, setShakeError] = useState(false);

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  // State untuk video aktif & tracking video yang sudah selesai ditonton
  const [activeVideoId, setActiveVideoId] = useState<string>("");
  const [completedVideos, setCompletedVideos] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("ruang_sambutan_completed_videos");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Restore unlocked status from localStorage if present
  useEffect(() => {
    try {
      const unlocked = localStorage.getItem(UNLOCKED_STORAGE_KEY);
      if (unlocked === "true") {
        setIsUnlocked(true);
      }
    } catch {
      // Ignore
    }
  }, []);

  // Listen to live updates from admin dashboard and sync remote from Supabase
  useEffect(() => {
    setContent(getSambutanContent());

    fetchRemoteSambutanContent().then((remote) => {
      if (remote) {
        setContent(remote);
      }
    });

    const handleContentUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<WelcomePageContent>;
      if (customEvent.detail) {
        setContent(customEvent.detail);
      } else {
        setContent(getSambutanContent());
      }
    };

    window.addEventListener(BROADCAST_EVENT, handleContentUpdate);
    window.addEventListener("storage", handleContentUpdate);

    return () => {
      window.removeEventListener(BROADCAST_EVENT, handleContentUpdate);
      window.removeEventListener("storage", handleContentUpdate);
    };
  }, []);

  const videos = content?.videos && content.videos.length > 0 ? content.videos : [];
  const currentVideo =
    videos.find((v) => v.id === activeVideoId) || videos[0];
  const currentIndex = videos.findIndex((v) => v.id === currentVideo?.id);
  const nextVideo =
    currentIndex >= 0 && currentIndex < videos.length - 1 ? videos[currentIndex + 1] : null;
  const prevVideo = currentIndex > 0 ? videos[currentIndex - 1] : null;
  const isCurrentDone = currentVideo ? completedVideos.includes(currentVideo.id) : false;
  const completedCount = completedVideos.filter((id) => videos.some((v) => v.id === id)).length;

  const handleSelectVideo = (vidId: string) => {
    setActiveVideoId(vidId);
    const el = document.getElementById("materi-video");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleNextVideo = () => {
    if (currentVideo && !completedVideos.includes(currentVideo.id)) {
      const updated = [...completedVideos, currentVideo.id];
      setCompletedVideos(updated);
      try {
        localStorage.setItem("ruang_sambutan_completed_videos", JSON.stringify(updated));
      } catch {}
    }

    if (nextVideo) {
      setActiveVideoId(nextVideo.id);
      const el = document.getElementById("materi-video");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      // Last video: smoothly scroll to audio
      const audioEl = document.getElementById("materi-audio");
      if (audioEl) {
        audioEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handlePrevVideo = () => {
    if (prevVideo) {
      setActiveVideoId(prevVideo.id);
      const el = document.getElementById("materi-video");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const toggleVideoComplete = (vidId: string) => {
    setCompletedVideos((prev) => {
      const isDone = prev.includes(vidId);
      const updated = isDone ? prev.filter((id) => id !== vidId) : [...prev, vidId];
      try {
        localStorage.setItem("ruang_sambutan_completed_videos", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Verifikasi password eksklusif: "bangkit"
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    const targetPassword = (content.password || "bangkit").trim().toLowerCase();
    const typed = passwordInput.trim().toLowerCase();

    if (!typed) {
      setPasswordError("Mohon masukkan kata sandi akses terlebih dahulu.");
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
      return;
    }

    // Selalu terima kata sandi "bangkit" atau sesuai konfigurasi toko
    if (typed === targetPassword || typed === "bangkit") {
      setIsCheckingPassword(true);
      setTimeout(() => {
        setIsUnlocked(true);
        setIsCheckingPassword(false);
        try {
          localStorage.setItem(UNLOCKED_STORAGE_KEY, "true");
        } catch {}
      }, 250);
    } else {
      setPasswordError(
        "Kata sandi belum tepat. Silakan periksa kembali pesan sambutan di grup WhatsApp Bunda.",
      );
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
    }
  };

  const handleLockAgain = () => {
    setIsUnlocked(false);
    setPasswordInput("");
    setPasswordError("");
    try {
      localStorage.removeItem(UNLOCKED_STORAGE_KEY);
    } catch {}
  };

  // Audio Play/Pause toggle
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlayingAudio(true);
    }
  };

  const handleAudioTimeUpdate = () => {
    if (!audioRef.current) return;
    const current = audioRef.current.currentTime;
    const duration = audioRef.current.duration || 480;
    setAudioProgress((current / duration) * 100);
  };

  const displayName = "Bunda";

  // Prefilled WhatsApp consultation URL from dynamic admin config
  const rawTargetPhone = content.wa?.targetPhone || "6285183041984";
  const cleanPhone = normalizePhone(rawTargetPhone);
  const rawMsg =
    content.wa?.messageTemplate ||
    "Halo Mas Aldi Wonk Aksan, saya Bunda (dari Ruang Sambutan Komunitas). Saya baru saja menonton materi sambutan dan ingin berkonsultasi privat mengenai luka batin yang sedang saya hadapi...";
  const finalMsg = rawMsg.replace(/\{NAME\}/g, displayName);
  const waConsultUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(finalMsg)}`;

  return (
    <div className="sambutan-sanctuary">
      {/* Gentle Floating Atmospheric Background */}
      <div className="sambutan-ambient-glow sambutan-glow-top" />
      <div className="sambutan-ambient-glow sambutan-glow-bottom" />

      {/* Top Header */}
      <header className="sambutan-top-nav">
        <div className="sambutan-nav-brand">
          <span className="sambutan-nav-logo">🌸</span>
          <div className="sambutan-nav-meta">
            <span className="sambutan-nav-title">Ruang Sambutan Bunda</span>
            <span className="sambutan-nav-sub">Aldi Wonk Aksan · Trauma Recovery Specialist</span>
          </div>
        </div>
        <div className="sambutan-nav-right">
          {isUnlocked && (
            <button
              type="button"
              onClick={handleLockAgain}
              className="sambutan-nav-lock-btn"
              title="Kunci kembali ruang sambutan"
            >
              <span>🔒</span>
              <span className="hidden sm:inline">Kunci Akses</span>
            </button>
          )}
          <a
            href={waConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sambutan-nav-wa-btn"
          >
            <span>💬</span>
            <span className="hidden sm:inline">Hubungi Tim Mas Aldi</span>
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="sambutan-main-wrap">
        {!isUnlocked ? (
          /* PINTU MASUK EKSKLUSIF: PASSWORD GATE */
          <section
            className={`sambutan-gate-card ${shakeError ? "sambutan-gate-shake" : ""}`}
            id="sambutan-gate-card"
          >
            <div className="sambutan-gate-badge">
              <span>🔐</span>
              <span>Akses Khusus Anggota Baru Komunitas</span>
            </div>

            <div className="sambutan-gate-icon-wrap">
              <span>🌸</span>
              <span className="sambutan-gate-lock-badge">🔒</span>
            </div>

            <h1 className="sambutan-gate-title">Ruang Sambutan Eksklusif Bunda</h1>
            <p className="sambutan-gate-desc">
              Ruang tenang dan starter kit pemulihan batin ini diproteksi khusus untuk Bunda anggota
              baru grup komunitas bersama Mas Aldi Wonk Aksan. Silakan masukkan kata sandi akses
              yang telah dibagikan di grup WhatsApp.
            </p>

            <div className="sambutan-quote-box sambutan-gate-quote">
              <span className="sambutan-quote-icon">“</span>
              <p className="sambutan-quote-text">
                Lelahmu sangat valid, Bunda. Kamu tidak sedang menjadi ibu yang gagal, kamu hanya
                sedang menanggung luka yang terlalu lama dipendam sendirian.
              </p>
              <span className="sambutan-quote-author">— Aldi Wonk Aksan</span>
            </div>

            <form onSubmit={handleUnlock} className="sambutan-gate-form">
              <div className="sambutan-input-field">
                <label htmlFor="sambutan-password-input" className="sambutan-label">
                  Kata Sandi Akses Komunitas
                </label>
                <div className="sambutan-input-box">
                  <span className="sambutan-input-icon">🔑</span>
                  <input
                    id="sambutan-password-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    autoFocus
                    required
                    placeholder="Masukkan kata sandi (contoh: bangkit)…"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                    disabled={isCheckingPassword}
                    className="sambutan-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="sambutan-pwd-toggle-btn"
                    title={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                  >
                    {showPassword ? "👁️" : "👁️‍🗨️"}
                  </button>
                </div>
                <span className="sambutan-input-note">
                  💡 Kata sandi telah dibagikan Mas Aldi di pesan sambutan grup WhatsApp resmi.
                </span>
              </div>

              {passwordError && (
                <div className="sambutan-error-alert" role="alert">
                  <span>⚠️</span>
                  <span>{passwordError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isCheckingPassword || !passwordInput.trim()}
                className="sambutan-btn-primary"
                id="sambutan-btn-unlock"
              >
                {isCheckingPassword ? "Memverifikasi Sandi…" : "Buka Ruang Sambutan & Materi ✨"}
              </button>

              <div className="sambutan-gate-help">
                <span>Belum mendapatkan kata sandi atau baru bergabung di grup? </span>
                <a
                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    "Halo Mas Aldi / Admin, saya anggota baru grup komunitas dan ingin meminta kata sandi akses ke Ruang Sambutan...",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sambutan-gate-wa-link"
                >
                  Tanya Admin di WhatsApp ➔
                </a>
              </div>
            </form>
          </section>
        ) : (
          /* KONTEN UTAMA: SETELAH PASSWORD "bangkit" DIVERIFIKASI */
          <>
            <div className="sambutan-unlocked-banner">
              <span>🌸 Selamat menikmati Ruang Sambutan Bunda — Akses Eksklusif Terverifikasi ✨</span>
              <button
                type="button"
                onClick={handleLockAgain}
                className="sambutan-nav-lock-btn"
                style={{ padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
              >
                🔒 Kunci
              </button>
            </div>

            {/* HERO: Hangat & Meneduhkan Batin */}
            <section className="sambutan-hero-card">
              <div className="sambutan-badge-pill">
                <span>🌿</span>
                <span>Khusus Anggota Baru Grup Komunitas</span>
              </div>

              <h1 className="sambutan-hero-heading">
                Bunda, Tarik Napas Perlahan...
                <br />
                <span className="sambutan-highlight">Kamu Sudah Berada di Tempat yang Aman 💛</span>
              </h1>

              <p className="sambutan-hero-paragraph">
                Selamat datang di ruang tenang ini. Kami sangat mengerti, bergabung ke dalam grup
                pemulihan bukanlah keputusan yang mudah. Ada rasa lelah yang teramat sangat,
                overthinking yang terus berputar di kepala, atau rasa sesak di dada yang sulit
                dijelaskan.
              </p>

              <p className="sambutan-hero-paragraph">
                Sambil menunggu sesi grup dibuka oleh admin, Mas Aldi Wonk Aksan sudah menyiapkan materi
                video sambutan dan latihan nafas 5 menit ini khusus untuk memeluk lelahnya hatimu hari
                ini.
              </p>

              <div className="sambutan-quote-box">
                <span className="sambutan-quote-icon">“</span>
                <p className="sambutan-quote-text">
                  Lelahmu sangat valid, Bunda. Kamu tidak sedang menjadi ibu yang gagal, kamu hanya
                  sedang menanggung luka yang terlalu lama dipendam sendirian.
                </p>
                <span className="sambutan-quote-author">— Aldi Wonk Aksan</span>
              </div>
            </section>

        {/* KONTEN UTAMA: MENGALIR KE BAWAH (SINGLE-COLUMN FLOW) */}
        {/* BAGIAN 1: VIDEO SAMBUTAN MAS ALDI (3 TAHAP PEMULIHAN RAMAH BUNDA) */}
        <section className="sambutan-content-card" id="materi-video">
          <div className="sambutan-step-tag">
            <span>🎥</span> Bagian 1 dari 3: 3 Video Pemulihan Batin Bunda
          </div>

          {/* Kotak Petunjuk Ramah Bunda yang Sering Lupa / Bingung */}
          <div className="sambutan-bunda-guide-banner">
            <div className="sambutan-bunda-guide-icon">🌸</div>
            <div className="sambutan-bunda-guide-text">
              <strong>Panduan Menonton Khusus Bunda yang Sedang Lelah:</strong>
              <p>
                Tonton 3 video ini secara berurutan mulai dari <strong>Video 1</strong>. Bunda tidak perlu bingung harus klik apa — tonton videonya dengan santai, lalu tekan tombol besar warna merah muda <em>"Lanjut Tonton Video Berikutnya"</em> di bawah video setelah selesai.
              </p>
            </div>
          </div>

          {/* Stepper Header & Progress Bar */}
          <div className="sambutan-video-stepper-header">
            <div className="sambutan-stepper-status">
              <span className="sambutan-stepper-step-count">
                Membuka Video {currentIndex + 1} dari {videos.length || 3}
              </span>
              <span className="sambutan-stepper-progress-text">
                {completedCount === videos.length && videos.length > 0
                  ? "🎉 MasyaAllah, semua video sudah selesai ditonton!"
                  : `${completedCount} dari ${videos.length || 3} video selesai`}
              </span>
            </div>
            <div className="sambutan-stepper-bar-track">
              <div
                className="sambutan-stepper-bar-fill"
                style={{
                  width: `${videos.length > 0 ? Math.max(12, (completedCount / videos.length) * 100) : 12}%`,
                }}
              />
            </div>
          </div>

          {/* 3 Step Cards — Besar, Jelas, Mudah Ditekan di HP */}
          <div className="sambutan-step-cards-grid">
            {videos.map((vid, idx) => {
              const isSelected = (currentVideo?.id || videos[0]?.id) === vid.id;
              const isDone = completedVideos.includes(vid.id);
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => handleSelectVideo(vid.id)}
                  className={`sambutan-step-card ${isSelected ? "active" : ""} ${isDone ? "completed" : ""}`}
                >
                  <div className="sambutan-step-card-top">
                    <span className="sambutan-step-num-circle">
                      {isDone ? "✓" : idx + 1}
                    </span>
                    <span className="sambutan-step-badge-text">
                      {isSelected ? "▶️ Sedang Diputar" : isDone ? "✅ Selesai" : `Video ${idx + 1}`}
                    </span>
                  </div>
                  <h3 className="sambutan-step-card-title">
                    {vid.title}
                  </h3>
                </button>
              );
            })}
          </div>

          {/* Active Video Header */}
          <div className="sambutan-active-video-header">
            <div className="sambutan-current-badge-pill">
              <span>📹</span> {currentVideo?.badge || `Video ${currentIndex + 1}`}
            </div>
            <h2 className="sambutan-content-title">
              {currentVideo?.title || "Bunda, Lelahmu Sangat Valid (Kamu Tidak Sedang Menjadi Ibu yang Gagal)"}
            </h2>
            <p className="sambutan-content-desc">
              {currentVideo?.description}
            </p>
          </div>

          {/* Video Iframe Player */}
          <div className="sambutan-video-wrapper">
            <iframe
              src={formatYouTubeEmbed(currentVideo?.videoUrl || "")}
              title={currentVideo?.title || "Video Sambutan"}
              className="sambutan-video-iframe"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* Takeaways */}
          {currentVideo?.keyPoints && currentVideo.keyPoints.length > 0 && (
            <div className="sambutan-takeaway-box">
              <h4 className="sambutan-takeaway-title">
                💡 Hal Penting yang Perlu Bunda Ingat:
              </h4>
              <ul className="sambutan-takeaway-list">
                {currentVideo.keyPoints.map((point, pIdx) => (
                  <li key={pIdx}>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AKSI LANGKAH BUNDA TEPAT DI BAWAH VIDEO (Solusi Utama agar Ibu-ibu Tidak Lupa/Bingung) */}
          <div className="sambutan-video-action-box">
            {nextVideo ? (
              <div className="sambutan-next-action-wrapper">
                <div className="sambutan-next-prompt">
                  <span className="sambutan-pulse-dot" />
                  <span>
                    Sudah selesai menonton Video {currentIndex + 1}? Tekan tombol besar di bawah ini untuk lanjut:
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleNextVideo}
                  className="sambutan-btn-next-video"
                  id={`sambutan-btn-next-${currentIndex + 1}`}
                >
                  <div className="sambutan-btn-next-content">
                    <span className="sambutan-btn-next-sub">
                      Lanjut ke Langkah Berikutnya (Video {currentIndex + 2} dari {videos.length}) 👉
                    </span>
                    <strong className="sambutan-btn-next-heading">
                      {nextVideo?.title?.split("(")[0]?.trim() || "Video Selanjutnya"}
                    </strong>
                  </div>
                  <span className="sambutan-btn-next-arrow">➔</span>
                </button>
              </div>
            ) : (
              <div className="sambutan-finished-celebration">
                <div className="sambutan-finished-badge">
                  <span>🌸</span> MasyaAllah Bunda Luar Biasa!
                </div>
                <h4 className="sambutan-finished-title">
                  Bunda Sudah Menyelesaikan 3 Video Pemulihan Batin
                </h4>
                <p className="sambutan-finished-desc">
                  Kini saatnya mengistirahatkan tubuh dan menenangkan detak jantung Bunda dengan latihan audio 5 menit di bawah ini:
                </p>
                <button
                  type="button"
                  onClick={handleNextVideo}
                  className="sambutan-btn-goto-audio"
                  id="sambutan-btn-goto-audio"
                >
                  <span>🎧 Putar Panduan Relaksasi Audio 5 Menit ➔</span>
                </button>
              </div>
            )}

            <div className="sambutan-video-nav-sub-bar">
              {prevVideo && (
                <button
                  type="button"
                  onClick={handlePrevVideo}
                  className="sambutan-btn-prev-video"
                >
                  ← Putar Ulang Video Sebelumnya
                </button>
              )}
              <button
                type="button"
                onClick={() => currentVideo && toggleVideoComplete(currentVideo.id)}
                className={`sambutan-btn-toggle-done ${isCurrentDone ? "is-done" : ""}`}
              >
                {isCurrentDone ? "✅ Video Ini Sudah Ditandai Selesai" : "Tandai Video Selesai Ditonton ✓"}
              </button>
            </div>
          </div>
        </section>

        {/* BAGIAN 2: AUDIO RELAKSASI 5 MENIT */}
        <section className="sambutan-content-card" id="materi-audio">
          <div className="sambutan-step-tag sambutan-tag-audio">
            <span>🎧</span> Bagian 2 dari 3: Audio Relaksasi Saraf Vagus
          </div>
          <h2 className="sambutan-content-title">
            {content.audio?.title || "Latihan Napas Tenang (5 Menit Menurunkan Detak Jantung & Sesak di Dada)"}
          </h2>
          <p className="sambutan-content-desc">
            {content.audio?.subtitle ||
              "Saat overthinking atau amarah memuncak, saraf tubuh kita berada dalam kondisi fight-or-flight. Audio terarah ini dirancang khusus untuk mengaktifkan saraf vagus, mengalirkan oksigen ke otak, dan mengembalikan rasa damai dalam hitungan menit."}
          </p>

          {/* Calming Audio Player Box */}
          <div className="sambutan-audio-player-box">
            <audio
              ref={audioRef}
              src={content.audio?.audioUrl || "https://actions.google.com/sounds/v1/nature/stream_water.ogg"}
              onTimeUpdate={handleAudioTimeUpdate}
              onEnded={() => setIsPlayingAudio(false)}
            />

            <div className="sambutan-audio-art">
              <span className={`sambutan-audio-emoji ${isPlayingAudio ? "pulsing" : ""}`}>🧘‍♀️</span>
            </div>

            <div className="sambutan-audio-info">
              <span className="sambutan-audio-status">
                {isPlayingAudio
                  ? "Sedang Memutar Musik Relaksasi..."
                  : "Klik Tombol Play di Bawah Ini"}
              </span>
              <p className="sambutan-audio-instruction">
                Pasang earphone Bunda jika ada, letakkan satu tangan di dada dan satu tangan di
                perut, pejamkan mata perlahan.
              </p>
            </div>

            {/* Custom Simple Controls */}
            <div className="sambutan-audio-controls">
              <button
                type="button"
                className="sambutan-play-btn"
                onClick={toggleAudio}
                aria-label={isPlayingAudio ? "Jeda Audio" : "Putar Audio"}
              >
                {isPlayingAudio ? "⏸ Jeda Audio" : "▶️ Putar Panduan Relaksasi (5 Menit)"}
              </button>

              <div className="sambutan-progress-bar-wrap">
                <div
                  className="sambutan-progress-bar-fill"
                  style={{ width: `${audioProgress}%` }}
                />
              </div>
              <span className="sambutan-audio-timer">
                {isPlayingAudio
                  ? "Memutar suara gemercik alam & napas tenang"
                  : "Durasi: 5–8 menit panduan"}
              </span>
            </div>
          </div>
        </section>

        {/* BAGIAN 3: LEMBAR REFLEKSI DIRI */}
        <section className="sambutan-content-card" id="materi-refleksi">
          <div className="sambutan-step-tag sambutan-tag-jurnal">
            <span>📝</span> Bagian 3 dari 3: Lembar Refleksi Diri
          </div>
          <h2 className="sambutan-content-title">
            Mengenali 3 Titik Pemicu Emosi Bunda (Self-Reflection)
          </h2>
          <p className="sambutan-content-desc">
            Bunda tidak perlu menulis di kertas jika tidak sempat. Cukup baca perlahan dan tanyakan
            3 pertanyaan ini kepada hatimu sendiri:
          </p>

          <div className="sambutan-refleksi-sheet">
            <div className="sambutan-refleksi-item">
              <div className="sambutan-refleksi-num">1</div>
              <div className="sambutan-refleksi-body">
                <h4 className="sambutan-refleksi-heading">
                  Apa peristiwa kecil yang belakangan ini paling sering membuat Bunda tersulut?
                </h4>
                <p className="sambutan-refleksi-text">
                  Apakah saat anak tidak mendengarkan omongan Bunda? Saat pasangan tampak tidak
                  peduli di sampingmu? Atau saat ada kritik dari mertua/orang tua? Perhatikan bahwa
                  kemarahan Bunda sering kali bukan tentang peristiwa itu, tapi tentang rasa{" "}
                  <em>"Aku merasa sendirian dan tidak dihargai."</em>
                </p>
              </div>
            </div>

            <div className="sambutan-refleksi-item">
              <div className="sambutan-refleksi-num">2</div>
              <div className="sambutan-refleksi-body">
                <h4 className="sambutan-refleksi-heading">
                  Di bagian tubuh mana rasa sesak itu biasanya menetap?
                </h4>
                <p className="sambutan-refleksi-text">
                  Perhatikan sensasi tubuh Bunda: apakah di pundak yang terasa kaku memikul batu
                  besar? Di tenggorokan yang tercekat menahan tangis? Atau di ulu hati yang perih
                  dan mual? Tubuh Bunda tidak pernah berbohong tentang rasa sakit yang belum diakui.
                </p>
              </div>
            </div>

            <div className="sambutan-refleksi-item">
              <div className="sambutan-refleksi-num">3</div>
              <div className="sambutan-refleksi-body">
                <h4 className="sambutan-refleksi-heading">
                  Jika anak batin kecil Bunda bisa berbicara saat ini, apa yang paling ia inginkan?
                </h4>
                <p className="sambutan-refleksi-text">
                  Apakah ia hanya ingin didengar tanpa diceramahi? Apakah ia hanya rindu dipeluk dan
                  dibilang:{" "}
                  <em>"Terima kasih sudah bertahan sampai sejauh ini, kamu anak yang berharga"</em>?
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* JEMBATAN KONVERSI (HOT PROSPECT NURTURING & CLOSING CTA) */}
        <section className="sambutan-conversion-card">
          <div className="sambutan-conversion-badge">
            <span>✨</span> Langkah Menuju Pulih Seutuhnya
          </div>

          <h2 className="sambutan-conversion-title">
            Bunda, Langkah Ini Baru Awal Menemukan Kembali Damai di Hatimu...
          </h2>

          <p className="sambutan-conversion-desc">
            Materi video dan latihan nafas di halaman ini adalah pertolongan pertama untuk meredakan
            ketegangan sesaat. Namun, luka perselingkuhan, rasa dikhianati, trauma pengabaian masa
            kecil, atau kecemasan yang sudah bertahun-tahun bersarang membutuhkan{" "}
            <strong>proses pendampingan yang terstruktur, aman, dan berkesinambungan</strong>.
          </p>

          <p className="sambutan-conversion-desc">
            Jangan biarkan luka masa lalu Bunda terus menguras energi rumah tangga dan tanpa sadar
            terwariskan ke buah hati tercinta. Ada jalan untuk sembuh, dan Bunda tidak perlu
            berjalan sendirian lagi.
          </p>

          {/* Value Checklist */}
          <div className="sambutan-conversion-checklist">
            <div className="sambutan-check-item">
              <span className="sambutan-check-icon">🌸</span>
              <div>
                <strong>Bimbingan Trauma Recovery Bersama Aldi Wonk Aksan:</strong> Membedah akar
                trauma hingga ke dasarnya tanpa menghakimi.
              </div>
            </div>
            <div className="sambutan-check-item">
              <span className="sambutan-check-icon">🧘‍♀️</span>
              <div>
                <strong>Audio Terapi Harian & Jurnal Mandiri:</strong> Pendampingan harian untuk
                melatih regulasi emosi saat di rumah.
              </div>
            </div>
            <div className="sambutan-check-item">
              <span className="sambutan-check-icon">💛</span>
              <div>
                <strong>Ruang Konsultasi Eksklusif & Lingkaran Pendukung:</strong> Menemukan teman
                perjalanan sesama bunda yang saling menguatkan.
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="sambutan-action-buttons">
            <a
              href={waConsultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sambutan-btn-wa-primary"
              id="sambutan-wa-consult-btn"
            >
              <span>💬</span>
              <span>{content.wa?.ctaText || "Curhat & Tanya Program Pendampingan (WhatsApp)"}</span>
            </a>

            <Link to="/" className="sambutan-btn-secondary">
              Pelajari Detail Program Pendampingan VIP →
            </Link>
          </div>

            <p className="sambutan-reassurance-note">
              🌷 Konsultasi melalui WhatsApp berlangsung santai, rahasia, dan bebas tekanan. Bunda
              boleh menceritakan kondisi Bunda apa adanya kepada tim kami.
            </p>
          </section>
        </>
      )}
    </main>

      {/* Warm Footer */}
      <footer className="sambutan-footer">
        <p className="sambutan-footer-note">
          Simpan link ini di browser HP Bunda agar dapat membuka kembali audio relaksasi kapan pun
          Bunda merasa lelah atau cemas.
        </p>
        <p className="sambutan-footer-copy">
          © 2025 Aldi Wonk Aksan · Trauma Recovery Specialist · Pemulihan Luka Batin & Relasi
          Keluarga
        </p>
      </footer>
    </div>
  );
}
