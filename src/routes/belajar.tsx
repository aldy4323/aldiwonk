import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  getLmsSession,
  setLmsSession,
  lmsLogin,
  claimFreeProspectAccess,
  lmsLogout,
  getMemberDetails,
  formatInWIB,
  getPublishedCourses,
  getModulesByCourse,
  getMemberProgress,
  markLessonComplete,
  formatDuration,
  getLevelLabel,
  type LmsCourse,
  type LmsModule,
  type LmsLesson,
  type LmsProgress,
  type MemberInfo,
} from "../lib/lms-service";

export const Route = createFileRoute("/belajar")({
  component: LmsPortal,
});

// ══════════════════════════════════════════════
// MAIN PORTAL COMPONENT
// ══════════════════════════════════════════════
function LmsPortal() {
  const [session, setSession] = useState(() => getLmsSession());
  const [memberInfo, setMemberInfo] = useState<MemberInfo | null>(null);
  const [view, setView] = useState<"login" | "dashboard" | "course">("login");
  const [selectedCourse, setSelectedCourse] = useState<LmsCourse | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LmsLesson | null>(null);

  const handleLogout = useCallback(async () => {
    await lmsLogout();
    setSession(null);
    setMemberInfo(null);
    setSelectedCourse(null);
    setSelectedLesson(null);
    setView("login");
  }, []);

  useEffect(() => {
    if (session) {
      setView("dashboard");
      // Initial optimistic member info from session
      const isFree = session.tier === "free" || session.status === "free_prospect";
      setMemberInfo({
        name: session.member_name,
        phone_number: session.phone_number,
        status: session.status || (isFree ? "free_prospect" : "active"),
        tier: isFree ? "free" : "vip",
        membership_end_at: session.membership_end_at || session.expires_at,
        package_days: session.package_days || 0,
        is_active: true,
        source: session.source,
      });

      // Synchronize in real-time with actual membership record from DB / leads
      getMemberDetails(session.phone_number).then((liveInfo) => {
        if (liveInfo) {
          if (!liveInfo.is_active || liveInfo.status === "blocked") {
            handleLogout();
            return;
          }
          setMemberInfo(liveInfo);
          const updatedSession = {
            ...session,
            member_name: liveInfo.name,
            membership_end_at: liveInfo.membership_end_at,
            package_days: liveInfo.package_days,
            status: liveInfo.status,
            tier: liveInfo.tier,
            expires_at: liveInfo.membership_end_at,
          };
          setSession(updatedSession);
          setLmsSession(updatedSession);
        }
      });
    } else {
      setView("login");
    }
  }, [session?.phone_number, handleLogout]);

  const handleLoginSuccess = useCallback(
    (info: MemberInfo, newSession: ReturnType<typeof getLmsSession>) => {
      setSession(newSession);
      setMemberInfo(info);
      setView("dashboard");
    },
    [],
  );

  const handleOpenCourse = useCallback((course: LmsCourse) => {
    setSelectedCourse(course);
    setSelectedLesson(null);
    setView("course");
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setView("dashboard");
    setSelectedCourse(null);
    setSelectedLesson(null);
  }, []);

  const isFreeUser = useMemo(() => {
    return memberInfo?.tier === "free" || memberInfo?.status === "free_prospect";
  }, [memberInfo]);

  return (
    <div className="lms-portal">
      {/* Background decorative blobs */}
      <div className="lms-bg">
        <div className="lms-blob lms-blob-1" />
        <div className="lms-blob lms-blob-2" />
        <div className="lms-blob lms-blob-3" />
      </div>

      {view === "login" && <LmsLogin onSuccess={handleLoginSuccess} />}
      {view === "dashboard" && memberInfo && (
        <LmsDashboard
          member={memberInfo}
          isFreeUser={isFreeUser}
          onOpenCourse={handleOpenCourse}
          onLogout={handleLogout}
        />
      )}
      {view === "course" && selectedCourse && session && (
        <LmsCourseView
          course={selectedCourse}
          phoneNumber={session.phone_number}
          memberName={session.member_name}
          isFreeUser={isFreeUser}
          selectedLesson={selectedLesson}
          onSelectLesson={setSelectedLesson}
          onBack={handleBackToDashboard}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════
// LOGIN & WELCOMING REGISTRATION SCREEN
// ══════════════════════════════════════════════
interface LoginProps {
  onSuccess: (info: MemberInfo, session: ReturnType<typeof getLmsSession>) => void;
}

function LmsLogin({ onSuccess }: LoginProps) {
  // Check URL query parameters (e.g. ?ref=welcoming or ?tab=free)
  const isWelcomingParam =
    typeof window !== "undefined" &&
    (window.location.search.includes("welcoming") ||
      window.location.search.includes("free") ||
      window.location.search.includes("starter"));

  const [activeTab, setActiveTab] = useState<"free" | "vip">(() =>
    isWelcomingParam ? "free" : "free",
  );

  // Free claim state
  const [name, setName] = useState("");
  const [freePhone, setFreePhone] = useState("");
  const [freeLoading, setFreeLoading] = useState(false);
  const [freeError, setFreeError] = useState("");

  // VIP login state
  const [vipPhone, setVipPhone] = useState("");
  const [vipLoading, setVipLoading] = useState(false);
  const [vipError, setVipError] = useState("");
  const [step, setStep] = useState<"input" | "verifying">("input");

  // Handle Free Starter Kit Claim
  const handleFreeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !freePhone.trim()) return;
    setFreeLoading(true);
    setFreeError("");

    try {
      const result = await claimFreeProspectAccess({
        name: name.trim(),
        rawPhone: freePhone.trim(),
        source: isWelcomingParam ? "welcoming_group" : "free_claim",
      });

      if (result.success && result.session && result.member) {
        onSuccess(result.member, getLmsSession());
      } else {
        setFreeError(result.error || "Gagal mengklaim akses gratis.");
      }
    } catch {
      setFreeError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setFreeLoading(false);
    }
  };

  // Handle VIP Member Login
  const handleVipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipPhone.trim()) return;
    setVipLoading(true);
    setVipError("");
    setStep("verifying");

    try {
      const result = await lmsLogin(vipPhone.trim());
      if (result.success && result.session && result.member) {
        onSuccess(result.member, getLmsSession());
      } else {
        setVipError(result.error || "Login gagal.");
        setStep("input");
      }
    } catch {
      setVipError("Terjadi kesalahan. Coba lagi.");
      setStep("input");
    } finally {
      setVipLoading(false);
    }
  };

  return (
    <div className="lms-login-wrap">
      <div className="lms-login-card">
        {/* Welcoming Group Special Banner */}
        {isWelcomingParam && (
          <div className="lms-welcoming-notice">
            <span className="lms-welcoming-badge">🌸 Anggota Baru Grup Komunitas</span>
            <p className="lms-welcoming-text">
              Selamat datang, Bunda! Silakan klaim Starter Kit Pemulihan Batin gratis di bawah ini.
            </p>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="lms-login-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "free"}
            className={`lms-tab-btn ${activeTab === "free" ? "active" : ""}`}
            onClick={() => setActiveTab("free")}
          >
            <span className="lms-tab-icon">🎁</span>
            <span>Klaim Akses Gratis</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "vip"}
            className={`lms-tab-btn ${activeTab === "vip" ? "active" : ""}`}
            onClick={() => setActiveTab("vip")}
          >
            <span className="lms-tab-icon">⭐</span>
            <span>Member VIP</span>
          </button>
        </div>

        {/* TAB 1: FREE PROSPECT CLAIM */}
        {activeTab === "free" && (
          <div className="lms-tab-content">
            <div className="lms-login-header">
              <div className="lms-logo-ring">
                <span className="lms-logo-icon">🌿</span>
              </div>
              <h1 className="lms-login-title">Starter Kit Pemulihan</h1>
              <p className="lms-login-subtitle">Akses Gratis Anggota Komunitas</p>
              <p className="lms-login-desc">
                Ruang aman bagi bunda untuk mulai mengurai lelah batin, menenangkan cemas, dan
                memeluk diri. Masukkan nama & nomor WhatsApp untuk membuka 3 materi pengantar.
              </p>
            </div>

            <form className="lms-login-form" onSubmit={handleFreeSubmit}>
              <div className="lms-input-group">
                <label className="lms-label" htmlFor="lms-free-name">
                  Nama Bunda
                </label>
                <div className="lms-input-wrap">
                  <span className="lms-input-prefix">🌷</span>
                  <input
                    id="lms-free-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Contoh: Bunda Sarah…"
                    className="lms-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={freeLoading}
                  />
                </div>
              </div>

              <div className="lms-input-group">
                <label className="lms-label" htmlFor="lms-free-phone">
                  Nomor WhatsApp Aktif
                </label>
                <div className="lms-input-wrap">
                  <span className="lms-input-prefix">📱</span>
                  <input
                    id="lms-free-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="0812-3456-7890…"
                    className="lms-input"
                    value={freePhone}
                    onChange={(e) => setFreePhone(e.target.value)}
                    disabled={freeLoading}
                  />
                </div>
                <p className="lms-input-hint">
                  Akses langsung aktif seketika tanpa password & tanpa biaya apapun.
                </p>
              </div>

              {/* Free Benefits Checklist */}
              <div className="lms-free-perks-box">
                <div className="lms-free-perk-item">
                  <span>🎧</span>
                  <span>Audio Relaksasi Saraf Vagus 5 Menit</span>
                </div>
                <div className="lms-free-perk-item">
                  <span>📝</span>
                  <span>Lembar Jurnal Pemicu Emosi 3 Hari</span>
                </div>
                <div className="lms-free-perk-item">
                  <span>🎥</span>
                  <span>Video Sambutan & Ruang Aman Mas Aldi</span>
                </div>
              </div>

              {freeError && (
                <div className="lms-error-box" role="alert">
                  <span>⚠️</span>
                  <span>{freeError}</span>
                </div>
              )}

              <button
                id="lms-claim-free-btn"
                type="submit"
                className="lms-btn-primary"
                disabled={freeLoading || !name.trim() || !freePhone.trim()}
              >
                {freeLoading ? "Membuka Akses…" : "Mulai Akses Starter Kit Gratis ✨"}
              </button>
            </form>

            <div className="lms-login-footer">
              <p>Sudah terdaftar sebagai Member VIP?</p>
              <button type="button" className="lms-link-btn" onClick={() => setActiveTab("vip")}>
                Masuk lewat tab Member VIP →
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: VIP MEMBER LOGIN */}
        {activeTab === "vip" && (
          <div className="lms-tab-content">
            <div className="lms-login-header">
              <div className="lms-logo-ring">
                <span className="lms-logo-icon">⭐</span>
              </div>
              <h1 className="lms-login-title">Portal Member VIP</h1>
              <p className="lms-login-subtitle">Kelas Eksklusif Pemulihan</p>
              <p className="lms-login-desc">
                Selamat datang kembali, Bunda 💛 Masukkan nomor HP yang terdaftar pada saat membeli
                paket membership.
              </p>
            </div>

            <form className="lms-login-form" onSubmit={handleVipSubmit}>
              <div className="lms-input-group">
                <label className="lms-label" htmlFor="lms-vip-phone">
                  Nomor HP / WhatsApp
                </label>
                <div className="lms-input-wrap">
                  <span className="lms-input-prefix">📱</span>
                  <input
                    id="lms-vip-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="0812-3456-7890…"
                    className="lms-input"
                    value={vipPhone}
                    onChange={(e) => setVipPhone(e.target.value)}
                    disabled={vipLoading}
                  />
                </div>
                <p className="lms-input-hint">
                  Gunakan nomor yang sama saat kamu membeli paket membership.
                </p>
              </div>

              {vipError && (
                <div className="lms-error-box" role="alert">
                  <span>⚠️</span>
                  <span>{vipError}</span>
                </div>
              )}

              {step === "verifying" && (
                <div className="lms-verifying-box">
                  <div className="lms-spinner" />
                  <span>Sedang memverifikasi membership kamu…</span>
                </div>
              )}

              <button
                id="lms-login-btn"
                type="submit"
                className="lms-btn-primary"
                disabled={vipLoading || !vipPhone.trim()}
              >
                {vipLoading ? "Memverifikasi…" : "Masuk ke Kelas VIP ✨"}
              </button>
            </form>

            <div className="lms-login-footer">
              <p>Belum punya membership VIP?</p>
              <div className="flex flex-col gap-1 items-center">
                <button
                  type="button"
                  className="lms-link-btn text-rose-600 font-semibold"
                  onClick={() => setActiveTab("free")}
                >
                  ← Klaim Akses Gratis Starter Kit
                </button>
                <Link to="/" className="lms-link text-xs">
                  Lihat paket membership berbayar →
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════
interface DashboardProps {
  member: MemberInfo;
  isFreeUser: boolean;
  onOpenCourse: (course: LmsCourse) => void;
  onLogout: () => void;
}

function LmsDashboard({ member, isFreeUser, onOpenCourse, onLogout }: DashboardProps) {
  const [courses, setCourses] = useState<LmsCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedWelcome, setCopiedWelcome] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    getPublishedCourses().then((data) => {
      setCourses(data);
      setLoading(false);
    });
  }, []);

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(member.membership_end_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );

  const formattedEndDate = formatInWIB(member.membership_end_at, false);
  const firstName = member.name.split(" ")[0] || "Bunda";

  // Welcoming WhatsApp template generator
  const welcomingText = `🌸 *Selamat Datang Bunda di Komunitas Pemulihan Batin!* 🌸

Terima kasih sudah bergabung di ruang aman ini 💛 Sebagai langkah awal, Mas Aldi Wonk Aksan sudah menyiapkan *LMS Starter Kit Pemulihan Batin* gratis untuk Bunda:

👉 Klik untuk mulai belajar: https://aldiwonk.com/belajar?ref=welcoming
(Cukup masukkan nama & nomor WA Bunda, modul video & audio relaksasi langsung bisa diputar ✨)

Semoga ruang ini memeluk lelahnya hati Bunda ya. Salam hangat, Aldi Wonk Aksan.`;

  const handleCopyWelcoming = () => {
    navigator.clipboard.writeText(welcomingText);
    setCopiedWelcome(true);
    setTimeout(() => setCopiedWelcome(false), 3000);
  };

  return (
    <div className="lms-dashboard">
      {/* Navbar */}
      <nav className="lms-nav">
        <div className="lms-nav-brand">
          <span className="lms-nav-logo">🌸</span>
          <span className="lms-nav-title">Pusat Edukasi</span>
          {isFreeUser ? (
            <span className="lms-tier-pill free">Free Starter</span>
          ) : (
            <span className="lms-tier-pill vip">⭐ Member VIP</span>
          )}
        </div>
        <div className="lms-nav-right">
          <button
            type="button"
            className="lms-share-wa-btn"
            onClick={() => setShowShareModal(true)}
            title="Bagikan link ke grup WhatsApp"
          >
            <span>📱</span>
            <span className="hidden sm:inline">Link Sambutan Grup</span>
          </button>
          <div className="lms-nav-user">
            <div className="lms-avatar">{firstName[0]?.toUpperCase()}</div>
            <span className="lms-nav-name">{firstName}</span>
          </div>
          <button id="lms-logout-btn" className="lms-btn-ghost" onClick={onLogout}>
            Keluar
          </button>
        </div>
      </nav>

      {/* Share Modal Dialog */}
      {showShareModal && (
        <div className="lms-modal-backdrop" onClick={() => setShowShareModal(false)}>
          <div className="lms-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="lms-modal-header">
              <h3 className="text-lg font-bold text-stone-900">
                📱 Template Pesan Sambutan Grup WA
              </h3>
              <button
                type="button"
                className="lms-modal-close"
                onClick={() => setShowShareModal(false)}
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-stone-600 mb-3">
              Salin teks ini dan kirimkan setiap kali ada member / prospect baru bergabung ke grup
              WhatsApp atau Telegram:
            </p>
            <textarea
              readOnly
              className="w-full h-44 p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 font-mono leading-relaxed resize-none focus:outline-none"
              value={welcomingText}
            />
            <div className="flex gap-2 mt-4 justify-end">
              <button
                type="button"
                className="lms-btn-ghost text-xs"
                onClick={() => setShowShareModal(false)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="lms-btn-primary text-xs"
                onClick={handleCopyWelcoming}
              >
                {copiedWelcome ? "✅ Berhasil Disalin!" : "📋 Salin Pesan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero / Welcome */}
      <section className="lms-welcome">
        <div className="lms-welcome-inner">
          <div className="lms-welcome-text">
            <h2 className="lms-welcome-greeting">Halo, Bunda {firstName} 🌷</h2>
            <p className="lms-welcome-sub">
              {isFreeUser
                ? "Selamat datang di ruang aman pemulihan batin. Nikmati Starter Kit gratis yang disiapkan khusus untuk menemani langkah awal Bunda menemukan rasa damai."
                : "Kamu luar biasa karena memilih untuk pulih. Setiap langkah kecil membawamu lebih dekat ke versi terbaikmu."}
            </p>
          </div>

          <div className={`lms-membership-badge ${isFreeUser ? "lms-badge-free" : ""}`}>
            <div className="lms-badge-top">
              <span className="lms-badge-icon">{isFreeUser ? "🌿" : "✨"}</span>
              <span className="lms-badge-label">
                {isFreeUser ? "Akses Komunitas" : "Member VIP"}
              </span>
            </div>
            <div className="lms-badge-days">{isFreeUser ? "Free" : daysLeft}</div>
            <div className="lms-badge-sub">{isFreeUser ? "Starter Kit Aktif" : "hari tersisa"}</div>
            {formattedEndDate && formattedEndDate !== "-" && !isFreeUser && (
              <div className="lms-badge-date">s/d {formattedEndDate}</div>
            )}
          </div>
        </div>
      </section>

      {/* UPGRADE TEASER CARD FOR FREE USERS */}
      {isFreeUser && (
        <section className="lms-upgrade-banner-section">
          <div className="lms-upgrade-card">
            <div className="lms-upgrade-content">
              <div className="lms-upgrade-tag">
                <span>🌟</span> Ruang Pemulihan Batin Intensif
              </div>
              <h3 className="lms-upgrade-title">
                Siap Menuntaskan Akar Luka Batin & Overthinking?
              </h3>
              <p className="lms-upgrade-desc">
                Bunda saat ini memiliki akses ke <strong>Starter Kit</strong>. Untuk bimbingan
                terstruktur, audio afirmasi mendalam, dan konsultasi mingguan bersama{" "}
                <strong>Aldi Wonk Aksan</strong>, buka kelas penuh dengan Membership VIP.
              </p>

              <div className="lms-upgrade-perks">
                <div className="lms-upgrade-perk">
                  <span>✅</span>
                  <span>Akses Penuh Kelas "Memeluk Inner Child" & "Batasan Sehat"</span>
                </div>
                <div className="lms-upgrade-perk">
                  <span>✅</span>
                  <span>10+ Audio Terapi Relaksasi Saraf & Meditasi Malam</span>
                </div>
                <div className="lms-upgrade-perk">
                  <span>✅</span>
                  <span>Workbook Jurnal Terapi Reflektif Terpandu</span>
                </div>
                <div className="lms-upgrade-perk">
                  <span>✅</span>
                  <span>Sesi Tanya Jawab Langsung & Grup Intim Pemulihan</span>
                </div>
              </div>

              <div className="lms-upgrade-actions">
                <a
                  href="/#pricing"
                  className="lms-btn-primary lms-upgrade-btn"
                  id="lms-upgrade-cta"
                >
                  Buka Seluruh Kelas VIP Sekarang ✨
                </a>
                <a
                  href="https://wa.me/6281234567890?text=Halo%20Mas%20Aldi%20%2F%20Admin%2C%20saya%20anggota%20grup%20sambutan%20dan%20tertarik%20upgrade%20ke%20Membership%20VIP"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lms-btn-ghost lms-upgrade-wa"
                >
                  💬 Konsultasi via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stats bar */}
      <div className="lms-stats-bar">
        <div className="lms-stat">
          <div className="lms-stat-value">{courses.length}</div>
          <div className="lms-stat-label">Kelas Tersedia</div>
        </div>
        <div className="lms-stat-divider" />
        <div className="lms-stat">
          <div className="lms-stat-value">{courses.reduce((a, c) => a + c.total_modules, 0)}</div>
          <div className="lms-stat-label">Modul</div>
        </div>
        <div className="lms-stat-divider" />
        <div className="lms-stat">
          <div className="lms-stat-value">{isFreeUser ? "Aktif" : `${daysLeft}h`}</div>
          <div className="lms-stat-label">{isFreeUser ? "Status Akses" : "Sisa Akses"}</div>
        </div>
      </div>

      {/* Courses Grid */}
      <section className="lms-courses-section">
        <div className="lms-section-header">
          <h3 className="lms-section-title">📚 Kurikulum & Kelas Pembelajaran</h3>
          <p className="lms-section-sub">
            {isFreeUser
              ? "Pilih kelas di bawah ini. Materi Starter Kit terbuka penuh, dan materi VIP memiliki video pratinjau gratis."
              : "Mulai perjalanan pemulihan kamu dari sini."}
          </p>
        </div>

        {loading ? (
          <div className="lms-loading-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="lms-course-skeleton" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="lms-empty">
            <span>🌱</span>
            <p>Konten sedang disiapkan. Pantau terus ya Bunda!</p>
          </div>
        ) : (
          <div className="lms-courses-grid">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isFreeUser={isFreeUser}
                onOpen={() => onOpenCourse(course)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="lms-footer">
        <p>
          © 2025 Aldi Wonk Aksan · Trauma Recovery Specialist ·{" "}
          <Link to="/" className="lms-link">
            Kembali ke Beranda
          </Link>
        </p>
      </footer>
    </div>
  );
}

// ── Course Card ───────────────────────────────
function CourseCard({
  course,
  isFreeUser,
  onOpen,
}: {
  course: LmsCourse;
  isFreeUser: boolean;
  onOpen: () => void;
}) {
  const levelColors: Record<string, string> = {
    beginner: "lms-badge-green",
    intermediate: "lms-badge-amber",
    advanced: "lms-badge-red",
  };

  const isFreeStarter = course.access_tier === "free" || course.id === "course-starter-kit";

  return (
    <div
      className={`lms-course-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        !isFreeStarter && isFreeUser ? "lms-course-vip-locked" : ""
      }`}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      {/* Cover */}
      <div className="lms-course-cover">
        {course.cover_image_url ? (
          <img
            src={course.cover_image_url}
            alt={course.title}
            width={360}
            height={200}
            loading="lazy"
            className="lms-cover-img"
          />
        ) : (
          <div className="lms-cover-placeholder">
            <span>📖</span>
          </div>
        )}

        {/* Tier / Featured Badge */}
        {isFreeStarter ? (
          <span className="lms-starter-free-badge">🎁 Akses Penuh (Gratis)</span>
        ) : isFreeUser ? (
          <span className="lms-vip-locked-badge">🔒 Khusus Member VIP</span>
        ) : course.is_featured ? (
          <span className="lms-featured-badge">⭐ Featured</span>
        ) : null}

        <span className={`lms-level-badge ${levelColors[course.level] || ""}`}>
          {getLevelLabel(course.level as "beginner" | "intermediate" | "advanced")}
        </span>
      </div>

      {/* Body */}
      <div className="lms-course-body">
        <h4 className="lms-course-title">{course.title}</h4>
        <p className="lms-course-desc">{course.description}</p>
        <div className="lms-course-meta">
          <span>📂 {course.total_modules} modul</span>
          {course.total_duration_minutes > 0 && (
            <span className="tabular-nums">⏱ {formatDuration(course.total_duration_minutes)}</span>
          )}
        </div>

        <div className="lms-card-footer-action">
          {isFreeStarter ? (
            <span className="lms-btn-outline lms-course-btn inline-block text-center">
              Mulai Belajar Gratis →
            </span>
          ) : isFreeUser ? (
            <span className="lms-btn-outline lms-course-btn lms-vip-preview-btn inline-block text-center">
              Buka Modul (Ada Pratinjau) 🔒
            </span>
          ) : (
            <span className="lms-btn-outline lms-course-btn inline-block text-center">
              Mulai Belajar →
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// COURSE VIEW (Curriculum & Lesson Player)
// ══════════════════════════════════════════════
interface CourseViewProps {
  course: LmsCourse;
  phoneNumber: string;
  memberName: string;
  isFreeUser: boolean;
  selectedLesson: LmsLesson | null;
  onSelectLesson: (lesson: LmsLesson) => void;
  onBack: () => void;
  onLogout: () => void;
}

function LmsCourseView({
  course,
  phoneNumber,
  memberName,
  isFreeUser,
  selectedLesson,
  onSelectLesson,
  onBack,
  onLogout,
}: CourseViewProps) {
  const [modules, setModules] = useState<LmsModule[]>([]);
  const [progress, setProgress] = useState<LmsProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isCourseVip = course.access_tier === "vip" || course.id !== "course-starter-kit";

  useEffect(() => {
    setLoading(true);
    Promise.all([getModulesByCourse(course.id), getMemberProgress(phoneNumber, course.id)]).then(
      ([mods, prog]) => {
        setModules(mods);
        setProgress(prog);
        // Auto-select first lesson if none selected
        if (!selectedLesson && mods.length > 0 && mods[0].lessons?.length) {
          onSelectLesson(mods[0].lessons[0]);
        }
        setLoading(false);
      },
    );
  }, [course.id]);

  const totalLessons = modules.reduce((a, m) => a + (m.lessons?.length || 0), 0);
  const completedLessons = progress.filter((p) => p.is_completed).length;
  const progressPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const isCompleted = (lessonId: string) =>
    progress.some((p) => p.lesson_id === lessonId && p.is_completed);

  // Determine if a lesson is locked for free users
  const isLessonLocked = (lesson: LmsLesson) => {
    if (!isFreeUser) return false;
    if (!isCourseVip) return false; // Starter kit is always free
    return !lesson.is_preview; // If not preview, it's locked for free users
  };

  const handleMarkComplete = async () => {
    if (!selectedLesson) return;
    const result = await markLessonComplete(phoneNumber, selectedLesson.id, course.id);
    if (result.success) {
      setProgress((prev) => {
        const existing = prev.find((p) => p.lesson_id === selectedLesson.id);
        if (existing) {
          return prev.map((p) =>
            p.lesson_id === selectedLesson.id
              ? { ...p, is_completed: true, completed_at: new Date().toISOString() }
              : p,
          );
        }
        return [
          ...prev,
          {
            id: crypto.randomUUID(),
            phone_number: phoneNumber,
            lesson_id: selectedLesson.id,
            course_id: course.id,
            is_completed: true,
            completed_at: new Date().toISOString(),
            watch_duration_seconds: 0,
            last_position_seconds: 0,
          },
        ];
      });
    }
  };

  const selectedIsLocked = selectedLesson ? isLessonLocked(selectedLesson) : false;
  const selectedIsPreview =
    isFreeUser && isCourseVip && selectedLesson ? selectedLesson.is_preview : false;

  return (
    <div className="lms-course-view">
      {/* Top Nav */}
      <nav className="lms-course-nav">
        <button className="lms-btn-ghost" onClick={onBack} id="lms-back-btn">
          ← Kembali
        </button>
        <div className="lms-course-nav-center">
          <span className="lms-course-nav-title">{course.title}</span>
          <div className="lms-progress-pill">
            <div className="lms-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="lms-progress-text">
            {completedLessons}/{totalLessons} selesai
          </span>
        </div>
        <div className="lms-course-nav-right">
          {isFreeUser && (
            <a href="/#pricing" className="lms-nav-upgrade-pill hidden sm:inline-flex">
              ⭐ Upgrade VIP
            </a>
          )}
          <div className="lms-avatar lms-avatar-sm">{memberName[0]?.toUpperCase()}</div>
          <button
            id="lms-course-logout-btn"
            className="lms-btn-ghost lms-btn-sm"
            onClick={onLogout}
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* Main Layout */}
      <div className="lms-course-layout">
        {/* Sidebar */}
        <aside className={`lms-sidebar ${sidebarOpen ? "lms-sidebar-open" : ""}`}>
          <div className="lms-sidebar-header">
            <h4 className="lms-sidebar-title">Kurikulum</h4>
            <button
              className="lms-sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              id="lms-sidebar-toggle"
            >
              {sidebarOpen ? "✕" : "☰"}
            </button>
          </div>

          {loading ? (
            <div className="lms-sidebar-loading">
              <div className="lms-spinner" />
            </div>
          ) : (
            <div className="lms-sidebar-modules">
              {modules.map((mod, mi) => (
                <div key={mod.id} className="lms-sidebar-module">
                  <div className="lms-sidebar-module-header">
                    <span className="lms-module-num">Modul {mi + 1}</span>
                    <span className="lms-module-name">{mod.title}</span>
                  </div>
                  <div className="lms-sidebar-lessons">
                    {(mod.lessons || []).map((lesson) => {
                      const done = isCompleted(lesson.id);
                      const active = selectedLesson?.id === lesson.id;
                      const locked = isLessonLocked(lesson);

                      return (
                        <button
                          key={lesson.id}
                          id={`lms-lesson-${lesson.id}`}
                          className={`lms-sidebar-lesson ${
                            active ? "lms-lesson-active" : ""
                          } ${done ? "lms-lesson-done" : ""} ${
                            locked ? "lms-lesson-locked-sidebar" : ""
                          }`}
                          onClick={() => onSelectLesson(lesson)}
                        >
                          <span className="lms-lesson-status">
                            {locked ? "🔒" : done ? "✅" : active ? "▶️" : "○"}
                          </span>
                          <span className="lms-lesson-name">{lesson.title}</span>
                          {locked ? (
                            <span className="lms-lesson-locked-pill">VIP</span>
                          ) : lesson.video_duration_minutes > 0 ? (
                            <span className="lms-lesson-dur">{lesson.video_duration_minutes}m</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Content Area */}
        <main className="lms-content-area">
          {!selectedLesson ? (
            <div className="lms-content-empty">
              <span>📖</span>
              <p>Pilih pelajaran dari menu di sebelah kiri untuk mulai belajar.</p>
            </div>
          ) : selectedIsLocked ? (
            <LockedLessonTeaser lesson={selectedLesson} course={course} />
          ) : (
            <LessonPlayer
              lesson={selectedLesson}
              isCompleted={isCompleted(selectedLesson.id)}
              isPreview={selectedIsPreview}
              onMarkComplete={handleMarkComplete}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// ── Locked Lesson Teaser (Freemium Upsell) ────
function LockedLessonTeaser({ lesson, course }: { lesson: LmsLesson; course: LmsCourse }) {
  return (
    <div className="lms-locked-container">
      <div className="lms-locked-card">
        <div className="lms-locked-icon-wrap">
          <span className="lms-locked-icon">🔒</span>
        </div>
        <span className="lms-locked-tag">Materi Khusus Member VIP</span>
        <h2 className="lms-locked-title">{lesson.title}</h2>
        <p className="lms-locked-sub">
          {lesson.description ||
            `Pelajaran ini merupakan bagian dari kelas lanjutan "${course.title}". Dirancang untuk mendampingi bunda memproses akar luka batin secara mendalam dan terarah.`}
        </p>

        {lesson.video_duration_minutes > 0 && (
          <div className="lms-locked-duration">
            ⏱ Durasi materi: {lesson.video_duration_minutes} menit pembelajaran terpandu
          </div>
        )}

        <div className="lms-locked-perks">
          <h4 className="lms-locked-perks-title">
            Yang Akan Bunda Dapatkan dengan Membership VIP:
          </h4>
          <ul className="lms-locked-perks-list">
            <li>
              <span>🌸</span>
              <div>
                <strong>Akses Penuh Semua Kelas Pemulihan:</strong> Bimbingan komprehensif mengurai
                inner child & luka relasi keluarga.
              </div>
            </li>
            <li>
              <span>🎧</span>
              <div>
                <strong>Audio Terapi & Relaksasi Saraf:</strong> Panduan audio menenangkan hati saat
                cemas, marah, atau mom guilt melanda.
              </div>
            </li>
            <li>
              <span>📝</span>
              <div>
                <strong>Workbook Jurnal Refleksi Mandiri:</strong> Lembar kerja terarah untuk
                mengidentifikasi pola pemicu emosi.
              </div>
            </li>
            <li>
              <span>💬</span>
              <div>
                <strong>Ruang Diskusi & Sesi Tanya Jawab:</strong> Bimbingan langsung bersama Aldi
                Wonk Aksan.
              </div>
            </li>
          </ul>
        </div>

        <div className="lms-locked-actions">
          <a
            href="/#pricing"
            className="lms-btn-primary lms-locked-cta"
            id="lms-upgrade-from-lesson-btn"
          >
            Buka Akses Penuh Membership VIP ✨
          </a>
          <a
            href="https://wa.me/6281234567890?text=Halo%20Mas%20Aldi%20%2F%20Admin%2C%20saya%20anggota%20grup%20sambutan%20dan%20tertarik%20upgrade%20ke%20Membership%20VIP"
            target="_blank"
            rel="noopener noreferrer"
            className="lms-btn-ghost lms-locked-wa"
          >
            💬 Konsultasi via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

// ── Lesson Player ─────────────────────────────
function LessonPlayer({
  lesson,
  isCompleted,
  isPreview,
  onMarkComplete,
}: {
  lesson: LmsLesson;
  isCompleted: boolean;
  isPreview?: boolean;
  onMarkComplete: () => void;
}) {
  // Convert YouTube URL to embed format
  const getYoutubeEmbed = (url: string) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]+)/,
    );
    if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
    if (url.includes("youtube.com/embed/")) return url;
    return url;
  };

  const embedUrl = lesson.video_url ? getYoutubeEmbed(lesson.video_url) : null;

  return (
    <div className="lms-lesson-player">
      {/* Free Preview Notice Banner */}
      {isPreview && (
        <div className="lms-preview-gift-banner">
          <span className="lms-preview-icon">🎁</span>
          <div className="lms-preview-text">
            <strong>Pratinjau Gratis Anggota Komunitas:</strong> Nikmati bagian pembuka kelas ini
            secara cuma-cuma. Untuk membuka sisa modul lanjutan, silakan upgrade ke Member VIP.
          </div>
          <a href="/#pricing" className="lms-preview-upgrade-link">
            Upgrade VIP →
          </a>
        </div>
      )}

      {/* Video */}
      {lesson.content_type === "video" && embedUrl && (
        <div className="lms-video-wrap">
          <iframe
            src={embedUrl}
            title={lesson.title}
            className="lms-video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Audio */}
      {lesson.content_type === "audio" && lesson.audio_url && (
        <div className="lms-audio-wrap">
          <div className="lms-audio-art">🎧</div>
          <div className="text-center mb-2">
            <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
              Audio Panduan Pemulihan
            </span>
            <p className="text-sm text-stone-600 mt-1">
              Pasang earphone dan nikmati ruang tenang ini dalam posisi rileks.
            </p>
          </div>
          <audio controls className="lms-audio" src={lesson.audio_url} />
        </div>
      )}

      {/* PDF */}
      {lesson.content_type === "pdf" && lesson.pdf_url && (
        <div className="lms-pdf-wrap">
          <a
            href={lesson.pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            className="lms-btn-primary"
            id="lms-pdf-open-btn"
          >
            📄 Buka Lembar Panduan PDF
          </a>
        </div>
      )}

      {/* Lesson Info */}
      <div className="lms-lesson-info">
        <div className="lms-lesson-header">
          <div>
            <h2 className="lms-lesson-title">{lesson.title}</h2>
            {lesson.description && <p className="lms-lesson-desc">{lesson.description}</p>}
          </div>
          <button
            id="lms-mark-complete-btn"
            className={`lms-complete-btn ${isCompleted ? "lms-complete-done" : ""}`}
            onClick={!isCompleted ? onMarkComplete : undefined}
            disabled={isCompleted}
          >
            {isCompleted ? "✅ Selesai" : "Tandai Selesai"}
          </button>
        </div>

        {/* Article Content */}
        {lesson.article_content && (
          <div
            className="lms-article-content"
            dangerouslySetInnerHTML={{ __html: lesson.article_content }}
          />
        )}

        {/* Encouragement */}
        <div className="lms-encouragement">
          <span>💛</span>
          <p>
            Bunda sedang dalam perjalanan yang luar biasa. Berikan ruang kasih sayang untuk dirimu
            hari ini, karena setiap langkah kecil berarti besar.
          </p>
        </div>
      </div>
    </div>
  );
}
