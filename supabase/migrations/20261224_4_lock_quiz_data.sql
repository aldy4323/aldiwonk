-- Kunci data jawaban kuis: pengunjung hanya bisa mengirim, hanya admin yang bisa membaca.
-- Jalankan SETELAH kode terbaru live, di Supabase > SQL Editor. Aman dijalankan ulang.
--
-- Pendaftaran akun di project ini terbuka, jadi "authenticated" saja tidak cukup:
-- akses dibatasi ke email admin. Ganti email di bawah bila akun admin berbeda.

BEGIN;

ALTER TABLE public.diagnostic_submissions ENABLE ROW LEVEL SECURITY;

-- Hapus semua policy yang ada, termasuk yang dibuat manual di dashboard.
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies
           WHERE schemaname = 'public' AND tablename = 'diagnostic_submissions'
  LOOP
    EXECUTE format('DROP POLICY %I ON public.diagnostic_submissions', p.policyname);
  END LOOP;
END $$;

REVOKE ALL ON public.diagnostic_submissions FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.diagnostic_submissions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.diagnostic_submissions TO authenticated;

CREATE POLICY "Visitors can submit" ON public.diagnostic_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Admin full access" ON public.diagnostic_submissions
  FOR ALL TO authenticated
  USING ((SELECT auth.jwt() ->> 'email') = 'aldyaksan@gmail.com')
  WITH CHECK ((SELECT auth.jwt() ->> 'email') = 'aldyaksan@gmail.com');

COMMIT;
