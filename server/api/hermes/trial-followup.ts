import { eventHandler, getHeader, getQuery, readBody } from "h3";
import {
  fetchTrialFollowupCandidates,
  markTrialReminderSent,
  markTrialInboundReceived,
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

    // Callback payload handler
    if (body?.message_id || body?.messageId || body?.action === "callback") {
      const membership_id = body?.membership_id || body?.id || (query.membership_id as string) || "";
      const phone = body?.phone || body?.phone_number || (query.phone as string) || "";
      const customer_id = body?.customer_id || (query.customer_id as string) || "";
      const message_id = body?.message_id || body?.messageId || "";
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
    }

    // Inbound payload handler
    if (body?.action === "inbound") {
      const phone = body?.phone || body?.phone_number || (query.phone as string) || "";
      const membership_id = body?.membership_id || (query.membership_id as string) || "";
      const customer_id = body?.customer_id || (query.customer_id as string) || "";
      const message = body?.message || "";
      const received_at = body?.received_at || new Date().toISOString();

      const inboundRes = await markTrialInboundReceived({
        phone,
        membership_id,
        customer_id,
        message,
        received_at,
      });

      return new Response(JSON.stringify(inboundRes), {
        status: inboundRes.success ? 200 : 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Candidates listing
    const phoneParam = (query.phone as string) || (query.phone_number as string) || body?.phone || body?.phone_number || "";
    const rawMinAge = query.min_age_minutes || body?.min_age_minutes;
    const minAgeMinutes = rawMinAge !== null && rawMinAge !== undefined && !isNaN(Number(rawMinAge)) ? Number(rawMinAge) : 60;
    const force = query.force === "true" || body?.force === true;

    const candidates = await fetchTrialFollowupCandidates({
      minAgeMinutes,
      testPhone: phoneParam || undefined,
      force,
    });

    const formattedCandidates = candidates.map((c) => ({
      membership_id: c.membership_id,
      phone: c.phone,
      phone_number: c.phone_number,
      name: c.name,
      registered_at_iso: c.registered_at_iso,
      membership_end_at_iso: c.membership_end_at_iso,
      reminder_sent_at_iso: c.reminder_sent_at_iso,
      customer_id: c.customer_id,
      entitlement_type: c.entitlement_type,
      status: c.status,
      package_days: c.package_days,
    }));

    return {
      success: true,
      total_candidates: formattedCandidates.length,
      candidates: formattedCandidates,
      criteria: {
        entitlement: "trial_companion",
        status: "active",
        min_age_minutes: minAgeMinutes,
        unresponded_wa_only: true,
        unsent_reminder_only: true,
        test_phone_filtered: Boolean(phoneParam),
        force_time_bypassed: force,
      },
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    console.error("[Hermes Trial Followup Exception]:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
