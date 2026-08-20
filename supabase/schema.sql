-- SQL Schema for Aldi Wonk Aksan - Pemulihan Trauma & Hipnoterapi Klinis Platform

-- 1. Table for Diagnostic Submissions (Hasil Test Diagnostik Luka Batin & Pernikahan)
CREATE TABLE IF NOT EXISTS public.diagnostic_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_type TEXT NOT NULL, -- 'luka-batin' | 'pernikahan'
    initial_name TEXT DEFAULT '-',
    phone_number TEXT NOT NULL,
    score INT NOT NULL,
    max_score INT NOT NULL,
    level_title TEXT NOT NULL,
    verdict TEXT,
    answers_json JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'new', -- 'new' | 'contacted' | 'scheduled' | 'completed' | 'archived'
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Table for Master Leads (Data Kontak & Aggregasi Klien)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number TEXT UNIQUE NOT NULL,
    initial_name TEXT DEFAULT '-',
    total_submissions INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'new', -- 'new' | 'contacted' | 'scheduled' | 'active_client' | 'archived'
    notes TEXT,
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexing for fast search and queries
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON public.diagnostic_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_phone ON public.diagnostic_submissions(phone_number);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.diagnostic_submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_test_type ON public.diagnostic_submissions(test_type);
CREATE INDEX IF NOT EXISTS idx_leads_last_activity ON public.leads(last_activity_at DESC);

-- Row Level Security (RLS) Configuration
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

-- 1. Public (anon & authenticated) can insert new diagnostic submissions (Public Lead Intake)
CREATE POLICY "Allow public insert to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

-- 2. Public (anon & authenticated) can select diagnostic submissions for return payloads
CREATE POLICY "Allow public select to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR SELECT 
TO anon, authenticated 
USING (true);

-- 3. Authenticated users (Admin) have FULL ACCESS to diagnostic_submissions (INSERT, SELECT, UPDATE, DELETE)
CREATE POLICY "Allow authenticated full access to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 4. Public (anon & authenticated) can insert & update to leads table for upsert aggregation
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

CREATE POLICY "Allow public select to leads" 
ON public.leads 
FOR SELECT 
TO anon, authenticated 
USING (true);

-- 5. Authenticated users (Admin) have FULL ACCESS to leads table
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
    slug VARCHAR(255) NOT NULL UNIQUE,
    prompt TEXT,
    html_content TEXT NOT NULL,
    meta_description TEXT,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index on slug column for fast route lookup
CREATE INDEX IF NOT EXISTS idx_landing_pages_slug ON public.landing_pages (slug);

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



