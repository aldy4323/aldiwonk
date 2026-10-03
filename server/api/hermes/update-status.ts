import { eventHandler, getHeader, readBody, getQuery } from "h3";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { isValidHermesSecret } from "@/lib/membership-service";

export default eventHandler(async (event) => {
  try {
    const authHeader = getHeader(event, "x-hermes-secret") || getHeader(event, "authorization");
    const query = getQuery(event);
    const body = event.method === "POST" ? await readBody(event).catch(() => ({})) : {};
    const secretFromQuery = (query.secret as string) || body?.secret;
    const passedSecret = authHeader?.replace(/^Bearer\s+/i, "") || secretFromQuery;

    if (!isValidHermesSecret(passedSecret)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "UNAUTHORIZED_HERMES_SECRET",
          message: "Header x-hermes-secret atau parameter secret wajib diberikan dan harus valid.",
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const query = getQuery(event);
    const body = event.method === "POST" ? await readBody(event).catch(() => ({})) : {};

    const log_id = body?.log_id || query?.log_id;
    const wa_status = body?.wa_status || query?.wa_status;
    const error_message = body?.error_message || query?.error_message;

    if (!log_id || !wa_status) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "MISSING_PARAMETERS",
          message: "log_id dan wa_status wajib diberikan.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const now = new Date().toISOString();

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from("hermes_sync_logs")
        .update({
          wa_status,
          last_error: error_message || null,
          last_attempt_at: now,
        })
        .eq("id", log_id);
    }

    return {
      success: true,
      message: `Status log Hermes ID ${log_id} diperbarui menjadi '${wa_status}'.`,
    };
  } catch (error: any) {
    console.error("[Hermes Update Status Exception]:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
