-- Migration: Support 3-Day Trial Packages, trial_companion entitlement, and public membership creation
-- Updates constraints and policies on public.memberships

-- 1. Drop existing check constraints on package_days and re-add supporting 3 days (3, 7, 10, 14, 30)
ALTER TABLE public.memberships DROP CONSTRAINT IF EXISTS chk_package_days;
ALTER TABLE public.memberships ADD CONSTRAINT chk_package_days CHECK (package_days IN (3, 7, 10, 14, 30));

ALTER TABLE public.membership_transactions DROP CONSTRAINT IF EXISTS chk_tx_package_days;
ALTER TABLE public.membership_transactions ADD CONSTRAINT chk_tx_package_days CHECK (package_days IN (3, 7, 10, 14, 30));

ALTER TABLE public.mayar_product_mappings DROP CONSTRAINT IF EXISTS chk_map_package_days;
ALTER TABLE public.mayar_product_mappings ADD CONSTRAINT chk_map_package_days CHECK (package_days IN (3, 7, 10, 14, 30));

-- 2. Drop existing check constraints on entitlement_type and re-add supporting trial_companion
ALTER TABLE public.memberships DROP CONSTRAINT IF EXISTS chk_membership_entitlement_type;
ALTER TABLE public.memberships ADD CONSTRAINT chk_membership_entitlement_type CHECK (entitlement_type IN ('lms_only', 'premium_companion', 'trial_companion'));

-- 3. Row Level Security: Allow public insert and update for landing page trial registration & checkout
DROP POLICY IF EXISTS "Allow public insert to memberships" ON public.memberships;
CREATE POLICY "Allow public insert to memberships" 
ON public.memberships 
FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update to memberships" ON public.memberships;
CREATE POLICY "Allow public update to memberships" 
ON public.memberships 
FOR UPDATE 
TO anon, authenticated 
USING (true) 
WITH CHECK (true);
