import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  fetchTrialFollowupCandidates,
  markTrialReminderSent,
  isValidHermesSecret,
} from "@/lib/membership-service";

export const getTrialFollowupCandidatesFn = createServerFn({ method: "GET" })
  .validator((data?: { secret?: string | undefined; phone?: string | undefined; min_age_minutes?: number | undefined; force?: boolean | undefined }) => data)
  .handler(async ({ data }) => {
    const passedSecret = data?.secret;

    if (!isValidHermesSecret(passedSecret)) {
      return {
        success: false,
        error: "UNAUTHORIZED_HERMES_SECRET",
        message: "Secret API Hermes server-ke-server tidak valid.",
      };
    }

    const candidates = await fetchTrialFollowupCandidates({
      minAgeMinutes: data?.min_age_minutes ?? 60,
      testPhone: data?.phone,
      force: data?.force,
    });

    return {
      success: true,
      total_candidates: candidates.length,
      candidates: candidates.map((c) => ({
        membership_id: c.membership_id,
        phone: c.phone,
        name: c.name,
        registered_at_iso: c.registered_at_iso,
        membership_end_at_iso: c.membership_end_at_iso,
        reminder_sent_at_iso: c.reminder_sent_at_iso,
        customer_id: c.customer_id,
        entitlement_type: c.entitlement_type,
        status: c.status,
      })),
      timestamp: new Date().toISOString(),
    };
  });

export const markTrialReminderSentFn = createServerFn({ method: "POST" })
  .validator((data: {
    secret?: string | undefined;
    membership_id?: string | undefined;
    phone?: string | undefined;
    customer_id?: string | undefined;
    message_id: string;
    sent_at?: string | undefined;
  }) => data)
  .handler(async ({ data }) => {
    const passedSecret = data?.secret;

    if (!isValidHermesSecret(passedSecret)) {
      return {
        success: false,
        error: "UNAUTHORIZED_HERMES_SECRET",
        message: "Secret API Hermes server-ke-server tidak valid.",
      };
    }

    return markTrialReminderSent({
      membership_id: data.membership_id,
      phone: data.phone,
      customer_id: data.customer_id,
      message_id: data.message_id,
      sent_at: data.sent_at,
    });
  });

export const Route = createFileRoute("/api/hermes/trial-followup")({
  loader: async ({ location }) => {
    const searchParams = new URLSearchParams(location.search);
    const secret = searchParams.get("secret");
    const phone = searchParams.get("phone") || searchParams.get("phone_number");
    const rawMinAge = searchParams.get("min_age_minutes");
    const minAgeMinutes = rawMinAge ? Number(rawMinAge) : 60;
    const force = searchParams.get("force") === "true";

    return getTrialFollowupCandidatesFn({
      data: {
        secret: secret || "",
        phone: phone || undefined,
        min_age_minutes: minAgeMinutes,
        force,
      },
    });
  },
});
