-- LANGKAH 1 (aman dijalankan kapan saja, tidak mengubah situs yang sedang live)
-- Ganti EMAIL_ADMIN dengan email akun admin di Supabase > Authentication > Users.

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY; -- tanpa policy: tidak terbaca publik
REVOKE ALL ON public.admin_users FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_site_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()) $$;
GRANT EXECUTE ON FUNCTION public.is_site_admin() TO anon, authenticated;

DO $$
DECLARE admin_email TEXT := 'EMAIL_ADMIN';
BEGIN
  INSERT INTO public.admin_users (user_id)
  SELECT id FROM auth.users WHERE lower(email) = lower(admin_email)
  ON CONFLICT DO NOTHING;
  IF NOT EXISTS (SELECT 1 FROM public.admin_users) THEN
    RAISE EXCEPTION 'Akun % belum ada di Authentication > Users', admin_email;
  END IF;
END $$;
