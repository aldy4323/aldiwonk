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
} from "./membership-service";
import { validateHermesAuth } from "./hermes-auth";
import { sendEmail, verifySmtp, triggerLeadAutoresponder } from "./email-service";
import { supabase, isSupabaseConfigured } from "./supabase";
import { getMarketingConfig } from "./content-store";
import { saveEmailBroadcast, getEmailSeries, addEmailDeliveryLog } from "./email-series-store";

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

      return new Response(
        JSON.stringify({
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
        "https://chat.whatsapp.com/LN7yMvnvud74QngC1hq899?mode=gi_t";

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
