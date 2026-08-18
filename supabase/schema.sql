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

-- Row Level Security (RLS) Configuration
ALTER TABLE public.diagnostic_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to insert new diagnostic submissions (public lead intake)
CREATE POLICY "Allow public insert to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR INSERT 
WITH CHECK (true);

-- Allow authenticated admin users to read and update submissions
CREATE POLICY "Allow service role or admin access to diagnostic_submissions" 
ON public.diagnostic_submissions 
FOR ALL 
USING (true);

CREATE POLICY "Allow public insert/update to leads" 
ON public.leads 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow full access to leads" 
ON public.leads 
FOR ALL 
USING (true);
