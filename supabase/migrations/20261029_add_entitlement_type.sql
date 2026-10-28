-- Migration: Add Entitlement Type to Memberships, Transactions, and Mappings
-- Program Pemulihan Mandiri 7 Hari (lms_only) vs Paket 7 Hari Special Bonus (premium_companion)

-- 1. Add entitlement_type column to public.memberships
ALTER TABLE public.memberships 
ADD COLUMN IF NOT EXISTS entitlement_type TEXT DEFAULT 'premium_companion';

-- Add check constraint for valid entitlement types
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_membership_entitlement_type'
    ) THEN
        ALTER TABLE public.memberships 
        ADD CONSTRAINT chk_membership_entitlement_type 
        CHECK (entitlement_type IN ('lms_only', 'premium_companion'));
    END IF;
END $$;

-- 2. Add entitlement_type column to public.membership_transactions
ALTER TABLE public.membership_transactions 
ADD COLUMN IF NOT EXISTS entitlement_type TEXT DEFAULT 'premium_companion';

-- 3. Add entitlement_type column to public.mayar_product_mappings
ALTER TABLE public.mayar_product_mappings 
ADD COLUMN IF NOT EXISTS entitlement_type TEXT DEFAULT 'premium_companion';

-- 4. Create index on entitlement_type for fast query performance
CREATE INDEX IF NOT EXISTS idx_memberships_entitlement ON public.memberships(entitlement_type);
CREATE INDEX IF NOT EXISTS idx_memberships_status_entitlement ON public.memberships(status, entitlement_type);
