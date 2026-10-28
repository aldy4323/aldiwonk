-- Migration: Support 14-Day Package in Check Constraints & Mappings
-- Updates constraints for memberships, membership_transactions, and mayar_product_mappings to support 7, 10, 14, and 30 days.

-- 1. Memberships table package_days constraint
ALTER TABLE public.memberships DROP CONSTRAINT IF EXISTS chk_package_days;
ALTER TABLE public.memberships ADD CONSTRAINT chk_package_days CHECK (package_days IN (7, 10, 14, 30));

-- 2. Membership transactions table package_days constraint
ALTER TABLE public.membership_transactions DROP CONSTRAINT IF EXISTS chk_tx_package_days;
ALTER TABLE public.membership_transactions ADD CONSTRAINT chk_tx_package_days CHECK (package_days IN (7, 10, 14, 30));

-- 3. Mayar product mappings table package_days constraint
ALTER TABLE public.mayar_product_mappings DROP CONSTRAINT IF EXISTS chk_map_package_days;
ALTER TABLE public.mayar_product_mappings ADD CONSTRAINT chk_map_package_days CHECK (package_days IN (7, 10, 14, 30));

-- 4. Update legacy 10-day mappings to 14-day if existing
UPDATE public.mayar_product_mappings
SET package_days = 14,
    product_id = REPLACE(product_id, '10-hari', '14-hari'),
    product_name = REPLACE(product_name, '10 Hari', '14 Hari')
WHERE package_days = 10;
