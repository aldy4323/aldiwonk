import {
  fetchMemberships,
  normalizePhoneNumber,
  formatInWIB,
  calculateEffectiveStatus,
  fetchHermesLogs,
  processMayarWebhook,
  updateHermesLogStatus,
  retryHermesSync,
} from "./membership-service";
import { supabase, isSupabaseConfigured } from "./supabase";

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
    "access-control-allow-headers": "Content-Type, Authorization, x-hermes-secret, x-mayar-token",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: jsonHeaders });
  }

  try {
    // 1. ENDPOINT: /api/hermes/check-access
    if (pathname === "/api/hermes/check-access") {
      const authHeader =
        request.headers.get("x-hermes-secret") || request.headers.get("authorization");
      const querySecret = url.searchParams.get("secret");
      const passedSecret = authHeader?.replace(/^Bearer\s+/i, "") || querySecret;

      const expectedSecret =
        (typeof process !== "undefined" ? process.env["HERMES_API_SECRET"] : null) ||
        "hermes_secret_aldiwonk_2026";

      if (!passedSecret || passedSecret !== expectedSecret) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "UNAUTHORIZED_HERMES_SECRET",
            message: "Header x-hermes-secret atau query parameter ?secret= wajib diberikan dan harus valid.",
          }),
          { status: 401, headers: jsonHeaders },
        );
      }

      let queryParam =
        url.searchParams.get("phone") ||
        url.searchParams.get("phone_number") ||
        url.searchParams.get("email") ||
        url.searchParams.get("identifier") ||
        "";

      if (request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        if (body?.phone || body?.phone_number || body?.email || body?.identifier) {
          queryParam = body.phone || body.phone_number || body.email || body.identifier;
        }
      }

      if (!queryParam) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "MISSING_PARAMETER",
            message: "Parameter 'phone' atau 'email' atau 'identifier' diperlukan untuk pengecekan akses.",
          }),
          { status: 400, headers: jsonHeaders },
        );
      }

      const normalizedPhone = normalizePhoneNumber(queryParam);
      const queryLower = queryParam.trim().toLowerCase();
      const memberships = await fetchMemberships();

      const customer = memberships.find((m) => {
        if (normalizedPhone && (m.phone_number === normalizedPhone || (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone)))) {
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
            message: "Identitas / Nomor WhatsApp / Email tidak terdaftar dalam database membership.",
            action_required: "deny_consultation",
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
            message: `Nomor ${normalizedPhone} telah diganti dengan nomor baru ${customer.phone_number}. Akses nomor lama dicabut.`,
            action_required: "revoke_access_and_kick_group",
          }),
          { status: 200, headers: jsonHeaders },
        );
      }

      const status = calculateEffectiveStatus(customer.membership_end_at, customer.is_blocked);
      const hasAccess = status === "active";
      const DEFAULT_GROUP_INVITE =
        (typeof process !== "undefined" ? process.env["HERMES_GROUP_INVITE_URL"] : null) ||
        "https://chat.whatsapp.com/LN7yMvnvud74QngC1hq899?mode=gi_t";

      return new Response(
        JSON.stringify({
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
        }),
        { status: 200, headers: jsonHeaders },
      );
    }

    // 2. ENDPOINT: /api/hermes/sync
    if (pathname === "/api/hermes/sync") {
      const authHeader =
        request.headers.get("x-hermes-secret") || request.headers.get("authorization");
      const querySecret = url.searchParams.get("secret");
      const passedSecret = authHeader?.replace(/^Bearer\s+/i, "") || querySecret;

      const expectedSecret =
        (typeof process !== "undefined" ? process.env["HERMES_API_SECRET"] : null) ||
        "hermes_secret_aldiwonk_2026";

      if (!passedSecret || passedSecret !== expectedSecret) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "UNAUTHORIZED_HERMES_SECRET",
            message: "Header x-hermes-secret atau query parameter ?secret= wajib diberikan dan harus valid.",
          }),
          { status: 401, headers: jsonHeaders },
        );
      }

      const allLogs = await fetchHermesLogs();
      const pendingActions = allLogs.filter((l) => l.wa_status === "pending");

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
      const authHeader =
        request.headers.get("x-hermes-secret") || request.headers.get("authorization");
      const querySecret = url.searchParams.get("secret");
      const passedSecret = authHeader?.replace(/^Bearer\s+/i, "") || querySecret;

      const expectedSecret =
        (typeof process !== "undefined" ? process.env["HERMES_API_SECRET"] : null) ||
        "hermes_secret_aldiwonk_2026";

      if (!passedSecret || passedSecret !== expectedSecret) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "UNAUTHORIZED_HERMES_SECRET",
            message: "Header x-hermes-secret atau query parameter ?secret= wajib diberikan dan harus valid.",
          }),
          { status: 401, headers: jsonHeaders },
        );
      }

      const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};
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

    // 3b. ENDPOINT: /api/hermes/trigger (Memicu WhatsApp bot secara aktif)
    if (pathname === "/api/hermes/trigger") {
      const authHeader =
        request.headers.get("x-hermes-secret") || request.headers.get("authorization");
      const querySecret = url.searchParams.get("secret");
      const passedSecret = authHeader?.replace(/^Bearer\s+/i, "") || querySecret;

      const expectedSecret =
        typeof process !== "undefined" ? process.env["HERMES_API_SECRET"] : null;

      if (expectedSecret && passedSecret !== expectedSecret) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "UNAUTHORIZED_HERMES_SECRET",
          }),
          { status: 401, headers: jsonHeaders },
        );
      }

      const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};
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
