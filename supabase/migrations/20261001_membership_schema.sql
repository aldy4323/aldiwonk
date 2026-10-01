-- SQL Schema Migration for Premium Consultation Membership System
-- Aldi Wonk Aksan - Pemulihan Trauma & Hipnoterapi Platform

-- 1. Table for Memberships (Data Pelanggan & Access Status)
CREATE TABLE IF NOT EXISTS public.memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone_number TEXT UNIQUE NOT NULL,
    old_phone_numbers JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'active' CONSTRAINT chk_membership_status CHECK (status IN ('active', 'expired', 'blocked')),
    is_blocked BOOLEAN NOT NULL DEFAULT false,
    blocked_reason TEXT,
    blocked_at TIMESTAMPTZ,
    membership_start_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    membership_end_at TIMESTAMPTZ NOT NULL,
    package_days INT NOT NULL CONSTRAINT chk_package_days CHECK (package_days IN (7, 10, 30)),
    notes TEXT,
    is_test_data BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger for memberships updated_at
DROP TRIGGER IF EXISTS trg_memberships_updated_at ON public.memberships;
CREATE TRIGGER trg_memberships_updated_at
    BEFORE UPDATE ON public.memberships
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. Table for Membership Transactions (History Transaksi & Webhook Mayar Idempotency)
CREATE TABLE IF NOT EXISTS public.membership_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id UUID REFERENCES public.memberships(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    transaction_id TEXT UNIQUE NOT NULL,
    payment_channel TEXT NOT NULL DEFAULT 'mayar_webhook',
    product_id TEXT,
    product_name TEXT,
    amount NUMERIC(12, 2) DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'success',
    package_days INT NOT NULL CONSTRAINT chk_tx_package_days CHECK (package_days IN (7, 10, 30)),
    days_added INT NOT NULL,
    prev_end_at TIMESTAMPTZ,
    new_end_at TIMESTAMPTZ NOT NULL,
    raw_payload JSONB,
    is_test_data BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Table for Mayar Product Mappings (Pemetaan Product/Link Mayar ke Paket 7/10/30 Hari)
CREATE TABLE IF NOT EXISTS public.mayar_product_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT UNIQUE NOT NULL,
    product_name TEXT NOT NULL,
    package_days INT NOT NULL CONSTRAINT chk_map_package_days CHECK (package_days IN (7, 10, 30)),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger for mayar_product_mappings updated_at
DROP TRIGGER IF EXISTS trg_mayar_product_mappings_updated_at ON public.mayar_product_mappings;
CREATE TRIGGER trg_mayar_product_mappings_updated_at
    BEFORE UPDATE ON public.mayar_product_mappings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 4. Table for Hermes WhatsApp Sync Logs & Queue Status
CREATE TABLE IF NOT EXISTS public.hermes_sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id UUID REFERENCES public.memberships(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    action TEXT NOT NULL CONSTRAINT chk_hermes_action CHECK (action IN ('grant_access', 'revoke_access', 'update_phone', 'retry_sync')),
    wa_status TEXT NOT NULL DEFAULT 'pending' CONSTRAINT chk_wa_status CHECK (wa_status IN ('pending', 'success', 'failed')),
    attempts INT NOT NULL DEFAULT 0,
    group_action TEXT,
    last_error TEXT,
    last_attempt_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Table for Admin Audit Logs (Pencatatan Setiap Perubahan Admin)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_email TEXT NOT NULL DEFAULT 'admin',
    action_type TEXT NOT NULL,
    target_customer_id TEXT,
    details JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Optimization & Composite Indexes
CREATE INDEX IF NOT EXISTS idx_memberships_phone ON public.memberships(phone_number);
CREATE INDEX IF NOT EXISTS idx_memberships_customer ON public.memberships(customer_id);
CREATE INDEX IF NOT EXISTS idx_memberships_status ON public.memberships(status);
CREATE INDEX IF NOT EXISTS idx_memberships_end_at ON public.memberships(membership_end_at DESC);
CREATE INDEX IF NOT EXISTS idx_memberships_created_at ON public.memberships(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_tx_customer ON public.membership_transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_tx_phone ON public.membership_transactions(phone_number);
CREATE INDEX IF NOT EXISTS idx_tx_transaction_id ON public.membership_transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_tx_created ON public.membership_transactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_hermes_status ON public.hermes_sync_logs(wa_status);
CREATE INDEX IF NOT EXISTS idx_hermes_customer ON public.hermes_sync_logs(customer_id);
CREATE INDEX IF NOT EXISTS idx_hermes_created ON public.hermes_sync_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_created ON public.admin_audit_logs(created_at DESC);

-- Row Level Security (RLS)
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mayar_product_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hermes_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Security Policies (Allow authenticated full access, allow anon/service read for system calls)
CREATE POLICY "Allow full access for authenticated to memberships" ON public.memberships FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read memberships for system endpoints" ON public.memberships FOR SELECT TO anon USING (true);

CREATE POLICY "Allow full access for authenticated to membership_transactions" ON public.membership_transactions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert to membership_transactions" ON public.membership_transactions FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow full access for authenticated to mayar_product_mappings" ON public.mayar_product_mappings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read mayar_product_mappings" ON public.mayar_product_mappings FOR SELECT TO anon USING (true);

CREATE POLICY "Allow full access for authenticated to hermes_sync_logs" ON public.hermes_sync_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public write hermes_sync_logs" ON public.hermes_sync_logs FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access for authenticated to admin_audit_logs" ON public.admin_audit_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert to admin_audit_logs" ON public.admin_audit_logs FOR INSERT TO anon WITH CHECK (true);
