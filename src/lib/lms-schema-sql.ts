/**
 * LMS Schema Migration SQL String
 * Digunakan untuk 1-click copy di admin panel dan migrasi Supabase
 */

export const LMS_SCHEMA_SQL = `-- ============================================================
-- LMS (Learning Management System) Schema
-- Pusat Edukasi Pemulihan Luka Batin - Aldi Wonk Aksan
-- ============================================================

-- Pastikan fungsi trigger handle_updated_at ada
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ── 1. LMS Courses (Kelas / Kursus) ──────────────────────────
CREATE TABLE IF NOT EXISTS public.lms_courses (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    cover_image_url TEXT,
    instructor_name TEXT DEFAULT 'Aldi Wonk Aksan',
    level TEXT NOT NULL DEFAULT 'beginner',
    category TEXT NOT NULL DEFAULT 'pemulihan-luka-batin',
    total_modules INT NOT NULL DEFAULT 0,
    total_duration_minutes INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT false,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    access_tier TEXT NOT NULL DEFAULT 'vip',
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
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    course_id TEXT NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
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
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    module_id TEXT NOT NULL REFERENCES public.lms_modules(id) ON DELETE CASCADE,
    course_id TEXT NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    content_type TEXT NOT NULL DEFAULT 'video',
    video_url TEXT,
    video_duration_minutes INT DEFAULT 0,
    article_content TEXT,
    pdf_url TEXT,
    audio_url TEXT,
    thumbnail_url TEXT,
    is_preview BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT false,
    access_tier TEXT NOT NULL DEFAULT 'vip',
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
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    phone_number TEXT NOT NULL,
    lesson_id TEXT NOT NULL REFERENCES public.lms_lessons(id) ON DELETE CASCADE,
    course_id TEXT NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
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
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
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

-- Allow anon and authenticated full access for admin and students
DROP POLICY IF EXISTS "Public full access lms_courses" ON public.lms_courses;
CREATE POLICY "Public full access lms_courses"
    ON public.lms_courses FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access lms_modules" ON public.lms_modules;
CREATE POLICY "Public full access lms_modules"
    ON public.lms_modules FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access lms_lessons" ON public.lms_lessons;
CREATE POLICY "Public full access lms_lessons"
    ON public.lms_lessons FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access lms_member_progress" ON public.lms_member_progress;
CREATE POLICY "Public full access lms_member_progress"
    ON public.lms_member_progress FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access lms_sessions" ON public.lms_sessions;
CREATE POLICY "Public full access lms_sessions"
    ON public.lms_sessions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ── Seed Data Default ─────────────────────────────────────────
INSERT INTO public.lms_courses (id, title, slug, description, cover_image_url, instructor_name, level, category, total_modules, total_duration_minutes, is_published, is_featured, access_tier, sort_order)
VALUES 
(
  'course-starter-kit',
  '🌸 Starter Kit: 3 Langkah Awal Menemukan Ruang Tenang Batin',
  'starter-kit-pemulihan',
  'Materi sambutan spesial untuk bunda di grup komunitas. Ruang aman untuk melepas sesak di dada, menenangkan sistem saraf yang lelah, dan memahami kebutuhan diri tanpa rasa bersalah.',
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop',
  'Aldi Wonk Aksan',
  'beginner',
  'starter-kit',
  3,
  35,
  true,
  true,
  'free',
  0
),
(
  'course-inner-child',
  'Memeluk Inner Child: Langkah Pertama Menuju Pulih & Damai',
  'memeluk-inner-child',
  'Ruang aman bagi bunda untuk mengenali akar luka pengabaian masa lalu, meredakan overthinking, dan melepaskan mom guilt tanpa rasa bersalah.',
  'https://images.unsplash.com/photo-1518495973542-4542c06a5843?q=80&w=800&auto=format&fit=crop',
  'Aldi Wonk Aksan',
  'beginner',
  'pemulihan-luka-batin',
  3,
  115,
  true,
  false,
  'vip',
  1
),
(
  'course-relasi-keluarga',
  'Seni Menetapkan Batasan Sehat & Mengatasi Luka Relasi',
  'seni-batasan-sehat',
  'Belajar menjaga ruang tenang hati bunda dari kritik berlebihan, tuntutan keluarga besar, serta memulihkan rasa percaya diri yang sempat hilang.',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop',
  'Aldi Wonk Aksan',
  'intermediate',
  'pemulihan-luka-batin',
  2,
  85,
  true,
  false,
  'vip',
  2
)
ON CONFLICT (id) DO UPDATE SET 
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  access_tier = EXCLUDED.access_tier,
  is_published = EXCLUDED.is_published;

-- Modules Starter Kit
INSERT INTO public.lms_modules (id, course_id, title, description, sort_order, is_published)
VALUES
(
  'mod-start-1',
  'course-starter-kit',
  'Langkah 1: Menyapa Hatimu yang Lelah (Selamat Datang Bunda)',
  'Pesan sambutan hangat dari Mas Aldi Wonk Aksan. Mengenali bahwa kelelahan batin dan overthinking bunda bukanlah kegagalan.',
  1,
  true
),
(
  'mod-start-2',
  'course-starter-kit',
  'Langkah 2: Menenangkan Sistem Saraf dalam 5 Menit',
  'Latihan terarah untuk menurunkan detak jantung, meredakan sesak di dada, dan mengembalikan rasa aman ke dalam tubuh.',
  2,
  true
),
(
  'mod-start-3',
  'course-starter-kit',
  'Langkah 3: Lembar Refleksi Diri 3 Hari',
  'Mengenali tombol pemicu (trigger) emosi harian dan pesan tersembunyi di balik amarah atau rasa bersalah.',
  3,
  true
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  is_published = EXCLUDED.is_published;

-- Lessons Starter Kit
INSERT INTO public.lms_lessons (id, module_id, course_id, title, description, content_type, video_url, video_duration_minutes, is_preview, is_published, access_tier, sort_order)
VALUES
(
  'les-start-1',
  'mod-start-1',
  'course-starter-kit',
  'Bunda, Kamu Tidak Sendirian: Pesan Sambutan dari Mas Aldi',
  'Video pengantar khusus anggota baru grup. Memahami cara kerja ruang pemulihan ini dan langkah pertama yang perlu kamu ambil hari ini.',
  'video',
  'https://www.youtube.com/watch?v=EEa3cFnQOFQ',
  12,
  true,
  true,
  'free',
  1
),
(
  'les-start-2',
  'mod-start-2',
  'course-starter-kit',
  'Audio Panduan: Relaksasi Saraf Vagus & Pernapasan Tenang',
  'Putar audio ini saat merasa cemas, kewalahan menghadapi anak, atau overthinking di malam hari.',
  'audio',
  NULL,
  8,
  true,
  true,
  'free',
  1
),
(
  'les-start-3',
  'mod-start-3',
  'course-starter-kit',
  'Lembar Jurnal: Mengurai Pemicu Emosi Tanpa Menghakimi Diri',
  'Panduan refleksi 3 pertanyaan harian untuk memahami apa yang sebenarnya sedang dipelukan oleh tubuh dan jiwamu.',
  'article',
  NULL,
  15,
  true,
  true,
  'free',
  1
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  video_url = EXCLUDED.video_url,
  video_duration_minutes = EXCLUDED.video_duration_minutes,
  is_preview = EXCLUDED.is_preview,
  is_published = EXCLUDED.is_published,
  access_tier = EXCLUDED.access_tier;
`;
