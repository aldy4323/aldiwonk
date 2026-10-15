-- ============================================================
-- LMS (Learning Management System) Schema
-- Pusat Edukasi Pemulihan Luka Batin - Aldi Wonk Aksan
-- ============================================================

-- ── 1. LMS Courses (Kelas / Kursus) ──────────────────────────
CREATE TABLE IF NOT EXISTS public.lms_courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE CONSTRAINT chk_lms_course_slug CHECK (slug ~ '^[a-z0-9-]+$'),
    description TEXT,
    cover_image_url TEXT,
    instructor_name TEXT DEFAULT 'Aldi Wonk Aksan',
    level TEXT NOT NULL DEFAULT 'beginner' CONSTRAINT chk_course_level CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    category TEXT NOT NULL DEFAULT 'pemulihan-luka-batin',
    total_modules INT NOT NULL DEFAULT 0,
    total_duration_minutes INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT false,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    required_membership_days INT DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_lms_courses_updated_at ON public.lms_courses;
CREATE TRIGGER trg_lms_courses_updated_at
    BEFORE UPDATE ON public.lms_courses
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_lms_courses_slug ON public.lms_courses(slug);
CREATE INDEX IF NOT EXISTS idx_lms_courses_published ON public.lms_courses(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_lms_courses_featured ON public.lms_courses(is_featured);

-- ── 2. LMS Modules (Bab / Section) ───────────────────────────
CREATE TABLE IF NOT EXISTS public.lms_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_lms_modules_updated_at ON public.lms_modules;
CREATE TRIGGER trg_lms_modules_updated_at
    BEFORE UPDATE ON public.lms_modules
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_lms_modules_course ON public.lms_modules(course_id, sort_order);

-- ── 3. LMS Lessons (Pelajaran / Video) ───────────────────────
CREATE TABLE IF NOT EXISTS public.lms_lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES public.lms_modules(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    content_type TEXT NOT NULL DEFAULT 'video' CONSTRAINT chk_content_type CHECK (content_type IN ('video', 'article', 'pdf', 'audio')),
    video_url TEXT,
    video_duration_minutes INT DEFAULT 0,
    article_content TEXT,
    pdf_url TEXT,
    audio_url TEXT,
    thumbnail_url TEXT,
    is_preview BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT false,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_lms_lessons_updated_at ON public.lms_lessons;
CREATE TRIGGER trg_lms_lessons_updated_at
    BEFORE UPDATE ON public.lms_lessons
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_lms_lessons_module ON public.lms_lessons(module_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_lms_lessons_course ON public.lms_lessons(course_id, sort_order);

-- ── 4. LMS Member Progress ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.lms_member_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number TEXT NOT NULL,
    lesson_id UUID NOT NULL REFERENCES public.lms_lessons(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
    is_completed BOOLEAN NOT NULL DEFAULT false,
    completed_at TIMESTAMPTZ,
    watch_duration_seconds INT DEFAULT 0,
    last_position_seconds INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (phone_number, lesson_id)
);

DROP TRIGGER IF EXISTS trg_lms_progress_updated_at ON public.lms_member_progress;
CREATE TRIGGER trg_lms_progress_updated_at
    BEFORE UPDATE ON public.lms_member_progress
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_lms_progress_phone ON public.lms_member_progress(phone_number);
CREATE INDEX IF NOT EXISTS idx_lms_progress_course ON public.lms_member_progress(phone_number, course_id);

-- ── 5. LMS Member Sessions (Login via HP) ─────────────────────
CREATE TABLE IF NOT EXISTS public.lms_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number TEXT NOT NULL,
    session_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '30 days'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lms_sessions_phone ON public.lms_sessions(phone_number);
CREATE INDEX IF NOT EXISTS idx_lms_sessions_token ON public.lms_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_lms_sessions_expires ON public.lms_sessions(expires_at);

-- ── RLS Policies ──────────────────────────────────────────────
ALTER TABLE public.lms_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_member_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published lms_courses" ON public.lms_courses;
CREATE POLICY "Public read published lms_courses"
    ON public.lms_courses FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Authenticated full access lms_courses" ON public.lms_courses;
CREATE POLICY "Authenticated full access lms_courses"
    ON public.lms_courses FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read published lms_modules" ON public.lms_modules;
CREATE POLICY "Public read published lms_modules"
    ON public.lms_modules FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Authenticated full access lms_modules" ON public.lms_modules;
CREATE POLICY "Authenticated full access lms_modules"
    ON public.lms_modules FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read published lms_lessons" ON public.lms_lessons;
CREATE POLICY "Public read published lms_lessons"
    ON public.lms_lessons FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Authenticated full access lms_lessons" ON public.lms_lessons;
CREATE POLICY "Authenticated full access lms_lessons"
    ON public.lms_lessons FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert lms_member_progress" ON public.lms_member_progress;
CREATE POLICY "Public insert lms_member_progress"
    ON public.lms_member_progress FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update lms_member_progress" ON public.lms_member_progress;
CREATE POLICY "Public update lms_member_progress"
    ON public.lms_member_progress FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public select lms_member_progress" ON public.lms_member_progress;
CREATE POLICY "Public select lms_member_progress"
    ON public.lms_member_progress FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert lms_sessions" ON public.lms_sessions;
CREATE POLICY "Public insert lms_sessions"
    ON public.lms_sessions FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public select lms_sessions" ON public.lms_sessions;
CREATE POLICY "Public select lms_sessions"
    ON public.lms_sessions FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public delete lms_sessions" ON public.lms_sessions;
CREATE POLICY "Public delete lms_sessions"
    ON public.lms_sessions FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated full access lms_sessions" ON public.lms_sessions;
CREATE POLICY "Authenticated full access lms_sessions"
    ON public.lms_sessions FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ── Seed Data ─────────────────────────────────────────────────
INSERT INTO public.lms_courses (title, slug, description, level, category, is_published, is_featured, sort_order)
VALUES 
(
  'Memahami Luka Batinmu: Langkah Pertama Menuju Pulih',
  'memahami-luka-batin',
  'Kursus pengantar untuk kamu yang baru memulai perjalanan pemulihan. Belajar mengenali pola luka batin, memahami emosi tersembunyi, dan menemukan kekuatan untuk bangkit.',
  'beginner',
  'pemulihan-luka-batin',
  true,
  true,
  1
)
ON CONFLICT (slug) DO NOTHING;
