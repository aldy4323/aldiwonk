// Meta Conversions API (server side) for Purchase, InitiateCheckout and Lead.
//
// POST /api/capi/event     -> sends one neutral InitiateCheckout or Lead event with the same
//                             event_id as the browser pixel (see meta-event-tracker.ts).
// POST /api/capi/purchase  -> sends one neutral Purchase event (value, currency, content_type,
//                             event_id) to dataset 933226294972662, with the same event_id as the
//                             browser pixel so Meta deduplicates. Meta's response is logged and
//                             returned to the browser (non-2xx when Meta rejects it).
// GET  /api/capi/status    -> checks that the access token is accepted by Meta (GET /me) and shows
//                             the last Purchase Meta accepted on this server instance. A dataset CAPI
//                             token can send events but cannot read the dataset, so reading the
//                             dataset is deliberately not used as the check (it returns #100).
//
// Env (Vercel): META_CAPI_ACCESS_TOKEN (required), META_GRAPH_API_VERSION (optional, default v25.0).

import {
  KONSULTASI_META_CODES,
  KONSULTASI_PIXEL_ID,
  KONSULTASI_PRICES,
  type KonsultasiPaket,
} from "./konsultasi-purchase-tracker";

const DEFAULT_GRAPH_VERSION = "v25.0";

/** The only product codes that may reach Meta (never product names). */
const META_CODES: string[] = [
  ...Object.values(KONSULTASI_META_CODES),
  "membership_01",
  "membership_02",
  "membership_03",
  "membership_04",
];

const ALLOWED_HOSTS = [
  "aldiwonk.web.id",
  "www.aldiwonk.web.id",
  "aldiwonkaksan.com",
  "www.aldiwonkaksan.com",
  "localhost",
  "127.0.0.1",
];

// Per-instance memory of event name + event_id pairs already forwarded (refresh / retry spam guard).
const recentEventIds = new Map<string, number>();
const RECENT_TTL_MS = 60 * 60 * 1000;

// Last Purchase accepted by Meta on this server instance (serverless: may be empty after a cold start).
let lastAccepted: { event_id: string; value: number; test_event_code: string | null; events_received: unknown; at: string } | null = null;

function env(name: string): string {
  return (typeof process !== "undefined" ? process.env[name] : undefined)?.trim() || "";
}

function graphBase(): string {
  const version = env("META_GRAPH_API_VERSION") || DEFAULT_GRAPH_VERSION;
  return `https://graph.facebook.com/${version}`;
}

function isAllowedOrigin(request: Request): boolean {
  const source = request.headers.get("origin") || request.headers.get("referer") || "";
  if (!source) return false;
  try {
    const host = new URL(source).hostname.toLowerCase();
    return ALLOWED_HOSTS.includes(host) || host.endsWith(".vercel.app");
  } catch {
    return false;
  }
}

function clientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for") || "";
  return (xff.split(",")[0] || request.headers.get("x-real-ip") || "").trim();
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

export async function handleMetaCapiRoute(
  request: Request,
  pathname: string,
  headers: Record<string, string>,
): Promise<Response | null> {
  if (pathname === "/api/capi/status") {
    return capiStatus(headers);
  }
  const isPurchase = pathname === "/api/capi/purchase";
  if (!isPurchase && pathname !== "/api/capi/event") {
    return null;
  }
  if (request.method !== "POST") {
    return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405, headers);
  }
  if (!isAllowedOrigin(request)) {
    console.warn("[CAPI] rejected request from origin", request.headers.get("origin"), request.headers.get("referer"));
    return json({ ok: false, error: "FORBIDDEN_ORIGIN" }, 403, headers);
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const eventId = String(body["event_id"] || "");
  const eventName = isPurchase ? "Purchase" : String(body["event_name"] || "");
  const paket = String(body["paket"] || "").toLowerCase() as KonsultasiPaket;
  const testEventCode = String(body["test_event_code"] || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 32);
  const fbp = String(body["fbp"] || "");
  const fbc = String(body["fbc"] || "");
  // Advanced Matching: SHA-256 of the normalized phone, hashed in the browser. Never logged.
  const phHash = String(body["ph"] || "").toLowerCase();

  if (!isPurchase && eventName !== "InitiateCheckout" && eventName !== "Lead") {
    return json({ ok: false, error: "INVALID_EVENT_NAME" }, 400, headers);
  }
  const idPattern = isPurchase ? /^kp_[A-Za-z0-9_-]{1,100}$/ : /^[A-Za-z0-9_-]{6,100}$/;
  if (!idPattern.test(eventId)) {
    return json({ ok: false, error: "INVALID_EVENT_ID" }, 400, headers);
  }
  if (isPurchase && !(paket in KONSULTASI_PRICES)) {
    return json({ ok: false, error: "INVALID_PAKET" }, 400, headers);
  }
  const rawValue = Number(body["value"]);
  const value = isPurchase
    ? KONSULTASI_PRICES[paket]
    : Number.isInteger(rawValue) && rawValue > 0 && rawValue <= 10_000_000
      ? rawValue
      : undefined;
  if (eventName === "InitiateCheckout" && value === undefined) {
    return json({ ok: false, error: "INVALID_VALUE" }, 400, headers);
  }
  // Only the known neutral codes are forwarded; anything else (e.g. a package name) is dropped.
  const code = isPurchase
    ? KONSULTASI_META_CODES[paket]
    : META_CODES.find((c) => c === body["code"]);
  const rawPath = String(body["path"] || "/");
  const path = isPurchase
    ? "/sukses-konsultasi"
    : /^\/[A-Za-z0-9_./-]{0,100}$/.test(rawPath)
      ? rawPath
      : "/";
  const dedupKey = `${eventName}:${eventId}`;

  const logBase = {
    event_name: eventName,
    pixel_id: KONSULTASI_PIXEL_ID,
    event_id: eventId,
    value,
    test_event_code: testEventCode || null,
    advanced_matching_ph: /^[a-f0-9]{64}$/.test(phHash),
  };

  const token = env("META_CAPI_ACCESS_TOKEN");
  if (!token) {
    console.error("[CAPI] Event NOT sent: META_CAPI_ACCESS_TOKEN is not set", logBase);
    return json({ ok: false, error: "CAPI_TOKEN_MISSING", ...logBase }, 503, headers);
  }

  const now = Date.now();
  for (const [id, ts] of recentEventIds) if (now - ts > RECENT_TTL_MS) recentEventIds.delete(id);
  if (!testEventCode && recentEventIds.has(dedupKey)) {
    console.log("[CAPI] Event skipped (already forwarded on this instance)", logBase);
    return json({ ok: true, skipped: "DUPLICATE_EVENT_ID", ...logBase }, 200, headers);
  }

  const requestHost = new URL(request.url).host;
  const userData: Record<string, string> = {
    client_user_agent: request.headers.get("user-agent") || "",
  };
  const ip = clientIp(request);
  if (ip) userData["client_ip_address"] = ip;
  if (/^fb\.\d\.\d+\.[A-Za-z0-9._-]+$/.test(fbp)) userData["fbp"] = fbp;
  if (/^fb\.\d\.\d+\.[A-Za-z0-9._-]+$/.test(fbc)) userData["fbc"] = fbc;
  const userDataForMeta: Record<string, string | string[]> = { ...userData };
  if (/^[a-f0-9]{64}$/.test(phHash)) userDataForMeta["ph"] = [phHash];

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(now / 1000),
        event_id: eventId,
        action_source: "website",
        event_source_url: `https://${requestHost}${path}`,
        user_data: userDataForMeta,
        ...(value !== undefined && {
          custom_data: {
            value,
            currency: "IDR",
            content_type: "product",
            ...(code && { content_name: code }),
          },
        }),
      },
    ],
  };
  if (testEventCode) payload["test_event_code"] = testEventCode;

  try {
    const res = await fetch(
      `${graphBase()}/${KONSULTASI_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const meta = (await res.json().catch(() => ({}))) as Record<string, any>;
    const metaSummary = {
      http_status: res.status,
      events_received: meta["events_received"],
      fbtrace_id: meta["fbtrace_id"],
      messages: meta["messages"],
      error: meta["error"]
        ? {
            message: meta["error"].message,
            type: meta["error"].type,
            code: meta["error"].code,
            error_subcode: meta["error"].error_subcode,
            error_user_msg: meta["error"].error_user_msg,
          }
        : undefined,
    };

    if (res.ok && Number(meta["events_received"]) >= 1) {
      recentEventIds.set(dedupKey, now);
      if (isPurchase && value !== undefined) {
        lastAccepted = {
          event_id: eventId,
          value,
          test_event_code: testEventCode || null,
          events_received: meta["events_received"],
          at: new Date(now).toISOString(),
        };
      }
      console.log(`[CAPI] ${eventName} accepted by Meta`, JSON.stringify({ ...logBase, meta: metaSummary }));
      return json({ ok: true, ...logBase, meta: metaSummary }, 200, headers);
    }

    console.error(`[CAPI] ${eventName} REJECTED by Meta`, JSON.stringify({ ...logBase, meta: metaSummary }));
    return json({ ok: false, error: "META_REJECTED", ...logBase, meta: metaSummary }, 502, headers);
  } catch (err) {
    console.error(`[CAPI] ${eventName} request to Meta failed`, JSON.stringify({ ...logBase, error: String(err) }));
    return json({ ok: false, error: "META_UNREACHABLE", ...logBase }, 502, headers);
  }
}

async function capiStatus(headers: Record<string, string>): Promise<Response> {
  const token = env("META_CAPI_ACCESS_TOKEN");
  const base = {
    pixel_id: KONSULTASI_PIXEL_ID,
    graph_api: graphBase().split("/").pop(),
    token_configured: Boolean(token),
    note:
      "token_valid checks that Meta accepts the token (GET /me). A dataset CAPI token cannot read the " +
      "dataset itself, so the real proof is a send: 'events_received: 1' in last_accepted_purchase or in " +
      "the Vercel log line '[CAPI] Purchase accepted by Meta'. Events always go to pixel_id above.",
    last_accepted_purchase: lastAccepted ?? "none on this server instance yet (resets on cold start)",
  };
  if (!token) {
    return json({ ...base, token_valid: false, error: "META_CAPI_ACCESS_TOKEN is not set" }, 200, headers);
  }
  try {
    const res = await fetch(`${graphBase()}/me?fields=id,name&access_token=${encodeURIComponent(token)}`);
    const data = (await res.json().catch(() => ({}))) as Record<string, any>;
    if (res.ok && data["id"]) {
      return json(
        { ...base, token_valid: true, token_owner: { id: data["id"], name: data["name"] } },
        200,
        headers,
      );
    }
    const code = data["error"]?.code;
    return json(
      {
        ...base,
        // 190 = invalid/expired token. Anything else means Meta knows the token but this check lacks access.
        token_valid: code === 190 ? false : "unknown",
        error: data["error"] ? { message: data["error"].message, code } : `HTTP ${res.status}`,
      },
      200,
      headers,
    );
  } catch (err) {
    return json({ ...base, token_valid: "unknown", error: String(err) }, 200, headers);
  }
}
