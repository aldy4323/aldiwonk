import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  fetchMemberships,
  normalizePhoneNumber,
  formatInWIB,
  calculateEffectiveStatus,
} from "@/lib/membership-service";

export const checkHermesAccessFn = createServerFn({ method: "POST" })
  .validator((data: { phone?: string; phone_number?: string; secret?: string }) => data)
  .handler(async ({ data }) => {
    const passedSecret = data?.secret;
    const expectedSecret =
      typeof process !== "undefined" ? process.env?.HERMES_API_SECRET : null;

    if (expectedSecret && passedSecret !== expectedSecret) {
      return {
        success: false,
        error: "UNAUTHORIZED_HERMES_SECRET",
        message: "Secret API Hermes server-ke-server tidak valid.",
      };
    }

    const phoneParam = data?.phone || data?.phone_number;
    if (!phoneParam) {
      return {
        success: false,
        error: "MISSING_PHONE_PARAMETER",
        message: "Parameter 'phone' diperlukan untuk pengecekan akses.",
      };
    }

    const normalizedPhone = normalizePhoneNumber(phoneParam);
    const memberships = await fetchMemberships();

    const customer = memberships.find(
      (m) =>
        m.phone_number === normalizedPhone ||
        (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone)),
    );

    if (!customer) {
      return {
        found: false,
        phone_number: normalizedPhone,
        has_access: false,
        status: "not_found",
        message: "Nomor WhatsApp tidak terdaftar dalam database membership.",
        action_required: "deny_consultation",
      };
    }

    const isOldPhone =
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
    const DEFAULT_GROUP_INVITE =
      (typeof process !== "undefined" ? process.env?.HERMES_GROUP_INVITE_URL : null) ||
      "https://chat.whatsapp.com/LN7yMvnvud74QngC1hq899?mode=gi_t";

    return {
      found: true,
      customer_id: customer.customer_id,
      name: customer.name,
      phone_number: customer.phone_number,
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
    const secret = searchParams.get("secret");

    return checkHermesAccessFn({ data: { phone: phone || "", secret: secret || "" } });
  },
});
