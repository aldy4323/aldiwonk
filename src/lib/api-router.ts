import {
  fetchMemberships,
  normalizePhoneNumber,
  formatInWIB,
  calculateEffectiveStatus,
  fetchHermesLogs,
  processMayarWebhook,
  updateHermesLogStatus,
  retryHermesSync,
  sanitizeGroupInviteUrl,
  resolveEntitlementType,
  createOrRenewMembershipCheckout,
  createManualMembership,
  getMembershipQuotaStatus,
  logAdminAction,
  fetchTrialFollowupCandidates,
  markTrialReminderSent,
  markTrialInboundReceived,
  registerTrialMember,
  extendAccessByPhone,
  type EntitlementType,
} from "./membership-service";
import { validateHermesAuth } from "./hermes-auth";
import {
  sendEmail,
  verifySmtp,
  triggerLeadAutoresponder,
  notifyAdminOfCrisis,
} from "./email-service";
import { CRISIS_EMERGENCY_MESSAGE, CRISIS_KEYWORDS, detectCrisis } from "./crisis-protocol";
import { supabase, isSupabaseConfigured } from "./supabase";
import { getMarketingConfig } from "./content-store";
import { saveEmailBroadcast, getEmailSeries, addEmailDeliveryLog } from "./email-series-store";
import { handleMetaCapiRoute } from "./meta-capi";

export async function handleApiRoute(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/$/, ""); // Strip trailing slash

  if (!pathname.startsWith("/api/")) {
    return null; // Not an API route, fall through to SSR/React Router
  }

  const jsonHeaders = {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers":
      "Content-Type, Authorization, x-hermes-api-key, x-hermes-secret, x-api-key, x-mayar-token",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: jsonHeaders });
  }

  try {
    // Meta Conversions API backup: /api/capi/purchase, /api/capi/event & /api/capi/status
    if (pathname.startsWith("/api/capi/")) {
      const capiResponse = await handleMetaCapiRoute(request, pathname, jsonHeaders);
      if (capiResponse) return capiResponse;
    }

    // 0. ENDPOINT: /api/membership/checkout & /api/checkout
    if (pathname === "/api/membership/checkout" || pathname === "/api/checkout") {
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "METHOD_NOT_ALLOWED",
            message: "Gunakan method POST untuk pendaftaran / perpanjangan checkout.",
          }),
          { status: 405, headers: jsonHeaders },
        );
      }

      const body = await request.json().catch(() => ({}));
      const name = body?.name || body?.customer_name || "";
      const phone = body?.phone || body?.phone_number || body?.whatsapp || "";
      const email = body?.email || "";
      const plan = (body?.plan || body?.entitlement_type || body?.product_type || "").toString().toLowerCase();
      const amount = Number(body?.amount || 0);

      const entitlementType: EntitlementType =
        plan === "mandiri" || plan === "lms_only" || plan === "lms" || amount === 56000
          ? "lms_only"
          : "premium_companion";

      const checkoutResult = await createOrRenewMembershipCheckout({
        name,
        phone_number: phone,
        email,
        entitlement_type: entitlementType,
        amount: amount || (entitlementType === "lms_only" ? 56000 : 97000),
        payment_channel: body?.payment_channel || "checkout_page",
        is_test_data: Boolean(body?.is_test_data),
      });

      if (!checkoutResult.success) {
        return new Response(
          JSON.stringify({
            success: false,
            error: checkoutResult.error || "CHECKOUT_FAILED",
            message: checkoutResult.error || "Pendaftaran checkout gagal.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const packageName =
        entitlementType === "lms_only"
          ? "Program Pemulihan Mandiri 7 Hari"
          : "Paket 7 Hari Special Bonus";

      return new Response(
        JSON.stringify({
          success: true,
          customer_id: checkoutResult.customer_id,
          name: checkoutResult.customer?.name,
          phone_number: checkoutResult.customer?.phone_number,
          entitlement_type: entitlementType,
          access_type: entitlementType,
          product_type: entitlementType,
          package_name: packageName,
          package_days: 7,
          is_renewal: checkoutResult.is_renewal,
          membership_end_at: checkoutResult.customer?.membership_end_at,
          membership_end_at_wib: formatInWIB(checkoutResult.customer?.membership_end_at || ""),
          redirect_url: `/belajar?phone=${encodeURIComponent(checkoutResult.customer?.phone_number || "")}&registered=true`,
          message: checkoutResult.message,
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 0b. ENDPOINT: /api/membership/trial & /api/trial/register (Pendaftaran Trial 3 Hari Otomatis)
    if (pathname === "/api/membership/trial" || pathname === "/api/trial/register") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const name = body?.name || url.searchParams.get("name") || "";
      const phone = body?.phone || body?.phone_number || body?.whatsapp || url.searchParams.get("phone") || url.searchParams.get("phone_number") || "";
      const issue = body?.issue || body?.problem || url.searchParams.get("issue") || "";

      if (!phone) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_PHONE",
            message: "Nomor WhatsApp wajib diisi.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const trialResult = await registerTrialMember({
        name: name || "Bunda",
        phone_number: phone,
        issue: issue || undefined,
        is_test_data: Boolean(body?.is_test_data || url.searchParams.get("is_test_data")),
      });

      if (!trialResult.success || !trialResult.customer) {
        return new Response(
          JSON.stringify({
            success: false,
            error: trialResult.error || "TRIAL_REGISTRATION_FAILED",
            message: trialResult.error || "Gagal mengaktifkan membership trial 3 hari.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          customer_id: trialResult.customer.customer_id,
          name: trialResult.customer.name,
          phone_number: trialResult.customer.phone_number,
          entitlement_type: "trial_companion",
          access_type: "trial_companion",
          product_type: "trial_companion",
          package_name: "Program Pendampingan Batin 3 Hari (Trial Gratis)",
          package_days: 3,
          status: "active",
          membership_end_at: trialResult.customer.membership_end_at,
          membership_end_at_wib: formatInWIB(trialResult.customer.membership_end_at),
          // No personal data in URLs (they end up in request logs, analytics and Meta).
          redirect_url: "/sukses-pendampingan",
          message: trialResult.message,
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 1. ENDPOINT: /api/hermes/check-access
    if (pathname === "/api/hermes/check-access") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      let queryParam =
        url.searchParams.get("phone") ||
        url.searchParams.get("phone_number") ||
        url.searchParams.get("email") ||
        url.searchParams.get("identifier") ||
        body?.phone ||
        body?.phone_number ||
        body?.email ||
        body?.identifier ||
        "";

      if (!queryParam) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_PARAMETER",
            message:
              "Parameter 'phone' atau 'email' atau 'identifier' diperlukan untuk pengecekan akses.",
          }),
          { status: 400, headers: jsonHeaders },
        );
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
        return new Response(
          JSON.stringify({
            found: false,
            customer_id: null,
            query: queryParam,
            has_access: false,
            status: "not_found",
            entitlement_type: null,
            access_type: null,
            product_type: null,
            message:
              "Identitas / Nomor WhatsApp / Email tidak terdaftar dalam database membership.",
            action_required: "deny_consultation",
            direct_add_required: false,
            kick_required: false,
          }),
          { status: 200, headers: jsonHeaders },
        );
      }

      const isOldPhone =
        normalizedPhone &&
        customer.phone_number !== normalizedPhone &&
        Array.isArray(customer.old_phone_numbers) &&
        customer.old_phone_numbers.includes(normalizedPhone);

      if (isOldPhone) {
        return new Response(
          JSON.stringify({
            found: true,
            customer_id: customer.customer_id,
            name: customer.name,
            phone_number: normalizedPhone,
            current_active_phone: customer.phone_number,
            has_access: false,
            status: "phone_replaced",
            entitlement_type: resolveEntitlementType(customer),
            access_type: resolveEntitlementType(customer),
            product_type: resolveEntitlementType(customer),
            message: `Nomor ${normalizedPhone} telah diganti dengan nomor baru ${customer.phone_number}. Akses nomor lama dicabut.`,
            action_required: "revoke_access_and_kick_group",
            direct_add_required: false,
            kick_required: true,
          }),
          { status: 200, headers: jsonHeaders },
        );
      }

      const status = calculateEffectiveStatus(customer.membership_end_at, customer.is_blocked);
      const hasAccess = status === "active";
      const rawInvite =
        typeof process !== "undefined" ? process.env["HERMES_GROUP_INVITE_URL"] : null;
      const DEFAULT_GROUP_INVITE = sanitizeGroupInviteUrl(rawInvite);

      // Entitlement resolution: mandatory lms_only vs premium_companion vs trial_companion
      const entitlementType: EntitlementType = resolveEntitlementType(customer);
      const isBotAccessAllowed =
        hasAccess &&
        (entitlementType === "premium_companion" || entitlementType === "trial_companion");

      // Auto-record first inbound WhatsApp for trial_companion members if not yet recorded
      const isInbound =
        url.searchParams.get("inbound") === "true" ||
        Boolean(body?.inbound) ||
        Boolean(body?.message);

      if (entitlementType === "trial_companion" && (isInbound || !customer.first_inbound_at)) {
        try {
          markTrialInboundReceived({
            phone: customer.phone_number,
            membership_id: customer.id,
            customer_id: customer.customer_id,
            message: body?.message || "WhatsApp inbound check-access",
          }).catch(() => {});
        } catch (_inErr) {}
      }

      const packageName =
        entitlementType === "trial_companion"
          ? "Program Pendampingan Batin 3 Hari (Trial Gratis)"
          : entitlementType === "lms_only"
            ? "Program Pemulihan Mandiri 7 Hari"
            : customer.package_days
              ? `Paket ${customer.package_days} Hari Special Bonus`
              : "Paket 7 Hari Special Bonus";

      return new Response(
        JSON.stringify({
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
            keywords: CRISIS_KEYWORDS,
            emergency_message: CRISIS_EMERGENCY_MESSAGE,
            coach_wa_alert_phone: "6287858087062",
            coach_wa_alert_message: `🚨 [ALERT PROTOKOL KRISIS] Terdeteksi pesan darurat dari klien ${customer.name} (${customer.phone_number}). Segera tinjau percakapan di WhatsApp.`,
          },
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 2. ENDPOINT: /api/hermes/sync
    if (pathname === "/api/hermes/sync") {
      const auth = validateHermesAuth(request);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      const allLogs = await fetchHermesLogs();
      const pendingLogs = allLogs.filter((l) => l.wa_status === "pending");

      // Deduplicate pending logs per phone number to avoid duplicate queue items
      const seenPhones = new Set<string>();
      const uniquePendingLogs = [];
      for (const log of pendingLogs) {
        const key = log.phone_number || log.customer_id || log.id;
        if (!seenPhones.has(key)) {
          seenPhones.add(key);
          uniquePendingLogs.push(log);
        }
      }

      const memberships = await fetchMemberships();
      const DEFAULT_GROUP_INVITE =
        (typeof process !== "undefined" ? process.env["HERMES_GROUP_INVITE_URL"] : null) ||
        "https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo";

      const pendingActions = uniquePendingLogs.map((l) => {
        const customer = memberships.find(
          (m) => m.customer_id === l.customer_id || m.phone_number === l.phone_number,
        );
        return {
          id: l.id,
          log_id: l.id,
          customer_id: l.customer_id,
          phone_number: l.phone_number,
          action: l.action,
          wa_status: l.wa_status,
          customer_name: customer?.name || null,
          entitlement_type: customer ? resolveEntitlementType(customer) : null,
          package_days: customer?.package_days || 7,
          package_info: customer?.notes || `Paket ${customer?.package_days || 7} hari`,
          group_invite_url:
            l.action === "grant_access" || l.action === "retry_sync" ? DEFAULT_GROUP_INVITE : null,
          created_at: l.created_at,
        };
      });

      return new Response(
        JSON.stringify({
          success: true,
          total_pending: pendingActions.length,
          pending_actions: pendingActions,
          timestamp: new Date().toISOString(),
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 3. ENDPOINT: /api/hermes/update-status
    if (pathname === "/api/hermes/update-status") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      const log_id = body?.log_id || url.searchParams.get("log_id");
      const wa_status = body?.wa_status || url.searchParams.get("wa_status");
      const error_message = body?.error_message || url.searchParams.get("error_message");

      if (!log_id || !wa_status) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_PARAMETERS",
            message: "log_id dan wa_status wajib diberikan.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      await updateHermesLogStatus({
        log_id,
        wa_status: wa_status as any,
        error_message,
      });

      return new Response(
        JSON.stringify({
          success: true,
          message: `Status log Hermes ID ${log_id} diperbarui menjadi '${wa_status}'.`,
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 3a. ENDPOINT: /api/hermes/extend-access (Perpanjang masa aktif dari tanggal berakhir lama)
    if (pathname === "/api/hermes/extend-access") {
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "METHOD_NOT_ALLOWED",
            message: "Gunakan POST dengan body JSON { phone, add_days, reason }.",
          }),
          { status: 405, headers: { ...jsonHeaders, allow: "POST, OPTIONS" } },
        );
      }

      const body: any = await request.json().catch(() => ({}));

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      const result = await extendAccessByPhone({
        phone: body?.phone ?? body?.phone_number,
        add_days: body?.add_days,
        reason: body?.reason,
        source: "hermes_api",
      });

      if (!result.success) {
        const { http_status, ...errorBody } = result;
        return new Response(JSON.stringify(errorBody), { status: http_status, headers: jsonHeaders });
      }

      return new Response(JSON.stringify(result), { status: 200, headers: jsonHeaders });
    }

    // 3b. ENDPOINT: /api/hermes/trigger (Memicu WhatsApp bot secara aktif)
    if (pathname === "/api/hermes/trigger") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      const log_id = body?.log_id || url.searchParams.get("log_id");

      if (!log_id) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_LOG_ID",
            message: "Parameter 'log_id' wajib diberikan untuk memicu bot WhatsApp.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const success = await retryHermesSync(log_id);

      return new Response(
        JSON.stringify({
          success,
          message: success
            ? `Pemicu WhatsApp bot untuk Log ID ${log_id} berhasil dijalankan.`
            : `Pemicu WhatsApp bot untuk Log ID ${log_id} gagal atau bot tidak merespons.`,
        }),
        { status: success ? 200 : 500, headers: jsonHeaders },
      );
    }

    // 3c. ENDPOINT: /api/hermes/trial-followup & /api/hermes/trial-followup/candidates
    // Mengambil daftar member trial_companion untuk follow-up reminder
    if (pathname === "/api/hermes/trial-followup" || pathname === "/api/hermes/trial-followup/candidates") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      // Check if this POST request is actually a callback payload
      if (body?.message_id || body?.messageId || body?.action === "callback") {
        const membership_id = body?.membership_id || body?.id || url.searchParams.get("membership_id") || "";
        const phone = body?.phone || body?.phone_number || url.searchParams.get("phone") || "";
        const customer_id = body?.customer_id || url.searchParams.get("customer_id") || "";
        const message_id = body?.message_id || body?.messageId || "";
        const sent_at = body?.sent_at || body?.timestamp || new Date().toISOString();

        if (!message_id) {
          return new Response(
            JSON.stringify({
              success: false,
              error: "MISSING_MESSAGE_ID",
              message: "Parameter 'message_id' wajib disertakan setelah bot WhatsApp berhasil mengirim pesan.",
            }),
            { status: 400, headers: jsonHeaders },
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
          headers: jsonHeaders,
        });
      }

      // Default: Fetch trial candidates
      const phoneParam = url.searchParams.get("phone") || url.searchParams.get("phone_number") || body?.phone || body?.phone_number || "";
      const rawMinAge = url.searchParams.get("min_age_minutes") || body?.min_age_minutes;
      const minAgeMinutes = rawMinAge !== null && rawMinAge !== undefined && !isNaN(Number(rawMinAge)) ? Number(rawMinAge) : 60;
      const force = url.searchParams.get("force") === "true" || body?.force === true;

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

      return new Response(
        JSON.stringify({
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
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 3d. ENDPOINT: /api/hermes/trial-followup/callback
    // Callback setelah bot WhatsApp berhasil mengirim pesan & memperoleh messageId
    if (pathname === "/api/hermes/trial-followup/callback") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      const membership_id = body?.membership_id || body?.id || url.searchParams.get("membership_id") || "";
      const phone = body?.phone || body?.phone_number || url.searchParams.get("phone") || "";
      const customer_id = body?.customer_id || url.searchParams.get("customer_id") || "";
      const message_id = body?.message_id || body?.messageId || url.searchParams.get("message_id") || "";
      const sent_at = body?.sent_at || body?.timestamp || new Date().toISOString();

      if (!message_id) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_MESSAGE_ID",
            message: "Parameter 'message_id' wajib disertakan setelah bot WhatsApp berhasil mengirim pesan.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      if (!membership_id && !phone && !customer_id) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_IDENTIFIER",
            message: "Parameter 'membership_id' atau 'phone' atau 'customer_id' diperlukan untuk menandai reminder.",
          }),
          { status: 400, headers: jsonHeaders },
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
        headers: jsonHeaders,
      });
    }

    // 3e. ENDPOINT: /api/hermes/trial-followup/inbound & /api/hermes/inbound
    // Mencatat pesan WhatsApp masuk dari calon klien (sehingga lolos dari target reminder)
    if (pathname === "/api/hermes/trial-followup/inbound" || pathname === "/api/hermes/inbound") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const auth = validateHermesAuth(request, body?.secret);
      if (!auth.isValid || auth.response) {
        return auth.response!;
      }

      const phone = body?.phone || body?.phone_number || url.searchParams.get("phone") || "";
      const membership_id = body?.membership_id || body?.id || url.searchParams.get("membership_id") || "";
      const customer_id = body?.customer_id || url.searchParams.get("customer_id") || "";
      const message = body?.message || body?.text || "";
      const received_at = body?.received_at || body?.timestamp || new Date().toISOString();

      if (!phone && !membership_id && !customer_id) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_IDENTIFIER",
            message: "Parameter 'phone' atau 'membership_id' wajib disertakan.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const inboundRes = await markTrialInboundReceived({
        phone,
        membership_id,
        customer_id,
        message,
        received_at,
      });

      // Danger signs: tell the bot to stop its normal flow, send this message, and alert the admin.
      let crisis = null;
      if (detectCrisis(message)) {
        const alert = await notifyAdminOfCrisis({ name: body?.name || "Klien WhatsApp", phone });
        await logAdminAction("CRISIS_PROTOCOL_ALERT", customer_id || phone || membership_id, {
          phone_number: phone,
          source: "inbound",
          admin_notified: alert.notified,
        });
        crisis = {
          detected: true,
          stop_normal_flow: true,
          reply_message: CRISIS_EMERGENCY_MESSAGE,
          admin_notified: alert.notified,
        };
      }

      return new Response(JSON.stringify({ ...inboundRes, crisis }), {
        status: inboundRes.success || crisis ? 200 : 404,
        headers: jsonHeaders,
      });
    }

    // 4. ENDPOINT: /api/webhooks/mayar
    if (pathname === "/api/webhooks/mayar") {
      if (request.method === "GET") {
        return new Response(
          JSON.stringify({
            status: "online",
            service: "Mayar Webhook Integration Endpoint",
            webhook_verification: "ready",
            message: "Webhook Mayar aktif dan siap menerima notifikasi pembayaran otomatis.",
          }),
          { status: 200, headers: jsonHeaders },
        );
      }

      const authHeader =
        request.headers.get("x-mayar-token") || request.headers.get("authorization");
      const queryToken = url.searchParams.get("token");
      const body = await request.json().catch(() => ({}));

      const result = await processMayarWebhook(body, authHeader || queryToken);

      return new Response(JSON.stringify(result), {
        status: result.success ? 200 : 400,
        headers: jsonHeaders,
      });
    }

    // 4b. ENDPOINT: /api/memberships/quota (Task 6: Kuota pembeli & penutupan tombol beli)
    if (pathname === "/api/memberships/quota") {
      const quota = await getMembershipQuotaStatus();
      return new Response(JSON.stringify(quota), {
        status: 200,
        headers: jsonHeaders,
      });
    }

    // 4c. ENDPOINT: /api/hermes/crisis-alert (Task 5: Protokol krisis bot WhatsApp)
    if (pathname === "/api/hermes/crisis-alert") {
      let body: any = {};
      if (request.method === "POST") {
        body = await request.json().catch(() => ({}));
      }

      const clientPhone = body.phone || body.phone_number || "-";
      const clientName = body.name || "Klien WhatsApp";
      const messageSnippet = body.message || body.snippet || "Kata krisis terdeteksi";

      // Always logged, but only an authenticated bot may trigger the admin email (spam guard).
      const isAuthenticated = validateHermesAuth(request, body?.secret).isValid;
      const alert = isAuthenticated
        ? await notifyAdminOfCrisis({ name: clientName, phone: clientPhone })
        : { notified: false, reason: "UNAUTHORIZED_HERMES_SECRET" };

      await logAdminAction("CRISIS_PROTOCOL_ALERT", clientPhone, {
        client_name: clientName,
        phone_number: clientPhone,
        message_snippet: messageSnippet,
        urgency: "CRITICAL",
        emergency_action_taken: "Pesan Merah & Nomor Hotline 119 ext 8 dikirim ke klien",
        admin_notified: alert.notified,
        admin_notify_error: alert.reason || null,
        timestamp: new Date().toISOString(),
      });

      console.warn(`[CRISIS PROTOCOL ACTIVATED] admin_notified=${alert.notified}`);

      return new Response(
        JSON.stringify({
          success: true,
          alert: alert.notified ? "CRISIS_LOGGED_AND_ADMIN_NOTIFIED" : "CRISIS_LOGGED_ONLY",
          admin_notified: alert.notified,
          admin_notify_error: alert.reason || null,
          coach_wa_notified: false,
          stop_normal_flow: true,
          reply_message: CRISIS_EMERGENCY_MESSAGE,
          emergency_hotline: "119 ext 8",
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 5. ENDPOINT: /api/marketing/optin (Form Lead Magnet & Instant Autoresponder)
    if (pathname === "/api/marketing/optin") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ success: false, error: "METHOD_NOT_ALLOWED" }), {
          status: 405,
          headers: jsonHeaders,
        });
      }

      const body = await request.json().catch(() => ({}));
      const name = String(body.name || body.initial_name || "").trim();
      const email = String(body.email || "")
        .trim()
        .toLowerCase();
      const rawPhone = String(body.phone || body.phone_number || "").trim();
      const phone = normalizePhoneNumber(rawPhone) || rawPhone || "-";
      const sourceSlug = String(body.sourceSlug || body.slug || "landing-page").trim();
      const sourceTitle = String(body.sourceTitle || body.title || "Landing Page").trim();

      if (!name || !email) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_FIELDS",
            message: "Nama dan Alamat Email wajib diisi.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      // Basic email regex
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "INVALID_EMAIL",
            message: "Format alamat email tidak valid.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      // 1. Save or Upsert to Supabase leads table
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from("leads").upsert(
            {
              phone_number: phone !== "-" ? phone : `email-${email}`,
              initial_name: name,
              email: email,
              status: "new",
              notes: `Mendaftar dari landing page: ${sourceTitle} (/${sourceSlug})`,
              last_activity_at: new Date().toISOString(),
            },
            { onConflict: "phone_number" },
          );
        } catch (dbErr: any) {
          console.warn("[Optin DB notice]:", dbErr?.message);
        }
      }

      // 1b. Automatically create 3-day trial membership with 'trial_companion' entitlement + Hermes sync queue
      if (
        (sourceSlug.includes("pendampingan-3hari") || sourceSlug.includes("trial-3hari")) &&
        phone &&
        phone !== "-"
      ) {
        try {
          await registerTrialMember({
            name,
            phone_number: phone,
            issue: `Pendaftaran Otomatis Landing Page Trial 3 Hari (${sourceTitle})`,
          });
        } catch (memErr: any) {
          console.warn("[Optin Trial Membership creation notice]:", memErr?.message);
        }
      }

      // 2. Trigger Instant Autoresponder Email (Day 0)
      const marketingConfig = getMarketingConfig();
      const emailResult = await triggerLeadAutoresponder({
        name,
        email,
        phone,
        sourceTitle,
        config: marketingConfig,
      });

      return new Response(
        JSON.stringify({
          success: true,
          message:
            "Terima kasih! Pendaftaran berhasil dicatat. Akses materi dan link telah dikirimkan ke email Anda.",
          emailDelivery: emailResult,
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 6. ENDPOINT: /api/marketing/verify-smtp
    if (pathname === "/api/marketing/verify-smtp") {
      const body = await request.json().catch(() => ({}));
      const config = body.config || getMarketingConfig();
      const result = await verifySmtp(config);
      return new Response(JSON.stringify(result), {
        status: result.success ? 200 : 400,
        headers: jsonHeaders,
      });
    }

    // 7. ENDPOINT: /api/marketing/test-email
    if (pathname === "/api/marketing/test-email") {
      const body = await request.json().catch(() => ({}));
      const targetEmail = String(body.targetEmail || "").trim();
      const config = body.config || getMarketingConfig();

      if (!targetEmail) {
        return new Response(
          JSON.stringify({ success: false, message: "Target email diperlukan untuk uji coba." }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const result = await sendEmail({
        to: targetEmail,
        toName: "Admin Aldi Wonk",
        subject: "[TEST EMAIL] Verifikasi Pengiriman Email Marketing Mandiri",
        bodyContent:
          "Halo Coach Aldi,\n\nIni adalah email uji coba dari sistem Email Marketing Mandiri website aldiwonkaksan.com.\n\nJika email ini sampai di kotak masuk Anda, artinya server SMTP Anda telah terkonfigurasi dengan sempurna dan siap melakukan pengiriman Autoresponder & Broadcast ke calon klien.\n\nSelamat berkarya!",
        config,
      });

      return new Response(JSON.stringify(result), {
        status: result.success ? 200 : 400,
        headers: jsonHeaders,
      });
    }

    // 8. ENDPOINT: /api/marketing/broadcast
    if (pathname === "/api/marketing/broadcast") {
      const body = await request.json().catch(() => ({}));
      const subject = String(body.subject || "").trim();
      const bodyContent = String(body.bodyContent || "").trim();
      const ctaText = body.ctaText ? String(body.ctaText).trim() : undefined;
      const ctaUrl = body.ctaUrl ? String(body.ctaUrl).trim() : undefined;

      if (!subject || !bodyContent) {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Subjek dan Isi Pesan broadcast wajib diisi.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      // Fetch all leads with valid emails from Supabase
      let leadsList: { email: string; name: string }[] = [];

      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from("leads")
          .select("email, initial_name")
          .not("email", "is", null);

        if (data && data.length > 0) {
          leadsList = data
            .filter((l) => l.email && l.email.includes("@") && l.email !== "-")
            .map((l) => ({ email: l.email!, name: l.initial_name || "Sahabat" }));
        }
      }

      // If no remote leads found, provide sample or abort
      if (leadsList.length === 0) {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Tidak ada kontak leads dengan email terdaftar di database untuk dibroadcast.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const config = getMarketingConfig();
      let sentCount = 0;
      let failCount = 0;

      // Send to each lead with slight throttling
      for (const lead of leadsList) {
        const res = await sendEmail({
          to: lead.email,
          toName: lead.name,
          subject,
          bodyContent,
          ctaText,
          ctaUrl,
          config,
        });

        if (res.success) {
          sentCount++;
        } else {
          failCount++;
        }
      }

      // Record broadcast history
      saveEmailBroadcast({
        id: `broadcast-${Date.now()}`,
        title: subject,
        subject,
        bodyContent,
        recipientsCount: sentCount,
        status: "sent",
        sentAt: new Date().toISOString(),
      });

      return new Response(
        JSON.stringify({
          success: true,
          message: `Broadcast selesai! Terkirim ke ${sentCount} kontak${
            failCount > 0 ? `, gagal: ${failCount}` : ""
          }.`,
          sentCount,
          failCount,
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 9. ENDPOINT: /api/marketing/unsubscribe
    if (pathname === "/api/marketing/unsubscribe") {
      const emailParam = url.searchParams.get("email") || "";
      if (emailParam && isSupabaseConfigured && supabase) {
        try {
          await supabase
            .from("leads")
            .update({ status: "archived", notes: "Unsubscribed by user" })
            .eq("email", emailParam);
        } catch (_e) {}
      }

      const unsubscribeHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>Berhasil Berhenti Berlangganan — Aldi Wonk Aksan</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: system-ui, sans-serif; background: #0b1329; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; text-align: center; }
    .card { background: #111d3d; border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 12px; padding: 40px 30px; max-width: 480px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    h1 { color: #d4af37; font-size: 22px; margin-bottom: 12px; }
    p { color: #94a3b8; font-size: 14px; line-height: 1.6; }
    a { display: inline-block; margin-top: 24px; background: #d4af37; color: #0b1329; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Berhenti Berlangganan Berhasil</h1>
    <p>Alamat email Anda telah dihapus dari daftar email edukasi rutin kami. Anda tidak akan lagi menerima email series atau broadcast berikutnya.</p>
    <a href="https://aldiwonkaksan.com">Kembali ke Beranda</a>
  </div>
</body>
</html>`;

      return new Response(unsubscribeHtml, {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    // 8. ENDPOINT: /api/track & /api/analytics/track
    if (pathname === "/api/track" || pathname === "/api/analytics/track") {
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({ success: false, error: "METHOD_NOT_ALLOWED" }),
          { status: 405, headers: jsonHeaders },
        );
      }

      const body = await request.json().catch(() => ({}));
      // Never store query strings: redirects (e.g. Mayar -> /sukses-konsultasi?name=..&mobile=..)
      // can carry buyer names / phone numbers in the URL.
      const stripQuery = (value: string) => value.split(/[?#]/)[0] || value;
      const path = stripQuery((body?.path || "/").trim()) || "/";
      const page_title = (body?.page_title || body?.title || path).trim();
      const referrer = stripQuery(
        (body?.referrer || request.headers.get("referer") || "Direct / Bookmark").trim(),
      );
      const user_agent = (body?.user_agent || request.headers.get("user-agent") || "").trim();
      const device_type = body?.device_type || "desktop";
      const session_id = (body?.session_id || "s_" + Math.random().toString(36).substring(2, 11)).trim();
      const visitor_id = (body?.visitor_id || "v_" + Math.random().toString(36).substring(2, 11)).trim();
      const nowStr = new Date().toISOString();

      let newId = "pv_" + Math.random().toString(36).substring(2, 11);

      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from("page_views")
            .insert({
              path,
              page_title,
              referrer,
              user_agent,
              device_type,
              session_id,
              visitor_id,
              created_at: nowStr,
              last_ping_at: nowStr,
            })
            .select("id")
            .single();

          if (!error && data?.id) {
            newId = data.id;
          }
        } catch (dbErr) {
          console.warn("[API /api/track] Supabase insert error:", dbErr);
        }
      }

      return new Response(
        JSON.stringify({ success: true, id: newId }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 9. ENDPOINT: /api/track/ping & /api/analytics/ping
    if (pathname === "/api/track/ping" || pathname === "/api/analytics/ping") {
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({ success: false, error: "METHOD_NOT_ALLOWED" }),
          { status: 405, headers: jsonHeaders },
        );
      }

      const body = await request.json().catch(() => ({}));
      const id = body?.id;
      const session_id = body?.session_id;
      const nowStr = new Date().toISOString();

      if (isSupabaseConfigured && supabase) {
        try {
          if (id && !id.startsWith("pv_")) {
            await supabase
              .from("page_views")
              .update({ last_ping_at: nowStr })
              .eq("id", id);
          } else if (session_id) {
            await supabase
              .from("page_views")
              .update({ last_ping_at: nowStr })
              .eq("session_id", session_id)
              .order("created_at", { ascending: false })
              .limit(1);
          }
        } catch (_pingErr) {
          // ignore ping error
        }
      }

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // Unmatched /api/... path
    return new Response(
      JSON.stringify({
        success: false,
        error: "NOT_FOUND",
        message: `Endpoint API '${pathname}' tidak ditemukan.`,
      }),
      { status: 404, headers: jsonHeaders },
    );
  } catch (err: any) {
    console.error(`[API Router Exception on ${pathname}]:`, err);
    return new Response(
      JSON.stringify({
        success: false,
        error: "INTERNAL_SERVER_ERROR",
        message: err?.message || "Terjadi kesalahan internal pada server API.",
      }),
      { status: 500, headers: jsonHeaders },
    );
  }
}
