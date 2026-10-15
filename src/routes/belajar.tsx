import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import {
  getLmsSession,
  setLmsSession,
  lmsLogin,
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
      setMemberInfo({
        name: session.member_name,
        phone_number: session.phone_number,
        status: session.status || "active",
        membership_end_at: session.membership_end_at || session.expires_at,
        package_days: session.package_days || 30,
        is_active: new Date(session.membership_end_at || session.expires_at).getTime() > Date.now(),
      });

      // Synchronize in real-time with actual membership record from DB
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
    []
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
          onOpenCourse={handleOpenCourse}
          onLogout={handleLogout}
        />
      )}
      {view === "course" && selectedCourse && session && (
        <LmsCourseView
          course={selectedCourse}
          phoneNumber={session.phone_number}
          memberName={session.member_name}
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
// LOGIN SCREEN
// ══════════════════════════════════════════════
interface LoginProps {
  onSuccess: (info: MemberInfo, session: ReturnType<typeof getLmsSession>) => void;
}

function LmsLogin({ onSuccess }: LoginProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"input" | "verifying">("input");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setError("");
    setStep("verifying");

    try {
      const result = await lmsLogin(phone.trim());
      if (result.success && result.session && result.member) {
        onSuccess(result.member, getLmsSession());
      } else {
        setError(result.error || "Login gagal");
        setStep("input");
      }
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
      setStep("input");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lms-login-wrap">
      <div className="lms-login-card">
        {/* Header */}
        <div className="lms-login-header">
          <div className="lms-logo-ring">
            <span className="lms-logo-icon">🌸</span>
          </div>
          <h1 className="lms-login-title">Pusat Edukasi</h1>
          <p className="lms-login-subtitle">Pemulihan Luka Batin</p>
          <p className="lms-login-desc">
            Selamat datang, Bunda 💛 Masukkan nomor HP aktif kamu untuk mengakses kelas eksklusif member.
          </p>
        </div>

        {/* Form */}
        <form className="lms-login-form" onSubmit={handleSubmit}>
          <div className="lms-input-group">
            <label className="lms-label" htmlFor="lms-phone-input">
              Nomor HP / WhatsApp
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
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
              />
            </div>
            <p className="lms-input-hint">
              Gunakan nomor yang sama saat kamu membeli membership.
            </p>
          </div>

          {error && (
            <div className="lms-error-box" role="alert" aria-live="polite">
              <span>⚠️</span>
              <span>{error}</span>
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
            disabled={loading || !phone.trim()}
          >
            {loading ? "Memverifikasi…" : "Masuk ke Kelas ✨"}
          </button>
        </form>

        {/* Footer */}
        <div className="lms-login-footer">
          <p>Belum punya membership?</p>
          <Link to="/" className="lms-link">
            Lihat paket membership →
          </Link>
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
  onOpenCourse: (course: LmsCourse) => void;
  onLogout: () => void;
}

function LmsDashboard({ member, onOpenCourse, onLogout }: DashboardProps) {
  const [courses, setCourses] = useState<LmsCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedCourses().then((data) => {
      setCourses(data);
      setLoading(false);
    });
  }, []);

  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date(member.membership_end_at).getTime() - Date.now()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const formattedEndDate = formatInWIB(member.membership_end_at, false);
  const firstName = member.name.split(" ")[0];

  return (
    <div className="lms-dashboard">
      {/* Navbar */}
      <nav className="lms-nav">
        <div className="lms-nav-brand">
          <span className="lms-nav-logo">🌸</span>
          <span className="lms-nav-title">Pusat Edukasi</span>
        </div>
        <div className="lms-nav-right">
          <div className="lms-nav-user">
            <div className="lms-avatar">{firstName[0]?.toUpperCase()}</div>
            <span className="lms-nav-name">{firstName}</span>
          </div>
          <button id="lms-logout-btn" className="lms-btn-ghost" onClick={onLogout}>
            Keluar
          </button>
        </div>
      </nav>

      {/* Hero / Welcome */}
      <section className="lms-welcome">
        <div className="lms-welcome-inner">
          <div className="lms-welcome-text">
            <h2 className="lms-welcome-greeting">
              Halo, {firstName} 🌷
            </h2>
            <p className="lms-welcome-sub">
              Kamu luar biasa karena memilih untuk pulih. Setiap langkah kecil membawamu lebih dekat ke versi terbaikmu.
            </p>
          </div>
          <div className="lms-membership-badge">
            <div className="lms-badge-top">
              <span className="lms-badge-icon">✨</span>
              <span className="lms-badge-label">
                {daysLeft > 0 ? "Member Aktif" : "Masa Aktif Berakhir"}
              </span>
            </div>
            <div className="lms-badge-days">{daysLeft}</div>
            <div className="lms-badge-sub">
              {daysLeft > 0 ? "hari tersisa" : "akses berakhir"}
            </div>
            {formattedEndDate && formattedEndDate !== "-" && (
              <div className="lms-badge-date">
                s/d {formattedEndDate}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="lms-stats-bar">
        <div className="lms-stat">
          <div className="lms-stat-value">{courses.length}</div>
          <div className="lms-stat-label">Kelas Tersedia</div>
        </div>
        <div className="lms-stat-divider" />
        <div className="lms-stat">
          <div className="lms-stat-value">
            {courses.reduce((a, c) => a + c.total_modules, 0)}
          </div>
          <div className="lms-stat-label">Modul</div>
        </div>
        <div className="lms-stat-divider" />
        <div className="lms-stat">
          <div className="lms-stat-value">{daysLeft}h</div>
          <div className="lms-stat-label">Sisa Akses</div>
        </div>
      </div>

      {/* Courses Grid */}
      <section className="lms-courses-section">
        <div className="lms-section-header">
          <h3 className="lms-section-title">📚 Kelas yang Tersedia</h3>
          <p className="lms-section-sub">Mulai perjalanan pemulihan kamu dari sini.</p>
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
  onOpen,
}: {
  course: LmsCourse;
  onOpen: () => void;
}) {
  const levelColors: Record<string, string> = {
    beginner: "lms-badge-green",
    intermediate: "lms-badge-amber",
    advanced: "lms-badge-red",
  };

  return (
    <div
      className="lms-course-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
        {course.is_featured && (
          <span className="lms-featured-badge">⭐ Featured</span>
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
          <span>📂 {course.total_modules} modul</span>
          {course.total_duration_minutes > 0 && (
            <span className="tabular-nums">⏱ {formatDuration(course.total_duration_minutes)}</span>
          )}
        </div>
        <span className="lms-btn-outline lms-course-btn inline-block text-center">
          Mulai Belajar →
        </span>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// COURSE VIEW (Lesson Player)
// ══════════════════════════════════════════════
interface CourseViewProps {
  course: LmsCourse;
  phoneNumber: string;
  memberName: string;
  selectedLesson: LmsLesson | null;
  onSelectLesson: (lesson: LmsLesson) => void;
  onBack: () => void;
  onLogout: () => void;
}

function LmsCourseView({
  course,
  phoneNumber,
  memberName,
  selectedLesson,
  onSelectLesson,
  onBack,
  onLogout,
}: CourseViewProps) {
  const [modules, setModules] = useState<LmsModule[]>([]);
  const [progress, setProgress] = useState<LmsProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getModulesByCourse(course.id),
      getMemberProgress(phoneNumber, course.id),
    ]).then(([mods, prog]) => {
      setModules(mods);
      setProgress(prog);
      // Auto-select first lesson if none selected
      if (!selectedLesson && mods.length > 0 && mods[0].lessons?.length) {
        onSelectLesson(mods[0].lessons[0]);
      }
      setLoading(false);
    });
  }, [course.id]);

  const totalLessons = modules.reduce(
    (a, m) => a + (m.lessons?.length || 0),
    0
  );
  const completedLessons = progress.filter((p) => p.is_completed).length;
  const progressPct =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const isCompleted = (lessonId: string) =>
    progress.some((p) => p.lesson_id === lessonId && p.is_completed);

  const handleMarkComplete = async () => {
    if (!selectedLesson) return;
    const result = await markLessonComplete(
      phoneNumber,
      selectedLesson.id,
      course.id
    );
    if (result.success) {
      setProgress((prev) => {
        const existing = prev.find((p) => p.lesson_id === selectedLesson.id);
        if (existing) {
          return prev.map((p) =>
            p.lesson_id === selectedLesson.id
              ? { ...p, is_completed: true, completed_at: new Date().toISOString() }
              : p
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
            <div
              className="lms-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="lms-progress-text">
            {completedLessons}/{totalLessons} selesai
          </span>
        </div>
        <div className="lms-course-nav-right">
          <div className="lms-avatar lms-avatar-sm">
            {memberName[0]?.toUpperCase()}
          </div>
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
                    {(mod.lessons || []).map((lesson, li) => {
                      const done = isCompleted(lesson.id);
                      const active = selectedLesson?.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          id={`lms-lesson-${lesson.id}`}
                          className={`lms-sidebar-lesson ${active ? "lms-lesson-active" : ""} ${done ? "lms-lesson-done" : ""}`}
                          onClick={() => onSelectLesson(lesson)}
                        >
                          <span className="lms-lesson-status">
                            {done ? "✅" : active ? "▶️" : "○"}
                          </span>
                          <span className="lms-lesson-name">{lesson.title}</span>
                          {lesson.video_duration_minutes > 0 && (
                            <span className="lms-lesson-dur">
                              {lesson.video_duration_minutes}m
                            </span>
                          )}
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
          ) : (
            <LessonPlayer
              lesson={selectedLesson}
              isCompleted={isCompleted(selectedLesson.id)}
              onMarkComplete={handleMarkComplete}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// ── Lesson Player ─────────────────────────────
function LessonPlayer({
  lesson,
  isCompleted,
  onMarkComplete,
}: {
  lesson: LmsLesson;
  isCompleted: boolean;
  onMarkComplete: () => void;
}) {
  // Convert YouTube URL to embed format
  const getYoutubeEmbed = (url: string) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]+)/
    );
    if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
    if (url.includes("youtube.com/embed/")) return url;
    return url;
  };

  const embedUrl = lesson.video_url ? getYoutubeEmbed(lesson.video_url) : null;

  return (
    <div className="lms-lesson-player">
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
            📄 Buka PDF
          </a>
        </div>
      )}

      {/* Lesson Info */}
      <div className="lms-lesson-info">
        <div className="lms-lesson-header">
          <div>
            <h2 className="lms-lesson-title">{lesson.title}</h2>
            {lesson.description && (
              <p className="lms-lesson-desc">{lesson.description}</p>
            )}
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
            Kamu sedang dalam perjalanan yang luar biasa. Teruslah belajar dan
            ingat — setiap langkah kecil berarti besar.
          </p>
        </div>
      </div>
    </div>
  );
}
