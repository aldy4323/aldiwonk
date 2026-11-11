-- Update default and retired WhatsApp numbers in site_settings and landing_pages
-- Main / Coach Aldi: 6287858087062 (0878-5808-7062)
-- Pendampingan & Teman Siaga: 6285338351744 (0853-3835-1744)
-- AI Penggali Akar Luka Batin: 6287858087060 (0878-5808-7060)

ALTER TABLE public.site_settings
  ALTER COLUMN whatsapp_number SET DEFAULT '6287858087062';

UPDATE public.site_settings
SET
  whatsapp_number = '6287858087062',
  site_content = jsonb_set(
    jsonb_set(
      COALESCE(site_content, '{}'::jsonb),
      '{companion_whatsapp_number}',
      '"6285338351744"'::jsonb,
      true
    ),
    '{ai_whatsapp_number}',
    '"6287858087060"'::jsonb,
    true
  ),
  updated_at = NOW()
WHERE id = 'default'
  AND whatsapp_number IN ('6283824381172', '6283844481172', '6285183041984');

UPDATE public.landing_pages
SET
  html_content = replace(
    replace(
      replace(
        replace(
          replace(html_content, 'wa.me/6283824381172', 'wa.me/6287858087062'),
          'wa.me/6283844481172',
          'wa.me/6287858087062'
        ),
        'wa.me/6285183041984',
        'wa.me/6287858087062'
      ),
      '0838-4448-1172',
      '0878-5808-7062'
    ),
    '0838-2438-1172',
    '0878-5808-7062'
  ),
  updated_at = NOW()
WHERE html_content LIKE '%6283824381172%'
   OR html_content LIKE '%6283844481172%'
   OR html_content LIKE '%6285183041984%'
   OR html_content LIKE '%0838-4448-1172%'
   OR html_content LIKE '%0838-2438-1172%';
