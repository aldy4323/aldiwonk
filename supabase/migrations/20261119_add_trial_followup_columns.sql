-- Migration: Add Trial Followup & Inbound WhatsApp Tracking Columns to Memberships
-- Untuk fitur follow-up reminder trial 3 hari (Hermes Bot WhatsApp)

-- 1. Tambah kolom ke tabel public.memberships
ALTER TABLE public.memberships 
ADD COLUMN IF NOT EXISTS trial_reminder_sent_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS trial_reminder_message_id TEXT,
ADD COLUMN IF NOT EXISTS first_inbound_at TIMESTAMPTZ;

-- 2. Buat index komposit untuk optimasi query cron follow-up trial 3 hari
CREATE INDEX IF NOT EXISTS idx_memberships_trial_followup 
ON public.memberships(status, entitlement_type, trial_reminder_sent_at, first_inbound_at);

-- 3. Update check constraint pada hermes_sync_logs action jika diperlukan
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_hermes_action'
    ) THEN
        ALTER TABLE public.hermes_sync_logs 
        DROP CONSTRAINT chk_hermes_action;
        
        ALTER TABLE public.hermes_sync_logs 
        ADD CONSTRAINT chk_hermes_action 
        CHECK (action IN ('grant_access', 'revoke_access', 'update_phone', 'retry_sync', 'trial_followup_reminder'));
    END IF;
END $$;
