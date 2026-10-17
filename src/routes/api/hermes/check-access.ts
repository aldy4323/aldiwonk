import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  fetchMemberships,
  normalizePhoneNumber,
  formatInWIB,
  calculateEffectiveStatus,
  isValidHermesSecret,
  sanitizeGroupInviteUrl,
} from "@/lib/membership-service";

export const checkHermesAccessFn = createServerFn({ method: "POST" })
  .validator(
    (data: {
      phone?: string;
      phone_number?: string;
      email?: string;
      identifier?: string;
      secret?: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const passedSecret = data?.secret;

    if (!isValidHermesSecret(passedSecret)) {
      return {
        success: false,
        error: "UNAUTHORIZED_HERMES_SECRET",
        message: "Secret API Hermes server-ke-server tidak valid.",
      };
    }

    const queryParam = data?.phone || data?.phone_number || data?.email || data?.identifier || "";
    if (!queryParam) {
      return {
        success: false,
        error: "MISSING_PARAMETER",
        message:
          "Parameter 'phone' atau 'email' atau 'identifier' diperlukan untuk pengecekan akses.",
      };
    }

    const normalizedPhone = normalizePhoneNumber(queryParam);
    const queryLower = queryParam.trim().toLowerCase();
    const memberships = await fetchMemberships();

    const customer = memberships.find((m) => {
      if (
        normalizedPhone &&
        (m.phone_number === normalizedPhone ||
          (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone)))
      ) {
        return true;
      }
      if (m.customer_id.toLowerCase() === queryLower) return true;
      if (m.notes && m.notes.toLowerCase().includes(queryLower)) return true;
      return false;
    });

    if (!customer) {
      return {
        found: false,
        query: queryParam,
        has_access: false,
        status: "not_found",
        message: "Identitas / Nomor WhatsApp / Email tidak terdaftar dalam database membership.",
        action_required: "deny_consultation",
      };
    }

    const isOldPhone =
      normalizedPhone &&
      customer.phone_number !== normalizedPhone &&
      Array.isArray(customer.old_phone_numbers) &&
      customer.old_phone_numbers.includes(normalizedPhone);

    if (isOldPhone) {
      return {
        found: true,
        customer_id: customer.customer_id,
        name: customer.name,
        phone_number: normalizedPhone,
        current_active_phone: customer.phone_number,
        has_access: false,
        status: "phone_replaced",
        message: `Nomor ${normalizedPhone} telah diganti dengan nomor baru ${customer.phone_number}. Akses nomor lama dicabut.`,
        action_required: "revoke_access_and_kick_group",
      };
    }

    const status = calculateEffectiveStatus(customer.membership_end_at, customer.is_blocked);
    const hasAccess = status === "active";
    const rawInvite =
      typeof process !== "undefined" ? process.env["HERMES_GROUP_INVITE_URL"] : null;
    const DEFAULT_GROUP_INVITE = sanitizeGroupInviteUrl(rawInvite);

    return {
      found: true,
      customer_id: customer.customer_id,
      name: customer.name,
      phone_number: customer.phone_number,
      notes: customer.notes || null,
      has_access: hasAccess,
      status: status,
      is_blocked: customer.is_blocked,
      blocked_reason: customer.blocked_reason || null,
      membership_start_at_wib: formatInWIB(customer.membership_start_at),
      membership_end_at_wib: formatInWIB(customer.membership_end_at),
      membership_end_at_iso: customer.membership_end_at,
      group_invite_url: hasAccess ? DEFAULT_GROUP_INVITE : null,
      direct_add_required: hasAccess,
      kick_required: !hasAccess,
      group_action_type: hasAccess ? "direct_add_or_invite" : "kick_participant",
      action_required: hasAccess
        ? "grant_access_and_direct_add_group"
        : customer.is_blocked
          ? "revoke_access_and_kick_group_blocked"
          : "revoke_access_and_kick_group_expired",
    };
  });

export const Route = createFileRoute("/api/hermes/check-access")({
  loader: async ({ location }) => {
    const searchParams = new URLSearchParams(location.search);
    const phone = searchParams.get("phone") || searchParams.get("phone_number");
    const email = searchParams.get("email");
    const identifier = searchParams.get("identifier");
    const secret = searchParams.get("secret");

    return checkHermesAccessFn({
      data: {
        phone: phone || "",
        email: email || "",
        identifier: identifier || "",
        secret: secret || "",
      },
    });
  },
});
