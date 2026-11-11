import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
import {
  getActiveWhatsappNumber,
  getActiveCompanionWhatsappNumber,
  getActiveAiWhatsappNumber,
  formatPhoneForDisplay,
} from "../lib/site";
import { useMarketingConfig } from "../lib/content-store";
import { PdfViewer } from "../components/site/pdf-viewer";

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
  const [allCourses, setAllCourses] = useState<LmsCourse[]>([]);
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

  // Listen to course updates from Admin panel or other tabs
  useEffect(() => {
    const handleCoursesUpdated = () => {
      getPublishedCourses().then((courses) => {
        if (courses && courses.length > 0) {
          setAllCourses(courses);
          setSelectedCourse((prev) => {
            if (!prev) return courses[0] || null;
            const updated = courses.find((c) => c.id === prev.id || c.slug === prev.slug);
            return updated || prev || null;
          });
        }
      });
    };
    window.addEventListener("lms-courses-updated", handleCoursesUpdated);
    window.addEventListener("storage", handleCoursesUpdated);
    return () => {
      window.removeEventListener("lms-courses-updated", handleCoursesUpdated);
      window.removeEventListener("storage", handleCoursesUpdated);
    };
  }, []);

  useEffect(() => {
    if (session) {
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
        entitlement_type: session.entitlement_type,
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
            entitlement_type: liveInfo.entitlement_type,
          };
          setSession(updatedSession);
          setLmsSession(updatedSession);
        }
      });

      // Direct-to-Content: Otomatis buka materi kelas terakhir atau kelas utama
      getPublishedCourses().then((courses) => {
        if (courses && courses.length > 0) {
          setAllCourses(courses);
          const savedCourseId =
            typeof window !== "undefined"
              ? localStorage.getItem("lms_last_active_course_id")
              : null;
          const savedCourse = savedCourseId
            ? courses.find((c) => c.id === savedCourseId || c.slug === savedCourseId)
            : null;
          const target =
            savedCourse ||
            (isFree
              ? courses.find((c) => c.access_tier === "free") || courses[0]
              : courses.find((c) => c.access_tier === "vip") || courses[0]);
          if (target) {
            setSelectedCourse((prev) => prev || target);
            setView((prev) => (prev === "login" ? "course" : prev));
            return;
          }
        }
        setView((prev) => (prev === "login" ? "dashboard" : prev));
      });
    } else {
      setView("login");
    }
  }, [session?.phone_number, handleLogout]);

  const handleLoginSuccess = useCallback(
    async (info: MemberInfo, newSession: ReturnType<typeof getLmsSession>) => {
      setSession(newSession);
      setMemberInfo(info);

      // Direct-to-Content: Begitu nomor masuk, langsung buka materi dan tonton
      try {
        const courses = await getPublishedCourses();
        if (courses && courses.length > 0) {
          setAllCourses(courses);
          const isFree = info.tier === "free" || info.status === "free_prospect";
          const savedCourseId =
            typeof window !== "undefined"
              ? localStorage.getItem("lms_last_active_course_id")
              : null;
          const savedCourse = savedCourseId
            ? courses.find((c) => c.id === savedCourseId || c.slug === savedCourseId)
            : null;
          const target =
            savedCourse ||
            (isFree
              ? courses.find((c) => c.access_tier === "free") || courses[0]
              : courses.find((c) => c.access_tier === "vip") || courses[0]);
          if (target) {
            setSelectedCourse(target);
            setSelectedLesson(null);
            setView("course");
            return;
          }
        }
      } catch (err) {
        console.error("Gagal auto-open materi:", err);
      }
      setView("dashboard");
    },
    [],
  );

  const handleOpenCourse = useCallback((course: LmsCourse) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("lms_last_active_course_id", course.id);
    }
    setSelectedCourse(course);
    setSelectedLesson(null);
    setView("course");
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setView("dashboard");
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
          allCourses={allCourses}
          phoneNumber={session.phone_number}
          memberName={session.member_name}
          isFreeUser={isFreeUser}
          selectedLesson={selectedLesson}
          onSelectLesson={setSelectedLesson}
          onSwitchCourse={handleOpenCourse}
          onBack={handleBackToDashboard}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════
// OFFER & LOGIN GATEWAY SCREEN
// ══════════════════════════════════════════════
interface LoginProps {
  onSuccess: (info: MemberInfo, session: ReturnType<typeof getLmsSession>) => void;
}

function LmsLogin({ onSuccess }: LoginProps) {
  // Phone login form fields (with optional pre-fill from ?phone= or ?wa=)
  const [loginPhone, setLoginPhone] = useState(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      return p.get("phone") || p.get("wa") || "";
    }
    return "";
  });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginStep, setLoginStep] = useState<"input" | "verifying">("input");

  // Handle Member Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhone.trim()) return;
    setLoginLoading(true);
    setLoginError("");
    setLoginStep("verifying");

    try {
      const result = await lmsLogin(loginPhone.trim());
      if (result.success && result.session && result.member) {
        onSuccess(result.member, getLmsSession());
      } else {
        setLoginError(
          result.error ||
            "Nomor WhatsApp tidak terdaftar. Pastikan nomor yang dimasukkan sama dengan saat pembayaran.",
        );
        setLoginStep("input");
      }
    } catch {
      setLoginError("Terjadi kesalahan jaringan. Silakan coba beberapa saat lagi.");
      setLoginStep("input");
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="lms-login-wrap">
      <div className="lms-login-card" style={{ maxWidth: "440px", margin: "0 auto" }}>
        {/* Header */}
        <div className="lms-login-header">
          <div className="lms-logo-ring">
            <span className="lms-logo-icon">🌸</span>
          </div>
          <h1 className="lms-login-title">Masuk ke Ruang Belajar</h1>
          <p className="lms-login-subtitle">Program Pemulihan Batin 7 Hari</p>
          <p className="lms-login-desc">
            Selamat datang kembali, Bunda 💛 Masukkan nomor WhatsApp aktif yang terdaftar saat pembayaran untuk langsung mengakses materi pemulihan.
          </p>
        </div>

        {/* Form */}
        <form className="lms-login-form" onSubmit={handleLoginSubmit}>
          <div className="lms-input-group">
            <label className="lms-label" htmlFor="lms-phone-input">
              Nomor WhatsApp Terdaftar
            </label>
            <div className="lms-input-wrap">
              <span className="lms-input-prefix">📱</span>
              <input
                id="lms-phone-input"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                spellCheck={false}
                className="lms-input"
                placeholder="0812-3456-7890…"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                disabled={loginLoading}
                autoFocus
              />
            </div>
            <p className="lms-input-hint">
              Gunakan nomor yang sama saat Bunda melakukan konfirmasi transfer / pembayaran.
            </p>
          </div>

          {loginError && (
            <div className="lms-error-box" role="alert" aria-live="polite">
              <span>⚠️</span>
              <span>{loginError}</span>
            </div>
          )}

          {loginStep === "verifying" && (
            <div className="lms-verifying-box">
              <div className="lms-spinner" />
              <span>Sedang memverifikasi akses membership Bunda…</span>
            </div>
          )}

          <button
            id="lms-login-btn"
            type="submit"
            className="lms-btn-primary"
            disabled={loginLoading || !loginPhone.trim()}
          >
            {loginLoading ? "Memverifikasi…" : "Masuk ke Ruang Belajar ✨"}
          </button>
        </form>

        {/* Footer */}
        <div className="lms-login-footer">
          <p>Belum terdaftar atau butuh bantuan?</p>
          <a
            href={`https://wa.me/${getActiveWhatsappNumber()}?text=${encodeURIComponent(
              "Halo Mas Aldi, saya sudah bayar tapi butuh bantuan login ke Ruang Belajar LMS.",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="lms-link font-semibold"
          >
            Hubungi Bantuan WhatsApp Mas Aldi →
          </a>
        </div>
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
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [renewPlan, setRenewPlan] = useState<"premium_companion" | "lms_only">("premium_companion");
  const [renewLoading, setRenewLoading] = useState(false);
  const [renewSuccessMsg, setRenewSuccessMsg] = useState("");
  const [renewError, setRenewError] = useState("");
  const [liveMember, setLiveMember] = useState<MemberInfo>(member);

  useEffect(() => {
    setLiveMember(member);
  }, [member]);

  useEffect(() => {
    getPublishedCourses().then((data) => {
      setCourses(data);
      setLoading(false);
    });
  }, []);

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(liveMember.membership_end_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );

  const formattedEndDate = formatInWIB(liveMember.membership_end_at, false);
  const firstName = liveMember.name.split(" ")[0] || "Bunda";
  const entitlement = liveMember.entitlement_type || "premium_companion";

  const marketingConfig = useMarketingConfig();
  const mainWaNumber = getActiveWhatsappNumber(marketingConfig);
  const companionWaNumber = getActiveCompanionWhatsappNumber(marketingConfig);
  const aiWaNumber = getActiveAiWhatsappNumber(marketingConfig);
  const formattedCompanionPhone = formatPhoneForDisplay(companionWaNumber);
  const formattedAiPhone = formatPhoneForDisplay(aiWaNumber);

  const isAdmin =
    typeof window !== "undefined" &&
    (window.location.search.includes("admin=1") ||
      liveMember.phone_number?.includes("87858087062") ||
      liveMember.phone_number?.includes(mainWaNumber) ||
      liveMember.name.toLowerCase().includes("admin") ||
      liveMember.name.toLowerCase().includes("aldi"));

  const waCompanionUrl = `https://wa.me/${companionWaNumber}?text=${encodeURIComponent(
    `Halo Teman Siaga & Mas Aldi, saya Bunda ${firstName}. Saya member ruang pemulihan batin. Saat ini saya butuh teman cerita & pendampingan batin...`
  )}`;
  const waDashboardAiUrl = `https://wa.me/${aiWaNumber}?text=${encodeURIComponent(
    `Halo AI Penggali Akar Luka Batin, saya Bunda ${firstName}. Saya ingin mulai sesi refleksi untuk menggali akar luka batin saya.`
  )}`;

  // Welcoming WhatsApp template generator
  const welcomingText = `🌸 *Selamat Datang Bunda di Komunitas Pemulihan Batin!* 🌸

Terima kasih sudah melangkah ke ruang aman ini 💛 Sebagai hadiah sambutan, Mas Aldi Wonk Aksan sudah menyiapkan *Starter Kit & Ruang Sambutan Pemulihan Batin* gratis khusus untuk Bunda:

👉 *Akses materi gratis Bunda di sini:*
https://www.aldiwonkaksan.com/sambutan

(Bunda bisa langsung akses video panduan & audio afirmasi/relaksasi gratis tanpa perlu login member VIP ✨)

Semoga ruang ini menjadi tempat berteduh yang menenangkan bagi hati dan jiwa Bunda. Salam hangat, Mas Aldi Wonk Aksan.`;

  const handleCopyWelcoming = () => {
    navigator.clipboard.writeText(welcomingText);
    setCopiedWelcome(true);
    setTimeout(() => setCopiedWelcome(false), 3000);
  };

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRenewLoading(true);
    setRenewError("");
    setRenewSuccessMsg("");

    try {
      const packageName =
        renewPlan === "lms_only"
          ? "Program Pemulihan Mandiri 7 Hari"
          : "Paket 7 Hari Special Bonus";

      const res = await fetch("/api/membership/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: liveMember.name,
          phone_number: liveMember.phone_number,
          package_days: 7,
          entitlement_type: renewPlan,
          notes: `Perpanjangan 7 Hari: ${packageName}`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setRenewError(data.error || "Gagal memperpanjang paket.");
        setRenewLoading(false);
        return;
      }

      setRenewSuccessMsg(
        `✅ Berhasil! Masa aktif bertambah 7 hari dengan tipe: ${renewPlan === "lms_only" ? "Belajar Mandiri" : "Teman Siaga VIP"}.`,
      );
      // Refresh member details
      const updated = await getMemberDetails(liveMember.phone_number);
      if (updated) {
        setLiveMember(updated);
      }
    } catch {
      setRenewError("Terjadi kendala jaringan saat perpanjangan.");
    } finally {
      setRenewLoading(false);
    }
  };

  return (
    <div className="lms-dashboard">
      {/* Navbar */}
      <nav className="lms-nav">
        <div className="lms-nav-brand">
          <span className="lms-nav-logo">🌸</span>
          <span className="lms-nav-title">Ruang Pemulihan Batin</span>
          {isFreeUser ? (
            <span className="lms-tier-pill free">🌿 Starter Kit Gratis</span>
          ) : entitlement === "lms_only" ? (
            <span
              className="lms-tier-pill"
              style={{
                background: "rgba(14, 165, 233, 0.15)",
                color: "#0284c7",
                border: "1px solid rgba(14, 165, 233, 0.35)",
                fontSize: "0.72rem",
                fontWeight: 700,
                padding: "0.25rem 0.6rem",
                borderRadius: "100px",
              }}
            >
              🌿 Belajar Mandiri
            </span>
          ) : (
            <span className="lms-tier-pill vip">⭐ Pendampingan Teman Siaga</span>
          )}
        </div>
        <div className="lms-nav-right">
          {!isFreeUser && daysLeft <= 2 && (
            <button
              type="button"
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/15 text-amber-900 border border-amber-500/30 hover:bg-amber-500/25 transition-all flex items-center gap-1"
              onClick={() => {
                setShowRenewModal(true);
                setRenewSuccessMsg("");
                setRenewError("");
              }}
              title="Masa aktif hampir selesai (+7 Hari)"
            >
              <span>⚡</span>
              <span>Sisa {daysLeft} Hari · Perpanjang</span>
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              className="lms-share-wa-btn"
              onClick={() => setShowShareModal(true)}
              title="Bagikan link ke grup WhatsApp"
            >
              <span>📱</span>
              <span className="hidden sm:inline">Link Sambutan Grup</span>
            </button>
          )}
          <div className="lms-nav-user">
            <div className="lms-avatar">{firstName[0]?.toUpperCase()}</div>
            <span className="lms-nav-name">Bunda {firstName}</span>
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

      {/* Renewal Modal Dialog */}
      {showRenewModal && (
        <div className="lms-modal-backdrop" onClick={() => setShowRenewModal(false)}>
          <div className="lms-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px" }}>
            <div className="lms-modal-header">
              <h3 className="text-base font-bold text-stone-900">
                ⚡ Perpanjang / Upgrade Paket 7 Hari
              </h3>
              <button
                type="button"
                className="lms-modal-close"
                onClick={() => setShowRenewModal(false)}
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-stone-600 mb-4">
              Perpanjangan akan menambahkan <strong>7 hari</strong> ke masa aktif Bunda tanpa
              mengurangi sisa hari yang masih berjalan.
            </p>

            <form onSubmit={handleRenewSubmit} className="space-y-3">
              {/* Radio options */}
              <div
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  renewPlan === "premium_companion"
                    ? "border-amber-500 bg-amber-50/70 shadow-xs"
                    : "border-stone-200 hover:border-stone-300"
                }`}
                onClick={() => setRenewPlan("premium_companion")}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="renewPlan"
                      checked={renewPlan === "premium_companion"}
                      onChange={() => setRenewPlan("premium_companion")}
                      className="text-amber-600"
                    />
                    <span className="font-bold text-xs text-stone-900">
                      Paket 7 Hari Special Bonus
                    </span>
                  </div>
                  <span className="text-xs font-bold text-amber-800">Rp 97.000</span>
                </div>
                <p className="text-[11px] text-stone-600 pl-5">
                  LMS 7 hari + Pendampingan penuh akar luka batin via WhatsApp + Konsultasi nomor premium (Entitlement: premium_companion).
                </p>
              </div>

              <div
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  renewPlan === "lms_only"
                    ? "border-sky-500 bg-sky-50/70 shadow-xs"
                    : "border-stone-200 hover:border-stone-300"
                }`}
                onClick={() => setRenewPlan("lms_only")}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="renewPlan"
                      checked={renewPlan === "lms_only"}
                      onChange={() => setRenewPlan("lms_only")}
                      className="text-sky-600"
                    />
                    <span className="font-bold text-xs text-stone-900">
                      Program Pemulihan Mandiri 7 Hari
                    </span>
                  </div>
                  <span className="text-xs font-bold text-sky-800">Rp 56.000</span>
                </div>
                <p className="text-[11px] text-stone-600 pl-5">
                  Akses LMS 7 hari, belajar mandiri, tanpa pendampingan chat WhatsApp (Entitlement: lms_only).
                </p>
              </div>

              {renewError && (
                <div className="lms-error-box text-xs">
                  <span>⚠️</span>
                  <span>{renewError}</span>
                </div>
              )}

              {renewSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 font-medium">
                  {renewSuccessMsg}
                </div>
              )}

              <div className="flex gap-2 pt-2 justify-end">
                <button
                  type="button"
                  className="lms-btn-ghost text-xs"
                  onClick={() => setShowRenewModal(false)}
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  className="lms-btn-primary text-xs"
                  disabled={renewLoading}
                >
                  {renewLoading
                    ? "Memproses…"
                    : `Konfirmasi Perpanjang (${renewPlan === "lms_only" ? "Rp 56.000" : "Rp 97.000"}) ➔`}
                </button>
              </div>

              <div className="pt-3 text-center border-t border-stone-200 mt-2">
                <p className="text-[11.5px] text-stone-600">
                  Ingin perpanjang <strong>14 Hari (Rp 149rb)</strong> atau <strong>30 Hari (Rp 199rb)</strong> lebih hemat?{" "}
                  <a
                    href="/membership"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 font-bold hover:underline inline-block mt-0.5"
                  >
                    Lihat Pilihan Paket Membership Lengkap →
                  </a>
                </p>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hero / Welcome & Status Hub */}
      <section className="lms-welcome">
        <div className="lms-welcome-inner">
          <div className="lms-welcome-text">
            <div className="lms-welcome-pill-tag">
              {isFreeUser ? "🌸 Ruang Belajar Gratis" : "🌷 Ruang Aman Pemulihan Bunda"}
            </div>
            <h2 className="lms-welcome-greeting">Halo, Bunda {firstName} 🌷</h2>
            <p className="lms-welcome-sub">
              {isFreeUser
                ? "Tarik napas perlahan dan istirahatkan pikiran sejenak. Nikmati Starter Kit gratis yang disiapkan khusus untuk menemani langkah awal Bunda menemukan rasa damai."
                : entitlement === "lms_only"
                  ? "Tarik napas perlahan dan lepaskan lelah di dada. Luangkan waktu santai untuk mempraktikkan pelepasan emosi dan mendengarkan audio afirmasi."
                  : "Tarik napas perlahan dan lepaskan lelah di dada. Bunda sudah berada di tempat yang aman. Mas Aldi siap mendengarkan dan menemani perjalanan batin Bunda."}
            </p>
          </div>

          <div className="lms-status-box">
            <div className="lms-status-badge-header">
              <span className="lms-status-dot" />
              <span>
                {isFreeUser
                  ? "Starter Kit Gratis"
                  : entitlement === "lms_only"
                    ? "Program Mandiri (7 Hari)"
                    : "Paket Teman Siaga Aktif"}
              </span>
            </div>
            <div className="lms-status-days-row">
              <span className="lms-status-number">{isFreeUser ? "Aktif" : daysLeft}</span>
              <span className="lms-status-unit">{isFreeUser ? "Selamanya" : "Hari Tersisa"}</span>
            </div>
            {formattedEndDate && formattedEndDate !== "-" && !isFreeUser && (
              <div className="lms-status-date">Masa aktif s/d {formattedEndDate}</div>
            )}
            {!isFreeUser && (
              <button
                type="button"
                className="lms-status-renew-btn"
                onClick={() => {
                  setShowRenewModal(true);
                  setRenewSuccessMsg("");
                  setRenewError("");
                }}
              >
                ⚡ Perpanjang Masa Aktif
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2 PINTU AKSES UTAMA (ON-POINT & SIMPLE UNTUK BUNDA) */}
      <section className="lms-action-hub-section">
        <div className="lms-action-hub-grid">
          
          {/* PINTU 1: JALUR TEMAN SIAGA WHATSAPP (Bila punya hak Teman Siaga) */}
          {!isFreeUser && entitlement === "premium_companion" ? (
            <div className="lms-action-card lms-action-card-wa">
              <div>
                <div className="lms-card-top-tag wa">
                  <span className="lms-pulse-dot" />
                  <span>🟢 Teman Siaga Aktif Menemani Bunda</span>
                </div>
                <h3 className="lms-action-title">
                  💬 Butuh Teman Cerita &amp; Pendampingan?
                </h3>
                <p className="lms-action-desc">
                  Jika dada terasa sesak, overthinking tengah malam, atau butuh didengarkan tanpa dihakimi — Teman Siaga siap mendampingi Bunda via WhatsApp ({formattedCompanionPhone}).
                </p>
              </div>
              <div>
                <div className="lms-action-btn-wrap">
                  <a
                    href={waCompanionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lms-primary-wa-action-btn"
                  >
                    <span>💬 Chat Pendampingan &amp; Teman Siaga</span>
                    <span>→</span>
                  </a>
                </div>
                <div className="mt-2.5">
                  <a
                    href={waDashboardAiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>🔍</span>
                    <span>AI Penggali Akar Luka Batin (WA: {formattedAiPhone})</span>
                    <span>→</span>
                  </a>
                </div>
                <div className="lms-action-privacy">
                  <span>🔒</span>
                  <span>Ruang privat 1-on-1 · WA Teman Siaga: {formattedCompanionPhone}</span>
                </div>
              </div>
            </div>
          ) : !isFreeUser && entitlement === "lms_only" ? (
            <div className="lms-action-card lms-action-card-upgrade">
              <div>
                <div className="lms-card-top-tag upgrade">
                  <span>🌟 Rekomendasi Pendampingan</span>
                </div>
                <h3 className="lms-action-title">
                  💬 Ingin Didampingi Curhat via WhatsApp?
                </h3>
                <p className="lms-action-desc">
                  Paket Bunda saat ini adalah belajar mandiri. Jika Bunda merasa butuh teman siaga yang mendengarkan tanpa menghakimi dan menelusuri akar trauma, Bunda bisa menambah fasilitas WhatsApp bersama Mas Aldi.
                </p>
              </div>
              <div className="lms-action-btn-wrap">
                <button
                  type="button"
                  className="lms-primary-wa-action-btn"
                  onClick={() => {
                    setRenewPlan("premium_companion");
                    setShowRenewModal(true);
                  }}
                >
                  <span>✨ Tambah Teman Siaga WA (Rp 97rb)</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="lms-action-card lms-action-card-upgrade">
              <div>
                <div className="lms-card-top-tag upgrade">
                  <span>🌟 Bimbingan Penuh Mas Aldi</span>
                </div>
                <h3 className="lms-action-title">
                  Buka Seluruh Kelas & Teman Siaga VIP
                </h3>
                <p className="lms-action-desc">
                  Dapatkan pendampingan 24 jam bersama Mas Aldi, akses 10+ audio terapi relaksasi saraf, dan workbook pelepasan trauma batin.
                </p>
              </div>
              <div className="lms-action-btn-wrap">
                <a href="/#pricing" className="lms-primary-wa-action-btn">
                  <span>Buka Akses Penuh VIP ✨</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          )}

          {/* PINTU 2: JALUR MATERI & AUDIO TERAPI */}
          <div className="lms-action-card lms-action-card-study">
            <div>
              <div className="lms-card-top-tag study">
                <span>🎧 Ruang Tenang Mandiri</span>
              </div>
              <h3 className="lms-action-title">
                🎧 Dengarkan Materi & Audio Terapi
              </h3>
              <p className="lms-action-desc">
                Nikmati audio panduan relaksasi batin, pelepasan lelah di dada, dan pemulihan luka batin di saat Bunda punya waktu tenang sendiri.
              </p>
            </div>
            <div>
              <div className="lms-action-btn-wrap">
                <button
                  type="button"
                  className="lms-primary-study-action-btn"
                  onClick={() => {
                    const el = document.getElementById("lms-courses-section");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                    } else if (courses[0]) {
                      onOpenCourse(courses[0]);
                    }
                  }}
                >
                  <span>🎧 Pilih & Mulai Dengarkan Materi</span>
                  <span>↓</span>
                </button>
              </div>
              <div className="lms-action-privacy">
                <span>🌸</span>
                <span>{courses.length} ruang materi tersedia · Dengarkan santai tanpa terburu-buru</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* PANDUAN LANGKAH PEMULIHAN YANG MENENTRAMKAN */}
      <section className="lms-guide-roadmap-section">
        <div className="lms-guide-roadmap-card">
          <div className="lms-guide-header">
            <span className="lms-guide-icon">🌱</span>
            <div>
              <h4 className="lms-guide-title">Urutan Langkah Pemulihan yang Disarankan:</h4>
              <p className="lms-guide-subtitle">
                Bunda tidak perlu bingung mulai dari mana. Ikuti 3 tahapan lembut ini:
              </p>
            </div>
          </div>
          <div className="lms-guide-steps-grid">
            <div className="lms-guide-step-item active">
              <div className="lms-step-number">1</div>
              <div className="lms-step-info">
                <strong>Starter Kit (Penenang Awal)</strong>
                <span>Ruang napas & melepas sesak di dada (⏱️ 35 mnt)</span>
              </div>
            </div>
            <div className="lms-guide-step-item">
              <div className="lms-step-number">2</div>
              <div className="lms-step-info">
                <strong>Memeluk Inner Child</strong>
                <span>Kenali akar luka masa lalu & berdamai (⏱️ 1j 55m)</span>
              </div>
            </div>
            <div className="lms-guide-step-item">
              <div className="lms-step-number">3</div>
              <div className="lms-step-info">
                <strong>Batasan Sehat & Relasi</strong>
                <span>Lindungi kedamaian hati dari luka relasi (⏱️ 1j 25m)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section id="lms-courses-section" className="lms-courses-section">
        <div className="lms-section-header">
          <h3 className="lms-section-title">🌸 Pilihan Materi & Audio Pemulihan Bunda</h3>
          <p className="lms-section-sub">
            {isFreeUser
              ? "Pilih materi di bawah ini. Starter Kit terbuka penuh gratis, dan materi VIP memiliki video pratinjau gratis."
              : "Dengarkan di saat Bunda punya waktu tenang. Pilih materi yang paling Bunda butuhkan saat ini:"}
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
          <span className="lms-starter-free-badge">✨ Langkah 1: Mulai dari Sini (Gratis)</span>
        ) : isFreeUser ? (
          <span className="lms-vip-locked-badge">🔒 Khusus Member VIP</span>
        ) : course.is_featured ? (
          <span className="lms-featured-badge">⭐ Disarankan</span>
        ) : (
          <span className="lms-starter-free-badge" style={{ background: "rgba(16, 185, 129, 0.9)" }}>
            🌿 Materi Batin
          </span>
        )}

        <span className={`lms-level-badge ${levelColors[course.level] || ""}`}>
          {getLevelLabel(course.level as "beginner" | "intermediate" | "advanced")}
        </span>
      </div>

      {/* Body */}
      <div className="lms-course-body">
        <h4 className="lms-course-title">{course.title}</h4>
        <p className="lms-course-desc">{course.description}</p>
        <div className="lms-course-meta">
          <span>📂 {course.total_modules} Modul</span>
          {course.total_duration_minutes > 0 && (
            <span className="tabular-nums">⏱️ {formatDuration(course.total_duration_minutes)}</span>
          )}
        </div>

        <div className="lms-card-footer-action">
          {isFreeStarter ? (
            <span className="lms-btn-outline lms-course-btn inline-block text-center w-full">
              Buka Materi Gratis →
            </span>
          ) : isFreeUser ? (
            <span className="lms-btn-outline lms-course-btn lms-vip-preview-btn inline-block text-center w-full">
              Buka Modul (Ada Pratinjau) 🔒
            </span>
          ) : (
            <span className="lms-btn-outline lms-course-btn inline-block text-center w-full">
              Buka Materi & Putar Audio →
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// LESSON CONTENT TYPE METADATA HELPER
// ══════════════════════════════════════════════
interface LessonMeta {
  activeBadge: string;
  activeIcon: string;
  markBtn: string;
  doneBtn: string;
  badgeCategory: string;
  pdfBtnLabel?: string;
}

function getLessonMeta(lesson: LmsLesson): LessonMeta {
  const type = lesson.content_type || "video";
  const titleLower = (lesson.title || "").toLowerCase();
  const isEbook =
    type === "pdf" &&
    (titleLower.includes("ebook") ||
      titleLower.includes("e-book") ||
      titleLower.includes("buku") ||
      titleLower.includes("kitab"));

  if (type === "audio") {
    return {
      activeBadge: "Sedang Didengarkan",
      activeIcon: "🎧",
      markBtn: "Tandai Selesai Didengarkan ✨",
      doneBtn: "✅ Selesai Didengarkan",
      badgeCategory: "🎧 Audio Terapi & Afirmasi",
    };
  }

  if (type === "pdf") {
    return {
      activeBadge: isEbook ? "Sedang Dibaca" : "Sedang Dibuka",
      activeIcon: isEbook ? "📖" : "📄",
      markBtn: isEbook ? "Tandai Selesai Dibaca ✨" : "Tandai Selesai Dipelajari ✨",
      doneBtn: isEbook ? "✅ Selesai Dibaca" : "✅ Selesai Dipelajari",
      badgeCategory: isEbook ? "📖 E-Book Pemulihan Mandiri" : "📄 Lembar Panduan Praktis",
      pdfBtnLabel: isEbook ? "📖 Buka & Baca E-Book PDF" : "📄 Buka Lembar Panduan PDF",
    };
  }

  if (type === "article") {
    return {
      activeBadge: "Sedang Dibaca",
      activeIcon: "📝",
      markBtn: "Tandai Selesai Dibaca ✨",
      doneBtn: "✅ Selesai Dibaca",
      badgeCategory: "📝 Naskah & Refleksi Batin",
    };
  }

  // Default: Video
  return {
    activeBadge: "Sedang Diputar",
    activeIcon: "▶️",
    markBtn: "Tandai Selesai Ditonton ✨",
    doneBtn: "✅ Selesai Ditonton",
    badgeCategory: "🎬 Video Panduan Pemulihan",
  };
}

// ══════════════════════════════════════════════
// COURSE VIEW (Curriculum & Lesson Player)
// ══════════════════════════════════════════════
interface CourseViewProps {
  course: LmsCourse;
  allCourses?: LmsCourse[];
  phoneNumber: string;
  memberName: string;
  isFreeUser: boolean;
  selectedLesson: LmsLesson | null;
  onSelectLesson: (lesson: LmsLesson) => void;
  onSwitchCourse?: (course: LmsCourse) => void;
  onBack: () => void;
  onLogout: () => void;
}

function LmsCourseView({
  course,
  allCourses = [],
  phoneNumber,
  memberName,
  isFreeUser,
  selectedLesson,
  onSelectLesson,
  onSwitchCourse,
  onBack,
  onLogout,
}: CourseViewProps) {
  const [modules, setModules] = useState<LmsModule[]>([]);
  const [progress, setProgress] = useState<LmsProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentLesson, setCurrentLesson] = useState<LmsLesson | null>(selectedLesson);

  // Modals state
  const [showSosModal, setShowSosModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCourseDropdown, setShowCourseDropdown] = useState(false);

  const marketingConfig = useMarketingConfig();
  const companionWaNumber = getActiveCompanionWhatsappNumber(marketingConfig);
  const aiWaNumber = getActiveAiWhatsappNumber(marketingConfig);
  const formattedPhone = formatPhoneForDisplay(companionWaNumber);

  const waTemanSiagaUrl = `https://wa.me/${companionWaNumber}?text=${encodeURIComponent(
    `Halo Teman Siaga & Mas Aldi, saya Bunda ${memberName || "Member"} sedang belajar di materi "${course.title}". Saya butuh teman cerita & pendampingan batin...`
  )}`;

  const isCourseVip = course.access_tier === "vip" || course.id !== "course-starter-kit";

  useEffect(() => {
    setLoading(true);
    Promise.all([getModulesByCourse(course.id), getMemberProgress(phoneNumber, course.id)]).then(
      ([mods, prog]) => {
        setModules(mods);
        setProgress(prog);
        const allLessons = mods.flatMap((m) => m.lessons || []);
        const firstIncomplete = allLessons.find(
          (l) => !prog.some((p) => p.lesson_id === l.id && p.is_completed),
        );
        const toSelect = firstIncomplete || allLessons[0] || null;
        setCurrentLesson((prev) => {
          if (prev && allLessons.some((l) => l.id === prev.id)) {
            return prev;
          }
          return toSelect;
        });
        if (toSelect && !selectedLesson) {
          onSelectLesson(toSelect);
        }
        setLoading(false);
      },
    );
  }, [course.id]);

  useEffect(() => {
    if (selectedLesson) {
      setCurrentLesson(selectedLesson);
    }
  }, [selectedLesson]);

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

  const activeLesson = currentLesson || selectedLesson || modules[0]?.lessons?.[0] || null;

  const handleMarkComplete = async (lessonId?: string) => {
    const targetId = lessonId || activeLesson?.id;
    if (!targetId) return;
    const result = await markLessonComplete(phoneNumber, targetId, course.id);
    if (result.success) {
      setProgress((prev) => {
        const existing = prev.find((p) => p.lesson_id === targetId);
        if (existing) {
          return prev.map((p) =>
            p.lesson_id === targetId
              ? { ...p, is_completed: true, completed_at: new Date().toISOString() }
              : p,
          );
        }
        return [
          ...prev,
          {
            id: crypto.randomUUID(),
            phone_number: phoneNumber,
            lesson_id: targetId,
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

  const selectedIsLocked = activeLesson ? isLessonLocked(activeLesson) : false;
  const selectedIsPreview =
    isFreeUser && isCourseVip && activeLesson ? activeLesson.is_preview : false;

  return (
    <div className="lms-course-view">
      {/* Top Nav: Bersih, Lega, Ramah Batin */}
      <nav className="lms-course-nav">
        {/* Kiri: Dropdown Kelas Tunggal yang Tenang */}
        <div className="lms-course-nav-left">
          <div className="lms-nav-course-dropdown-wrap">
            <button
              type="button"
              className="lms-nav-course-select-btn"
              onClick={() => setShowCourseDropdown((prev) => !prev)}
              title="Sentuh untuk memilih kelas lain"
            >
              <span className="lms-course-flower">🌸</span>
              <span className="lms-switcher-course-name">{course.title}</span>
              <span className="lms-switcher-icon">{showCourseDropdown ? "▲" : "▼"}</span>
            </button>

            {showCourseDropdown && (
              <div className="lms-nav-course-menu">
                <div className="lms-nav-course-menu-header">
                  <span>🌸 Pilihan Kelas Bunda</span>
                  <button
                    type="button"
                    className="lms-menu-close-btn"
                    onClick={() => setShowCourseDropdown(false)}
                  >
                    ✕
                  </button>
                </div>
                <div className="lms-nav-course-list">
                  {allCourses.map((c) => {
                    const isCurrent = c.id === course.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`lms-nav-course-item ${isCurrent ? "active" : ""}`}
                        onClick={() => {
                          onSwitchCourse?.(c);
                          setShowCourseDropdown(false);
                        }}
                      >
                        <div className="lms-nav-item-top">
                          <span className="lms-nav-item-title">{c.title}</span>
                          {isCurrent && <span className="lms-nav-active-tag">Sedang Dipelajari</span>}
                          {c.access_tier === "free" && !isCurrent && (
                            <span className="lms-nav-free-tag">Gratis</span>
                          )}
                          {c.access_tier === "vip" && !isCurrent && (
                            <span className="lms-nav-vip-tag">VIP</span>
                          )}
                        </div>
                        <span className="lms-nav-item-meta">
                          {c.total_modules} Modul • {c.total_duration_minutes || "—"} Menit
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="p-2 border-t border-stone-100 bg-stone-50/50">
                  <button
                    type="button"
                    className="w-full text-left text-xs text-stone-600 hover:text-stone-900 px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                    onClick={() => {
                      setShowCourseDropdown(false);
                      onBack();
                    }}
                  >
                    <span>← Kembali ke Semua Kelas (Dashboard)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tengah: Indikator Selesai */}
        <div className="lms-course-nav-center">
          <div className="lms-progress-pill">
            <div className="lms-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="lms-progress-text">
            {completedLessons}/{totalLessons} materi selesai
          </span>
        </div>

        {/* Kanan: Hanya 2 Tombol Bantuan Lembut + Profil */}
        <div className="lms-course-nav-right">
          {/* S.O.S Panik (Warm Rose Soft Pill) */}
          <button
            type="button"
            className="lms-nav-sos-btn"
            onClick={() => setShowSosModal(true)}
            title="Latihan Pernapasan Terpandu & Audio Penenang Darurat"
          >
            <span className="lms-sos-pulse-dot" />
            <span>🚨 S.O.S Panik</span>
          </button>

          {/* Teman Siaga WA (Sage Green Calm Pill) */}
          <a
            href={waTemanSiagaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lms-nav-wa-btn"
            title={`Chat Teman Siaga WA: ${formattedPhone}`}
          >
            <span>💬 Teman Siaga</span>
          </a>

          {isFreeUser && (
            <a href="/#pricing" className="lms-nav-upgrade-pill hidden sm:inline-flex">
              ⭐ VIP
            </a>
          )}
          <div className="lms-avatar lms-avatar-sm" title={memberName}>{memberName[0]?.toUpperCase()}</div>
          <button
            id="lms-course-logout-btn"
            className="lms-btn-ghost lms-btn-sm"
            onClick={onLogout}
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* Main Layout: Video Player Utama & Daftar Materi */}
      <div className="lms-course-layout">
        {/* 1. Area Pemutar Video Utama (Langsung Tampil On-Point) */}
        <main className="lms-content-area" id="lms-player-view">
          {!activeLesson ? (
            <div className="lms-content-empty">
              <span>🌸</span>
              <p>Sedang menyiapkan ruang tenang Bunda...</p>
            </div>
          ) : selectedIsLocked ? (
            <LockedLessonTeaser lesson={activeLesson} course={course} />
          ) : (
            <LessonPlayer
              lesson={activeLesson}
              isCompleted={isCompleted(activeLesson.id)}
              isPreview={selectedIsPreview}
              onMarkComplete={() => handleMarkComplete(activeLesson.id)}
              totalLessons={totalLessons}
              memberName={memberName}
            />
          )}
        </main>

        {/* 2. Daftar Materi (Fokus Playlist Bersih) */}
        <aside className="lms-sidebar" id="lms-playlist">
          <div className="lms-sidebar-header">
            <div>
              <h4 className="lms-sidebar-title">🌸 Daftar Materi Pemulihan Bunda</h4>
              <p className="lms-sidebar-subtitle">Sentuh judul materi untuk mulai belajar</p>
            </div>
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
                    <span className="lms-module-num">Langkah {mi + 1}</span>
                    <span className="lms-module-name">{mod.title}</span>
                  </div>
                  <div className="lms-sidebar-lessons">
                    {(mod.lessons || []).map((lesson) => {
                      const done = isCompleted(lesson.id);
                      const active = activeLesson?.id === lesson.id;
                      const locked = isLessonLocked(lesson);
                      const meta = getLessonMeta(lesson);

                      return (
                        <button
                          key={lesson.id}
                          id={`lms-lesson-${lesson.id}`}
                          className={`lms-sidebar-lesson ${
                            active ? "lms-lesson-active" : ""
                          } ${done ? "lms-lesson-done" : ""} ${
                            locked ? "lms-lesson-locked-sidebar" : ""
                          }`}
                          onClick={() => {
                            setCurrentLesson(lesson);
                            onSelectLesson(lesson);
                            if (typeof window !== "undefined" && window.innerWidth <= 900) {
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                        >
                          <span className="lms-lesson-status">
                            {locked ? "🔒" : active ? meta.activeIcon : done ? "✅" : "○"}
                          </span>
                          <div className="lms-lesson-text-wrap">
                            <span className="lms-lesson-name">{lesson.title}</span>
                            {active && <span className="lms-playing-badge">{meta.activeBadge}</span>}
                          </div>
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

          {/* Kotak Bantuan Lembut Terpadu di Bawah Playlist */}
          <div className="lms-sidebar-care-card">
            <div className="lms-care-header">
              <span className="lms-care-icon">🕊️</span>
              <div>
                <h5 className="lms-care-title">Ruang Teman Siaga Bunda</h5>
                <span className="lms-care-sub">WA: {formattedPhone}</span>
              </div>
            </div>
            <p className="lms-care-desc">
              Sedang merasa sesak atau butuh didengarkan tanpa penghakiman? Kami siap menemani batin Bunda.
            </p>
            <div className="lms-care-actions">
              <a
                href={waTemanSiagaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lms-care-wa-btn"
              >
                <span>💬 WhatsApp Teman Siaga</span>
              </a>
              <button
                type="button"
                className="lms-care-ai-btn"
                onClick={() => setShowAiModal(true)}
              >
                <span>🔍 AI Penggali Akar Luka</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal Dialogs */}
      {showSosModal && (
        <SosPanicModal
          isOpen={showSosModal}
          onClose={() => setShowSosModal(false)}
          memberName={memberName}
          waNumber={companionWaNumber}
        />
      )}

      {showAiModal && (
        <AiRootCauseModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          memberName={memberName}
          waNumber={aiWaNumber}
        />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════
// FITUR S.O.S PANIK MENYERANG & TERAPI PERNAPASAN
// ══════════════════════════════════════════════

const SOS_AUDIO_TRACKS = [
  {
    id: "overthinking",
    title: "🎧 Audio Hipnoterapi Sering Overthinking (Coach Aldi)",
    desc: "Panduan relaksasi hipnoterapi untuk menenangkan lonjakan hormon stres malam hari",
    url: "/uploads/audio/audio-1792295128633-athin_hypnotherapy_-_sering_overthinking.mp3",
  },
  {
    id: "water",
    title: "🌊 Suara Aliran Air & Burung Hening",
    desc: "Frekuensi suara alam yang merangsang saraf parasimpatis agar detak jantung mereda",
    url: "https://actions.google.com/sounds/v1/water/gentle_stream_and_birds.ogg",
  },
  {
    id: "rain",
    title: "🌧️ Gemuruh Hujan Lembut Penenang Jiwa",
    desc: "Derau putih (white noise) alami yang meredam pemicu kecemasan dan sesak batin",
    url: "https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg",
  },
];

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName?: string;
  waNumber: string;
}

function SosPanicModal({ isOpen, onClose, memberName, waNumber }: SosModalProps) {
  const [technique, setTechnique] = useState<"426" | "478" | "box">("426");
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale" | "holdAfter">("inhale");
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(true);

  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<"breath" | "grounding">("breath");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const config = useMemo(() => {
    if (technique === "478") return { inhale: 4, hold: 7, exhale: 8, holdAfter: 0 };
    if (technique === "box") return { inhale: 4, hold: 4, exhale: 4, holdAfter: 4 };
    return { inhale: 4, hold: 2, exhale: 6, holdAfter: 0 };
  }, [technique]);

  // Reset phase when technique changes
  useEffect(() => {
    setPhase("inhale");
    setSecondsLeft(config.inhale);
  }, [config]);

  // Breathing timer
  useEffect(() => {
    if (!isBreathingActive || !isOpen) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === "inhale") {
          setPhase("hold");
          return config.hold;
        } else if (phase === "hold") {
          setPhase("exhale");
          return config.exhale;
        } else if (phase === "exhale") {
          if (config.holdAfter > 0) {
            setPhase("holdAfter");
            return config.holdAfter;
          } else {
            setPhase("inhale");
            setCyclesCompleted((c) => c + 1);
            return config.inhale;
          }
        } else {
          setPhase("inhale");
          setCyclesCompleted((c) => c + 1);
          return config.inhale;
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isBreathingActive, phase, config, isOpen]);

  // Toggle audio
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isAudioPlaying) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsAudioPlaying(true))
        .catch(() => {});
    }
  };

  const handleTrackChange = (idx: number) => {
    setSelectedTrackIndex(idx);
    const targetTrack = SOS_AUDIO_TRACKS[idx];
    if (audioRef.current && targetTrack) {
      audioRef.current.src = targetTrack.url;
      audioRef.current.load();
      if (isAudioPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  // Close audio when modal closed
  const handleModalClose = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
    }
    onClose();
  };

  if (!isOpen) return null;

  const waSosUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `🚨 DARURAT S.O.S PANIK: Halo Teman Siaga Coach Aldi, saya Bunda ${memberName || "Member"} sedang mengalami serangan panik / sesak dada hebat saat ini. Mohon pendampingan segera.`
  )}`;

  const formattedPhone = formatPhoneForDisplay(waNumber);

  return (
    <div className="lms-sos-modal-backdrop" onClick={handleModalClose}>
      <div className="lms-sos-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Hidden Audio Element */}
        <audio
          ref={audioRef}
          src={SOS_AUDIO_TRACKS[selectedTrackIndex]?.url || ""}
          loop
          preload="auto"
          onEnded={() => setIsAudioPlaying(false)}
        />

        {/* Header */}
        <div className="lms-sos-header">
          <div className="lms-sos-header-left">
            <span className="lms-sos-badge">
              <span className="lms-sos-pulse-dot" /> Ruang Tenang Darurat S.O.S
            </span>
            <h2 className="lms-sos-title">Bunda, Tarik Napas Pelan... Bunda Aman</h2>
            <p className="lms-sos-sub">
              Malam ini Bunda tidak perlu menyelesaikan apa pun. Detak jantung kencang dan gemetar ini adalah cara tubuh membuang hormon stres. Biarkan tubuhmu tenang lapis demi lapis.
            </p>
          </div>
          <button
            type="button"
            className="lms-sos-close-btn"
            onClick={handleModalClose}
            title="Tutup Ruang Darurat"
          >
            ✕
          </button>
        </div>

        {/* Tab switch */}
        <div className="lms-sos-tabs">
          <button
            type="button"
            className={`lms-sos-tab-btn ${activeTab === "breath" ? "active" : ""}`}
            onClick={() => setActiveTab("breath")}
          >
            <span>🌬️ Latihan Napas Vagus</span>
          </button>
          <button
            type="button"
            className={`lms-sos-tab-btn ${activeTab === "grounding" ? "active" : ""}`}
            onClick={() => setActiveTab("grounding")}
          >
            <span>⚓ 5-4-3-2-1 Grounding</span>
          </button>
        </div>

        {/* Tab 1: Breathing Therapy */}
        {activeTab === "breath" && (
          <div className="lms-sos-breath-section">
            {/* Technique Selector */}
            <div className="lms-breath-technique-selector">
              <button
                type="button"
                className={`lms-technique-chip ${technique === "426" ? "active" : ""}`}
                onClick={() => setTechnique("426")}
              >
                <strong>4-2-6</strong> Pelepas Adrenalin & Sesak
              </button>
              <button
                type="button"
                className={`lms-technique-chip ${technique === "478" ? "active" : ""}`}
                onClick={() => setTechnique("478")}
              >
                <strong>4-7-8</strong> Penenang Saraf & Susah Tidur
              </button>
              <button
                type="button"
                className={`lms-technique-chip ${technique === "box" ? "active" : ""}`}
                onClick={() => setTechnique("box")}
              >
                <strong>Box 4-4-4-4</strong> Keseimbangan Mental
              </button>
            </div>

            {/* Visual Breathing Halo Circle */}
            <div className="lms-breath-circle-container">
              <div className={`lms-breath-halo ${phase}`}>
                <div className="lms-breath-halo-inner">
                  <div className="lms-breath-counter">{secondsLeft}</div>
                  <div className="lms-breath-phase-name">
                    {phase === "inhale" && "Tarik Napas"}
                    {phase === "hold" && "Tahan"}
                    {phase === "exhale" && "Hembuskan"}
                    {phase === "holdAfter" && "Tahan Kosong"}
                  </div>
                </div>
              </div>

              {/* Dynamic Guidance Message */}
              <div className="lms-breath-guidance-text">
                {phase === "inhale" && (
                  <p>
                    🌿 <strong>Tarik napas perlahan lewat hidung...</strong> Rasakan udara sejuk mengisi rongga perut & dadamu.
                  </p>
                )}
                {phase === "hold" && (
                  <p>
                    ✨ <strong>Tahan sebentar dalam keheningan...</strong> Rasakan tubuhmu mulai merasakan kembali rasa aman.
                  </p>
                )}
                {phase === "exhale" && (
                  <p>
                    🕊️ <strong>Hembuskan panjang lewat mulut...</strong> Lepaskan semua sesak, gemetar, dan beban di pundakmu sampai tuntas.
                  </p>
                )}
                {phase === "holdAfter" && (
                  <p>
                    🤍 <strong>Diam dalam rasa tenang...</strong> Batinmu perlahan kembali ke titik seimbang.
                  </p>
                )}
              </div>

              {/* Controls & Cycle Tracker */}
              <div className="lms-breath-controls-row">
                <button
                  type="button"
                  className="lms-btn-breath-toggle"
                  onClick={() => setIsBreathingActive((prev) => !prev)}
                >
                  {isBreathingActive ? "⏸ Jeda Napas" : "▶ Lanjutkan Napas"}
                </button>
                <div className="lms-breath-cycle-badge">
                  <span>Siklus Selesai: <strong>{cyclesCompleted}</strong> kali</span>
                </div>
              </div>
            </div>

            {/* Audio Therapy Player Box */}
            <div className="lms-sos-audio-box">
              <div className="lms-audio-box-header">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🎵</span>
                  <div>
                    <h4 className="text-sm font-bold text-stone-100">
                      Audio Terapi Pengiring Relaksasi
                    </h4>
                    <p className="text-xs text-stone-400">
                      {SOS_AUDIO_TRACKS[selectedTrackIndex]?.title || ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className={`lms-audio-play-pill ${isAudioPlaying ? "playing" : ""}`}
                  onClick={toggleAudio}
                >
                  <span>{isAudioPlaying ? "⏸ Matikan Audio" : "▶ Putar Audio Penenang"}</span>
                </button>
              </div>

              <div className="lms-audio-tracks-pills">
                {SOS_AUDIO_TRACKS.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`lms-audio-track-pill ${selectedTrackIndex === idx ? "active" : ""}`}
                    onClick={() => handleTrackChange(idx)}
                  >
                    <span>{t.title.split("(")[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Grounding 5-4-3-2-1 */}
        {activeTab === "grounding" && (
          <div className="lms-sos-grounding-section">
            <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-700/60 text-xs text-stone-300 mb-4 leading-relaxed">
              💡 <em>Teknik ini langsung memutus rantai 'Overthinking' dengan memindahkan perhatian otak kembali ke panca indera saat ini.</em>
            </div>
            <div className="space-y-3">
              <div className="lms-grounding-card">
                <span className="lms-grounding-num">5</span>
                <div>
                  <h4 className="font-bold text-stone-100 text-sm">Lihat 5 Benda di Sekitarmu</h4>
                  <p className="text-xs text-stone-300">Sebutkan dalam hati 5 benda yang terlihat (motif selimut, sudut pintu, warna lampu, gantungan baju, jam dinding).</p>
                </div>
              </div>
              <div className="lms-grounding-card">
                <span className="lms-grounding-num">4</span>
                <div>
                  <h4 className="font-bold text-stone-100 text-sm">Sentuh 4 Hal pada Tubuh / Ruangan</h4>
                  <p className="text-xs text-stone-300">Rasakan tekstur sprei kasur, kehangatan telapak tanganmu sendiri, kelembutan bantal, atau hembusan udara.</p>
                </div>
              </div>
              <div className="lms-grounding-card">
                <span className="lms-grounding-num">3</span>
                <div>
                  <h4 className="font-bold text-stone-100 text-sm">Dengarkan 3 Suara yang Ada</h4>
                  <p className="text-xs text-stone-300">Dengarkan audio penenang, hembusan napasmu sendiri, atau dengung kipas angin / suara malam.</p>
                </div>
              </div>
              <div className="lms-grounding-card">
                <span className="lms-grounding-num">2</span>
                <div>
                  <h4 className="font-bold text-stone-100 text-sm">Cium 2 Aroma di Udara</h4>
                  <p className="text-xs text-stone-300">Hirup aroma bantal tempat tidur Bunda atau minyak aroma terapi jika ada.</p>
                </div>
              </div>
              <div className="lms-grounding-card">
                <span className="lms-grounding-num">1</span>
                <div>
                  <h4 className="font-bold text-stone-100 text-sm">Katakan 1 Kalimat Kasih untuk Dirimu</h4>
                  <p className="text-xs text-stone-300 italic">"Aku aman sekarang. Aku tidak sendirian. Malam ini aku memilih memeluk diriku."</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Emergency Hotline Footer */}
        <div className="lms-sos-footer">
          <div className="lms-sos-footer-info">
            <span className="text-xs text-stone-400">Masih merasa sesak atau butuh pendampingan langsung?</span>
            <div className="text-xs font-semibold text-emerald-400">
              WhatsApp Teman Siaga Aktif: <strong>{formattedPhone}</strong>
            </div>
          </div>
          <a
            href={waSosUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lms-btn-sos-wa"
          >
            <span>💬 Chat Darurat Teman Siaga WA</span>
          </a>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// FITUR AI PENGGALI AKAR LUKA BATIN
// ══════════════════════════════════════════════

interface AiModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName?: string;
  waNumber: string;
}

const ROOT_CAUSE_QUESTIONS = {
  emotions: [
    {
      id: "sesak",
      label: "Dada sesak, gemetar, atau cemas tiba-tiba",
      icon: "💔",
      desc: "Muncul reaksi fisik seperti panik tanpa alasan yang jelas",
    },
    {
      id: "diabaikan",
      label: "Takut diabaikan & merasa tidak berharga bagi pasangan",
      icon: "🥀",
      desc: "Merasa sangat rapuh jika pesan tidak dibalas atau pasangan dingin",
    },
    {
      id: "marah",
      label: "Amarah mendadak meledak pada hal-hal kecil",
      icon: "⚡",
      desc: "Sering tersulut emosi pada anak atau suami lalu menyesal hebat",
    },
    {
      id: "momguilt",
      label: "Mom Guilt: Merasa bersalah & bukan ibu yang baik",
      icon: "🥺",
      desc: "Selalu menuntut diri sempurna dan merasa gagal saat lelah",
    },
    {
      id: "hampa",
      label: "Mati rasa, hampa & capek menanggung semuanya sendirian",
      icon: "🌧️",
      desc: "Merasa tidak ada tempat bersandar dan harus selalu kuat",
    },
  ],
  triggers: [
    {
      id: "kecil",
      label: "Masa Kecil: Sering dibanding-bandingkan & dituntut serba bisa",
      desc: "Hanya dipuji saat berprestasi atau menurut, jarang dipeluk apa adanya",
    },
    {
      id: "ditinggal",
      label: "Masa Lalu: Pernah diabaikan atau ditinggalkan orang terpercaya",
      desc: "Pengalaman perpisahan atau penolakan yang membekas kuat di ingatan",
    },
    {
      id: "khianat",
      label: "Relasi: Mengalami kebohongan atau pengkhianatan pasangan",
      desc: "Kehilangan rasa percaya dan merasa fondasi hidup runtuh seketika",
    },
    {
      id: "ibu",
      label: "Peran Rumah Tangga: Kehilangan identitas diri & berjuang sendiri",
      desc: "Beban domestik yang berat tanpa apresiasi emosional yang hangat",
    },
  ],
};

function AiRootCauseModal({ isOpen, onClose, memberName, waNumber }: AiModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedEmotion, setSelectedEmotion] = useState<string>("sesak");
  const [selectedTrigger, setSelectedTrigger] = useState<string>("kecil");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!isOpen) return null;

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setStep(3);
    }, 1200);
  };

  const getAnalysisResult = () => {
    if (selectedEmotion === "diabaikan" || selectedTrigger === "ditinggal") {
      return {
        tag: "Trauma Pengabaian (Abandonment Wound)",
        innerChildVoice: '"Tolong jangan tinggalkan aku... Aku takut sendirian di kegelapan."',
        explanation:
          "Bunda yang terkasih, reaksi cemas dan sesak saat pasangan bersikap dingin bukan karena Bunda berlebihan, melainkan karena alarm 'Abandonment Trauma' di alam bawah sadar Bunda menyala. Saat kecil atau di masa lalu, Bunda pernah merasa sendirian tanpa perlindungan, sehingga saat ini batin Bunda selalu siaga memindai tanda-tanda penolakan.",
        affirmation:
          "Bunda yang dewasa kini ada di sini untuk memeluk anak kecil di dalam dirimu. Bunda aman sekarang. Bunda tidak perlu mengemis pembuktian apa pun untuk layak dicintai seutuhnya.",
        recommendedModul: "Bab 1: Menyadari Pola Luka & Mengakui Rasa Sakit",
      };
    }

    if (selectedEmotion === "marah" || selectedTrigger === "khianat") {
      return {
        tag: "Trauma Pengkhianatan & Reaksi 'Fight' Terpendam",
        innerChildVoice: '"Aku sudah tidak percaya lagi... Aku harus pasang perisai agar tidak disakiti lagi."',
        explanation:
          "Amarah yang meletup-letup adalah 'Secondary Emotion' (Emosi Sekunder). Di bawah amarah itu, sebenarnya ada kesedihan mendalam dan rasa aman yang terkoyak akibat pengkhianatan masa lalu. Otak bawah sadar memilih marah karena marah terasa lebih kuat daripada merasa terluka dan tidak berdaya.",
        affirmation:
          "Amarahku adalah bukti bahwa batasan diriku pernah dilanggar. Namun malam ini, aku mengizinkan diriku melepas senjata perisai ini. Aku aman memproses kesedihanku dengan lembut.",
        recommendedModul: "Video Panduan: 5 Menit Melepaskan Trauma & Luka Batin",
      };
    }

    if (selectedEmotion === "momguilt" || selectedTrigger === "kecil") {
      return {
        tag: "Pola 'Good Girl Conditioning' & Tuntutan Perfeksionisme",
        innerChildVoice: '"Kalau aku beristirahat atau membuat kesalahan, aku akan dianggap buruk dan mengecewakan."',
        explanation:
          "Rasa bersalah (mom guilt) Bunda berakar dari masa kecil di mana kasih sayang terasa bersyarat: Bunda harus selalu pintar, rapi, dan tidak merepotkan orang lain. Akibatnya, saat Bunda merasa lelah mengurus rumah tangga, batin Bunda langsung menghukum diri sendiri.",
        affirmation:
          "Aku tidak harus menjadi ibu yang sempurna untuk menjadi ibu yang luar biasa. Mengistirahatkan diriku bukanlah dosa, melainkan bentuk cinta tertinggi untuk anak-anakku.",
        recommendedModul: "Seni Menetapkan Batasan Sehat & Mengatasi Luka Relasi",
      };
    }

    return {
      tag: "Emotional Exhaustion & Hyper-Independence (Luka Kemandirian Berlebih)",
      innerChildVoice: '"Tidak ada yang bisa aku andalkan... Aku harus kuat menanggung semuanya sendirian."',
      explanation:
        "Bunda merasa hampa dan mati rasa karena terbiasa menjadi 'pilar' bagi semua orang sementara tidak ada yang menopang Bunda saat lelah. Tubuh dan jiwa Bunda sudah mencapai titik jenuh kelelahan saraf (nervous system fatigue).",
      affirmation:
        "Malam ini aku meletakkan ransel beban yang terlalu berat ini di lantai. Aku berhak dibantu. Aku berhak bersandar tanpa rasa malu.",
      recommendedModul: "Audio Terapi Pengantar Tidur: Lepaskan Beban & Sesak di Dada",
    };
  };

  const result = getAnalysisResult();
  const formattedPhone = formatPhoneForDisplay(waNumber);

  const waAiUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Halo AI Penggali Akar Luka Batin, saya Bunda ${memberName || "Member"} baru saja menggunakan "AI Penggali Akar Luka Batin".\n\nHasil Temuan Batin:\n• Emosi: ${ROOT_CAUSE_QUESTIONS.emotions.find((e) => e.id === selectedEmotion)?.label}\n• Akar Luka: ${result.tag}\n\nMohon bantu saya menggali dan mengurai akar luka batin ini lebih dalam.`
  )}`;

  return (
    <div className="lms-ai-modal-backdrop" onClick={onClose}>
      <div className="lms-ai-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="lms-ai-header">
          <div className="flex items-center gap-2">
            <span className="lms-ai-badge">✨ Metodologi Hypnotherapy & NLP</span>
            <span className="text-xs text-stone-400">Langkah {step} dari 3</span>
          </div>
          <button type="button" className="lms-ai-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <h3 className="lms-ai-title">🔍 AI Penggali Akar Luka Batin</h3>
        <p className="lms-ai-sub">
          Ruang aman reflektif untuk memetakan dari mana rasa sesak, overthinking, atau amarah Bunda berasal.
        </p>

        {/* Step 1: Emotion selection */}
        {step === 1 && (
          <div className="space-y-4 mt-4">
            <h4 className="text-sm font-bold text-stone-200">
              1. Apa sensasi atau emosi yang paling menusuk perasaan Bunda saat ini?
            </h4>
            <div className="space-y-2">
              {ROOT_CAUSE_QUESTIONS.emotions.map((e) => (
                <div
                  key={e.id}
                  className={`lms-ai-option-card ${selectedEmotion === e.id ? "active" : ""}`}
                  onClick={() => setSelectedEmotion(e.id)}
                >
                  <span className="text-2xl">{e.icon}</span>
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-stone-100">{e.label}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{e.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                className="lms-btn-primary text-xs px-6 py-2.5"
                onClick={() => setStep(2)}
              >
                Lanjut ke Langkah 2 ➔
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Trigger selection */}
        {step === 2 && (
          <div className="space-y-4 mt-4">
            <h4 className="text-sm font-bold text-stone-200">
              2. Kapan sensasi batin seperti ini pertama kali Bunda kenali dalam ingatan?
            </h4>
            <div className="space-y-2">
              {ROOT_CAUSE_QUESTIONS.triggers.map((t) => (
                <div
                  key={t.id}
                  className={`lms-ai-option-card ${selectedTrigger === t.id ? "active" : ""}`}
                  onClick={() => setSelectedTrigger(t.id)}
                >
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-stone-100">{t.label}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{t.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                className="lms-btn-ghost text-xs"
                onClick={() => setStep(1)}
              >
                ← Kembali
              </button>
              <button
                type="button"
                className="lms-btn-primary text-xs px-6 py-2.5"
                onClick={handleStartAnalysis}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? "Memproses Akar Luka…" : "✨ Lihat Hasil Analisis Akar Luka ➔"}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Analysis result */}
        {step === 3 && (
          <div className="space-y-4 mt-4">
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Peta Akar Luka Batin Bunda:
              </div>
              <h4 className="text-base sm:text-lg font-bold text-white mt-1">{result.tag}</h4>
              <div className="mt-2 p-2.5 rounded-xl bg-black/40 border border-rose-500/20 text-xs italic text-rose-200">
                🗣️ Suara Inner Child: {result.innerChildVoice}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-300 leading-relaxed space-y-3">
              <p>{result.explanation}</p>
              <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-200">
                <strong>🕊️ Kalimat Pemulihan Batin Hari Ini:</strong>
                <p className="mt-1 italic">{result.affirmation}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
              💡 <strong>Rekomendasi Modul Kelas LMS:</strong> {result.recommendedModul}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-between items-center">
              <button
                type="button"
                className="lms-btn-ghost text-xs w-full sm:w-auto"
                onClick={() => setStep(1)}
              >
                🔄 Ulangi Analisis
              </button>
              <a
                href={waAiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lms-btn-primary text-xs w-full sm:w-auto text-center"
                style={{ background: "#166534" }}
              >
                💬 Lanjutkan ke AI Penggali Akar Luka WA ({formattedPhone}) ➔
              </a>
            </div>
          </div>
        )}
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
            href={`https://wa.me/${getActiveWhatsappNumber()}?text=${encodeURIComponent(
              "Halo Mas Aldi / Admin, saya anggota grup sambutan dan tertarik upgrade ke Membership VIP",
            )}`}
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
  totalLessons,
  memberName,
}: {
  lesson: LmsLesson;
  isCompleted: boolean;
  isPreview?: boolean;
  onMarkComplete: () => void;
  totalLessons?: number;
  memberName?: string;
}) {
  const [isReadingFullscreen, setIsReadingFullscreen] = useState(false);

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
  const meta = getLessonMeta(lesson);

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

      {/* Video (Anti-Download & Context-Protected) */}
      {lesson.content_type === "video" && embedUrl && (
        <div
          className="lms-video-wrap"
          onContextMenu={(e) => e.preventDefault()}
        >
          <iframe
            src={embedUrl}
            title={lesson.title}
            className="lms-video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Audio (Anti-Download: controlsList nodownload & no context menu) */}
      {lesson.content_type === "audio" && lesson.audio_url && (
        <div
          className="lms-audio-wrap"
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="lms-audio-art">🎧</div>
          <div className="text-center mb-2">
            <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
              Audio Panduan Pemulihan
            </span>
            <p className="text-sm text-stone-600 mt-1">
              Pasang earphone dan nikmati ruang tenang ini dalam posisi rileks.
            </p>
          </div>
          <audio
            controls
            controlsList="nodownload noplaybackrate"
            onContextMenu={(e) => e.preventDefault()}
            className="lms-audio"
            src={lesson.audio_url}
          />
          <div className="lms-media-protect-pill">
            <span>🛡️ Audio Terproteksi Member VIP • Dilarang Menggandakan</span>
          </div>
        </div>
      )}

      {/* PDF / E-Book Overview Card & Fullscreen Reader Trigger */}
      {lesson.content_type === "pdf" && lesson.pdf_url && (
        <div className="lms-ebook-card" onContextMenu={(e) => e.preventDefault()}>
          <div className="lms-ebook-card-inner">
            <div className="lms-ebook-cover-art">
              <span className="lms-ebook-art-icon">📖</span>
              <span className="lms-ebook-art-sparkle">✨</span>
            </div>
            <div className="lms-ebook-card-content">
              <div className="lms-ebook-badge-row">
                <span className="lms-ebook-badge">
                  {meta.pdfBtnLabel?.includes("E-Book") ? "📖 E-Book Panduan Eksklusif" : "📄 Lembar Panduan Praktis"}
                </span>
                <span className="lms-pdf-protection-badge">🛡️ Mode Anti-Unduh</span>
              </div>
              <h3 className="lms-ebook-title">{lesson.title}</h3>
              <p className="lms-ebook-desc">
                {lesson.description ||
                  "Materi bacaan terarah yang disiapkan khusus untuk memandu proses pemulihan batin Bunda. Buka dalam mode layar penuh untuk kenyamanan membaca optimal."}
              </p>
              <div className="lms-ebook-actions">
                <button
                  type="button"
                  id="lms-open-reader-btn"
                  className="lms-btn-read-fullscreen"
                  onClick={() => setIsReadingFullscreen(true)}
                >
                  <span>📖 Buka & Baca E-Book (Layar Penuh) ✨</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lms-pdf-footer-note">
            💡 <em>Mode Layar Penuh dirancang agar tulisan lebih besar, jelas, dan nyaman dibaca di layar HP tanpa gangguan.</em>
          </div>
        </div>
      )}

      {/* Fullscreen Reader Modal Overlay */}
      {isReadingFullscreen && lesson.content_type === "pdf" && lesson.pdf_url && (
        <div
          className="lms-fullscreen-reader-modal"
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* Header Bar */}
          <div className="lms-reader-header-bar">
            <div className="lms-reader-header-info">
              <span className="lms-reader-book-tag">📖 Mode Baca Khusus Member</span>
              <h3 className="lms-reader-book-title">{lesson.title}</h3>
            </div>
            <div className="lms-reader-header-right">
              <span className="lms-reader-member-pill">
                🔒 Bunda {memberName || "Member"}
              </span>
              <button
                type="button"
                className="lms-reader-close-btn"
                onClick={() => setIsReadingFullscreen(false)}
                title="Tutup Mode Baca"
              >
                ✕ Selesai Membaca
              </button>
            </div>
          </div>

          {/* Document Viewer Frame */}
          <div className="lms-reader-frame-body">
            <PdfViewer
              url={lesson.pdf_url}
              title={lesson.title}
              memberName={memberName}
            />
          </div>

          {/* Floating Bottom Bar (Easy exit & mark complete) */}
          <div className="lms-reader-footer-bar">
            <p className="lms-reader-footer-text">
              ✨ <em>Sudah selesai membaca? Tutup mode baca untuk menandai materi ini selesai.</em>
            </p>
            <button
              type="button"
              className="lms-reader-finish-btn"
              onClick={() => {
                setIsReadingFullscreen(false);
                if (!isCompleted) {
                  onMarkComplete();
                }
              }}
            >
              {isCompleted ? "✕ Tutup Mode Baca" : "✅ Selesai Membaca & Tandai Selesai ✨"}
            </button>
          </div>
        </div>
      )}

      {/* Lesson Info */}
      <div className="lms-lesson-info">
        <div className="lms-lesson-header">
          <div>
            <span className="lms-lesson-badge-subtle">{meta.badgeCategory}</span>
            <h2 className="lms-lesson-title">{lesson.title}</h2>
            {lesson.description && <p className="lms-lesson-desc">{lesson.description}</p>}
          </div>
          <button
            id="lms-mark-complete-btn"
            className={`lms-complete-btn ${isCompleted ? "lms-complete-done" : ""}`}
            onClick={!isCompleted ? onMarkComplete : undefined}
            disabled={isCompleted}
          >
            {isCompleted ? meta.doneBtn : meta.markBtn}
          </button>
        </div>

        {/* Member Security Watermark */}
        <div className="lms-member-watermark">
          <span>🔒 Akses Khusus Member Bunda {memberName || "VIP"} • Dilindungi Hak Cipta & Terdaftar</span>
        </div>

        {/* Quick Jump to Playlist for Mobile */}
        <div className="lms-mobile-playlist-jump">
          <button
            type="button"
            className="lms-jump-playlist-btn"
            onClick={() => {
              document.getElementById("lms-playlist")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <span>📋 Pilih Materi Lainnya {totalLessons ? `(${totalLessons} Materi)` : ""} ↓</span>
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
