import { createClient } from "@supabase/supabase-js";

const env = (import.meta.env || {}) as Record<string, string | undefined>;

const DEFAULT_SUPABASE_URL = "https://gighhtxqtieuzyxdinnv.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_aqnDkCRPvR-UR8igtUqReQ_akh6lRgJ";

export const supabaseUrl = env["VITE_SUPABASE_URL"] || DEFAULT_SUPABASE_URL;
export const supabaseAnonKey = env["VITE_SUPABASE_ANON_KEY"] || DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;


