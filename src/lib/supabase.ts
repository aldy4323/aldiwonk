import { createClient } from "@supabase/supabase-js";

// Keep the exact form import.meta.env.NAME: any other form makes Vite ship every VITE_* value
// (including secrets) to the browser.
const env: Record<string, string | undefined> = {
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
};

const DEFAULT_SUPABASE_URL = "https://gighhtxqtieuzyxdinnv.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_aqnDkCRPvR-UR8igtUqReQ_akh6lRgJ";

export const supabaseUrl = env["VITE_SUPABASE_URL"] || DEFAULT_SUPABASE_URL;
export const supabaseAnonKey = env["VITE_SUPABASE_ANON_KEY"] || DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * On the server, use the secret key when it is configured so API routes keep working once the
 * client tables are locked by RLS. It is read at runtime and has no VITE_ prefix, so it is never
 * bundled into browser code.
 */
const serverKey =
  typeof window === "undefined" && typeof process !== "undefined"
    ? process.env["SUPABASE_SERVICE_ROLE_KEY"]?.trim()
    : undefined;

export const supabase = !isSupabaseConfigured
  ? null
  : serverKey
    ? createClient(supabaseUrl, serverKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : createClient(supabaseUrl, supabaseAnonKey);

/** True only for a signed-in admin (public.admin_users, checked by the database). */
export async function isAdminToken(accessToken: string): Promise<boolean> {
  if (!accessToken) return false;
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
  const { data, error } = await client.rpc("is_site_admin");
  return !error && data === true;
}
