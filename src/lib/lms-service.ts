/**
 * LMS Service — Pusat Edukasi Pemulihan Luka Batin
 * Aldi Wonk Aksan
 *
 * Auth: phone-number-based (check against active memberships table)
 * Session: stored in lms_sessions table + localStorage
 */

import { supabase } from "./supabase";

// ── Types ─────────────────────────────────────────────────────

export interface LmsCourse {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  instructor_name: string;
  level: "beginner" | "intermediate" | "advanced";
  category: string;
  total_modules: number;
  total_duration_minutes: number;
  is_published: boolean;
  is_featured: boolean;
  required_membership_days: number | null;
  sort_order: number;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LmsModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  is_published: boolean;
  lessons?: LmsLesson[];
}

export interface LmsLesson {
  id: string;
  module_id: string;
  course_id: string;
  title: string;
  description: string | null;
  content_type: "video" | "article" | "pdf" | "audio";
  video_url: string | null;
  video_duration_minutes: number;
  article_content: string | null;
  pdf_url: string | null;
  audio_url: string | null;
  thumbnail_url: string | null;
  is_preview: boolean;
  is_published: boolean;
  sort_order: number;
  progress?: LmsProgress | null;
}

export interface LmsProgress {
  id: string;
  phone_number: string;
  lesson_id: string;
  course_id: string;
  is_completed: boolean;
  completed_at: string | null;
  watch_duration_seconds: number;
  last_position_seconds: number;
}

export interface LmsSession {
  phone_number: string;
  session_token: string;
  member_name: string;
  expires_at: string;
}

export interface MemberInfo {
  name: string;
  phone_number: string;
  status: string;
  membership_end_at: string;
  package_days: number;
  is_active: boolean;
}

// ── Session Management ────────────────────────────────────────

const SESSION_KEY = "lms_session";

export function getLmsSession(): LmsSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as LmsSession;
    if (new Date(session.expires_at) < new Date()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setLmsSession(session: LmsSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearLmsSession() {
  localStorage.removeItem(SESSION_KEY);
}

// ── Authentication ────────────────────────────────────────────

/**
 * Login with phone number — checks active membership, creates session
 */
export async function lmsLogin(rawPhone: string): Promise<{
  success: boolean;
  session?: LmsSession;
  member?: MemberInfo;
  error?: string;
}> {
  if (!supabase) return { success: false, error: "Database tidak tersedia" };

  // Normalize phone number
  let phone = rawPhone.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  if (!phone.startsWith("62")) phone = "62" + phone;

  // Check membership
  const { data: membership, error: memberErr } = await supabase
    .from("memberships")
    .select("name, phone_number, status, membership_end_at, package_days")
    .eq("phone_number", phone)
    .eq("status", "active")
    .gt("membership_end_at", new Date().toISOString())
    .maybeSingle();

  if (memberErr) {
    console.error("[LMS] Membership check error:", memberErr);
    return { success: false, error: "Terjadi kesalahan saat verifikasi" };
  }

  if (!membership) {
    return {
      success: false,
      error:
        "Nomor HP tidak ditemukan atau membership tidak aktif. Pastikan kamu sudah bergabung dan membership masih berlaku.",
    };
  }

  // Create session in DB
  const { data: sessionData, error: sessionErr } = await supabase
    .from("lms_sessions")
    .insert({
      phone_number: phone,
      expires_at: new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString(),
    })
    .select("session_token, expires_at")
    .single();

  if (sessionErr || !sessionData) {
    console.error("[LMS] Session creation error:", sessionErr);
    return { success: false, error: "Gagal membuat sesi login" };
  }

  const session: LmsSession = {
    phone_number: phone,
    session_token: sessionData.session_token,
    member_name: membership.name,
    expires_at: sessionData.expires_at,
  };

  setLmsSession(session);

  const member: MemberInfo = {
    name: membership.name,
    phone_number: phone,
    status: membership.status,
    membership_end_at: membership.membership_end_at,
    package_days: membership.package_days,
    is_active: true,
  };

  return { success: true, session, member };
}

export async function lmsLogout() {
  const session = getLmsSession();
  if (session && supabase) {
    await supabase
      .from("lms_sessions")
      .delete()
      .eq("session_token", session.session_token);
  }
  clearLmsSession();
}

// ── Courses ───────────────────────────────────────────────────

export async function getPublishedCourses(): Promise<LmsCourse[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("lms_courses")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[LMS] Get courses error:", error);
    return [];
  }
  return data || [];
}

export async function getCourseBySlug(
  slug: string
): Promise<LmsCourse | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("lms_courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("[LMS] Get course error:", error);
    return null;
  }
  return data;
}

export async function getAllCoursesAdmin(): Promise<LmsCourse[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("lms_courses")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[LMS] Admin get courses error:", error);
    return [];
  }
  return data || [];
}

export async function upsertCourse(
  course: Partial<LmsCourse> & { title: string; slug: string }
): Promise<{ success: boolean; data?: LmsCourse; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };

  const { data, error } = await supabase
    .from("lms_courses")
    .upsert(course, { onConflict: "id" })
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function deleteCourse(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };
  const { error } = await supabase
    .from("lms_courses")
    .delete()
    .eq("id", id);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

// ── Modules ───────────────────────────────────────────────────

export async function getModulesByCourse(
  courseId: string
): Promise<LmsModule[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("lms_modules")
    .select(`
      *,
      lessons:lms_lessons(*)
    `)
    .eq("course_id", courseId)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[LMS] Get modules error:", error);
    return [];
  }

  return (data || []).map((m) => ({
    ...m,
    lessons: (m.lessons || [])
      .filter((l: LmsLesson) => l.is_published)
      .sort((a: LmsLesson, b: LmsLesson) => a.sort_order - b.sort_order),
  }));
}

export async function getModulesAdmin(courseId: string): Promise<LmsModule[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("lms_modules")
    .select(`
      *,
      lessons:lms_lessons(*)
    `)
    .eq("course_id", courseId)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return (data || []).map((m) => ({
    ...m,
    lessons: (m.lessons || []).sort(
      (a: LmsLesson, b: LmsLesson) => a.sort_order - b.sort_order
    ),
  }));
}

export async function upsertModule(
  mod: Partial<LmsModule> & { course_id: string; title: string }
): Promise<{ success: boolean; data?: LmsModule; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };
  const { data, error } = await supabase
    .from("lms_modules")
    .upsert(mod, { onConflict: "id" })
    .select()
    .single();
  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function deleteModule(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };
  const { error } = await supabase.from("lms_modules").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

// ── Lessons ───────────────────────────────────────────────────

export async function upsertLesson(
  lesson: Partial<LmsLesson> & {
    module_id: string;
    course_id: string;
    title: string;
  }
): Promise<{ success: boolean; data?: LmsLesson; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };
  const { data, error } = await supabase
    .from("lms_lessons")
    .upsert(lesson, { onConflict: "id" })
    .select()
    .single();
  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function deleteLesson(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };
  const { error } = await supabase.from("lms_lessons").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

// ── Progress ──────────────────────────────────────────────────

export async function getMemberProgress(
  phoneNumber: string,
  courseId: string
): Promise<LmsProgress[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("lms_member_progress")
    .select("*")
    .eq("phone_number", phoneNumber)
    .eq("course_id", courseId);

  if (error) return [];
  return data || [];
}

export async function markLessonComplete(
  phoneNumber: string,
  lessonId: string,
  courseId: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: "DB tidak tersedia" };

  const { error } = await supabase.from("lms_member_progress").upsert(
    {
      phone_number: phoneNumber,
      lesson_id: lessonId,
      course_id: courseId,
      is_completed: true,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "phone_number,lesson_id" }
  );

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function updateLessonPosition(
  phoneNumber: string,
  lessonId: string,
  courseId: string,
  lastPositionSeconds: number
): Promise<void> {
  if (!supabase) return;
  await supabase.from("lms_member_progress").upsert(
    {
      phone_number: phoneNumber,
      lesson_id: lessonId,
      course_id: courseId,
      last_position_seconds: lastPositionSeconds,
    },
    { onConflict: "phone_number,lesson_id" }
  );
}

// ── Helpers ───────────────────────────────────────────────────

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} menit`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} jam ${m} menit` : `${h} jam`;
}

export function getLevelLabel(
  level: "beginner" | "intermediate" | "advanced"
): string {
  const map = {
    beginner: "Pemula",
    intermediate: "Menengah",
    advanced: "Lanjutan",
  };
  return map[level] || level;
}

export function getLevelColor(
  level: "beginner" | "intermediate" | "advanced"
): string {
  const map = {
    beginner: "#10b981",
    intermediate: "#f59e0b",
    advanced: "#ef4444",
  };
  return map[level] || "#6b7280";
}

export function normalizePhone(raw: string): string {
  let phone = raw.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  if (!phone.startsWith("62")) phone = "62" + phone;
  return phone;
}
