import { eventHandler, getHeader, getQuery, readBody } from "h3";
import {
  markTrialReminderSent,
  isValidHermesSecret,
} from "@/lib/membership-service";

export default eventHandler(async (event) => {
  try {
    const authHeader = getHeader(event, "x-hermes-secret") || getHeader(event, "authorization");
    const query = getQuery(event);
    let body: any = {};
    if (event.method === "POST") {
      body = await readBody(event).catch(() => ({}));
    }

    const secretFromQuery = (query.secret as string) || body?.secret;
    const passedSecret = authHeader?.replace(/^Bearer\s+/i, "") || secretFromQuery;

    if (!isValidHermesSecret(passedSecret)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "UNAUTHORIZED_HERMES_SECRET",
          message: "Header x-hermes-secret atau query parameter ?secret= wajib diberikan dan harus valid.",
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const membership_id = body?.membership_id || body?.id || (query.membership_id as string) || "";
    const phone = body?.phone || body?.phone_number || (query.phone as string) || "";
    const customer_id = body?.customer_id || (query.customer_id as string) || "";
    const message_id = body?.message_id || body?.messageId || (query.message_id as string) || "";
    const sent_at = body?.sent_at || body?.timestamp || new Date().toISOString();

    if (!message_id) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "MISSING_MESSAGE_ID",
          message: "Parameter 'message_id' wajib disertakan setelah bot WhatsApp berhasil mengirim pesan.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    if (!membership_id && !phone && !customer_id) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "MISSING_IDENTIFIER",
          message: "Parameter 'membership_id' atau 'phone' atau 'customer_id' diperlukan untuk menandai reminder.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const callbackRes = await markTrialReminderSent({
      membership_id,
      phone,
      customer_id,
      message_id,
      sent_at,
    });

    return new Response(JSON.stringify(callbackRes), {
      status: callbackRes.success ? 200 : 404,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("[Hermes Trial Followup Callback Exception]:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
