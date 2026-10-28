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
// OFFER & LOGIN GATEWAY SCREEN
// ══════════════════════════════════════════════
interface LoginProps {
  onSuccess: (info: MemberInfo, session: ReturnType<typeof getLmsSession>) => void;
}

function LmsLogin({ onSuccess }: LoginProps) {
  // Tab switcher: "offer" (default) or "login"
  const [activeTab, setActiveTab] = useState<"offer" | "login">(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      if (p.get("tab") === "login") return "login";
    }
    return "offer";
  });

  // Selected plan: "premium_companion" ($97k) or "lms_only" ($56k)
  const [selectedPlan, setSelectedPlan] = useState<"premium_companion" | "lms_only">(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const plan = p.get("plan");
      if (plan === "mandiri" || plan === "lms_only") return "lms_only";
    }
    return "premium_companion";
  });

  // Checkout form fields
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutSuccess, setCheckoutSuccess] = useState<{
    member: MemberInfo;
    session: ReturnType<typeof getLmsSession>;
    entitlement: "premium_companion" | "lms_only";
    packageName: string;
  } | null>(null);

  // Phone login form fields
  const [loginPhone, setLoginPhone] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginStep, setLoginStep] = useState<"input" | "verifying">("input");

  // Handle Checkout
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName.trim() || !checkoutPhone.trim()) {
      setCheckoutError("Nama dan nomor WhatsApp wajib diisi.");
      return;
    }
    setCheckoutLoading(true);
    setCheckoutError("");

    try {
      const packageName =
        selectedPlan === "lms_only"
          ? "Program Pemulihan Mandiri 7 Hari"
          : "Paket 7 Hari Special Bonus";

      const res = await fetch("/api/membership/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutName.trim(),
          phone_number: checkoutPhone.trim(),
          package_days: 7,
          entitlement_type: selectedPlan,
          notes: `${packageName} (7 Hari)${checkoutNotes ? ` | ${checkoutNotes}` : ""}`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setCheckoutError(data.error || "Gagal memproses checkout. Silakan coba lagi.");
        setCheckoutLoading(false);
        return;
      }

      // Automatically authenticate via lmsLogin so user can enter immediately
      const loginRes = await lmsLogin(checkoutPhone.trim());
      if (loginRes.success && loginRes.member && loginRes.session) {
        setCheckoutSuccess({
          member: loginRes.member,
          session: loginRes.session,
          entitlement: selectedPlan,
          packageName,
        });
      } else {
        const optimisticSession = getLmsSession();
        const optimisticMember: MemberInfo = {
          name: checkoutName.trim(),
          phone_number: checkoutPhone.trim(),
          status: "active",
          membership_end_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          package_days: 7,
          is_active: true,
          entitlement_type: selectedPlan,
        };
        setCheckoutSuccess({
          member: optimisticMember,
          session: optimisticSession,
          entitlement: selectedPlan,
          packageName,
        });
      }
    } catch {
      setCheckoutError("Terjadi kesalahan jaringan. Silakan coba beberapa saat lagi.");
    } finally {
      setCheckoutLoading(false);
    }
  };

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
        setLoginError(result.error || "Login gagal.");
        setLoginStep("input");
      }
    } catch {
      setLoginError("Terjadi kesalahan. Coba lagi.");
      setLoginStep("input");
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="lms-login-wrap">
      {/* Top Tab Switcher */}
      <div className="lms-offer-container">
        <div className="lms-tab-switcher">
          <button
            type="button"
            className={`lms-tab-btn ${activeTab === "offer" ? "active" : ""}`}
            onClick={() => setActiveTab("offer")}
          >
            🌸 Pilih Paket Pemulihan 7 Hari
          </button>
          <button
            type="button"
            className={`lms-tab-btn ${activeTab === "login" ? "active" : ""}`}
            onClick={() => setActiveTab("login")}
          >
            🔑 Sudah Jadi Member? Masuk
          </button>
        </div>

        {activeTab === "offer" ? (
          <div className="lms-login-card" style={{ maxWidth: "860px", margin: "0 auto" }}>
            {/* Header */}
            <div className="lms-login-header">
              <div className="lms-logo-ring">
                <span className="lms-logo-icon">🌸</span>
              </div>
              <h1 className="lms-login-title">Program Pemulihan Batin 7 Hari</h1>
              <p className="lms-login-subtitle">2 Pilihan Paket · Durasi 7 Hari Sejak Aktivasi</p>
              <p className="lms-login-desc" style={{ maxWidth: "620px", margin: "0 auto" }}>
                Pembeda utama paket adalah <strong>JENIS ENTITLEMENT</strong> pendampingan:
                Belajar Mandiri di LMS atau Pendampingan Penuh Chat WhatsApp & Konsultasi Nomor Premium.
              </p>
            </div>

            {/* 2 Packages Comparison Grid */}
            <div className="lms-packages-grid">
              {/* OPSI 1: Mandiri 56K */}
              <div
                className={`lms-pkg-card ${selectedPlan === "lms_only" ? "selected" : ""}`}
                onClick={() => setSelectedPlan("lms_only")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedPlan("lms_only");
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ background: "rgba(14, 165, 233, 0.12)", color: "#0284c7" }}
                  >
                    🌿 BELAJAR MANDIRI
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    Entitlement: lms_only
                  </span>
                </div>

                <h3 className="text-base font-bold text-stone-900 mb-1">
                  Program Pemulihan Mandiri 7 Hari
                </h3>
                <p className="text-xs text-stone-600 mb-3">
                  Akses LMS 7 hari, belajar mandiri, tanpa pendampingan
                </p>

                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-sm font-semibold text-stone-700">Rp</span>
                  <span className="text-3xl font-extrabold text-stone-900">56.000</span>
                  <span className="text-xs text-stone-500">/ 7 Hari Penuh</span>
                </div>

                <ul className="space-y-2 text-xs text-stone-700 mb-5 flex-1">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Akses LMS 7 hari penuh belajar mandiri</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Video klinis "Teknik 30 Menit Melepaskan Luka Batin"</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Audio afirmasi penenang tidur jam 2 dini hari</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Lembar kerja refleksi & modul inner child</span>
                  </li>
                  <li className="flex items-start gap-2 text-stone-400">
                    <span>🔒</span>
                    <span><em>Tanpa pendampingan chat & konsultasi nomor premium</em></span>
                  </li>
                </ul>

                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${
                    selectedPlan === "lms_only"
                      ? "bg-stone-900 text-white shadow-md"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan("lms_only");
                  }}
                >
                  {selectedPlan === "lms_only" ? "✓ Paket Terpilih (Rp 56.000)" : "Pilih Paket Mandiri — Rp 56.000"}
                </button>
              </div>

              {/* OPSI 2: Special Bonus 97K */}
              <div
                className={`lms-pkg-card lms-pkg-featured ${selectedPlan === "premium_companion" ? "selected" : ""}`}
                onClick={() => setSelectedPlan("premium_companion")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedPlan("premium_companion");
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ background: "rgba(212, 175, 55, 0.18)", color: "#b89124" }}
                  >
                    ⭐ REKOMENDASI UTAMA · BEST DEAL
                  </span>
                  <span className="text-[10px] font-mono text-amber-700 font-medium">
                    Entitlement: premium_companion
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-base font-bold text-stone-900">
                    Paket 7 Hari Special Bonus
                  </h3>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded">
                    Permanen
                  </span>
                </div>
                <p className="text-xs text-stone-600 mb-3">
                  Akses LMS 7 hari yang sama, Plus pendampingan penuh akar luka batin + konsultasi japri via nomor premium
                </p>

                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-sm font-semibold text-amber-800">Rp</span>
                  <span className="text-3xl font-extrabold text-stone-900">97.000</span>
                  <span className="text-xs text-stone-500">/ 7 Hari Penuh</span>
                </div>

                <ul className="space-y-2 text-xs text-stone-700 mb-5 flex-1">
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold">✓</span>
                    <span>Akses LMS 7 hari yang sama secara penuh</span>
                  </li>
                  <li className="flex items-start gap-2 font-medium text-stone-900">
                    <span className="text-emerald-600 font-bold">💬</span>
                    <span><strong>Plus pendampingan penuh akar luka batin</strong> di WhatsApp</span>
                  </li>
                  <li className="flex items-start gap-2 font-medium text-stone-900">
                    <span className="text-gold font-bold">👑</span>
                    <span><strong>Konsultasi japri privat via nomor premium</strong> Mas Aldi</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold">✓</span>
                    <span>Siaga menemani saat panik & overthinking jam 2 malam</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold">🎁</span>
                    <span>Panduan Sikap: Buku Saku Menghadapi Pasangan</span>
                  </li>
                </ul>

                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${
                    selectedPlan === "premium_companion"
                      ? "lms-btn-primary shadow-lg"
                      : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan("premium_companion");
                  }}
                >
                  {selectedPlan === "premium_companion"
                    ? "✓ Paket Terpilih (Rp 97.000)"
                    : "Pilih Special Bonus — Rp 97.000"}
                </button>
              </div>
            </div>

            {/* CHECKOUT OR SUCCESS CARD */}
            {checkoutSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center animate-fade-in">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
                  ✓
                </div>
                <h3 className="text-lg font-bold text-stone-900 mb-1">
                  Alhamdulillah, Membership Berhasil Diaktifkan!
                </h3>
                <p className="text-xs text-stone-600 mb-4">
                  {checkoutSuccess.packageName} Bunda aktif selama 7 hari ke depan.
                </p>

                <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-emerald-300 text-xs font-mono text-emerald-800 mb-5">
                  <span>Tipe Entitlement:</span>
                  <strong>{checkoutSuccess.entitlement}</strong>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  {checkoutSuccess.entitlement === "premium_companion" && (
                    <a
                      href="https://wa.me/6283824381172?text=Halo%20Mas%20Aldi%2C%20saya%20sudah%20mengaktifkan%20Paket%207%20Hari%20Special%20Bonus.%20Mohon%20panduan%20pendampingan%20batin%20saya%20ya."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm flex items-center justify-center gap-2"
                    >
                      <span>💬</span> Chat Nomor WhatsApp Premium
                    </a>
                  )}

                  <button
                    type="button"
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold lms-btn-primary"
                    onClick={() => {
                      if (checkoutSuccess.member && checkoutSuccess.session) {
                        onSuccess(checkoutSuccess.member, checkoutSuccess.session);
                      }
                    }}
                  >
                    Buka Ruang Belajar LMS Sekarang ✨
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 sm:p-6 rounded-2xl bg-stone-50/80 border border-stone-200">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      Formulir Aktivasi & Checkout
                    </h3>
                    <p className="text-xs text-stone-500">
                      Masukkan data diri Bunda untuk langsung mengaktifkan akses 7 hari.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-stone-200 text-stone-800">
                    {selectedPlan === "lms_only"
                      ? "Mandiri — Rp 56.000"
                      : "Special Bonus — Rp 97.000"}
                  </span>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="lms-input-group">
                      <label className="lms-label" htmlFor="checkout-name">
                        Nama Lengkap Bunda
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        className="lms-input"
                        placeholder="Contoh: Bunda Rina"
                        value={checkoutName}
                        onChange={(e) => setCheckoutName(e.target.value)}
                        disabled={checkoutLoading}
                      />
                    </div>

                    <div className="lms-input-group">
                      <label className="lms-label" htmlFor="checkout-phone">
                        Nomor HP / WhatsApp Aktif
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        inputMode="tel"
                        required
                        className="lms-input"
                        placeholder="Contoh: 0812-3456-7890"
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                        disabled={checkoutLoading}
                      />
                    </div>
                  </div>

                  <div className="lms-input-group">
                    <label className="lms-label" htmlFor="checkout-notes">
                      Pesan atau Harapan Pemulihan (Opsional)
                    </label>
                    <input
                      id="checkout-notes"
                      type="text"
                      className="lms-input"
                      placeholder="Contoh: Ingin fokus melepaskan rasa sesak di dada dan overthinking…"
                      value={checkoutNotes}
                      onChange={(e) => setCheckoutNotes(e.target.value)}
                      disabled={checkoutLoading}
                    />
                  </div>

                  {checkoutError && (
                    <div className="lms-error-box" role="alert" aria-live="polite">
                      <span>⚠️</span>
                      <span>{checkoutError}</span>
                    </div>
                  )}

                  <button
                    id="btn-lms-checkout"
                    type="submit"
                    className="w-full lms-btn-primary py-3 text-sm font-bold shadow-lg"
                    disabled={checkoutLoading || !checkoutName.trim() || !checkoutPhone.trim()}
                  >
                    {checkoutLoading
                      ? "Sedang Mengaktifkan Membership…"
                      : `Aktivasi ${
                          selectedPlan === "lms_only"
                            ? "Program Mandiri (Rp 56.000)"
                            : "Paket Special Bonus (Rp 97.000)"
                        } Sekarang ✨`}
                  </button>

                  <div className="flex items-center justify-center gap-3 text-[11px] text-stone-500 pt-1 flex-wrap">
                    <span>🔒 Privasi 100% Terjaga</span>
                    <span>•</span>
                    <span>⚡ Aktivasi Instan Otomatis</span>
                    <span>•</span>
                    <span>🛡️ Garansi 7 Hari</span>
                  </div>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="lms-login-card" style={{ maxWidth: "440px", margin: "0 auto" }}>
            {/* Header */}
            <div className="lms-login-header">
              <div className="lms-logo-ring">
                <span className="lms-logo-icon">⭐</span>
              </div>
              <h1 className="lms-login-title">Masuk ke Ruang Belajar</h1>
              <p className="lms-login-subtitle">Kelas Eksklusif Pemulihan Batin</p>
              <p className="lms-login-desc">
                Selamat datang kembali, Bunda 💛 Masukkan nomor HP aktif yang terdaftar untuk mengakses
                kelas pemulihan.
              </p>
            </div>

            {/* Form */}
            <form className="lms-login-form" onSubmit={handleLoginSubmit}>
              <div className="lms-input-group">
                <label className="lms-label" htmlFor="lms-phone-input">
                  Nomor HP / WhatsApp Terdaftar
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
                  />
                </div>
                <p className="lms-input-hint">
                  Gunakan nomor yang sama saat Bunda mendaftar / membeli paket.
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
                  <span>Sedang memverifikasi membership kamu…</span>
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
              <p>Belum punya paket membership?</p>
              <button
                type="button"
                onClick={() => setActiveTab("offer")}
                className="lms-link font-semibold bg-transparent border-none cursor-pointer"
              >
                Lihat 2 paket penawaran 7 hari →
              </button>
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
        `✅ Berhasil! Masa aktif bertambah 7 hari dengan tipe entitlement: ${renewPlan}.`,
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
          <span className="lms-nav-title">Pusat Edukasi</span>
          {isFreeUser ? (
            <span className="lms-tier-pill free">Free Starter</span>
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
              🌿 Mandiri (LMS Only)
            </span>
          ) : (
            <span className="lms-tier-pill vip">⭐ Special Bonus VIP</span>
          )}
        </div>
        <div className="lms-nav-right">
          {!isFreeUser && (
            <button
              type="button"
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/15 text-amber-900 border border-amber-500/30 hover:bg-amber-500/25 transition-all flex items-center gap-1"
              onClick={() => {
                setShowRenewModal(true);
                setRenewSuccessMsg("");
                setRenewError("");
              }}
              title="Perpanjang paket membership (+7 Hari)"
            >
              <span>⚡</span>
              <span className="hidden sm:inline">Perpanjang (+7 Hari)</span>
            </button>
          )}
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
            </form>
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
                : entitlement === "lms_only"
                  ? "Bunda sedang berada di Program Pemulihan Mandiri 7 Hari. Luangkan waktu tenang untuk mempraktikkan teknik pelepasan batin dan mendengarkan audio afirmasi."
                  : "Kamu luar biasa karena memilih untuk pulih. Pendamping Teman Siaga & konsultasi nomor premium siap menemani perjalanan batin Bunda."}
            </p>
          </div>

          <div className={`lms-membership-badge ${isFreeUser ? "lms-badge-free" : ""}`}>
            <div className="lms-badge-top">
              <span className="lms-badge-icon">
                {isFreeUser ? "🌿" : entitlement === "lms_only" ? "🌿" : "✨"}
              </span>
              <span className="lms-badge-label">
                {isFreeUser
                  ? "Akses Komunitas"
                  : entitlement === "lms_only"
                    ? "Program Mandiri 7 Hari"
                    : "Paket Special Bonus"}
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

      {/* SPECIAL COMPANION BANNER FOR PREMIUM COMPANIONS */}
      {!isFreeUser && entitlement === "premium_companion" && (
        <section className="lms-upgrade-banner-section">
          <div
            className="lms-upgrade-card"
            style={{
              background: "linear-gradient(135deg, #fffbf0 0%, #fff6e8 100%)",
              borderColor: "rgba(212, 175, 55, 0.4)",
            }}
          >
            <div className="lms-upgrade-content">
              <div
                className="lms-upgrade-tag"
                style={{ background: "linear-gradient(135deg, #d4af37, #b89124)" }}
              >
                <span>⭐</span> Fasilitas Entitlement: Special Bonus
              </div>
              <h3 className="lms-upgrade-title">
                Pendamping Teman Siaga 24 Jam & Nomor WA Premium Aktif
              </h3>
              <p className="lms-upgrade-desc">
                Bunda berhak mendapatkan bimbingan penuh penguraian akar luka batin dan konsultasi privat via WhatsApp nomor premium bersama <strong>Aldi Wonk Aksan</strong>. Siaga mendengarkan tanpa menghakimi, terutama saat overthinking dini hari.
              </p>
              <div className="lms-upgrade-actions">
                <a
                  href="https://wa.me/6283824381172?text=Halo%20Mas%20Aldi%2C%20saya%20member%20Paket%207%20Hari%20Special%20Bonus.%20Mohon%20panduan%20pendampingan%20batin%20saya%20ya."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lms-btn-primary"
                  style={{
                    background: "#166534",
                    color: "#fff",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontWeight: 600,
                    padding: "0.75rem 1.75rem",
                    borderRadius: "100px",
                  }}
                >
                  💬 Chat Nomor WhatsApp Premium Bunda
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* UPGRADE TEASER FOR LMS_ONLY MEMBERS */}
      {!isFreeUser && entitlement === "lms_only" && (
        <section className="lms-upgrade-banner-section">
          <div className="lms-upgrade-card">
            <div className="lms-upgrade-content">
              <div className="lms-upgrade-tag">
                <span>🌟</span> Rekomendasi Pendampingan
              </div>
              <h3 className="lms-upgrade-title">
                Ingin Didampingi Curhat & Penguraian Akar Luka Batin?
              </h3>
              <p className="lms-upgrade-desc">
                Paket Bunda saat ini adalah <strong>Program Pemulihan Mandiri (LMS Only)</strong>. Jika Bunda butuh teman siaga yang mendengarkan tanpa menghakimi dan menelusuri akar trauma masa lalu, Bunda bisa upgrade ke <strong>Paket 7 Hari Special Bonus (Rp 97.000)</strong> kapan saja.
              </p>
              <div className="lms-upgrade-actions">
                <button
                  type="button"
                  className="lms-btn-primary lms-upgrade-btn"
                  onClick={() => {
                    setRenewPlan("premium_companion");
                    setShowRenewModal(true);
                  }}
                >
                  Upgrade ke Paket Special Bonus (Rp 97.000) ✨
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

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
                  href="https://wa.me/6283824381172?text=Halo%20Mas%20Aldi%20%2F%20Admin%2C%20saya%20anggota%20grup%20sambutan%20dan%20tertarik%20upgrade%20ke%20Membership%20VIP"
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
        const firstLesson = mods[0]?.lessons?.[0];
        if (!selectedLesson && firstLesson) {
          onSelectLesson(firstLesson);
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
            href="https://wa.me/6283824381172?text=Halo%20Mas%20Aldi%20%2F%20Admin%2C%20saya%20anggota%20grup%20sambutan%20dan%20tertarik%20upgrade%20ke%20Membership%20VIP"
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
