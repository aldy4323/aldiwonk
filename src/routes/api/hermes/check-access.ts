import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  fetchMemberships,
  normalizePhoneNumber,
  formatInWIB,
  calculateEffectiveStatus,
  isValidHermesSecret,
  sanitizeGroupInviteUrl,
  resolveEntitlementType,
  type EntitlementType,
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
        customer_id: null,
        query: queryParam,
        has_access: false,
        status: "not_found",
        entitlement_type: null,
        access_type: null,
        product_type: null,
        message: "Identitas / Nomor WhatsApp / Email tidak terdaftar dalam database membership.",
        action_required: "deny_consultation",
        direct_add_required: false,
        kick_required: false,
      };
    }

    const isOldPhone =
      normalizedPhone &&
      customer.phone_number !== normalizedPhone &&
      Array.isArray(customer.old_phone_numbers) &&
      customer.old_phone_numbers.includes(normalizedPhone);

    if (isOldPhone) {
      const oldEntitlement = resolveEntitlementType(customer);
      return {
        found: true,
        customer_id: customer.customer_id,
        name: customer.name,
        phone_number: normalizedPhone,
        current_active_phone: customer.phone_number,
        has_access: false,
        status: "phone_replaced",
        entitlement_type: oldEntitlement,
        access_type: oldEntitlement,
        product_type: oldEntitlement,
        message: `Nomor ${normalizedPhone} telah diganti dengan nomor baru ${customer.phone_number}. Akses nomor lama dicabut.`,
        action_required: "revoke_access_and_kick_group",
        direct_add_required: false,
        kick_required: true,
      };
    }

    const status = calculateEffectiveStatus(customer.membership_end_at, customer.is_blocked);
    const hasAccess = status === "active";
    const rawInvite =
      typeof process !== "undefined" ? process.env["HERMES_GROUP_INVITE_URL"] : null;
    const DEFAULT_GROUP_INVITE = sanitizeGroupInviteUrl(rawInvite);

    const entitlementType: EntitlementType = resolveEntitlementType(customer);
    const isBotAccessAllowed =
      hasAccess &&
      (entitlementType === "premium_companion" || entitlementType === "trial_companion");
    const packageName =
      entitlementType === "trial_companion"
        ? "Program Pendampingan Batin 3 Hari (Trial Gratis)"
        : entitlementType === "lms_only"
          ? "Program Pemulihan Mandiri 7 Hari"
          : customer.package_days
            ? `Paket ${customer.package_days} Hari Special Bonus`
            : "Paket 7 Hari Special Bonus";

    return {
      found: true,
      customer_id: customer.customer_id,
      name: customer.name,
      phone_number: customer.phone_number,
      entitlement_type: entitlementType,
      access_type: entitlementType,
      product_type: entitlementType,
      package_name: packageName,
      package_days: customer.package_days || (entitlementType === "trial_companion" ? 3 : 7),
      notes: customer.notes || null,
      has_access: hasAccess,
      status: status,
      bot_access_allowed: isBotAccessAllowed,
      bot_access_message: isBotAccessAllowed
        ? entitlementType === "trial_companion"
          ? "Akses bot konsultasi aktif (Trial Bimbingan 3 Hari Gratis)."
          : "Akses bot konsultasi premium diizinkan (Paket Special Bonus)."
        : entitlementType === "lms_only"
          ? "Akses bot konsultasi ditolak. Pelanggan terdaftar paket Program Pemulihan Mandiri (LMS Only tanpa pendampingan chat)."
          : entitlementType === "trial_companion"
            ? "Masa aktif Trial Pendampingan Batin 3 Hari telah berakhir (expired)."
            : "Akses bot konsultasi ditolak (Membership tidak aktif atau kedaluwarsa).",
      closing_message:
        entitlementType === "trial_companion" && status === "expired"
          ? `Terima kasih sudah membersamai perjalanan pemulihan selama 3 hari ini, Bunda ${customer.name || ""}. Masa Trial Pendampingan Batin 3 Hari telah berakhir.\n\nJika Bunda ingin melanjutkan pendampingan 24 jam dan akses penuh ruang belajar, Bunda dapat memperpanjang di https://aldiwonkaksan.com/membership.`
          : null,
      is_blocked: customer.is_blocked,
      blocked_reason: customer.blocked_reason || null,
      membership_start_at_wib: formatInWIB(customer.membership_start_at),
      membership_end_at_wib: formatInWIB(customer.membership_end_at),
      membership_end_at_iso: customer.membership_end_at,
      renewal_url: "https://aldiwonkaksan.com/membership",
      group_invite_url: isBotAccessAllowed ? DEFAULT_GROUP_INVITE : null,
      direct_add_required: isBotAccessAllowed,
      kick_required: !hasAccess || entitlementType === "lms_only",
      group_action_type: isBotAccessAllowed ? "direct_add_or_invite" : "kick_participant",
      action_required: isBotAccessAllowed
        ? "grant_access_and_direct_add_group"
        : customer.is_blocked
          ? "revoke_access_and_kick_group_blocked"
          : !hasAccess
            ? "revoke_access_and_kick_group_expired"
            : "deny_bot_consultation_lms_only",
      companion_wa_phone: "6285338351744",
      ai_wa_phone: "6287858087060",
      welcome_message:
        entitlementType === "trial_companion"
          ? `Halo Bunda ${customer.name || ""}, perkenalkan saya adalah Teman Siaga AI 24 Jam dari Coach Aldi Wonk Aksan untuk Program Pendampingan Batin 3 Hari (Gratis).\n\nSaya di sini untuk menemani Bunda menstabilkan emosi, mengurai overthinking, dan meredakan rasa sesak di dada. Sesi ini 100% rahasia & aman. Silakan sapa saya kapan saja Bunda butuh bercerita.`
          : `Halo Bunda ${customer.name || ""}, perkenalkan saya adalah Asisten AI di WhatsApp dari Coach Aldi Wonk Aksan. Saya di sini untuk menemani Bunda pelan-pelan menggali akar luka batin, kapan pun Bunda siap.\n\n⚠️ Yang perlu Bunda tahu: Ini asisten AI, bukan manusia, bukan psikolog, dan tidak mendiagnosis. Aktif 24 jam. Tim kami mengecek percakapan sekali sehari. Bila ada tanda bahaya, asisten memberi nomor layanan darurat.\n\nJika Bunda butuh bercerita, silakan sapa saya kapan saja ya, Bunda.`,
      crisis_protocol: {
        keywords: [
          "bunuh diri",
          "menyakiti diri",
          "mati aja",
          "mati saja",
          "gak mau hidup",
          "tidak mau hidup",
          "akhiri hidup",
          "krisis",
          "darurat",
          "dipukul",
          "kekerasan fisik",
        ],
        emergency_message: `🚨 Bunda, keselamatan Bunda adalah yang paling utama.\n\nBila Bunda memiliki pikiran untuk menyakiti diri, merasa tidak aman di rumah, atau mengalami situasi darurat, segera hubungi layanan bantuan darurat berikut:\n\n📞 Hotline Kesehatan Jiwa: 119 ext 8 (Bisa langsung ditelepon dari HP)\n📞 Sahabat Perempuan dan Anak (SAPA): 129\n📞 Layanan Darurat Terdekat: 112\n\nBunda tidak sendirian. Tolong utamakan keselamatan diri Bunda sekarang dan hubungi bantuan di atas.`,
        coach_wa_alert_phone: "6287858087062",
        coach_wa_alert_message: `🚨 [ALERT PROTOKOL KRISIS] Terdeteksi pesan darurat dari klien ${customer.name} (${customer.phone_number}). Segera tinjau percakapan di WhatsApp.`,
      },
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
