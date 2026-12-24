-- SQL Schema for Aldi Wonk Aksan - Pemulihan Trauma & Hipnoterapi Klinis Platform

-- Helper trigger function to maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Table for Diagnostic Submissions (Hasil Test Diagnostik Luka Batin & Pernikahan)
CREATE TABLE IF NOT EXISTS public.diagnostic_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_type TEXT NOT NULL,
    initial_name TEXT DEFAULT '-',
    email TEXT DEFAULT '-',
    phone_number TEXT NOT NULL,
    score INT NOT NULL CONSTRAINT chk_submission_score CHECK (score >= 0),
    max_score INT NOT NULL CONSTRAINT chk_submission_max_score CHECK (max_score > 0),
    level_title TEXT NOT NULL,
    verdict TEXT,
    answers_json JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'new' CONSTRAINT chk_submission_status CHECK (status IN ('new', 'contacted', 'scheduled', 'completed', 'archived')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger for diagnostic_submissions updated_at
DROP TRIGGER IF EXISTS trg_diagnostic_submissions_updated_at ON public.diagnostic_submissions;
CREATE TRIGGER trg_diagnostic_submissions_updated_at
    BEFORE UPDATE ON public.diagnostic_submissions
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. Table for Master Leads (Data Kontak & Aggregasi Klien)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number TEXT UNIQUE NOT NULL,
    initial_name TEXT DEFAULT '-',
    email TEXT DEFAULT '-',
    total_submissions INT NOT NULL DEFAULT 1 CONSTRAINT chk_leads_submissions CHECK (total_submissions >= 1),
    status TEXT NOT NULL DEFAULT 'new' CONSTRAINT chk_leads_status CHECK (status IN ('new', 'contacted', 'scheduled', 'active_client', 'archived')),
    notes TEXT,
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Composite & Optimization Indexes (Supabase Postgres Best Practices)
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON public.diagnostic_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_phone ON public.diagnostic_submissions(phone_number);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.diagnostic_submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_type_created ON public.diagnostic_submissions(test_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_status_created ON public.diagnostic_submissions(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_last_activity ON public.leads(last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON public.leads(phone_number);

-- Row Level Security (RLS) Configuration & Hardening
ALTER TABLE public.diagnostic_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Drop loose policies if existing
DROP POLICY IF EXISTS "Allow public insert to diagnostic_submissions" ON public.diagnostic_submissions;
DROP POLICY IF EXISTS "Allow public select to diagnostic_submissions" ON public.diagnostic_submissions;
DROP POLICY IF EXISTS "Allow service role or admin access to diagnostic_submissions" ON public.diagnostic_submissions;
DROP POLICY IF EXISTS "Allow authenticated full access to diagnostic_submissions" ON public.diagnostic_submissions;

DROP POLICY IF EXISTS "Allow public insert to leads" ON public.leads;
DROP POLICY IF EXISTS "Allow public update to leads" ON public.leads;
DROP POLICY IF EXISTS "Allow public select to leads" ON public.leads;
DROP POLICY IF EXISTS "Allow full access to leads" ON public.leads;
DROP POLICY IF EXISTS "Allow authenticated full access to leads" ON public.leads;

-- Security-Hardened RLS Policies:
-- 1. Public (anon & authenticated) can insert new diagnostic submissions (Lead Intake)
CREATE POLICY "Allow public insert to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

-- 2. Only the admin account reads or changes diagnostic_submissions. Sign-ups are open, so
--    "authenticated" alone is not enough. See migrations/20261224_4_lock_quiz_data.sql.
CREATE POLICY "Allow authenticated full access to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR ALL 
TO authenticated 
USING ((SELECT auth.jwt() ->> 'email') = 'aldyaksan@gmail.com') 
WITH CHECK ((SELECT auth.jwt() ->> 'email') = 'aldyaksan@gmail.com');

-- 3. Public (anon & authenticated) can insert & update to leads table for upsert intake
CREATE POLICY "Allow public insert to leads" 
ON public.leads 
FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

CREATE POLICY "Allow public update to leads" 
ON public.leads 
FOR UPDATE 
TO anon, authenticated 
USING (true) 
WITH CHECK (true);

-- 4. Authenticated Admin users have FULL ACCESS to leads table (Select, Update, Delete)
CREATE POLICY "Allow authenticated full access to leads" 
ON public.leads 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 3. Table for Landing Pages Generator
CREATE TABLE IF NOT EXISTS public.landing_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE CONSTRAINT chk_landing_pages_slug CHECK (slug ~ '^[a-z0-9-]+$'),
    prompt TEXT,
    html_content TEXT NOT NULL,
    meta_description TEXT,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index on slug column for fast route lookup
CREATE INDEX IF NOT EXISTS idx_landing_pages_slug ON public.landing_pages (slug);

-- Trigger for landing_pages updated_at
DROP TRIGGER IF EXISTS trg_landing_pages_updated_at ON public.landing_pages;
CREATE TRIGGER trg_landing_pages_updated_at
    BEFORE UPDATE ON public.landing_pages
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE public.landing_pages ENABLE ROW LEVEL SECURITY;

-- Policies for landing_pages
DROP POLICY IF EXISTS "Allow public read published landing pages" ON public.landing_pages;
CREATE POLICY "Allow public read published landing pages" 
ON public.landing_pages 
FOR SELECT 
TO anon, authenticated 
USING (is_published = true);

DROP POLICY IF EXISTS "Allow authenticated full access to landing pages" ON public.landing_pages;
CREATE POLICY "Allow authenticated full access to landing pages" 
ON public.landing_pages 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 4. Table for Global Site & Marketing Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    whatsapp_number TEXT NOT NULL DEFAULT '6287858087062',
    wa_consult_template TEXT,
    wa_followup_template TEXT,
    email_provider TEXT DEFAULT 'none',
    email_api_key TEXT,
    email_list_id TEXT,
    site_content JSONB,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger for site_settings updated_at
DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Policies for site_settings: Public READ, Authenticated WRITE
DROP POLICY IF EXISTS "Allow public read site_settings" ON public.site_settings;
CREATE POLICY "Allow public read site_settings" 
ON public.site_settings 
FOR SELECT 
TO anon, authenticated 
USING (true);

DROP POLICY IF EXISTS "Allow public write site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Allow authenticated write site_settings" ON public.site_settings;
CREATE POLICY "Allow authenticated write site_settings" 
ON public.site_settings 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Insert initial default row
INSERT INTO public.site_settings (id, whatsapp_number)
VALUES ('default', '6287858087062')
ON CONFLICT (id) DO NOTHING;

-- 5. Table for Realtime Page Visits Analytics
CREATE TABLE IF NOT EXISTS public.page_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path TEXT NOT NULL,
    page_title TEXT,
    referrer TEXT,
    user_agent TEXT,
    device_type TEXT DEFAULT 'desktop',
    session_id TEXT NOT NULL,
    visitor_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_ping_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON public.page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_path ON public.page_views(path);
CREATE INDEX IF NOT EXISTS idx_page_views_session ON public.page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_last_ping ON public.page_views(last_ping_at DESC);

-- Enable RLS
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Security Policies
DROP POLICY IF EXISTS "Allow public insert page_views" ON public.page_views;
CREATE POLICY "Allow public insert page_views" 
ON public.page_views FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update page_views ping" ON public.page_views;
CREATE POLICY "Allow public update page_views ping" 
ON public.page_views FOR UPDATE 
TO anon, authenticated 
USING (true) 
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public select page_views" ON public.page_views;
CREATE POLICY "Allow public select page_views" 
ON public.page_views FOR SELECT 
TO anon, authenticated 
USING (true);

-- Enable Supabase Realtime Publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.page_views;

-- 6. Tables for Premium Consultation Membership System
-- 6.1 Memberships Table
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
    entitlement_type TEXT NOT NULL DEFAULT 'premium_companion' CONSTRAINT chk_membership_entitlement_type CHECK (entitlement_type IN ('lms_only', 'premium_companion')),
    notes TEXT,
    is_test_data BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_memberships_updated_at ON public.memberships;
CREATE TRIGGER trg_memberships_updated_at
    BEFORE UPDATE ON public.memberships
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 6.2 Membership Transactions Table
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
    entitlement_type TEXT DEFAULT 'premium_companion',
    days_added INT NOT NULL,
    prev_end_at TIMESTAMPTZ,
    new_end_at TIMESTAMPTZ NOT NULL,
    raw_payload JSONB,
    is_test_data BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6.3 Mayar Product Mappings Table
CREATE TABLE IF NOT EXISTS public.mayar_product_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT UNIQUE NOT NULL,
    product_name TEXT NOT NULL,
    package_days INT NOT NULL CONSTRAINT chk_map_package_days CHECK (package_days IN (7, 10, 30)),
    entitlement_type TEXT DEFAULT 'premium_companion',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_mayar_product_mappings_updated_at ON public.mayar_product_mappings;
CREATE TRIGGER trg_mayar_product_mappings_updated_at
    BEFORE UPDATE ON public.mayar_product_mappings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 6.4 Hermes Sync Logs Table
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

-- 6.5 Admin Audit Logs Table
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_email TEXT NOT NULL DEFAULT 'admin',
    action_type TEXT NOT NULL,
    target_customer_id TEXT,
    details JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes & RLS
CREATE INDEX IF NOT EXISTS idx_memberships_phone ON public.memberships(phone_number);
CREATE INDEX IF NOT EXISTS idx_memberships_customer ON public.memberships(customer_id);
CREATE INDEX IF NOT EXISTS idx_tx_transaction_id ON public.membership_transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_hermes_status ON public.hermes_sync_logs(wa_status);

ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mayar_product_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hermes_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;







