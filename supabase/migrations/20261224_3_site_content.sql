-- Perbarui isi situs di database: hapus teks beranda lama dan ganti template WhatsApp.
-- Halaman sambutan, link e-book, link grup, dan nomor WhatsApp tidak diubah. Cadangan dibuat dulu.

CREATE TABLE IF NOT EXISTS public.site_settings_backup_20261224 AS SELECT * FROM public.site_settings;
ALTER TABLE public.site_settings_backup_20261224 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.site_settings_backup_20261224 FROM anon, authenticated;

UPDATE public.site_settings SET
  site_content = site_content - ARRAY['faq','praktisi','diagnostik','metodologi','studiKasus'],
  wa_consult_template = E'Halo Coach Aldi, saya ingin bertanya tentang Konsultasi Privat 1-on-1.\n\nNama/inisial: \nWaktu yang nyaman: \n\nTerima kasih.',
  wa_followup_template = 'Halo {nama}, saya Coach Aldi Wonk Aksan. Terima kasih sudah mengisi latihan refleksi. Kalau ada yang ingin ditanyakan, silakan balas pesan ini.',
  updated_at = now()
WHERE id = 'default';
