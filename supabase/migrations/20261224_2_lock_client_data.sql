-- LANGKAH 3: jalankan SETELAH SUPABASE_SERVICE_ROLE_KEY terpasang di Vercel dan versi baru live.
-- Pengunjung hanya bisa MENAMBAH jawaban kuis. Membaca, mengubah, menghapus: hanya admin.

DO $$
DECLARE p RECORD;
BEGIN
  IF to_regprocedure('public.is_site_admin()') IS NULL THEN
    RAISE EXCEPTION 'Jalankan 20261224_1_admin_users.sql dulu';
  END IF;
  -- Policy di database bisa berbeda dari repo, jadi hapus semua yang ada di dua tabel ini.
  FOR p IN SELECT policyname, tablename FROM pg_policies
           WHERE schemaname = 'public' AND tablename IN ('diagnostic_submissions', 'leads')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

ALTER TABLE public.diagnostic_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.diagnostic_submissions, public.leads FROM anon;
GRANT INSERT ON public.diagnostic_submissions TO anon;

CREATE POLICY "Visitors can add a submission" ON public.diagnostic_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'new');
CREATE POLICY "Admins manage submissions" ON public.diagnostic_submissions
  FOR ALL TO authenticated
  USING ((SELECT public.is_site_admin())) WITH CHECK ((SELECT public.is_site_admin()));
CREATE POLICY "Admins manage leads" ON public.leads
  FOR ALL TO authenticated
  USING ((SELECT public.is_site_admin())) WITH CHECK ((SELECT public.is_site_admin()));

-- Leads kini diisi oleh database, karena pengunjung tidak lagi boleh menyentuh tabelnya.
CREATE OR REPLACE FUNCTION public.sync_lead_from_submission() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NEW.phone_number IS NOT NULL AND NEW.phone_number NOT IN ('', '-') THEN
    BEGIN
      INSERT INTO public.leads (phone_number, initial_name, email, status, last_activity_at)
      VALUES (NEW.phone_number, COALESCE(NEW.initial_name, '-'), COALESCE(NEW.email, '-'), 'new', now())
      ON CONFLICT (phone_number) DO UPDATE SET last_activity_at = now();
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'sync_lead_from_submission: %', SQLERRM; -- jawaban tetap tersimpan
    END;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_sync_lead ON public.diagnostic_submissions;
CREATE TRIGGER trg_sync_lead AFTER INSERT ON public.diagnostic_submissions
  FOR EACH ROW EXECUTE FUNCTION public.sync_lead_from_submission();
