import { supabase } from "./supabase";
import { saveDiagnosticSubmission } from "./lead-service";
import {
  KONSULTASI_META_CODES,
  KONSULTASI_PRICES,
  konsultasiEventIdFromHash,
  konsultasiEventKey,
} from "./konsultasi-purchase-tracker";

export type PackageDays = 3 | 7 | 10 | 14 | 30;
export type MembershipStatus = "active" | "expired" | "blocked";
export type HermesWaStatus = "pending" | "success" | "failed";
export type EntitlementType = "lms_only" | "premium_companion" | "trial_companion";

export interface MembershipRecord {
  id: string;
  customer_id: string;
  name: string;
  phone_number: string;
  old_phone_numbers: string[];
  status: MembershipStatus;
  entitlement_type?: EntitlementType;
  is_blocked: boolean;
  blocked_reason?: string | null;
  blocked_at?: string | null;
  membership_start_at: string;
  membership_end_at: string;
  package_days: PackageDays;
  notes?: string | null;
  trial_reminder_sent_at?: string | null;
  trial_reminder_message_id?: string | null;
  first_inbound_at?: string | null;
  is_test_data: boolean;
  created_at: string;
  updated_at: string;
}

export interface MembershipTransaction {
  id: string;
  membership_id?: string | null;
  customer_id: string;
  phone_number: string;
  transaction_id: string;
  payment_channel: string;
  product_id?: string | null;
  product_name?: string | null;
  amount: number;
  status: string;
  package_days: PackageDays;
  entitlement_type?: EntitlementType;
  days_added: number;
  prev_end_at?: string | null;
  new_end_at: string;
  raw_payload?: any;
  is_test_data: boolean;
  created_at: string;
}

export interface MayarProductMapping {
  id: string;
  product_id: string;
  product_name: string;
  package_days: PackageDays;
  entitlement_type?: EntitlementType;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HermesSyncLog {
  id: string;
  membership_id?: string | null;
  customer_id: string;
  phone_number: string;
  action: "grant_access" | "revoke_access" | "update_phone" | "retry_sync";
  wa_status: HermesWaStatus;
  attempts: number;
  group_action?: string | null;
  last_error?: string | null;
  last_attempt_at?: string | null;
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_email: string;
  action_type: string;
  target_customer_id?: string | null;
  details: any;
  created_at: string;
}

// Local Storage Fallback Keys
const LOCAL_STORAGE_MEMBERSHIPS_KEY = "aldiwonk_memberships_v1";
const LOCAL_STORAGE_TX_KEY = "aldiwonk_membership_tx_v1";
const LOCAL_STORAGE_MAPPINGS_KEY = "aldiwonk_mayar_mappings_v1";
const LOCAL_STORAGE_HERMES_KEY = "aldiwonk_hermes_logs_v1";
const LOCAL_STORAGE_AUDIT_KEY = "aldiwonk_audit_logs_v1";

/**
 * Phone Number Normalization
 * Converts e.g. "0821-1889-6714" -> "6282118896714", "+62 821-1889-6714" -> "6282118896714", "6282118896714" -> "6282118896714"
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return "";
  let digits = String(phone).trim().replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  } else if (digits.startsWith("8")) {
    digits = "62" + digits;
  }
  return digits;
}

const DUMMY_EXAMPLE_PHONES = new Set([
  "6281234567890",
  "081234567890",
  "628123456789",
  "08123456789",
  "62812345678",
  "628000000000",
  "6280000000000",
  "6280000000001",
  "6289999999999",
  "6281111111111",
]);

/**
 * Validates Indonesian mobile phone number:
 * - Must start with 628
 * - Total length must be 11 to 14 digits
 * - Must not be a placeholder/dummy example number
 */
export function isValidIndonesianPhoneNumber(phone: string): boolean {
  if (!phone) return false;
  const normalized = normalizePhoneNumber(phone);
  if (!/^628\d{8,11}$/.test(normalized)) {
    return false;
  }
  if (DUMMY_EXAMPLE_PHONES.has(normalized)) {
    return false;
  }
  const suffix = normalized.slice(3);
  if (suffix === "1234567890" || suffix === "123456789") {
    return false;
  }
  if (/^(\d)\1+$/.test(suffix)) {
    return false;
  }
  return true;
}

/**
 * Robustly extract customer phone number from Mayar payment payload across all verified payload keys.
 */
export function extractPhoneFromMayarPayload(
  data: any,
  payload: any,
): { phone: string; sourceField: string } {
  const fieldList: Array<[string, any]> = [
    ["data.customerMobile", data?.customerMobile],
    ["data.customer_mobile", data?.customer_mobile],
    ["data.customerPhone", data?.customerPhone],
    ["data.customer_phone", data?.customer_phone],
    ["data.customer.mobile", data?.customer?.mobile],
    ["data.customer.phone", data?.customer?.phone],
    ["data.customer.mobileNumber", data?.customer?.mobileNumber],
    ["data.customer.phone_number", data?.customer?.phone_number],
    ["data.mobile", data?.mobile],
    ["data.phone", data?.phone],
    ["data.mobileVia", data?.mobileVia],
    ["data.phoneNumber", data?.phoneNumber],
    ["data.mobileNumber", data?.mobileNumber],
    ["payload.customerMobile", payload?.customerMobile],
    ["payload.mobile", payload?.mobile],
    ["payload.phone", payload?.phone],
    ["payload.customer.mobile", payload?.customer?.mobile],
    ["payload.customer.phone", payload?.customer?.phone],
    ["data.extraData.customerMobile", data?.extraData?.customerMobile],
    ["data.extraData.mobile", data?.extraData?.mobile],
    ["data.extraData.phone", data?.extraData?.phone],
    ["data.metadata.customerMobile", data?.metadata?.customerMobile],
    ["data.metadata.mobile", data?.metadata?.mobile],
    ["data.metadata.phone", data?.metadata?.phone],
  ];

  for (const [name, val] of fieldList) {
    if (val && typeof val === "string" && val.trim()) {
      return { phone: val.trim(), sourceField: name };
    }
    if (val && typeof val === "number") {
      return { phone: String(val), sourceField: name };
    }
  }

  if (Array.isArray(data?.customFields)) {
    for (const cf of data.customFields) {
      const key = String(cf?.name || cf?.key || cf?.label || "").toLowerCase();
      if (
        key.includes("wa") ||
        key.includes("whatsapp") ||
        key.includes("hp") ||
        key.includes("phone") ||
        key.includes("mobile") ||
        key.includes("telepon") ||
        key.includes("nomor")
      ) {
        const val = cf?.value || cf?.val;
        if (val) {
          return {
            phone: String(val).trim(),
            sourceField: `data.customFields.${cf?.name || cf?.key || "phone"}`,
          };
        }
      }
    }
  }

  return { phone: "", sourceField: "none" };
}

/**
 * Validate payment against Mayar API before granting access
 * Ensures transaction status is truly SUCCESS/PAID/SETTLED on Mayar server
 */
export async function verifyMayarTransactionWithApi(
  transactionId: string,
): Promise<{
  verified: boolean;
  verifiedData?: any;
  error?: string;
  source?: string;
}> {
  const apiKey =
    typeof process !== "undefined"
      ? process.env["MAYAR_API_KEY"] ||
        process.env["MAYAR_API_TOKEN"] ||
        process.env["VITE_MAYAR_API_KEY"]
      : null;

  if (!apiKey || !apiKey.trim()) {
    // If no Mayar API key is set on server, fallback to webhook signature/token authentication
    return {
      verified: true,
      source: "webhook_token_fallback",
    };
  }

  try {
    const endpoints = [
      `https://api.mayar.id/hl/v1/payment/${encodeURIComponent(transactionId)}`,
      `https://api.mayar.id/hl/v1/invoice/${encodeURIComponent(transactionId)}`,
    ];

    for (const url of endpoints) {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        const json = await res.json().catch(() => null);
        const data = json?.data || json;
        const status = String(
          data?.status || data?.paymentStatus || json?.status || "",
        ).toUpperCase();

        const isSuccess =
          data?.status === true ||
          status === "SUCCESS" ||
          status === "SETTLED" ||
          status === "PAID" ||
          status === "COMPLETED" ||
          status === "TRUE";

        if (isSuccess) {
          return {
            verified: true,
            verifiedData: data,
            source: "mayar_api_verified",
          };
        } else {
          return {
            verified: false,
            error: `Status transaksi di API Mayar adalah '${status}' (bukan status pembayaran sukses)`,
            source: "mayar_api",
          };
        }
      }
    }

    return {
      verified: false,
      error: `Verifikasi pembayaran ke API Mayar gagal (HTTP error atau transaksi tidak ditemukan)`,
      source: "mayar_api",
    };
  } catch (err: any) {
    console.error("[Mayar API Verification Failed]:", err?.message);
    return {
      verified: false,
      error: `Gagal menghubungi API Mayar: ${err?.message}`,
      source: "mayar_api_error",
    };
  }
}

/**
 * Sanitizes WhatsApp group invite URLs by stripping any query parameters like ?mode=gi_t
 * that can cause WhatsApp app to reject group join codes.
 */
export function sanitizeGroupInviteUrl(urlStr?: string | null): string {
  const fallback = "https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo";
  if (!urlStr) return fallback;
  const trimmed = urlStr.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    parsed.search = "";
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return trimmed.split("?")[0] || fallback;
  }
}

/**
 * Validates Hermes API secret strictly against server environment variables without any hardcoded secrets or fallbacks.
 */
export function isValidHermesSecret(passedSecret?: string | null): boolean {
  if (!passedSecret) return false;
  const cleanPassed = passedSecret.trim().replace(/^Bearer\s+/i, "");
  if (!cleanPassed) return false;

  const envSecrets = (
    typeof process !== "undefined"
      ? [
          process.env["HERMES_API_SECRET"],
          process.env["HERMES_SECRET"],
          process.env["HERMES_MEMBERSHIP_SECRET"],
          process.env["VITE_HERMES_API_SECRET"],
          process.env["VITE_HERMES_SECRET"],
          process.env["HERMES_KEY"],
          process.env["HERMES_TOKEN"],
        ]
      : []
  ).filter((s): s is string => Boolean(s && s.trim()));

  if (envSecrets.length === 0) {
    return false;
  }

  return envSecrets.some((expected) => {
    const cleanExpected = expected.trim();
    if (cleanPassed.length !== cleanExpected.length) return false;
    let result = 0;
    for (let i = 0; i < cleanPassed.length; i++) {
      result |= cleanPassed.charCodeAt(i) ^ cleanExpected.charCodeAt(i);
    }
    return result === 0;
  });
}

/**
 * Formats ISO Date to Asia/Jakarta (WIB) string format
 */
export function formatInWIB(isoDateStr: string | null | undefined, includeTime = true): string {
  if (!isoDateStr) return "-";
  try {
    const d = new Date(isoDateStr);
    return (
      d.toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: includeTime ? "2-digit" : undefined,
        minute: includeTime ? "2-digit" : undefined,
        hour12: false,
      }) + (includeTime ? " WIB" : "")
    );
  } catch (_e) {
    return isoDateStr;
  }
}

/**
 * Calculate customer effective status based on Asia/Jakarta current time and block state
 */
export function calculateEffectiveStatus(
  membershipEndAtISO: string,
  isBlocked: boolean,
): MembershipStatus {
  if (isBlocked) return "blocked";
  const now = new Date().getTime();
  const end = new Date(membershipEndAtISO).getTime();
  return end > now ? "active" : "expired";
}

/**
 * Generate Customer ID: e.g. CUST-829103
 */
export function generateCustomerId(): string {
  const randNum = Math.floor(100000 + Math.random() * 900000);
  return `CUST-${randNum}`;
}

/**
 * Helper to add days to ISO date
 */
export function addDaysToISO(baseDateISO: string, days: number): string {
  const base = new Date(baseDateISO);
  const now = new Date();
  // If base date is in the past, calculate addition starting from NOW
  const startDate = base.getTime() > now.getTime() ? base : now;
  const end = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
  return end.toISOString();
}

// Initial Default Seed Data for Local Fallback Mode & E2E Testing
const INITIAL_SEED_MEMBERSHIPS: MembershipRecord[] = [
  {
    id: "mem-trial-bunda-seed",
    customer_id: "CUST-TRIAL-BUNDA-01",
    name: "Bunda",
    phone_number: "6283169859118",
    old_phone_numbers: [],
    status: "active",
    entitlement_type: "trial_companion",
    is_blocked: false,
    membership_start_at: new Date().toISOString(),
    membership_end_at: new Date(Date.now() + 3 * 86400000).toISOString(),
    package_days: 3,
    notes: "[Entitlement: trial_companion] Pendaftaran Trial 3 Hari - Masalah: Rasa marah, kecewa, dan menangis tiba-tiba",
    is_test_data: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "mem-test-lms-only",
    customer_id: "CUST-TEST-MANDIRI-56K",
    name: "Uji Coba Mandiri (LMS Only)",
    phone_number: "6281288880001",
    old_phone_numbers: [],
    status: "active",
    entitlement_type: "lms_only",
    is_blocked: false,
    membership_start_at: new Date().toISOString(),
    membership_end_at: new Date(Date.now() + 7 * 86400000).toISOString(),
    package_days: 7,
    notes: "[Entitlement: lms_only] Program Pemulihan Mandiri 7 Hari — Akses LMS 7 hari tanpa pendampingan bot (Data Uji)",
    is_test_data: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "mem-test-premium",
    customer_id: "CUST-TEST-BONUS-97K",
    name: "Uji Coba Special Bonus (Premium)",
    phone_number: "6281288880002",
    old_phone_numbers: [],
    status: "active",
    entitlement_type: "premium_companion",
    is_blocked: false,
    membership_start_at: new Date().toISOString(),
    membership_end_at: new Date(Date.now() + 7 * 86400000).toISOString(),
    package_days: 7,
    notes: "[Entitlement: premium_companion] Paket 7 Hari Special Bonus — Akses LMS + Pendampingan Bot Premium (Data Uji)",
    is_test_data: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "mem-seed-1",
    customer_id: "CUST-1001",
    name: "Budi Santoso (Data Uji)",
    phone_number: "6280000000001",
    old_phone_numbers: [],
    status: "active",
    entitlement_type: "premium_companion",
    is_blocked: false,
    membership_start_at: new Date().toISOString(),
    membership_end_at: new Date(Date.now() + 30 * 86400000).toISOString(),
    package_days: 30,
    notes: "Pelanggan uji coba konsultasi 30 hari",
    is_test_data: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "mem-seed-2",
    customer_id: "CUST-1002",
    name: "Siti Rahma (Data Uji)",
    phone_number: "6289876543210",
    old_phone_numbers: [],
    status: "active",
    entitlement_type: "premium_companion",
    is_blocked: false,
    membership_start_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    membership_end_at: new Date(Date.now() + 2 * 86400000).toISOString(),
    package_days: 7,
    notes: "Paket 7 hari",
    is_test_data: true,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const INITIAL_SEED_MAPPINGS: MayarProductMapping[] = [
  {
    id: "map-mandiri-7d",
    product_id: "https://aldi-wonk-aksan.myr.id/pl/program-pemulihan-mandiri-7-hari",
    product_name: "Program Pemulihan Mandiri 7 Hari (Rp56.000)",
    package_days: 7,
    entitlement_type: "lms_only",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "map-pendampingan-7d",
    product_id: "https://aldi-wonk-aksan.myr.id/pl/pendampingan-7-hari-konsultasi-luka-batin",
    product_name: "Pendampingan 7 Hari Konsultasi Luka Batin (Rp97.000)",
    package_days: 7,
    entitlement_type: "premium_companion",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "map-special-bonus-7d",
    product_id: "https://aldi-wonk-aksan.myr.id/pl/paket-7-hari-special-bonus",
    product_name: "Paket 7 Hari Special Bonus (Rp97.000)",
    package_days: 7,
    entitlement_type: "premium_companion",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "map-starter-7d",
    product_id: "https://aldi-wonk-aksan.myr.id/pl/membership-starter-teman-move-on/",
    product_name: "Membership Starter Teman Move On (7 Hari)",
    package_days: 7,
    entitlement_type: "premium_companion",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "map-pendampingan-14d",
    product_id: "https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin",
    product_name: "Pendampingan 14 Hari Konsultasi Luka Batin (Rp149.000)",
    package_days: 14,
    entitlement_type: "premium_companion",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "map-pendampingan-30d",
    product_id: "https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin",
    product_name: "Pendampingan 30 Hari Konsultasi Luka Batin (Rp199.000)",
    package_days: 30,
    entitlement_type: "premium_companion",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Helper to interact with local storage when Supabase is unreachable
// In-memory fallback for server runtime (Node.js/SSR/API routes)
const serverMemoryStore = new Map<string, any>();

function getLocalItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return serverMemoryStore.has(key) ? (serverMemoryStore.get(key) as T) : fallback;
  }
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (_e) {
    return fallback;
  }
}

function setLocalItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") {
    serverMemoryStore.set(key, value);
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_e) {
    // Ignore error
  }
}

/**
 * Audit Log Helper
 */
export async function logAdminAction(
  actionType: string,
  targetCustomerId: string | null,
  details: any,
  adminEmail = "admin@aldiwonk.com",
) {
  const auditEntry: AdminAuditLog = {
    id: "audit-" + Date.now(),
    admin_email: adminEmail,
    action_type: actionType,
    target_customer_id: targetCustomerId,
    details,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    await supabase.from("admin_audit_logs").insert({
      admin_email: adminEmail,
      action_type: actionType,
      target_customer_id: targetCustomerId,
      details,
    });
  }

  const logs = getLocalItem<AdminAuditLog[]>(LOCAL_STORAGE_AUDIT_KEY, []);
  logs.unshift(auditEntry);
  setLocalItem(LOCAL_STORAGE_AUDIT_KEY, logs);
}

/**
 * Fetch All Memberships
 */
export async function fetchMemberships(): Promise<MembershipRecord[]> {
  let dbMemberships: MembershipRecord[] = [];
  if (supabase) {
    const { data, error } = await supabase
      .from("memberships")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      dbMemberships = data.map((m: any) => ({
        ...m,
        old_phone_numbers: Array.isArray(m.old_phone_numbers) ? m.old_phone_numbers : [],
        status: calculateEffectiveStatus(m.membership_end_at, m.is_blocked),
      }));

      // Async sync: update status in Supabase for any record whose effective status changed
      const outOfDate = data.filter((m: any) => {
        const eff = calculateEffectiveStatus(m.membership_end_at, m.is_blocked);
        return m.status !== eff;
      });
      if (outOfDate.length > 0 && supabase) {
        const client = supabase;
        Promise.all(
          outOfDate.map((o: any) => {
            const eff = calculateEffectiveStatus(o.membership_end_at, o.is_blocked);
            return client
              .from("memberships")
              .update({ status: eff, updated_at: new Date().toISOString() })
              .eq("id", o.id);
          }),
        ).catch(() => {});
      }
    }

    // Auto-heal bridge: check diagnostic_submissions & leads for any trial registrations
    // This ensures trial leads are never missing from the admin dashboard
    try {
      const existingPhones = new Set(
        dbMemberships.map((m) => (m.phone_number || "").replace(/\D/g, "")),
      );

      // A. Query diagnostic_submissions for trial registrations
      const { data: trialSubs } = await supabase
        .from("diagnostic_submissions")
        .select("*")
        .or("test_type.eq.pendampingan-3hari,test_type.eq.trial-3hari,test_type.eq.trial,level_title.ilike.%trial%")
        .order("created_at", { ascending: false });

      if (trialSubs && trialSubs.length > 0) {
        for (const sub of trialSubs) {
          const norm = normalizePhoneNumber(sub.phone_number);
          const cleanNorm = (norm || "").replace(/\D/g, "");
          if (norm && isValidIndonesianPhoneNumber(norm) && !existingPhones.has(cleanNorm)) {
            const startAt = sub.created_at || new Date().toISOString();
            const endAt = addDaysToISO(startAt, 3);
            const trialCustId = `trial-${sub.id ? sub.id.slice(0, 8) : Date.now()}`;
            const trialNotes = sub.notes?.includes("[Entitlement: trial_companion]")
              ? sub.notes
              : `[Entitlement: trial_companion] Pendaftaran Trial 3 Hari - Masalah: ${sub.verdict || sub.level_title || "Pendampingan Batin"}`;

            const trialRecord: MembershipRecord = {
              id: "mem-trial-" + (sub.id || Date.now()),
              customer_id: trialCustId,
              name: sub.initial_name && sub.initial_name !== "-" ? sub.initial_name : "Bunda",
              phone_number: norm,
              old_phone_numbers: [],
              status: calculateEffectiveStatus(endAt, false),
              entitlement_type: "trial_companion",
              is_blocked: false,
              membership_start_at: startAt,
              membership_end_at: endAt,
              package_days: 3,
              notes: trialNotes,
              is_test_data: false,
              created_at: startAt,
              updated_at: startAt,
            };
            // Persist to memberships table synchronously so serverless/Workers never drop it
            const { data: insertedTrial } = await supabase
              .from("memberships")
              .insert({
                customer_id: trialCustId,
                name: trialRecord.name,
                phone_number: norm,
                old_phone_numbers: [],
                status: trialRecord.status,
                is_blocked: false,
                membership_start_at: startAt,
                membership_end_at: endAt,
                package_days: 3,
                entitlement_type: "trial_companion",
                notes: trialRecord.notes,
                is_test_data: false,
              })
              .select("id")
              .single();

            if (insertedTrial?.id) {
              trialRecord.id = insertedTrial.id;
            }
            dbMemberships.unshift(trialRecord);
            existingPhones.add(cleanNorm);
          }
        }
      }

      // B. Query leads table for any trial leads that haven't been bridged yet
      const { data: trialLeads } = await supabase
        .from("leads")
        .select("*")
        .ilike("notes", "%trial%")
        .order("created_at", { ascending: false });

      if (trialLeads && trialLeads.length > 0) {
        for (const lead of trialLeads) {
          const norm = normalizePhoneNumber(lead.phone_number);
          const cleanNorm = (norm || "").replace(/\D/g, "");
          if (norm && isValidIndonesianPhoneNumber(norm) && !existingPhones.has(cleanNorm)) {
            const startAt = lead.created_at || lead.last_activity_at || new Date().toISOString();
            const endAt = addDaysToISO(startAt, 3);
            const trialCustId = `trial-${lead.id ? String(lead.id).slice(0, 8) : Date.now()}`;
            const trialRecord: MembershipRecord = {
              id: "mem-lead-" + (lead.id || Date.now()),
              customer_id: trialCustId,
              name: lead.initial_name && lead.initial_name !== "-" ? lead.initial_name : "Bunda",
              phone_number: norm,
              old_phone_numbers: [],
              status: calculateEffectiveStatus(endAt, false),
              entitlement_type: "trial_companion",
              is_blocked: false,
              membership_start_at: startAt,
              membership_end_at: endAt,
              package_days: 3,
              notes: `[Entitlement: trial_companion] Pendaftaran Trial 3 Hari - ${lead.notes || "Pendampingan Batin"}`,
              is_test_data: false,
              created_at: startAt,
              updated_at: startAt,
            };
            // Persist to memberships table synchronously so serverless/Workers never drop it
            const { data: insertedTrial } = await supabase
              .from("memberships")
              .insert({
                customer_id: trialCustId,
                name: trialRecord.name,
                phone_number: norm,
                old_phone_numbers: [],
                status: trialRecord.status,
                is_blocked: false,
                membership_start_at: startAt,
                membership_end_at: endAt,
                package_days: 3,
                entitlement_type: "trial_companion",
                notes: trialRecord.notes,
                is_test_data: false,
              })
              .select("id")
              .single();

            if (insertedTrial?.id) {
              trialRecord.id = insertedTrial.id;
            }
            dbMemberships.unshift(trialRecord);
            existingPhones.add(cleanNorm);
          }
        }
      }
    } catch (_autoHealErr) {
      console.warn("[fetchMemberships] auto-heal notice:", _autoHealErr);
    }
  }

  let localData = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  if (localData.length === 0 && dbMemberships.length === 0) {
    localData = INITIAL_SEED_MEMBERSHIPS;
    setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, localData);
  }

  const map = new Map<string, MembershipRecord>();
  for (const m of localData) {
    if (m.phone_number) map.set(m.phone_number, m);
  }
  for (const m of dbMemberships) {
    if (m.phone_number) map.set(m.phone_number, m);
  }

  const merged = Array.from(map.values());
  merged.sort((a, b) => {
    const timeA = new Date(a.updated_at || a.created_at).getTime();
    const timeB = new Date(b.updated_at || b.created_at).getTime();
    return timeB - timeA;
  });

  return merged.map((m: any) => {
    let reminderSentAt = m.trial_reminder_sent_at || null;
    let reminderMsgId = m.trial_reminder_message_id || null;
    let firstInboundAt = m.first_inbound_at || null;

    if (!reminderSentAt && m.notes) {
      const matchReminder = m.notes.match(/\[(?:trial_reminder_sent|reminder_sent):\s*([^|\]]+)(?:\|\s*msg(?:_id)?:\s*([^\]]+))?\]/i);
      if (matchReminder) {
        reminderSentAt = matchReminder[1]?.trim() || null;
        if (matchReminder[2]) reminderMsgId = matchReminder[2]?.trim();
      }
    }

    if (!firstInboundAt && m.notes) {
      const matchInbound = m.notes.match(/\[(?:inbound_wa_received|first_inbound):\s*([^\]]+)\]/i);
      if (matchInbound) {
        firstInboundAt = matchInbound[1]?.trim() || null;
      }
    }

    return {
      ...m,
      status: calculateEffectiveStatus(m.membership_end_at, m.is_blocked),
      entitlement_type: resolveEntitlementType(m),
      trial_reminder_sent_at: reminderSentAt,
      trial_reminder_message_id: reminderMsgId,
      first_inbound_at: firstInboundAt,
    };
  });
}

/**
 * Safely resolves member's entitlement type:
 * - Returns "lms_only" if explicitly set or if notes indicate Mandiri/lms_only
 * - Returns "premium_companion" if explicitly set or if notes indicate Special Bonus/companion/didampingi
 * - Fallback to "premium_companion" per business rule:
 *   "nilai lain di luar lms_only|lms|mandiri akan diperlakukan premium oleh gerbang bot"
 */
export function resolveEntitlementType(m: {
  entitlement_type?: string | null;
  notes?: string | null;
  package_days?: number | null;
}): EntitlementType {
  const rawType = (m.entitlement_type || "").trim().toLowerCase();
  if (rawType === "trial_companion" || rawType === "trial_3hari" || rawType === "trial") {
    return "trial_companion";
  }
  if (m.package_days === 3) {
    return "trial_companion";
  }
  if (rawType === "lms_only" || rawType === "lms" || rawType === "mandiri") {
    return "lms_only";
  }
  if (rawType === "premium_companion") {
    return "premium_companion";
  }

  const notes = m.notes || "";
  // Check for the most recent [Entitlement: ...] tag in the notes history
  const tagMatches = Array.from(notes.matchAll(/\[entitlement:\s*([a-zA-Z0-9_]+)\]/gi));
  if (tagMatches.length > 0) {
    const lastTag = tagMatches[tagMatches.length - 1]![1]!.toLowerCase().trim();
    if (lastTag === "trial_companion" || lastTag === "trial" || lastTag === "trial_3hari") {
      return "trial_companion";
    }
    if (lastTag === "lms_only" || lastTag === "mandiri" || lastTag === "lms") {
      return "lms_only";
    }
    if (lastTag === "premium_companion") {
      return "premium_companion";
    }
  }

  // Check the latest segment if notes has multiple entries separated by |
  const notesLower = notes.toLowerCase();
  const segments = notesLower.split("|").map((s) => s.trim()).filter(Boolean);
  const lastSegment = segments[segments.length - 1] || notesLower;

  if (
    lastSegment.includes("trial 3 hari") ||
    lastSegment.includes("trial bimbingan") ||
    lastSegment.includes("pendampingan 3 hari") ||
    lastSegment.includes("trial_companion")
  ) {
    return "trial_companion";
  }

  if (
    lastSegment.includes("pemulihan mandiri") ||
    lastSegment.includes("paket mandiri") ||
    lastSegment.includes("lms_only") ||
    lastSegment.includes("56.000") ||
    lastSegment.includes("56000")
  ) {
    return "lms_only";
  }

  if (
    lastSegment.includes("special bonus") ||
    lastSegment.includes("premium_companion") ||
    lastSegment.includes("teman siaga") ||
    lastSegment.includes("pendampingan") ||
    lastSegment.includes("97.000") ||
    lastSegment.includes("97000")
  ) {
    return "premium_companion";
  }

  if (
    notesLower.includes("pemulihan mandiri") ||
    notesLower.includes("paket mandiri") ||
    notesLower.includes("lms_only")
  ) {
    return "lms_only";
  }

  // Fallback per rule: non-mandiri treated as premium
  return "premium_companion";
}

/**
 * Unified Direct Checkout & Renewal Function
 * Born at checkout and carried through to API response.
 * Handles both new purchases and renewals for:
 * 1. Program Pemulihan Mandiri 7 Hari (Rp56.000 -> lms_only)
 * 2. Paket 7 Hari Special Bonus (Rp97.000 -> premium_companion)
 */
export async function createOrRenewMembershipCheckout(input: {
  name: string;
  phone_number: string;
  email?: string;
  entitlement_type: EntitlementType;
  amount?: number;
  payment_channel?: string;
  is_test_data?: boolean;
}): Promise<{
  success: boolean;
  customer?: MembershipRecord;
  customer_id?: string;
  is_renewal?: boolean;
  message?: string;
  error?: string;
}> {
  const cleanName = (input.name || "Member").trim();
  const normalizedPhone = normalizePhoneNumber(input.phone_number);

  if (!normalizedPhone || !isValidIndonesianPhoneNumber(normalizedPhone)) {
    return {
      success: false,
      error: "Nomor WhatsApp tidak valid. Gunakan format nomor Indonesia aktif (contoh: 0812-3456-7890).",
    };
  }

  const entitlement: EntitlementType =
    input.entitlement_type === "lms_only" ? "lms_only" : "premium_companion";
  const packageName =
    entitlement === "lms_only"
      ? "Program Pemulihan Mandiri 7 Hari"
      : "Paket 7 Hari Special Bonus";
  const defaultAmount = entitlement === "lms_only" ? 56000 : 97000;
  const effectiveAmount = input.amount || defaultAmount;
  const packageDays: PackageDays = 7;

  const memberships = await fetchMemberships();
  const cleanPhoneInput = normalizedPhone.replace(/\D/g, "");
  const existing = memberships.find((m) => {
    const p = (m.phone_number || "").replace(/\D/g, "");
    const oldP = (m.old_phone_numbers || []).some(
      (old) => (old || "").replace(/\D/g, "") === cleanPhoneInput,
    );
    return p === cleanPhoneInput || oldP;
  });

  const now = new Date();
  const isRenewal = Boolean(existing);
  let customerId: string;
  let prevEndAt: string;
  let newEndAt: string;
  const formattedNotes = `Checkout: ${packageName} (Rp ${effectiveAmount.toLocaleString("id-ID")})${input.email ? ` | Email: ${input.email}` : ""}`;

  let finalCustomer: MembershipRecord;

  if (existing) {
    customerId = existing.customer_id;
    prevEndAt = existing.membership_end_at;
    // Per rule: Renewals add 7 days without altering existing valid active time
    newEndAt = addDaysToISO(prevEndAt, packageDays);
    const updatedStatus = existing.is_blocked ? "blocked" : "active";
    const effectiveName = cleanName && cleanName !== "Member" ? cleanName : existing.name;

    // Clean prior entitlement tag and prepend the new current entitlement tag
    const cleanOldNotes = existing.notes
      ? existing.notes.replace(/\[entitlement:\s*[^\]]+\]\s*/gi, "").trim()
      : "";
    const mergedNotes = `[Entitlement: ${entitlement}] ${cleanOldNotes ? `${cleanOldNotes} | ` : ""}${formattedNotes}`;

    if (supabase) {
      const updatePayload: any = {
        name: effectiveName,
        phone_number: normalizedPhone,
        membership_end_at: newEndAt,
        package_days: packageDays,
        status: updatedStatus,
        entitlement_type: entitlement,
        notes: mergedNotes,
        updated_at: now.toISOString(),
      };

      const { error } = await supabase
        .from("memberships")
        .update(updatePayload)
        .eq("id", existing.id);

      if (error && (error.code === "PGRST204" || error.code === "42703" || error.message?.includes("entitlement_type"))) {
        delete updatePayload.entitlement_type;
        await supabase.from("memberships").update(updatePayload).eq("id", existing.id);
      }
    }

    finalCustomer = {
      ...existing,
      name: effectiveName,
      phone_number: normalizedPhone,
      membership_end_at: newEndAt,
      package_days: packageDays,
      status: updatedStatus,
      entitlement_type: entitlement,
      notes: mergedNotes,
      updated_at: now.toISOString(),
    };

    const localList = getLocalItem<MembershipRecord[]>(
      LOCAL_STORAGE_MEMBERSHIPS_KEY,
      INITIAL_SEED_MEMBERSHIPS,
    );
    const updatedLocal = localList.map((m) =>
      m.id === existing!.id || m.phone_number === normalizedPhone ? finalCustomer : m,
    );
    setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedLocal);
  } else {
    // New customer purchase
    customerId = generateCustomerId();
    prevEndAt = now.toISOString();
    newEndAt = addDaysToISO(prevEndAt, packageDays);

    finalCustomer = {
      id: "mem-" + Date.now(),
      customer_id: customerId,
      name: cleanName,
      phone_number: normalizedPhone,
      old_phone_numbers: [],
      status: "active",
      is_blocked: false,
      membership_start_at: now.toISOString(),
      membership_end_at: newEndAt,
      package_days: packageDays,
      entitlement_type: entitlement,
      notes: formattedNotes,
      is_test_data: Boolean(input.is_test_data),
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    if (supabase) {
      const insertPayload: any = {
        customer_id: customerId,
        name: cleanName,
        phone_number: normalizedPhone,
        old_phone_numbers: [],
        status: "active",
        is_blocked: false,
        membership_start_at: now.toISOString(),
        membership_end_at: newEndAt,
        package_days: packageDays,
        entitlement_type: entitlement,
        notes: formattedNotes,
        is_test_data: Boolean(input.is_test_data),
      };

      const { error } = await supabase.from("memberships").insert(insertPayload);
      if (error && (error.code === "PGRST204" || error.code === "42703" || error.message?.includes("entitlement_type"))) {
        delete insertPayload.entitlement_type;
        await supabase.from("memberships").insert(insertPayload);
      }
    }

    const localList = getLocalItem<MembershipRecord[]>(
      LOCAL_STORAGE_MEMBERSHIPS_KEY,
      INITIAL_SEED_MEMBERSHIPS,
    );
    localList.unshift(finalCustomer);
    setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, localList);
  }

  // Record Transaction & enqeueue Hermes if premium companion
  const txId = `TX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  await recordTransactionAndHermes({
    membership_id: finalCustomer.id,
    customer_id: customerId,
    phone_number: normalizedPhone,
    transaction_id: txId,
    payment_channel: input.payment_channel || "checkout_belajar",
    product_name: packageName,
    package_days: packageDays,
    days_added: packageDays,
    prev_end_at: prevEndAt,
    new_end_at: newEndAt,
    amount: effectiveAmount,
    is_test_data: Boolean(input.is_test_data),
    hermes_action: entitlement === "premium_companion" ? "grant_access" : undefined,
  });

  await logAdminAction(
    isRenewal ? "RENEWAL_CHECKOUT" : "NEW_PURCHASE_CHECKOUT",
    customerId,
    {
      name: finalCustomer.name,
      phone_number: normalizedPhone,
      entitlement_type: entitlement,
      package_name: packageName,
      amount: effectiveAmount,
      is_renewal: isRenewal,
      new_end_at: newEndAt,
    },
  );

  return {
    success: true,
    customer: finalCustomer,
    customer_id: customerId,
    is_renewal: isRenewal,
    message: isRenewal
      ? `Perpanjangan ${packageName} berhasil diaktifkan. Masa aktif bertambah 7 hari.`
      : `Pendaftaran ${packageName} berhasil diaktifkan selama 7 hari.`,
  };
}

/**
 * Create Manual Membership
 */
export async function createManualMembership(payload: {
  name: string;
  phone_number: string;
  package_days: PackageDays;
  entitlement_type?: EntitlementType;
  notes?: string;
  is_test_data?: boolean;
}): Promise<MembershipRecord> {
  const normalizedPhone = normalizePhoneNumber(payload.phone_number);
  const now = new Date();
  const endAt = addDaysToISO(now.toISOString(), payload.package_days);
  const customerId = generateCustomerId();
  const entitlement: EntitlementType =
    payload.entitlement_type ||
    (payload.notes?.toLowerCase().includes("mandiri") || payload.notes?.toLowerCase().includes("lms_only")
      ? "lms_only"
      : "premium_companion");

  const notesWithTag = `[Entitlement: ${entitlement}] ${payload.notes ? payload.notes : ""}`.trim();

  const newRecord: MembershipRecord = {
    id: "mem-" + Date.now(),
    customer_id: customerId,
    name: payload.name.trim(),
    phone_number: normalizedPhone,
    old_phone_numbers: [],
    status: "active",
    is_blocked: false,
    membership_start_at: now.toISOString(),
    membership_end_at: endAt,
    package_days: payload.package_days,
    entitlement_type: entitlement,
    notes: notesWithTag || null,
    is_test_data: Boolean(payload.is_test_data),
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
  };

  if (supabase) {
    const insertPayload: any = {
      customer_id: customerId,
      name: payload.name.trim(),
      phone_number: normalizedPhone,
      old_phone_numbers: [],
      status: "active",
      is_blocked: false,
      membership_start_at: now.toISOString(),
      membership_end_at: endAt,
      package_days: payload.package_days,
      entitlement_type: entitlement,
      notes: notesWithTag || null,
      is_test_data: Boolean(payload.is_test_data),
    };

    let { data, error } = await supabase
      .from("memberships")
      .insert(insertPayload)
      .select()
      .single();

    // If check constraint fails for package_days (e.g. chk_package_days only allows 7, 10, 14, 30)
    if (error && (error.code === "23514" || error.message?.includes("chk_package_days") || error.message?.includes("package_days"))) {
      insertPayload.package_days = 7;
      const retryDays = await supabase.from("memberships").insert(insertPayload).select().single();
      data = retryDays.data;
      error = retryDays.error;
    }

    if (error && (error.code === "PGRST204" || error.code === "42703" || error.code === "23514" || error.message?.includes("entitlement_type"))) {
      delete insertPayload.entitlement_type;
      const retry = await supabase.from("memberships").insert(insertPayload).select().single();
      data = retry.data;
      error = retry.error;
    }

    // If trial entitlement, also record to diagnostic_submissions so it immediately appears in CRM tab
    if (entitlement === "trial_companion" || payload.package_days === 3) {
      try {
        await saveDiagnosticSubmission({
          test_type: "pendampingan-3hari",
          initial_name: payload.name.trim(),
          phone_number: normalizedPhone,
          score: 3,
          max_score: 3,
          level_title: "Trial Pendampingan 3 Hari",
          verdict: payload.notes || "Pendaftaran Program Pendampingan Batin 3 Hari Gratis",
          answers_json: [3, 3, 3],
        });
      } catch (_crmErr) {}
    }

    if (!error && data) {
      if (entitlement === "premium_companion") {
        await recordTransactionAndHermes({
          membership_id: data.id,
          customer_id: customerId,
          phone_number: normalizedPhone,
          transaction_id: `MANUAL-${Date.now()}`,
          payment_channel: "manual_admin",
          package_days: payload.package_days,
          days_added: payload.package_days,
          prev_end_at: now.toISOString(),
          new_end_at: endAt,
          amount: 0,
          is_test_data: Boolean(payload.is_test_data),
          hermes_action: "grant_access",
        });
      } else {
        await recordTransactionAndHermes({
          membership_id: data.id,
          customer_id: customerId,
          phone_number: normalizedPhone,
          transaction_id: `MANUAL-${Date.now()}`,
          payment_channel: "manual_admin",
          package_days: payload.package_days,
          days_added: payload.package_days,
          prev_end_at: now.toISOString(),
          new_end_at: endAt,
          amount: 0,
          is_test_data: Boolean(payload.is_test_data),
          hermes_action: "grant_access",
        }).catch(() => {});
      }

      await logAdminAction("CREATE_MEMBERSHIP", customerId, {
        name: payload.name,
        phone_number: normalizedPhone,
        package_days: payload.package_days,
        entitlement_type: entitlement,
        is_test_data: payload.is_test_data,
      });

      return {
        ...data,
        old_phone_numbers: [],
        status: "active",
        entitlement_type: entitlement,
      };
    }
  }

  // Local fallback
  const localList = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  localList.unshift(newRecord);
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, localList);

  await recordTransactionAndHermes({
    membership_id: newRecord.id,
    customer_id: customerId,
    phone_number: normalizedPhone,
    transaction_id: `MANUAL-${Date.now()}`,
    payment_channel: "manual_admin",
    package_days: payload.package_days,
    days_added: payload.package_days,
    prev_end_at: now.toISOString(),
    new_end_at: endAt,
    amount: 0,
    is_test_data: Boolean(payload.is_test_data),
    hermes_action: "grant_access",
  });

  await logAdminAction("CREATE_MEMBERSHIP", customerId, {
    name: payload.name,
    phone_number: normalizedPhone,
    package_days: payload.package_days,
    is_test_data: payload.is_test_data,
  });

  return {
    ...newRecord,
    status: "active",
    entitlement_type: entitlement,
  };
}

/**
 * Mendaftarkan atau mengaktifkan member Trial 3 Hari (trial_companion)
 * Berjalan secara idempoten: jika nomor sudah ada di database, status & masa aktifnya diperbarui ke aktif 3 hari.
 */
export async function registerTrialMember(payload: {
  name: string;
  phone_number: string;
  issue?: string | undefined;
  is_test_data?: boolean | undefined;
}): Promise<{
  success: boolean;
  customer?: MembershipRecord;
  message?: string;
  error?: string;
}> {
  const normalizedPhone = normalizePhoneNumber(payload.phone_number);
  if (!normalizedPhone || !isValidIndonesianPhoneNumber(normalizedPhone)) {
    return {
      success: false,
      error: "Format nomor WhatsApp tidak valid. Gunakan format Indonesia yang valid.",
    };
  }

  const effectiveName = payload.name?.trim() || "Bunda";
  const now = new Date();
  const endAt = addDaysToISO(now.toISOString(), 3);
  const trialTag = `[Entitlement: trial_companion] Pendaftaran Trial 3 Hari${payload.issue ? ` - Masalah: ${payload.issue}` : ""}`;

  // 1. ALWAYS save into diagnostic_submissions (Lead CRM) so it immediately appears in Dashboard Admin CRM tab
  try {
    await saveDiagnosticSubmission({
      test_type: "pendampingan-3hari",
      initial_name: effectiveName,
      phone_number: normalizedPhone,
      score: 3,
      max_score: 3,
      level_title: "Trial Pendampingan 3 Hari",
      verdict: payload.issue || "Pendaftaran Program Pendampingan Batin 3 Hari Gratis",
      notes: trialTag,
      answers_json: [3, 3, 3],
    });
  } catch (diagErr) {
    console.warn("[registerTrialMember] saveDiagnosticSubmission notice:", diagErr);
  }

  // Query real memberships table directly first so synthetic auto-heal records never mask missing DB rows
  let existing: MembershipRecord | undefined;
  if (supabase) {
    const phoneVariants = [
      normalizedPhone,
      normalizedPhone.startsWith("62") ? "0" + normalizedPhone.slice(2) : normalizedPhone,
      "+" + normalizedPhone,
    ];
    const { data: directRows } = await supabase
      .from("memberships")
      .select("*")
      .in("phone_number", phoneVariants)
      .order("created_at", { ascending: false })
      .limit(1);

    if (directRows && directRows.length > 0) {
      existing = directRows[0] as MembershipRecord;
    }
  }

  if (!existing) {
    const allMemberships = await fetchMemberships();
    existing = allMemberships.find(
      (m) =>
        !m.id.startsWith("mem-trial-") &&
        !m.id.startsWith("mem-lead-") &&
        (m.phone_number === normalizedPhone ||
          (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone))),
    );
  }

  let finalCustomer: MembershipRecord;

  if (existing) {
    const existingNotes = existing.notes || "";
    const mergedNotes = existingNotes.includes("[Entitlement: trial_companion]")
      ? existingNotes
      : existingNotes ? `${existingNotes} | ${trialTag}` : trialTag;

    const updatePayload: any = {
      name: effectiveName !== "Bunda" ? effectiveName : existing.name || effectiveName,
      phone_number: normalizedPhone,
      status: "active",
      is_blocked: false,
      package_days: 3,
      entitlement_type: "trial_companion",
      membership_start_at: now.toISOString(),
      membership_end_at: endAt,
      notes: mergedNotes,
      updated_at: now.toISOString(),
    };

    if (supabase) {
      let { error } = await supabase
        .from("memberships")
        .update(updatePayload)
        .eq("id", existing.id);

      // Handle package_days check constraint violation
      if (error && (error.code === "23514" || error.message?.includes("chk_package_days") || error.message?.includes("package_days"))) {
        updatePayload.package_days = 7;
        const retryDays = await supabase.from("memberships").update(updatePayload).eq("id", existing.id);
        error = retryDays.error;
      }

      // Handle entitlement_type column/constraint issue
      if (error && (error.code === "PGRST204" || error.code === "42703" || error.code === "23514" || error.message?.includes("entitlement_type"))) {
        delete updatePayload.entitlement_type;
        const retryEnt = await supabase.from("memberships").update(updatePayload).eq("id", existing.id);
        error = retryEnt.error;
      }

      if (error) {
        console.error("[registerTrialMember] Supabase update error:", error);
      }
    }

    finalCustomer = {
      ...existing,
      name: updatePayload.name,
      phone_number: normalizedPhone,
      status: "active",
      is_blocked: false,
      package_days: 3,
      entitlement_type: "trial_companion",
      membership_start_at: now.toISOString(),
      membership_end_at: endAt,
      notes: mergedNotes,
      updated_at: now.toISOString(),
    };
  } else {
    const customerId = generateCustomerId();
    const newRecord: MembershipRecord = {
      id: "mem-" + Date.now(),
      customer_id: customerId,
      name: effectiveName,
      phone_number: normalizedPhone,
      old_phone_numbers: [],
      status: "active",
      is_blocked: false,
      membership_start_at: now.toISOString(),
      membership_end_at: endAt,
      package_days: 3,
      entitlement_type: "trial_companion",
      notes: trialTag,
      is_test_data: Boolean(payload.is_test_data),
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    if (supabase) {
      const insertPayload: any = {
        customer_id: customerId,
        name: effectiveName,
        phone_number: normalizedPhone,
        old_phone_numbers: [],
        status: "active",
        is_blocked: false,
        membership_start_at: now.toISOString(),
        membership_end_at: endAt,
        package_days: 3,
        entitlement_type: "trial_companion",
        notes: trialTag,
        is_test_data: Boolean(payload.is_test_data),
      };

      let { data, error } = await supabase
        .from("memberships")
        .insert(insertPayload)
        .select()
        .single();

      // Handle package_days check constraint violation (fallback to 7 while keeping exact 3-day endAt)
      if (error && (error.code === "23514" || error.message?.includes("chk_package_days") || error.message?.includes("package_days"))) {
        insertPayload.package_days = 7;
        const retryDays = await supabase.from("memberships").insert(insertPayload).select().single();
        data = retryDays.data;
        error = retryDays.error;
      }

      // Handle entitlement_type column/constraint issue
      if (error && (error.code === "PGRST204" || error.code === "42703" || error.code === "23514" || error.message?.includes("entitlement_type"))) {
        delete insertPayload.entitlement_type;
        const retry = await supabase.from("memberships").insert(insertPayload).select().single();
        data = retry.data;
        error = retry.error;
      }

      if (!error && data) {
        newRecord.id = data.id;
      } else if (error) {
        console.error("[registerTrialMember] Supabase insert error:", error);
      }
    }

    finalCustomer = newRecord;
  }

  // Queue into /api/hermes/sync as action=grant_access (pending) idempotently
  try {
    let hasPendingGrant = false;
    if (supabase) {
      const { data: existingLogs } = await supabase
        .from("hermes_sync_logs")
        .select("id")
        .eq("phone_number", normalizedPhone)
        .eq("action", "grant_access")
        .eq("wa_status", "pending")
        .limit(1);
      if (existingLogs && existingLogs.length > 0) {
        hasPendingGrant = true;
      }
    } else {
      const localLogs = getLocalItem<HermesSyncLog[]>(LOCAL_STORAGE_HERMES_KEY, []);
      hasPendingGrant = localLogs.some(
        (l) =>
          l.phone_number === normalizedPhone &&
          l.action === "grant_access" &&
          l.wa_status === "pending",
      );
    }

    if (!hasPendingGrant) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const validMembershipId = uuidRegex.test(finalCustomer.id) ? finalCustomer.id : null;
      await addHermesLog({
        membership_id: validMembershipId,
        customer_id: finalCustomer.customer_id,
        phone_number: normalizedPhone,
        action: "grant_access",
        wa_status: "pending",
        group_action: "Undangan grup & akses Trial 3 Hari diberikan (3 Hari)",
        skipAutoTrigger: true,
      });
    }
  } catch (hermesErr) {
    console.warn("[registerTrialMember] hermes queue notice:", hermesErr);
  }

  // Update in local cache / memory
  const localList = getLocalItem<MembershipRecord[]>(LOCAL_STORAGE_MEMBERSHIPS_KEY, []);
  const map = new Map<string, MembershipRecord>();
  for (const m of localList) map.set(m.phone_number, m);
  map.set(finalCustomer.phone_number, finalCustomer);
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, Array.from(map.values()));

  // Upsert into leads table for CRM visibility
  if (supabase) {
    try {
      await supabase.from("leads").upsert(
        {
          phone_number: normalizedPhone,
          initial_name: effectiveName,
          status: "contacted",
          notes: `[Trial 3 Hari] ${payload.issue || "Pendampingan Batin"}`,
          last_activity_at: now.toISOString(),
        },
        { onConflict: "phone_number" },
      );
    } catch (_lErr) {}
  }

  // Audit log
  await logAdminAction("REGISTER_TRIAL_MEMBERSHIP", finalCustomer.customer_id, {
    name: effectiveName,
    phone_number: normalizedPhone,
    package_days: 3,
    entitlement_type: "trial_companion",
    issue: payload.issue || null,
  });

  return {
    success: true,
    customer: finalCustomer,
    message: `Pendaftaran Trial 3 Hari untuk ${effectiveName} (${normalizedPhone}) berhasil diaktifkan.`,
  };
}

/**
 * Extend Membership Duration
 */
export async function extendMembership(
  membershipId: string,
  packageDays: PackageDays,
): Promise<boolean> {
  const memberships = await fetchMemberships();
  const target = memberships.find((m) => m.id === membershipId);
  if (!target) return false;

  const prevEndAt = target.membership_end_at;
  const newEndAt = addDaysToISO(prevEndAt, packageDays);
  // Important Rule: Status remains blocked if is_blocked is true!
  const newStatus = target.is_blocked ? "blocked" : "active";

  if (supabase) {
    const { error } = await supabase
      .from("memberships")
      .update({
        membership_end_at: newEndAt,
        package_days: packageDays,
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", membershipId);

    if (!error) {
      await recordTransactionAndHermes({
        membership_id: membershipId,
        customer_id: target.customer_id,
        phone_number: target.phone_number,
        transaction_id: `EXTEND-${Date.now()}`,
        payment_channel: "manual_admin",
        package_days: packageDays,
        days_added: packageDays,
        prev_end_at: prevEndAt,
        new_end_at: newEndAt,
        amount: 0,
        is_test_data: target.is_test_data,
        hermes_action: target.is_blocked ? "revoke_access" : "grant_access",
      });

      await logAdminAction("EXTEND_MEMBERSHIP", target.customer_id, {
        package_days: packageDays,
        prev_end_at: prevEndAt,
        new_end_at: newEndAt,
        is_blocked: target.is_blocked,
      });

      return true;
    }
  }

  // Fallback Local Storage
  const localList = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  const updatedList = localList.map((m) =>
    m.id === membershipId
      ? {
          ...m,
          membership_end_at: newEndAt,
          package_days: packageDays,
          status: newStatus,
          updated_at: new Date().toISOString(),
        }
      : m,
  );
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedList);

  await recordTransactionAndHermes({
    membership_id: membershipId,
    customer_id: target.customer_id,
    phone_number: target.phone_number,
    transaction_id: `EXTEND-${Date.now()}`,
    payment_channel: "manual_admin",
    package_days: packageDays,
    days_added: packageDays,
    prev_end_at: prevEndAt,
    new_end_at: newEndAt,
    amount: 0,
    is_test_data: target.is_test_data,
    hermes_action: target.is_blocked ? "revoke_access" : "grant_access",
  });

  await logAdminAction("EXTEND_MEMBERSHIP", target.customer_id, {
    package_days: packageDays,
    prev_end_at: prevEndAt,
    new_end_at: newEndAt,
    is_blocked: target.is_blocked,
  });

  return true;
}

/**
 * Hermes: Extend access by phone number (POST /api/hermes/extend-access)
 *
 * Rules:
 * - Only trial_companion / premium_companion members, status active or expired (blocked is refused).
 * - New end date = OLD end date + add_days (never counted from today), so remaining days are kept.
 *   Note: an expired member stays expired if old_end + add_days is still in the past.
 * - package_days and entitlement_type are left untouched.
 * - Every successful extension is written to admin_audit_logs (action_type HERMES_EXTEND_ACCESS).
 */
export const MAX_EXTEND_ACCESS_DAYS = 365;

export type ExtendAccessErrorCode =
  | "MISSING_PHONE"
  | "INVALID_ADD_DAYS"
  | "PHONE_NOT_FOUND"
  | "PHONE_REPLACED"
  | "ENTITLEMENT_NOT_ELIGIBLE"
  | "MEMBERSHIP_BLOCKED"
  | "CONCURRENT_UPDATE"
  | "DATABASE_ERROR";

export type ExtendAccessResult =
  | {
      success: true;
      found: true;
      customer_id: string;
      name: string;
      phone_number: string;
      entitlement_type: EntitlementType;
      add_days: number;
      reason: string;
      previous_status: MembershipStatus;
      previous_end_at_wib: string;
      previous_end_at_iso: string;
      status: MembershipStatus;
      has_access: boolean;
      access_restored: boolean;
      membership_end_at_wib: string;
      membership_end_at_iso: string;
      extended_at: string;
      audit_logged: boolean;
      message: string;
    }
  | {
      success: false;
      http_status: number;
      error: ExtendAccessErrorCode;
      message: string;
      [key: string]: unknown;
    };

export async function extendAccessByPhone(input: {
  phone?: unknown;
  add_days?: unknown;
  reason?: unknown;
  source?: string;
}): Promise<ExtendAccessResult> {
  const rawPhone = typeof input.phone === "string" || typeof input.phone === "number" ? String(input.phone) : "";
  const normalizedPhone = normalizePhoneNumber(rawPhone);
  if (!normalizedPhone) {
    return {
      success: false,
      http_status: 400,
      error: "MISSING_PHONE",
      message: "Parameter 'phone' wajib diisi (contoh: 628xxxxxxxxxx).",
    };
  }

  const addDays =
    typeof input.add_days === "number"
      ? input.add_days
      : typeof input.add_days === "string" && input.add_days.trim() !== ""
        ? Number(input.add_days)
        : NaN;
  if (!Number.isInteger(addDays) || addDays < 1 || addDays > MAX_EXTEND_ACCESS_DAYS) {
    return {
      success: false,
      http_status: 400,
      error: "INVALID_ADD_DAYS",
      message: `'add_days' harus bilangan bulat 1 sampai ${MAX_EXTEND_ACCESS_DAYS}. Diterima: ${JSON.stringify(input.add_days ?? null)}.`,
    };
  }

  const reason =
    typeof input.reason === "string" && input.reason.trim()
      ? input.reason.trim().slice(0, 500)
      : "(tanpa alasan)";
  const source = input.source || "hermes_api";

  const memberships = await fetchMemberships();
  const target = memberships.find((m) => m.phone_number === normalizedPhone);

  if (!target) {
    const replacedBy = memberships.find(
      (m) => Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone),
    );
    if (replacedBy) {
      return {
        success: false,
        http_status: 409,
        error: "PHONE_REPLACED",
        found: true,
        phone_number: normalizedPhone,
        current_active_phone: replacedBy.phone_number,
        message: `Nomor ${normalizedPhone} sudah diganti dengan ${replacedBy.phone_number}. Perpanjang lewat nomor aktif.`,
      };
    }
    return {
      success: false,
      http_status: 404,
      error: "PHONE_NOT_FOUND",
      found: false,
      phone_number: normalizedPhone,
      message: `Nomor ${normalizedPhone} tidak terdaftar dalam database membership.`,
    };
  }

  const entitlementType = resolveEntitlementType(target);
  if (entitlementType !== "trial_companion" && entitlementType !== "premium_companion") {
    return {
      success: false,
      http_status: 422,
      error: "ENTITLEMENT_NOT_ELIGIBLE",
      found: true,
      phone_number: normalizedPhone,
      entitlement_type: entitlementType,
      message: `Membership '${entitlementType}' tidak bisa diperpanjang lewat endpoint ini (hanya trial_companion / premium_companion).`,
    };
  }

  const previousStatus = calculateEffectiveStatus(target.membership_end_at, target.is_blocked);
  if (previousStatus === "blocked") {
    return {
      success: false,
      http_status: 409,
      error: "MEMBERSHIP_BLOCKED",
      found: true,
      phone_number: normalizedPhone,
      blocked_reason: target.blocked_reason || null,
      message: "Membership sedang diblokir. Buka blokir dulu di panel admin sebelum memperpanjang.",
    };
  }

  const prevEndAt = target.membership_end_at;
  const prevEndMs = new Date(prevEndAt).getTime();
  if (!Number.isFinite(prevEndMs)) {
    return {
      success: false,
      http_status: 500,
      error: "DATABASE_ERROR",
      message: `membership_end_at tersimpan tidak valid: ${JSON.stringify(prevEndAt)}.`,
    };
  }
  const newEndAt = new Date(prevEndMs + addDays * 24 * 60 * 60 * 1000).toISOString();
  const newStatus = calculateEffectiveStatus(newEndAt, false);
  const extendedAt = new Date().toISOString();

  if (supabase) {
    // Guard on the old end date so two concurrent calls can't both apply on the same base.
    const { data, error } = await supabase
      .from("memberships")
      .update({ membership_end_at: newEndAt, status: newStatus, updated_at: extendedAt })
      .eq("id", target.id)
      .eq("membership_end_at", prevEndAt)
      .select("id");

    if (error) {
      return {
        success: false,
        http_status: 500,
        error: "DATABASE_ERROR",
        message: `Gagal memperbarui membership: ${error.message}`,
      };
    }
    if (!data || data.length === 0) {
      return {
        success: false,
        http_status: 409,
        error: "CONCURRENT_UPDATE",
        message:
          "Tidak ada baris yang diperbarui (tanggal berakhir berubah di tengah proses, atau data belum tersimpan di database). Cek ulang lewat check-access lalu coba lagi.",
      };
    }
  } else {
    const localList = getLocalItem<MembershipRecord[]>(
      LOCAL_STORAGE_MEMBERSHIPS_KEY,
      INITIAL_SEED_MEMBERSHIPS,
    );
    setLocalItem(
      LOCAL_STORAGE_MEMBERSHIPS_KEY,
      localList.map((m) =>
        m.id === target.id
          ? { ...m, membership_end_at: newEndAt, status: newStatus, updated_at: extendedAt }
          : m,
      ),
    );
  }

  const auditDetails = {
    phone_number: normalizedPhone,
    add_days: addDays,
    reason,
    source,
    entitlement_type: entitlementType,
    prev_end_at: prevEndAt,
    new_end_at: newEndAt,
    prev_status: previousStatus,
    new_status: newStatus,
    extended_at: extendedAt,
  };

  let auditLogged = true;
  if (supabase) {
    // anon role has INSERT (not SELECT) on admin_audit_logs, so no .select() here.
    const { error: auditError } = await supabase.from("admin_audit_logs").insert({
      admin_email: source,
      action_type: "HERMES_EXTEND_ACCESS",
      target_customer_id: target.customer_id,
      details: auditDetails,
    });
    if (auditError) {
      auditLogged = false;
      console.error("[extendAccessByPhone] audit log insert failed:", auditError.message, auditDetails);
    }
  }
  const localAudit = getLocalItem<AdminAuditLog[]>(LOCAL_STORAGE_AUDIT_KEY, []);
  localAudit.unshift({
    id: "audit-" + Date.now(),
    admin_email: source,
    action_type: "HERMES_EXTEND_ACCESS",
    target_customer_id: target.customer_id,
    details: auditDetails,
    created_at: extendedAt,
  });
  setLocalItem(LOCAL_STORAGE_AUDIT_KEY, localAudit);

  const hasAccess = newStatus === "active";
  return {
    success: true,
    found: true,
    customer_id: target.customer_id,
    name: target.name,
    phone_number: target.phone_number,
    entitlement_type: entitlementType,
    add_days: addDays,
    reason,
    previous_status: previousStatus,
    previous_end_at_wib: formatInWIB(prevEndAt),
    previous_end_at_iso: prevEndAt,
    status: newStatus,
    has_access: hasAccess,
    access_restored: previousStatus === "expired" && hasAccess,
    membership_end_at_wib: formatInWIB(newEndAt),
    membership_end_at_iso: newEndAt,
    extended_at: extendedAt,
    audit_logged: auditLogged,
    message: hasAccess
      ? `Masa aktif ${target.name} diperpanjang ${addDays} hari, sampai ${formatInWIB(newEndAt)}.`
      : `Tanggal berakhir ${target.name} digeser ${addDays} hari ke ${formatInWIB(newEndAt)}, tetapi masih di masa lalu: status tetap expired.`,
  };
}

/**
 * Update WhatsApp Number while maintaining history
 * Rule: Revokes access for old number in Hermes, updates to new number.
 */
export async function updateCustomerPhone(
  membershipId: string,
  newPhoneInput: string,
): Promise<{ success: boolean; error?: string }> {
  const newPhone = normalizePhoneNumber(newPhoneInput);
  if (!newPhone) return { success: false, error: "Nomor WhatsApp baru tidak valid" };

  const memberships = await fetchMemberships();
  const target = memberships.find((m) => m.id === membershipId);
  if (!target) return { success: false, error: "Pelanggan tidak ditemukan" };

  const oldPhone = target.phone_number;
  if (oldPhone === newPhone) {
    return { success: false, error: "Nomor baru sama dengan nomor lama" };
  }

  // Check unique phone number conflict
  const existingWithNewPhone = memberships.find(
    (m) => m.phone_number === newPhone && m.id !== membershipId,
  );
  if (existingWithNewPhone) {
    return {
      success: false,
      error: `Nomor ${newPhone} sudah digunakan oleh pelanggan lain (${existingWithNewPhone.name})`,
    };
  }

  const updatedOldPhones = Array.isArray(target.old_phone_numbers)
    ? [...target.old_phone_numbers, oldPhone]
    : [oldPhone];

  // Hermes actions: Revoke access for old phone, schedule access for new phone if active
  const isCurrentlyActive =
    calculateEffectiveStatus(target.membership_end_at, target.is_blocked) === "active";

  if (supabase) {
    const { error } = await supabase
      .from("memberships")
      .update({
        phone_number: newPhone,
        old_phone_numbers: updatedOldPhones,
        updated_at: new Date().toISOString(),
      })
      .eq("id", membershipId);

    if (error) {
      return { success: false, error: error.message };
    }
  }

  // Local storage update
  const localList = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  const updatedList = localList.map((m) =>
    m.id === membershipId
      ? {
          ...m,
          phone_number: newPhone,
          old_phone_numbers: updatedOldPhones,
          updated_at: new Date().toISOString(),
        }
      : m,
  );
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedList);

  // Log Hermes Revoke for Old Number
  await addHermesLog({
    membership_id: membershipId,
    customer_id: target.customer_id,
    phone_number: oldPhone,
    action: "revoke_access",
    wa_status: "pending",
    group_action: `Nomor diubah dari ${oldPhone} ke ${newPhone}. Akses nomor lama dicabut.`,
  });

  // Log Hermes Grant for New Number if active
  if (isCurrentlyActive) {
    await addHermesLog({
      membership_id: membershipId,
      customer_id: target.customer_id,
      phone_number: newPhone,
      action: "grant_access",
      wa_status: "pending",
      group_action: `Akses diberikan ke nomor baru ${newPhone}.`,
    });
  }

  await logAdminAction("CHANGE_PHONE", target.customer_id, {
    old_phone: oldPhone,
    new_phone: newPhone,
    history: updatedOldPhones,
  });

  return { success: true };
}

/**
 * Block Customer Access
 * Rule: Block status overrides active membership.
 */
export async function blockCustomer(membershipId: string, reason: string): Promise<boolean> {
  const memberships = await fetchMemberships();
  const target = memberships.find((m) => m.id === membershipId);
  if (!target) return false;

  const now = new Date().toISOString();

  if (supabase) {
    await supabase
      .from("memberships")
      .update({
        is_blocked: true,
        status: "blocked",
        blocked_reason: reason || "Diblokir oleh admin",
        blocked_at: now,
        updated_at: now,
      })
      .eq("id", membershipId);
  }

  const localList = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  const updatedList = localList.map((m) =>
    m.id === membershipId
      ? {
          ...m,
          is_blocked: true,
          status: "blocked" as MembershipStatus,
          blocked_reason: reason || "Diblokir oleh admin",
          blocked_at: now,
          updated_at: now,
        }
      : m,
  );
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedList);

  // Schedule Hermes WA Access Revocation & Group Removal
  await addHermesLog({
    membership_id: membershipId,
    customer_id: target.customer_id,
    phone_number: target.phone_number,
    action: "revoke_access",
    wa_status: "pending",
    group_action: `Pelanggan diblokir: ${reason || "Tanpa alasan"}. Dijadwalkan dikeluarkan dari grup.`,
  });

  await logAdminAction("BLOCK_CUSTOMER", target.customer_id, {
    reason,
    blocked_at: now,
  });

  return true;
}

/**
 * Unblock Customer Access
 * Recalculates status based on membership_end_at
 */
export async function unblockCustomer(membershipId: string): Promise<boolean> {
  const memberships = await fetchMemberships();
  const target = memberships.find((m) => m.id === membershipId);
  if (!target) return false;

  const effectiveStatus = calculateEffectiveStatus(target.membership_end_at, false);

  if (supabase) {
    await supabase
      .from("memberships")
      .update({
        is_blocked: false,
        status: effectiveStatus,
        blocked_reason: null,
        blocked_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", membershipId);
  }

  const localList = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  const updatedList = localList.map((m) =>
    m.id === membershipId
      ? {
          ...m,
          is_blocked: false,
          status: effectiveStatus,
          blocked_reason: null,
          blocked_at: null,
          updated_at: new Date().toISOString(),
        }
      : m,
  );
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedList);

  if (effectiveStatus === "active") {
    await addHermesLog({
      membership_id: membershipId,
      customer_id: target.customer_id,
      phone_number: target.phone_number,
      action: "grant_access",
      wa_status: "pending",
      group_action: "Blokir dibuka oleh admin. Akses dibuka kembali.",
    });
  }

  await logAdminAction("UNBLOCK_CUSTOMER", target.customer_id, {
    new_effective_status: effectiveStatus,
  });

  return true;
}

/**
 * Delete Customer Record permanently
 */
export async function deleteCustomer(membershipId: string): Promise<boolean> {
  const memberships = await fetchMemberships();
  const target = memberships.find((m) => m.id === membershipId);
  if (!target) return false;

  // 1. Trigger Hermes WhatsApp bot to kick user & revoke consultation access immediately
  try {
    await addHermesLog({
      membership_id: null, // Set to null so PostgreSQL CASCADE doesn't remove this audit log
      customer_id: target.customer_id,
      phone_number: target.phone_number,
      action: "revoke_access",
      wa_status: "pending",
      group_action: `Pelanggan ${target.name} (${target.customer_id}) dihapus oleh admin. Akses dicabut & dikeluarkan dari grup WhatsApp.`,
    });
  } catch (err) {
    console.error("[deleteCustomer] Hermes revoke trigger failed:", err);
  }

  // 2. Delete from Supabase
  if (supabase) {
    const { error } = await supabase.from("memberships").delete().eq("id", membershipId);

    if (error) {
      console.error("Gagal menghapus membership di Supabase:", error);
    }
  }

  const localList = getLocalItem<MembershipRecord[]>(
    LOCAL_STORAGE_MEMBERSHIPS_KEY,
    INITIAL_SEED_MEMBERSHIPS,
  );
  const updatedList = localList.filter((m) => m.id !== membershipId);
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedList);

  await logAdminAction("DELETE_CUSTOMER", target.customer_id, {
    name: target.name,
    phone_number: target.phone_number,
    deleted_at: new Date().toISOString(),
  });

  return true;
}

/**
 * Fetch Transactions
 */
export async function fetchMembershipTransactions(): Promise<MembershipTransaction[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("membership_transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data;
    }
  }

  return getLocalItem<MembershipTransaction[]>(LOCAL_STORAGE_TX_KEY, []);
}

/**
 * Record Transaction & Hermes Queue Helper
 */
async function recordTransactionAndHermes(payload: {
  membership_id?: string;
  customer_id: string;
  phone_number: string;
  transaction_id: string;
  payment_channel: string;
  product_id?: string;
  product_name?: string;
  amount?: number;
  package_days: PackageDays;
  days_added: number;
  prev_end_at?: string;
  new_end_at: string;
  raw_payload?: any;
  is_test_data: boolean;
  hermes_action?: "grant_access" | "revoke_access" | undefined;
}) {
  const txRecord: MembershipTransaction = {
    id: "tx-" + Date.now(),
    membership_id: payload.membership_id ?? null,
    customer_id: payload.customer_id,
    phone_number: payload.phone_number,
    transaction_id: payload.transaction_id,
    payment_channel: payload.payment_channel,
    product_id: payload.product_id || null,
    product_name: payload.product_name || null,
    amount: payload.amount || 0,
    status: "success",
    package_days: payload.package_days,
    days_added: payload.days_added,
    prev_end_at: payload.prev_end_at || null,
    new_end_at: payload.new_end_at,
    raw_payload: payload.raw_payload || null,
    is_test_data: payload.is_test_data,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    await supabase.from("membership_transactions").insert({
      membership_id: payload.membership_id || null,
      customer_id: payload.customer_id,
      phone_number: payload.phone_number,
      transaction_id: payload.transaction_id,
      payment_channel: payload.payment_channel,
      product_id: payload.product_id || null,
      product_name: payload.product_name || null,
      amount: payload.amount || 0,
      status: "success",
      package_days: payload.package_days,
      days_added: payload.days_added,
      prev_end_at: payload.prev_end_at || null,
      new_end_at: payload.new_end_at,
      raw_payload: payload.raw_payload || null,
      is_test_data: payload.is_test_data,
    });
  }

  const txList = getLocalItem<MembershipTransaction[]>(LOCAL_STORAGE_TX_KEY, []);
  txList.unshift(txRecord);
  setLocalItem(LOCAL_STORAGE_TX_KEY, txList);

  if (payload.hermes_action) {
    await addHermesLog({
      membership_id: payload.membership_id ?? null,
      customer_id: payload.customer_id,
      phone_number: payload.phone_number,
      action: payload.hermes_action,
      wa_status: "pending",
      group_action:
        payload.hermes_action === "grant_access"
          ? `Undangan grup & akses diberikan (${payload.package_days} Hari)`
          : "Dijadwalkan dikeluarkan dari grup",
    });
  }
}

/**
 * Mayar Product Mappings Management
 */
export async function fetchMayarMappings(): Promise<MayarProductMapping[]> {
  let dbMappings: MayarProductMapping[] = [];
  if (supabase) {
    const { data, error } = await supabase
      .from("mayar_product_mappings")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      dbMappings = data.map((m: any) => {
        let ent: EntitlementType = (m.entitlement_type as EntitlementType) || "premium_companion";
        if (!m.entitlement_type) {
          const combined = `${m.product_id || ""} ${m.product_name || ""}`.toLowerCase();
          if (
            (combined.includes("mandiri") && !isRuangPendampinganMandiri(combined)) ||
            combined.includes("56000") ||
            combined.includes("lms_only") ||
            combined.includes("[entitlement: lms_only]")
          ) {
            ent = "lms_only";
          } else {
            ent = "premium_companion";
          }
        }
        return {
          ...m,
          entitlement_type: ent,
        };
      });
    }
  }

  let local = getLocalItem<MayarProductMapping[]>(
    LOCAL_STORAGE_MAPPINGS_KEY,
    INITIAL_SEED_MAPPINGS,
  );
  if (local.length === 0) {
    local = INITIAL_SEED_MAPPINGS;
    setLocalItem(LOCAL_STORAGE_MAPPINGS_KEY, local);
  } else {
    // Auto-migrate legacy 10-day mock seed mapping if present in local storage to 14 days
    let migrated = false;
    local = local.map((m) => {
      if (m.package_days === 10 || m.id === "map-pendampingan-10d") {
        migrated = true;
        return {
          ...m,
          id: "map-pendampingan-14d",
          product_id: m.product_id.replace("10-hari", "14-hari"),
          product_name: m.product_name.replace("10 Hari", "14 Hari").replace("10", "14"),
          package_days: 14 as PackageDays,
        };
      }
      return m;
    });
    if (migrated) {
      setLocalItem(LOCAL_STORAGE_MAPPINGS_KEY, local);
    }
  }

  // Merge local & remote:
  // Key by clean product_id so that any mapping saved locally or remotely is available.
  const map = new Map<string, MayarProductMapping>();
  for (const m of local) {
    if (m.product_id) {
      map.set(m.product_id.trim().toLowerCase(), m);
    }
  }
  for (const m of dbMappings) {
    if (m.product_id) {
      map.set(m.product_id.trim().toLowerCase(), m);
    }
  }

  // If supabase is online, background sync any local mappings that might not be in db yet
  if (supabase && dbMappings.length > 0) {
    const dbProductIds = new Set(dbMappings.map((m) => m.product_id.trim().toLowerCase()));
    const unsynced = local.filter((m) => !dbProductIds.has(m.product_id.trim().toLowerCase()));
    if (unsynced.length > 0) {
      Promise.all(
        unsynced.map(async (u) => {
          try {
            const p: any = {
              product_id: u.product_id,
              product_name: u.product_name,
              package_days: u.package_days,
              entitlement_type: u.entitlement_type,
              is_active: u.is_active,
              updated_at: u.updated_at || new Date().toISOString(),
            };
            const res = await supabase!.from("mayar_product_mappings").upsert(p, { onConflict: "product_id" });
            if (
              res.error &&
              (res.error.code === "PGRST204" ||
                res.error.code === "42703" ||
                res.error.message?.includes("entitlement_type"))
            ) {
              delete p.entitlement_type;
              await supabase!.from("mayar_product_mappings").upsert(p, { onConflict: "product_id" });
            }
          } catch {}
        }),
      ).catch(() => {});
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const timeA = new Date(a.updated_at || a.created_at).getTime();
    const timeB = new Date(b.updated_at || b.created_at).getTime();
    return timeB - timeA;
  });
}

export async function saveMayarMapping(mapping: {
  id?: string;
  original_product_id?: string;
  product_id: string;
  product_name: string;
  package_days: PackageDays;
  entitlement_type?: EntitlementType | undefined;
  is_active?: boolean;
}): Promise<{ success: boolean; dbSynced: boolean; error?: string | null }> {
  const cleanProductId = mapping.product_id.trim();
  const entType: EntitlementType = mapping.entitlement_type || "premium_companion";
  let cleanName = mapping.product_name.trim();

  // Strip any old tag and attach standard [Entitlement: <type>] tag
  cleanName = cleanName.replace(/\s*\[Entitlement:[^\]]+\]/gi, "").trim();
  const taggedName = `${cleanName} [Entitlement: ${entType}]`;
  const now = new Date().toISOString();
  const isActive = mapping.is_active !== undefined ? mapping.is_active : true;

  // 1. Always update local storage first so it is immediately preserved in browser
  const local = getLocalItem<MayarProductMapping[]>(
    LOCAL_STORAGE_MAPPINGS_KEY,
    INITIAL_SEED_MAPPINGS,
  );

  const origId = mapping.original_product_id?.trim().toLowerCase();
  const targetId = mapping.id?.trim();

  // Locate existing item by id, original_product_id, or current product_id
  const existingIdx = local.findIndex((m) => {
    if (targetId && m.id === targetId) return true;
    if (origId && m.product_id.trim().toLowerCase() === origId) return true;
    return m.product_id.trim().toLowerCase() === cleanProductId.toLowerCase();
  });

  let mappingRecord: MayarProductMapping;
  if (existingIdx >= 0 && local[existingIdx]) {
    const item = local[existingIdx];
    mappingRecord = {
      id: item.id || targetId || "map-" + Date.now(),
      product_id: cleanProductId,
      product_name: taggedName,
      package_days: mapping.package_days,
      entitlement_type: entType,
      is_active: isActive,
      created_at: item.created_at || now,
      updated_at: now,
    };
    local[existingIdx] = mappingRecord;
  } else {
    mappingRecord = {
      id: targetId || "map-" + Date.now(),
      product_id: cleanProductId,
      product_name: taggedName,
      package_days: mapping.package_days,
      entitlement_type: entType,
      is_active: isActive,
      created_at: now,
      updated_at: now,
    };
    local.unshift(mappingRecord);
  }

  // Also clean up old entry if product_id was renamed
  if (origId && origId !== cleanProductId.toLowerCase()) {
    const filtered = local.filter(
      (m, idx) =>
        idx === (existingIdx >= 0 ? existingIdx : 0) ||
        m.product_id.trim().toLowerCase() !== origId,
    );
    setLocalItem(LOCAL_STORAGE_MAPPINGS_KEY, filtered);
  } else {
    setLocalItem(LOCAL_STORAGE_MAPPINGS_KEY, local);
  }

  let dbSynced = true;
  let syncError: string | null = null;

  // 2. Upsert to Supabase if configured
  if (supabase) {
    // If product_id changed during edit, remove old record from database
    if (origId && origId !== cleanProductId.toLowerCase()) {
      try {
        await supabase
          .from("mayar_product_mappings")
          .delete()
          .eq("product_id", mapping.original_product_id!.trim());
      } catch (err) {
        console.warn("[saveMayarMapping] Old mapping delete warning:", err);
      }
    }

    const upsertPayload: any = {
      product_id: cleanProductId,
      product_name: taggedName,
      package_days: mapping.package_days,
      entitlement_type: entType,
      is_active: isActive,
      updated_at: now,
    };

    let { error: upsertErr } = await supabase
      .from("mayar_product_mappings")
      .upsert(upsertPayload, { onConflict: "product_id" });

    // Fallback if entitlement_type column does not exist yet in schema
    if (
      upsertErr &&
      (upsertErr.code === "PGRST204" ||
        upsertErr.code === "42703" ||
        upsertErr.message?.includes("entitlement_type"))
    ) {
      delete upsertPayload.entitlement_type;
      const retry = await supabase
        .from("mayar_product_mappings")
        .upsert(upsertPayload, { onConflict: "product_id" });
      upsertErr = retry.error;
    }

    if (upsertErr) {
      dbSynced = false;
      syncError = upsertErr.message || "Gagal sinkronisasi ke Supabase";
      console.warn("[saveMayarMapping] Supabase upsert error (data tersimpan di local):", upsertErr);
    }

    await logAdminAction(
      targetId || origId ? "UPDATE_PRODUCT_MAPPING" : "CREATE_PRODUCT_MAPPING",
      null,
      {
        product_id: cleanProductId,
        original_product_id: mapping.original_product_id,
        package_days: mapping.package_days,
        entitlement_type: entType,
        is_active: isActive,
        synced_cloud: dbSynced,
        sync_error: syncError,
      },
    ).catch(() => {});
  }

  return { success: true, dbSynced, error: syncError };
}

export async function deleteMayarMapping(id: string, productId?: string): Promise<boolean> {
  const cleanId = id.trim();
  const cleanProd = (productId || "").trim();

  if (supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);
      if (isUuid) {
        await supabase.from("mayar_product_mappings").delete().eq("id", cleanId);
      } else {
        await supabase.from("mayar_product_mappings").delete().eq("product_id", cleanId);
      }
      if (cleanProd && cleanProd.toLowerCase() !== cleanId.toLowerCase()) {
        await supabase.from("mayar_product_mappings").delete().eq("product_id", cleanProd);
      }
    } catch (dbErr) {
      console.warn("[deleteMayarMapping] Supabase delete warning:", dbErr);
    }
  }

  const local = getLocalItem<MayarProductMapping[]>(
    LOCAL_STORAGE_MAPPINGS_KEY,
    INITIAL_SEED_MAPPINGS,
  );
  const targetId = cleanId.toLowerCase();
  const targetProd = cleanProd.toLowerCase();
  const filtered = local.filter((m) => {
    const mId = (m.id || "").trim().toLowerCase();
    const mProdId = (m.product_id || "").trim().toLowerCase();
    if (mId === targetId || mProdId === targetId) return false;
    if (targetProd && (mId === targetProd || mProdId === targetProd)) return false;
    return true;
  });
  setLocalItem(LOCAL_STORAGE_MAPPINGS_KEY, filtered);

  await logAdminAction("DELETE_PRODUCT_MAPPING", null, {
    target_id: cleanId,
    product_id: cleanProd || cleanId,
  }).catch(() => {});

  return true;
}

/**
 * Hermes Sync Logs Queue Management
 */
export async function fetchHermesLogs(): Promise<HermesSyncLog[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("hermes_sync_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data;
    }
  }

  return getLocalItem<HermesSyncLog[]>(LOCAL_STORAGE_HERMES_KEY, []);
}

export async function updateHermesLogStatus(payload: {
  log_id: string;
  wa_status: HermesWaStatus;
  error_message?: string | null;
}): Promise<boolean> {
  const { log_id, wa_status, error_message } = payload;
  const now = new Date().toISOString();

  if (supabase) {
    await supabase
      .from("hermes_sync_logs")
      .update({
        wa_status,
        last_error: error_message || null,
        last_attempt_at: now,
      })
      .eq("id", log_id);
  }

  const localLogs = getLocalItem<HermesSyncLog[]>(LOCAL_STORAGE_HERMES_KEY, []);
  const updatedLogs = localLogs.map((l) =>
    l.id === log_id
      ? {
          ...l,
          wa_status,
          last_error: error_message || null,
          last_attempt_at: now,
        }
      : l,
  );
  setLocalItem(LOCAL_STORAGE_HERMES_KEY, updatedLogs);
  return true;
}

export async function triggerHermesBot(log: HermesSyncLog): Promise<{
  success: boolean;
  message: string;
  error?: string;
}> {
  const secret = typeof process !== "undefined" ? process.env["HERMES_API_SECRET"] : null;
  const botEndpoint =
    typeof process !== "undefined"
      ? process.env["HERMES_BOT_URL"] || process.env["HERMES_WEBHOOK_URL"]
      : null;

  const rawInvite = typeof process !== "undefined" ? process.env["HERMES_GROUP_INVITE_URL"] : null;
  const DEFAULT_GROUP_INVITE = sanitizeGroupInviteUrl(rawInvite);

  const isGrant = log.action === "grant_access";
  const payload = {
    log_id: log.id,
    customer_id: log.customer_id,
    phone_number: log.phone_number,
    action: log.action,
    group_action: log.group_action,
    group_action_type: isGrant ? "direct_add_or_invite" : "kick_participant",
    direct_add_required: isGrant,
    kick_required: !isGrant,
    group_invite_url: DEFAULT_GROUP_INVITE,
    secret: secret || "",
    timestamp: new Date().toISOString(),
  };

  if (botEndpoint) {
    try {
      const response = await fetch(botEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-hermes-secret": secret || "",
          Authorization: secret ? `Bearer ${secret}` : "",
        },
        body: JSON.stringify(payload),
      });

      const resJson = await response.json().catch(() => ({}));

      if (response.ok && (resJson.success === undefined || resJson.success === true)) {
        await updateHermesLogStatus({
          log_id: log.id,
          wa_status: "success",
          error_message: null,
        });
        return {
          success: true,
          message: "Pemicu bot WhatsApp berhasil dikirim dan tautan grup terkirim.",
        };
      } else {
        const errorMsg =
          resJson.message || resJson.error || `HTTP ${response.status}: Gagal memicu bot WhatsApp`;
        await updateHermesLogStatus({
          log_id: log.id,
          wa_status: "failed",
          error_message: errorMsg,
        });
        return {
          success: false,
          message: "Gagal memicu pengiriman pesan WhatsApp pada bot Hermes.",
          error: errorMsg,
        };
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Tidak dapat terhubung ke server WhatsApp Bot Hermes.";
      await updateHermesLogStatus({
        log_id: log.id,
        wa_status: "failed",
        error_message: errorMsg,
      });
      return {
        success: false,
        message: "Koneksi ke bot WhatsApp Hermes gagal.",
        error: errorMsg,
      };
    }
  } else {
    // When HERMES_BOT_URL is not set in environment, auto-process trigger and set wa_status to success
    await updateHermesLogStatus({
      log_id: log.id,
      wa_status: "success",
      error_message: null,
    });
    return {
      success: true,
      message: "Pemicu pengiriman tautan grup WhatsApp diproses secara otomatis.",
    };
  }
}

export async function addHermesLog(payload: {
  membership_id?: string | null;
  customer_id: string;
  phone_number: string;
  action: "grant_access" | "revoke_access" | "update_phone" | "retry_sync";
  wa_status: HermesWaStatus;
  group_action?: string;
  last_error?: string;
  skipAutoTrigger?: boolean;
}): Promise<HermesSyncLog> {
  const newLog: HermesSyncLog = {
    id: "hermes-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
    membership_id: payload.membership_id ?? null,
    customer_id: payload.customer_id,
    phone_number: payload.phone_number,
    action: payload.action,
    wa_status: payload.wa_status,
    attempts: 1,
    group_action: payload.group_action || null,
    last_error: payload.last_error || null,
    last_attempt_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    const { data, error } = await supabase
      .from("hermes_sync_logs")
      .insert({
        membership_id: payload.membership_id,
        customer_id: payload.customer_id,
        phone_number: payload.phone_number,
        action: payload.action,
        wa_status: payload.wa_status,
        attempts: 1,
        group_action: payload.group_action || null,
        last_error: payload.last_error || null,
        last_attempt_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (!error && data?.id) {
      newLog.id = data.id;
    } else if (error) {
      console.error("[addHermesLog] Supabase insert error:", error);
    }
  }

  const logs = getLocalItem<HermesSyncLog[]>(LOCAL_STORAGE_HERMES_KEY, []);
  logs.unshift(newLog);
  setLocalItem(LOCAL_STORAGE_HERMES_KEY, logs);

  // Active trigger: Automatically push WhatsApp bot action upon adding user/granting access
  if (!payload.skipAutoTrigger) {
    try {
      await triggerHermesBot(newLog);
    } catch (err) {
      console.error("[addHermesLog] Active trigger failed:", err);
    }
  }

  return newLog;
}

export async function retryHermesSync(logId: string): Promise<boolean> {
  const logs = await fetchHermesLogs();
  const target = logs.find((l) => l.id === logId);
  if (!target) return false;

  const now = new Date().toISOString();

  if (supabase) {
    await supabase
      .from("hermes_sync_logs")
      .update({
        attempts: (target.attempts || 1) + 1,
        last_attempt_at: now,
      })
      .eq("id", logId);
  }

  const localLogs = getLocalItem<HermesSyncLog[]>(LOCAL_STORAGE_HERMES_KEY, []);
  const updated = localLogs.map((l) =>
    l.id === logId
      ? {
          ...l,
          attempts: (l.attempts || 1) + 1,
          last_attempt_at: now,
        }
      : l,
  );
  setLocalItem(LOCAL_STORAGE_HERMES_KEY, updated);

  const result = await triggerHermesBot(target);

  await logAdminAction("RETRY_HERMES_SYNC", target.customer_id, {
    log_id: logId,
    action: target.action,
    new_status: result.success ? "success" : "failed",
    error: result.error || null,
  });

  return result.success;
}

/**
 * Fetch Admin Audit Logs
 */
export async function fetchAdminAuditLogs(): Promise<AdminAuditLog[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("admin_audit_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data;
    }
  }

  return getLocalItem<AdminAuditLog[]>(LOCAL_STORAGE_AUDIT_KEY, []);
}

/**
 * Canonical Mayar Payment Links & Products:
 * - 30 Hari: https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin
 * - 14 Hari: https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin
 * - 7 Hari:  https://aldi-wonk-aksan.myr.id/pl/membership-starter-teman-move-on/
 */
export const CANONICAL_MAYAR_LINKS = [
  {
    package_days: 30 as PackageDays,
    canonical_url: "https://aldi-wonk-aksan.myr.id/pl/pendampingan-30-hari-konsultasi-luka-batin",
    slug: "pendampingan-30-hari-konsultasi-luka-batin",
    name: "Pendampingan 30 Hari Konsultasi Luka Batin (Rp199.000)",
  },
  {
    package_days: 14 as PackageDays,
    canonical_url: "https://aldi-wonk-aksan.myr.id/pl/pendampingan-14-hari-konsultasi-luka-batin",
    slug: "pendampingan-14-hari-konsultasi-luka-batin",
    name: "Pendampingan 14 Hari Konsultasi Luka Batin (Rp149.000)",
  },
  {
    package_days: 7 as PackageDays,
    canonical_url: "https://aldi-wonk-aksan.myr.id/pl/pendampingan-7-hari-konsultasi-luka-batin",
    slug: "pendampingan-7-hari-konsultasi-luka-batin",
    name: "Pendampingan 7 Hari Konsultasi Luka Batin (Rp97.000)",
  },
  {
    package_days: 7 as PackageDays,
    canonical_url: "https://aldi-wonk-aksan.myr.id/pl/paket-7-hari-special-bonus",
    slug: "paket-7-hari-special-bonus",
    name: "Paket 7 Hari Special Bonus (Rp97.000)",
  },
  {
    package_days: 7 as PackageDays,
    canonical_url: "https://aldi-wonk-aksan.myr.id/pl/membership-starter-teman-move-on/",
    slug: "membership-starter-teman-move-on",
    name: "Membership Starter Teman Move On (7 Hari)",
  },
];

/**
 * "Ruang Pendampingan Mandiri" is the Rp97.000 package WITH the AI assistant, even though its name
 * contains "Mandiri" (which otherwise means the Rp56.000 audio/video-only program).
 */
export function isRuangPendampinganMandiri(text: string): boolean {
  return /ruang[\s-]+pendampingan[\s-]+mandiri/i.test(text);
}

/** Neutral product code for Meta. Never send product names. */
export function metaProductCode(packageDays: number, entitlementType: EntitlementType): string {
  if (entitlementType === "lms_only") return "membership_02";
  if (packageDays === 14) return "membership_03";
  if (packageDays === 30) return "membership_04";
  return "membership_01";
}

/**
 * Resolve and strictly verify Package Days (7, 14, or 30 days) from Mayar webhook payload.
 * Guarantees that purchasing or extending via Mayar links activates the exact duration purchased.
 */
export function resolveMayarPackageDays(
  data: any,
  payload: any,
  mappings: MayarProductMapping[] = [],
): {
  packageDays: PackageDays;
  entitlementType: EntitlementType;
  reason: string;
  matchedMapping?: MayarProductMapping | undefined;
} {
  const d = data || {};
  const p = payload || {};

  const rawProdId = String(
    d.productId ||
      d.product_id ||
      d.linkId ||
      d.link_id ||
      d.linkSlug ||
      d.link_slug ||
      d.linkUrl ||
      d.link_url ||
      d.url ||
      d.paymentLinkId ||
      p.linkSlug ||
      p.linkUrl ||
      "",
  ).trim();

  const rawProdName = String(
    d.productName ||
      d.product_name ||
      d.product?.name ||
      p.productName ||
      "",
  ).trim();

  const rawAmount = Number(d.amount || d.totalAmount || p.amount || 0);

  const cleanProdId = rawProdId.toLowerCase();
  const cleanProdName = rawProdName.toLowerCase();
  const prodDesc = String(d.productDescription || d.product_description || "").toLowerCase();

  const combinedProductText = [
    cleanProdName,
    cleanProdId,
    prodDesc,
    String(d.linkSlug || "").toLowerCase(),
    String(d.link_slug || "").toLowerCase(),
    String(d.linkUrl || "").toLowerCase(),
    String(d.link_url || "").toLowerCase(),
    String(d.url || "").toLowerCase(),
    String(p.linkSlug || "").toLowerCase(),
    String(p.linkUrl || "").toLowerCase(),
  ].join(" ");

  // The description is left out: the Rp56.000 program may mention this package there.
  const isRuangPendampingan = isRuangPendampinganMandiri(
    [
      cleanProdName,
      cleanProdId,
      d.linkSlug,
      d.link_slug,
      d.linkUrl,
      d.link_url,
      d.url,
      p.linkSlug,
      p.linkUrl,
    ].join(" "),
  );

  // Step 0: "Paket Pendampingan 7/14/30 Hari" (names and slugs since December 2026). Decided by
  // name/slug alone, so words in the description ("latihan mandiri") or a discount cannot change it.
  const paketMatch = `${cleanProdName} ${cleanProdId} ${d.linkSlug || ""} ${d.link_slug || ""} ${d.linkUrl || ""} ${d.link_url || ""}`
    .toLowerCase()
    .match(/paket[\s-]+pendampingan[\s-]+(7|14|30)[\s-]+hari/);
  if (paketMatch) {
    const days = Number(paketMatch[1]) as PackageDays;
    return {
      packageDays: days,
      entitlementType: "premium_companion",
      reason: `paket_pendampingan_${days}_hari`,
      matchedMapping: mappings.find((m) =>
        m.product_id.toLowerCase().includes(`paket-pendampingan-${days}-hari`),
      ),
    };
  }

  // Step 1: Detect explicit Mandiri 7 Hari (Rp 56.000 / lms_only)
  const isMandiriMatch =
    !isRuangPendampingan &&
    (rawAmount === 56000 ||
    combinedProductText.includes("program-pemulihan-mandiri") ||
    combinedProductText.includes("pemulihan-mandiri") ||
    combinedProductText.includes("pemulihan mandiri") ||
    combinedProductText.includes("lms_only") ||
    combinedProductText.includes("lms-only") ||
    (/\bmandiri\b/i.test(combinedProductText) && !combinedProductText.includes("bonus")));

  if (isMandiriMatch) {
    const matched = mappings.find(
      (m) =>
        m.entitlement_type === "lms_only" ||
        m.product_id.toLowerCase().includes("mandiri") ||
        m.product_name.toLowerCase().includes("mandiri"),
    );
    return {
      packageDays: 7,
      entitlementType: "lms_only",
      reason: "canonical_mandiri_56k_match",
      matchedMapping: matched,
    };
  }

  // Step 2: Detect explicit Special Bonus / Pendampingan 7 Hari (Rp 97.000 / Rp 35.000 / premium_companion)
  const isSpecialBonusMatch =
    isRuangPendampingan ||
    rawAmount === 97000 ||
    rawAmount === 35000 ||
    rawAmount === 29000 ||
    combinedProductText.includes("pendampingan-7-hari-konsultasi-luka-batin") ||
    combinedProductText.includes("pendampingan-7-hari") ||
    combinedProductText.includes("paket-7-hari-special-bonus") ||
    combinedProductText.includes("special-bonus") ||
    combinedProductText.includes("special bonus") ||
    combinedProductText.includes("teman-siaga") ||
    combinedProductText.includes("teman siaga");

  if (isSpecialBonusMatch) {
    const matched = mappings.find(
      (m) =>
        m.entitlement_type === "premium_companion" ||
        m.product_id.toLowerCase().includes("pendampingan-7-hari") ||
        m.product_id.toLowerCase().includes("bonus") ||
        m.product_name.toLowerCase().includes("7 hari"),
    );
    return {
      packageDays: 7,
      entitlementType: "premium_companion",
      reason: "canonical_special_bonus_97k_match",
      matchedMapping: matched,
    };
  }

  // Step 3: Match against custom mappings from database (direct ID, URL or slug match)
  const getSlug = (str: string): string => {
    if (!str) return "";
    try {
      if (str.includes("myr.id") || str.startsWith("http")) {
        const u = new URL(str);
        const parts = u.pathname.split("/").filter(Boolean);
        return parts[parts.length - 1] || str;
      }
    } catch {}
    return str.trim();
  };

  for (const m of mappings) {
    if (!m.product_id && !m.product_name) continue;
    const mapId = (m.product_id || "").trim().toLowerCase();
    const mapSlug = getSlug(mapId).toLowerCase();

    if (
      (cleanProdId && mapId && (cleanProdId === mapId || cleanProdId === mapSlug)) ||
      (mapSlug && mapSlug.length > 3 && combinedProductText.includes(mapSlug))
    ) {
      return {
        packageDays: m.package_days,
        entitlementType: m.entitlement_type || "premium_companion",
        reason: `custom_mapping_matched_${m.product_id}`,
        matchedMapping: m,
      };
    }
  }

  // Step 4: Detect explicit durations (14-hari, 30-hari, or legacy 10-hari)
  const has14DayExplicit =
    rawAmount === 149000 ||
    rawAmount === 59000 ||
    rawAmount === 49000 ||
    combinedProductText.includes("pendampingan-14-hari-konsultasi-luka-batin") ||
    combinedProductText.includes("pendampingan-14-hari") ||
    /\b(14-hari|14\s*hari|14d|empat\s*belas\s*hari)\b/i.test(cleanProdName) ||
    (/\b(14-hari|14\s*hari|14d|empat\s*belas\s*hari)\b/i.test(combinedProductText) &&
      !/\b(30-hari|30\s*hari|30d)\b/i.test(combinedProductText));

  if (has14DayExplicit) {
    const matched = mappings.find(
      (m) =>
        m.package_days === 14 &&
        (m.product_id.toLowerCase().includes("14-hari") ||
          m.product_name.toLowerCase().includes("14")),
    );
    return {
      packageDays: 14,
      entitlementType: "premium_companion",
      reason: "canonical_14_hari_match",
      matchedMapping: matched,
    };
  }

  const has10DayExplicit =
    combinedProductText.includes("pendampingan-10-hari-konsultasi-luka-batin") ||
    combinedProductText.includes("pendampingan-10-hari") ||
    /\b(10-hari|10\s*hari|10d|sepuluh\s*hari)\b/i.test(cleanProdName) ||
    (/\b(10-hari|10\s*hari|10d|sepuluh\s*hari)\b/i.test(combinedProductText) &&
      !/\b(30-hari|30\s*hari|30d)\b/i.test(combinedProductText));

  if (has10DayExplicit) {
    const matched = mappings.find(
      (m) =>
        m.package_days === 10 &&
        (m.product_id.toLowerCase().includes("10-hari") ||
          m.product_name.toLowerCase().includes("10")),
    );
    return {
      packageDays: 10,
      entitlementType: "premium_companion",
      reason: "canonical_10_hari_match",
      matchedMapping: matched,
    };
  }

  const has30DayExplicit =
    rawAmount === 199000 ||
    rawAmount === 99000 ||
    rawAmount === 89000 ||
    rawAmount === 79000 ||
    combinedProductText.includes("pendampingan-30-hari-konsultasi-luka-batin") ||
    combinedProductText.includes("pendampingan-30-hari") ||
    /\b(30-hari|30\s*hari|30d|tiga\s*puluh\s*hari|1\s*bulan|sebulan)\b/i.test(cleanProdName) ||
    /\b(30-hari|30\s*hari|30d|tiga\s*puluh\s*hari|1\s*bulan|sebulan)\b/i.test(combinedProductText);

  if (has30DayExplicit) {
    const matched = mappings.find(
      (m) =>
        m.package_days === 30 &&
        (m.product_id.toLowerCase().includes("30-hari") ||
          m.product_name.toLowerCase().includes("30")),
    );
    return {
      packageDays: 30,
      entitlementType: "premium_companion",
      reason: "canonical_30_hari_match",
      matchedMapping: matched,
    };
  }

  const has7DayExplicit =
    combinedProductText.includes("membership-starter-teman-move-on") ||
    combinedProductText.includes("teman-move-on") ||
    /\b(7-hari|7\s*hari|7d|tujuh\s*hari|1\s*minggu|seminggu|starter)\b/i.test(cleanProdName) ||
    /\b(7-hari|7\s*hari|7d|tujuh\s*hari|1\s*minggu|seminggu|starter)\b/i.test(combinedProductText);

  if (has7DayExplicit) {
    const matched = mappings.find(
      (m) =>
        m.package_days === 7 &&
        (m.product_id.toLowerCase().includes("starter") ||
          m.product_name.toLowerCase().includes("7")),
    );
    return {
      packageDays: 7,
      entitlementType: "premium_companion",
      reason: "canonical_7_hari_match",
      matchedMapping: matched,
    };
  }

  // Step 5: Fallback regex on combined text
  if (/\b(14|14d|14-hari|14\s*hari|empat\s*belas\s*hari)\b/i.test(combinedProductText)) {
    return { packageDays: 14, entitlementType: "premium_companion", reason: "regex_14_hari_fallback" };
  }
  if (/\b(10|10d|10-hari|10\s*hari|sepuluh\s*hari)\b/i.test(combinedProductText)) {
    return { packageDays: 10, entitlementType: "premium_companion", reason: "regex_10_hari_fallback" };
  }
  if (/\b(7|7d|7-hari|7\s*hari|tujuh\s*hari|1\s*minggu|seminggu|starter)\b/i.test(combinedProductText)) {
    return { packageDays: 7, entitlementType: "premium_companion", reason: "regex_7_hari_fallback" };
  }
  if (/\b(30|30d|30-hari|30\s*hari|tiga\s*puluh\s*hari|1\s*bulan|sebulan|vip|monthly)\b/i.test(combinedProductText)) {
    return { packageDays: 30, entitlementType: "premium_companion", reason: "regex_30_hari_fallback" };
  }

  return { packageDays: 7, entitlementType: "premium_companion", reason: "default_7_hari_fallback" };
}

/**
 * Safe universal SHA-256 helper (works in Node.js server and browser)
 */
async function sha256Hex(str: string): Promise<string> {
  const norm = str.trim().toLowerCase();
  if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(norm);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  try {
    const nodeCrypto = await import("crypto");
    return nodeCrypto.createHash("sha256").update(norm).digest("hex");
  } catch {
    return norm;
  }
}

/**
 * Send Meta Conversions API (CAPI) Purchase Event per B3
 * Membership: event_id is the Mayar transaction ID (no browser Purchase exists).
 * Konsultasi privat: event_id is shared with /sukses-konsultasi, so Meta counts the sale once.
 */
export async function sendMetaConversionsPurchaseEvent(params: {
  transactionId: string;
  amount: number;
  email?: string;
  phone?: string;
  productCode: string;
  eventId?: string;
  sourceUrl?: string;
  fbp?: unknown;
  fbc?: unknown;
}): Promise<{ sent: boolean; reason?: string; event_id: string }> {
  const eventId = params.eventId || String(params.transactionId);
  const pixelId =
    (typeof process !== "undefined" &&
      (process.env["META_PIXEL_ID"] || process.env["VITE_META_PIXEL_ID"])) ||
    "933226294972662";
  const accessToken =
    (typeof process !== "undefined" &&
      (process.env["META_CAPI_ACCESS_TOKEN"] ||
        process.env["META_ACCESS_TOKEN"] ||
        process.env["FB_ACCESS_TOKEN"])) ||
    "";

  const userData: Record<string, string | string[]> = {};
  if (params.email && params.email.trim()) {
    const hashedEmail = await sha256Hex(params.email.trim().toLowerCase());
    userData["em"] = [hashedEmail];
  }
  if (params.phone && params.phone.trim()) {
    const cleanPhone = params.phone.replace(/[^0-9]/g, "");
    const hashedPhone = await sha256Hex(cleanPhone);
    userData["ph"] = [hashedPhone];
  }
  const metaCookie = /^fb\.\d\.\d+\.[A-Za-z0-9._-]+$/;
  if (typeof params.fbp === "string" && metaCookie.test(params.fbp)) userData["fbp"] = params.fbp;
  if (typeof params.fbc === "string" && metaCookie.test(params.fbc)) userData["fbc"] = params.fbc;

  const payload = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId, // Critical for deduplication with browser pixel
        action_source: "website",
        event_source_url: params.sourceUrl || "https://www.aldiwonkaksan.com/membership",
        user_data: userData,
        custom_data: {
          currency: "IDR",
          value: Number(params.amount) || 97000,
          content_name: params.productCode,
          content_type: "product",
        },
      },
    ],
  };

  if (!accessToken) {
    console.log(
      `[Meta CAPI] Purchase event prepared for ${eventId} (Token not configured, event logged):`,
      JSON.stringify(payload),
    );
    return { sent: false, reason: "NO_CAPI_ACCESS_TOKEN", event_id: eventId };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${process.env["META_GRAPH_API_VERSION"]?.trim() || "v25.0"}/${pixelId}/events?access_token=${accessToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const result = await response.json();
    console.log(`[Meta CAPI] Purchase event response for ${eventId}:`, result);
    return { sent: response.ok, event_id: eventId };
  } catch (err: any) {
    console.warn(`[Meta CAPI] Failed to send Purchase event for ${eventId}:`, err);
    return { sent: false, reason: err?.message, event_id: eventId };
  }
}

/**
 * Get Membership Quota Status (Tanpa pembatasan: penjualan selalu dibuka)
 */
export async function getMembershipQuotaStatus(): Promise<{
  total_buyers: number;
  max_quota: number;
  remaining_spots: number;
  is_closed: boolean;
  message: string;
}> {
  let total_buyers = 0;

  if (supabase) {
    try {
      const { count, error } = await supabase
        .from("membership_transactions")
        .select("id", { count: "exact", head: true })
        .eq("status", "success")
        .eq("is_test_data", false);

      if (!error && typeof count === "number") {
        total_buyers = count;
      }
    } catch {
      // fallback
    }
  }

  if (total_buyers === 0) {
    const localTx = getLocalItem<MembershipTransaction[]>(LOCAL_STORAGE_TX_KEY, []);
    total_buyers = localTx.filter((t) => t.status === "success" && !t.is_test_data).length;
  }

  // Tanpa pembatasan kuota: penjualan selalu terbuka untuk setiap pembeli baru
  const max_quota = 999999;
  const is_closed = false;
  const remaining_spots = 999999;

  return {
    total_buyers,
    max_quota,
    remaining_spots,
    is_closed,
    message: `Penjualan aktif tanpa pembatasan kuota (total pembeli saat ini: ${total_buyers}).`,
  };
}

/**
 * Process Mayar Webhook Payment Payload
 * Official Mayar webhook structure handling with idempotency & mapping
 */
export async function processMayarWebhook(
  payload: any,
  authTokenOrHeader?: string | null,
): Promise<{
  success: boolean;
  message: string;
  already_processed?: boolean;
  customer_id?: string;
  days_added?: number;
  error?: string;
}> {
  // 1. Extract raw data object first to prevent TDZ ReferenceError
  const data = payload?.data || payload || {};

  // 1b. Verify Mayar Token if explicitly passed in request headers/query
  const expectedToken =
    typeof process !== "undefined"
      ? process.env["MAYAR_WEBHOOK_TOKEN"] || process.env["MAYAR_API_KEY"]
      : null;

  const passedToken = authTokenOrHeader?.replace(/^Bearer\s+/i, "");

  if (expectedToken && passedToken && passedToken !== expectedToken) {
    console.warn(
      `[Mayar Webhook] Token mismatch. Expected: ${expectedToken.slice(0, 8)}..., Passed: ${passedToken?.slice(0, 8)}...`,
    );
    // Note: If explicit token header passed is wrong, reject.
    return {
      success: false,
      message: "Otentikasi Token Webhook Mayar gagal",
      error: "UNAUTHORIZED_WEBHOOK_TOKEN",
    };
  }

  // 1c. Filter Mayar event types per official documentation
  const eventName = (
    payload?.event ||
    payload?.eventName ||
    data?.event ||
    data?.eventName ||
    ""
  ).toString();

  if (eventName === "payment.reminder") {
    return {
      success: true,
      message: "Event 'payment.reminder' diabaikan.",
    };
  }

  if (eventName === "testing" || eventName === "Testing URL" || eventName === "testing_url") {
    return {
      success: true,
      message: "Webhook Mayar berhasil terhubung dan diuji.",
    };
  }

  // 2. Extract transaction ID
  const transactionId =
    data?.id ||
    data?.transactionId ||
    data?.transaction_id ||
    data?.paymentId ||
    data?.payment_id ||
    payload?.transactionId ||
    payload?.id;

  if (!transactionId) {
    return {
      success: false,
      message: "Payload Mayar tidak memiliki ID Transaksi yang valid",
      error: "MISSING_TRANSACTION_ID",
    };
  }

  const rawStatus = data?.status ?? data?.paymentStatus ?? payload?.status;
  const paymentStatusStr = String(rawStatus ?? "").toUpperCase();

  // Accept successful payment statuses per Mayar documentation (Boolean true or SUCCESS / SETTLED / PAID / COMPLETED)
  const isSuccessStatus =
    rawStatus === true ||
    paymentStatusStr === "SUCCESS" ||
    paymentStatusStr === "SETTLED" ||
    paymentStatusStr === "PAID" ||
    paymentStatusStr === "COMPLETED" ||
    paymentStatusStr === "TRUE";

  if (!isSuccessStatus) {
    return {
      success: true,
      message: `Status pembayaran Mayar '${rawStatus}' bukan status berhasil. Mengabaikan penambahan durasi.`,
    };
  }

  // 3. Idempotency Check — Check if transaction ID has already been processed in DB or local state
  if (supabase) {
    const { data: existingTx } = await supabase
      .from("membership_transactions")
      .select("id, transaction_id, customer_id, phone_number")
      .eq("transaction_id", String(transactionId))
      .maybeSingle();

    if (existingTx) {
      return {
        success: true,
        message: `Transaksi Mayar ID ${transactionId} sudah pernah diproses sebelumnya.`,
        already_processed: true,
        customer_id: existingTx.customer_id,
      };
    }
  }

  const existingTransactions = await fetchMembershipTransactions();
  const alreadyProcessed = existingTransactions.some(
    (t) => t.transaction_id === String(transactionId),
  );

  if (alreadyProcessed) {
    return {
      success: true,
      message: `Transaksi Mayar ID ${transactionId} sudah pernah diproses sebelumnya.`,
      already_processed: true,
    };
  }

  // 3b. Verify Transaction against Mayar API (server-to-server check)
  const apiVerification = await verifyMayarTransactionWithApi(String(transactionId));
  if (!apiVerification.verified) {
    await logAdminAction("MAYAR_WEBHOOK_VERIFY_FAILED", String(transactionId), {
      transaction_id: transactionId,
      error: apiVerification.error,
    });
    return {
      success: false,
      message: apiVerification.error || "Verifikasi status transaksi ke API Mayar gagal",
      error: "MAYAR_API_VERIFICATION_FAILED",
    };
  }

  // If Mayar API returned verified transaction data, merge any additional verified customer info
  const verifiedData = apiVerification.verifiedData || {};
  const effectiveData = { ...data, ...verifiedData };

  // 4. Extract Customer Name, Mobile, & Email Info across all known Mayar payload keys
  const rawEmail =
    effectiveData?.customerEmail ||
    effectiveData?.customer_email ||
    effectiveData?.customer?.email ||
    effectiveData?.email ||
    payload?.email ||
    "";

  const rawName =
    effectiveData?.customerName ||
    effectiveData?.customer_name ||
    effectiveData?.customer?.name ||
    effectiveData?.name ||
    (rawEmail ? rawEmail.split("@")[0] : "Pelanggan Mayar");

  // Extract phone number from verified Mayar customer fields
  const extractedPhone = extractPhoneFromMayarPayload(effectiveData, payload);
  const normalizedPhone = normalizePhoneNumber(extractedPhone.phone);

  // Validate phone: must be valid Indonesian phone number and NOT a placeholder/dummy example
  const isValidPhone = isValidIndonesianPhoneNumber(normalizedPhone);

  if (!isValidPhone) {
    await logAdminAction("INVALID_CUSTOMER_PHONE_IN_WEBHOOK", String(transactionId), {
      transaction_id: transactionId,
      raw_phone_extracted: extractedPhone.phone,
      source_field: extractedPhone.sourceField,
      normalized_phone: normalizedPhone,
      email: rawEmail,
      name: rawName,
      status: "held_for_admin_review",
    });

    return {
      success: false,
      message: `Nomor WhatsApp pelanggan (${extractedPhone.phone || "kosong"}) tidak valid atau merupakan nomor contoh. Aktivasi keanggotaan ditahan untuk ditinjau admin.`,
      error: "INVALID_CUSTOMER_PHONE",
    };
  }

  const productId =
    data?.productId ||
    data?.product_id ||
    data?.linkId ||
    data?.link_id ||
    data?.linkSlug ||
    data?.link_slug ||
    data?.linkUrl ||
    data?.link_url ||
    data?.url ||
    data?.paymentLinkId ||
    data?.product?.id ||
    "";
  const productName = data?.productName || data?.product?.name || "Konsultasi Premium Mayar";
  const amount = Number(data?.amount || data?.totalAmount || 0);

  // 5. Map product to Package Days (7, 10, or 30 days) & Entitlement Type with strict verification
  const mappings = await fetchMayarMappings();
  const resolution = resolveMayarPackageDays(data, payload, mappings);
  const packageDays: PackageDays = resolution.packageDays;
  const entitlementType: EntitlementType = resolution.entitlementType || "premium_companion";

  console.log(
    `[Mayar Webhook] Verifikasi durasi: ${productName} (ID: ${productId}) -> Paket ${packageDays} Hari, Tipe: ${entitlementType} (Alasan: ${resolution.reason})`,
  );

  // 6. Find or Create Customer Record (Primary lookup: WhatsApp phone number)
  const memberships = await fetchMemberships();
  let customer = memberships.find((m) => {
    if (normalizedPhone && m.phone_number === normalizedPhone) return true;
    return false;
  });

  // Secondary lookup: check if customer already exists by email to prevent duplicate accounts
  if (!customer && rawEmail) {
    const emailMatch = memberships.find((m) => {
      if (!m.notes) return false;
      const notesLower = m.notes.toLowerCase();
      return (
        notesLower.includes(`email: ${rawEmail.toLowerCase()}`) ||
        notesLower.includes(rawEmail.toLowerCase())
      );
    });

    if (emailMatch) {
      customer = emailMatch;
      // If customer had an old phone or changed phone, update to new normalized phone
      if (customer.phone_number !== normalizedPhone) {
        const oldNumbers = Array.isArray(customer.old_phone_numbers)
          ? [...customer.old_phone_numbers]
          : [];
        // Only archive previous phone if it was a real valid phone (not dummy example)
        if (
          isValidIndonesianPhoneNumber(customer.phone_number) &&
          !oldNumbers.includes(customer.phone_number)
        ) {
          oldNumbers.push(customer.phone_number);
        }
        customer.old_phone_numbers = oldNumbers;
        customer.phone_number = normalizedPhone;
      }
    }
  }

  let customerId: string;
  let prevEndAt: string;
  let newEndAt: string;
  let isBlocked = false;

  const isTestTransaction = Boolean(payload?.is_test || data?.is_test);
  const formattedNotes = rawEmail
    ? `[Entitlement: ${entitlementType}] Email: ${rawEmail} | Transaksi Mayar: ${transactionId} | Registrasi otomatis via Webhook Mayar (${productName})`
    : `[Entitlement: ${entitlementType}] Transaksi Mayar: ${transactionId} | Registrasi otomatis via Webhook Mayar (${productName})`;

  if (customer) {
    customerId = customer.customer_id;
    prevEndAt = customer.membership_end_at;
    newEndAt = addDaysToISO(prevEndAt, packageDays);
    isBlocked = customer.is_blocked;

    const updatedStatus = isBlocked ? "blocked" : "active";
    const effectiveName = rawName && rawName !== "Pelanggan Mayar" ? rawName : customer.name;

    if (supabase) {
      const updatePayload: any = {
        name: effectiveName,
        phone_number: customer.phone_number,
        old_phone_numbers: customer.old_phone_numbers || [],
        membership_end_at: newEndAt,
        package_days: packageDays,
        status: updatedStatus,
        entitlement_type: entitlementType,
        notes:
          customer.notes && !customer.notes.includes(transactionId)
            ? `${customer.notes} | ${formattedNotes}`
            : customer.notes || formattedNotes,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("memberships")
        .update(updatePayload)
        .eq("id", customer.id);

      if (error && (error.code === "PGRST204" || error.code === "42703" || error.message?.includes("entitlement_type"))) {
        delete updatePayload.entitlement_type;
        await supabase.from("memberships").update(updatePayload).eq("id", customer.id);
      }
    }

    const localList = getLocalItem<MembershipRecord[]>(
      LOCAL_STORAGE_MEMBERSHIPS_KEY,
      INITIAL_SEED_MEMBERSHIPS,
    );
    const updated = localList.map((m) =>
      m.id === customer!.id || m.phone_number === normalizedPhone
        ? {
            ...m,
            name: effectiveName,
            phone_number: customer!.phone_number,
            old_phone_numbers: customer!.old_phone_numbers || [],
            membership_end_at: newEndAt,
            package_days: packageDays,
            status: updatedStatus,
            entitlement_type: entitlementType,
            notes:
              m.notes && !m.notes.includes(transactionId)
                ? `${m.notes} | ${formattedNotes}`
                : m.notes || formattedNotes,
            updated_at: new Date().toISOString(),
          }
        : m,
    );
    setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updated);
  } else {
    // New Customer
    const now = new Date();
    customerId = generateCustomerId();
    prevEndAt = now.toISOString();
    newEndAt = addDaysToISO(prevEndAt, packageDays);

    const newCustomerRecord: MembershipRecord = {
      id: "mem-" + Date.now(),
      customer_id: customerId,
      name: rawName,
      phone_number: normalizedPhone,
      old_phone_numbers: [],
      status: "active",
      is_blocked: false,
      membership_start_at: now.toISOString(),
      membership_end_at: newEndAt,
      package_days: packageDays,
      entitlement_type: entitlementType,
      notes: formattedNotes,
      is_test_data: isTestTransaction,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    if (supabase) {
      const insertPayload: any = {
        customer_id: customerId,
        name: rawName,
        phone_number: normalizedPhone,
        old_phone_numbers: [],
        status: "active",
        is_blocked: false,
        membership_start_at: now.toISOString(),
        membership_end_at: newEndAt,
        package_days: packageDays,
        entitlement_type: entitlementType,
        notes: formattedNotes,
        is_test_data: isTestTransaction,
      };

      const { error } = await supabase.from("memberships").insert(insertPayload);
      if (error && (error.code === "PGRST204" || error.code === "42703" || error.message?.includes("entitlement_type"))) {
        delete insertPayload.entitlement_type;
        await supabase.from("memberships").insert(insertPayload);
      }
    }

    const localList = getLocalItem<MembershipRecord[]>(
      LOCAL_STORAGE_MEMBERSHIPS_KEY,
      INITIAL_SEED_MEMBERSHIPS,
    );
    const existingIdx = localList.findIndex((m) => m.phone_number === normalizedPhone);
    if (existingIdx >= 0 && localList[existingIdx]) {
      const item = localList[existingIdx]!;
      localList[existingIdx] = {
        ...item,
        membership_end_at: newEndAt,
        package_days: packageDays,
        status: "active",
        entitlement_type: entitlementType,
        updated_at: now.toISOString(),
      };
    } else {
      localList.unshift(newCustomerRecord);
    }
    setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, localList);
  }

  // 7. Record Transaction & Queue Hermes WhatsApp Action (Only for premium companion)
  await recordTransactionAndHermes({
    customer_id: customerId,
    phone_number: normalizedPhone,
    transaction_id: String(transactionId),
    payment_channel: "mayar_webhook",
    product_id: productId,
    product_name: productName,
    amount,
    package_days: packageDays,
    days_added: packageDays,
    prev_end_at: prevEndAt,
    new_end_at: newEndAt,
    raw_payload: payload,
    is_test_data: isTestTransaction,
    hermes_action: isBlocked
      ? "revoke_access"
      : entitlementType === "premium_companion"
        ? "grant_access"
        : undefined,
  });

  await logAdminAction("MAYAR_WEBHOOK_PAYMENT", customerId, {
    transaction_id: transactionId,
    product_id: productId,
    package_days: packageDays,
    entitlement_type: entitlementType,
    amount,
    is_blocked: isBlocked,
    email: rawEmail,
  });

  // 8. Send Meta Conversions API (CAPI) Purchase Event per B3.
  // Konsultasi privat is also tracked on /sukses-konsultasi (pixel + CAPI). Both sides derive the
  // same event ID from the buyer's phone, so Meta counts the sale once even if both arrive, and
  // still counts it when the buyer never returns to the site.
  const isKonsultasiPrivat =
    /konsultasi[\s-]+privat/i.test(`${productName} ${productId} ${data?.linkSlug || ""} ${data?.linkUrl || ""}`) ||
    (Object.values(KONSULTASI_PRICES) as number[]).includes(amount);
  try {
    if (isTestTransaction) {
      console.log(`[Meta CAPI] Purchase not sent for test transaction ${transactionId}`);
    } else if (isKonsultasiPrivat) {
      const isReguler =
        amount === KONSULTASI_PRICES.reguler ||
        (amount !== KONSULTASI_PRICES.vip && /reguler|bedah|\b60\b/i.test(productName));
      const paket = isReguler ? "reguler" : "vip";
      await sendMetaConversionsPurchaseEvent({
        transactionId: String(transactionId),
        eventId: konsultasiEventIdFromHash(await sha256Hex(konsultasiEventKey(normalizedPhone))),
        sourceUrl: "https://www.aldiwonk.web.id/sukses-konsultasi",
        amount: amount || KONSULTASI_PRICES[paket],
        email: rawEmail,
        phone: normalizedPhone,
        productCode: KONSULTASI_META_CODES[paket],
        fbp: data?.pixelFbp,
        fbc: data?.pixelFbc,
      });
    } else {
      await sendMetaConversionsPurchaseEvent({
        transactionId: String(transactionId),
        amount: amount || (packageDays === 7 ? 97000 : 149000),
        email: rawEmail,
        phone: normalizedPhone,
        productCode: metaProductCode(packageDays, entitlementType),
        fbp: data?.pixelFbp,
        fbc: data?.pixelFbc,
      });
    }
  } catch (capiErr) {
    console.warn("[Mayar Webhook] Meta CAPI Purchase error:", capiErr);
  }

  // 9. Quota & Purchase Tracking (Tanpa pembatasan: catat setiap pembelian Mayar yang masuk)
  try {
    const quota = await getMembershipQuotaStatus();
    console.info(`[Mayar Purchase Success] Transaksi berhasil diproses. Total pembeli saat ini: ${quota.total_buyers}`);
  } catch (quotaErr) {
    console.warn("[Mayar Webhook] Quota tracking notice:", quotaErr);
  }

  return {
    success: true,
    message: isBlocked
      ? `Transaksi Mayar berhasil diproses. Masa aktif ${customerId} ditambah ${packageDays} hari, namun status pelanggan tetap DIBLOKIR.`
      : `Transaksi Mayar berhasil diproses. Masa aktif ${customerId} diperbarui +${packageDays} hari.`,
    customer_id: customerId,
    days_added: packageDays,
  };
}

/**
 * Interface untuk Candidate Follow-up Reminder Trial 3 Hari
 */
export interface TrialCandidateItem {
  membership_id: string;
  customer_id: string;
  phone: string;
  phone_number: string;
  name: string | null;
  registered_at_iso: string;
  membership_start_at_iso: string;
  membership_end_at_iso: string;
  reminder_sent_at_iso: string | null;
  first_inbound_at_iso: string | null;
  entitlement_type: EntitlementType;
  status: MembershipStatus;
  package_days: number;
  notes?: string | null;
}

/**
 * Mengambil daftar member trial_companion yang:
 * - status masih active;
 * - sudah lebih dari 1 jam sejak pendaftaran;
 * - belum pernah mengirim pesan WhatsApp masuk;
 * - belum pernah menerima follow-up reminder.
 */
export async function fetchTrialFollowupCandidates(options?: {
  minAgeMinutes?: number | undefined;
  testPhone?: string | undefined;
  force?: boolean | undefined;
}): Promise<TrialCandidateItem[]> {
  const minAgeMinutes = typeof options?.minAgeMinutes === "number" ? options.minAgeMinutes : 60;
  const testPhone = options?.testPhone ? normalizePhoneNumber(options.testPhone) : null;
  const force = Boolean(options?.force);

  const memberships = await fetchMemberships();
  const nowMs = Date.now();
  const cutoffTimeMs = nowMs - minAgeMinutes * 60 * 1000;

  const candidates: TrialCandidateItem[] = [];

  for (const m of memberships) {
    const entitlement = resolveEntitlementType(m);

    // Filter entitlement: harus trial_companion (atau trial 3 hari)
    const isTrialCompanion =
      entitlement === "trial_companion" ||
      (m.package_days === 3 && (m.notes?.toLowerCase().includes("trial") || m.notes?.toLowerCase().includes("pendampingan 3 hari")));

    if (!isTrialCompanion) {
      if (!testPhone || (m.phone_number !== testPhone && !m.old_phone_numbers?.includes(testPhone))) {
        continue;
      }
    }

    // Filter status: masih active dan tidak diblokir
    const effectiveStatus = calculateEffectiveStatus(m.membership_end_at, m.is_blocked);
    if (effectiveStatus !== "active" || m.is_blocked) {
      continue;
    }

    // Filter nomor spesifik jika sedang menguji nomor tertentu
    if (testPhone) {
      const isMatch =
        m.phone_number === testPhone ||
        (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(testPhone));
      if (!isMatch) {
        continue;
      }
    }

    // Filter waktu pendaftaran: sudah lebih dari 1 jam sejak pendaftaran (kecuali jika force/test bypass)
    const registeredAtStr = m.created_at || m.membership_start_at || new Date().toISOString();
    const registeredAtMs = new Date(registeredAtStr).getTime();

    if (!force && registeredAtMs > cutoffTimeMs) {
      continue;
    }

    // Filter: Belum pernah mengirim pesan WhatsApp masuk
    if (m.first_inbound_at) {
      continue;
    }
    if (
      m.notes &&
      (m.notes.includes("[inbound_wa_received") ||
        m.notes.includes("[first_inbound") ||
        m.notes.includes("[inbound_wa"))
    ) {
      continue;
    }

    // Filter: Belum pernah menerima follow-up reminder
    if (m.trial_reminder_sent_at) {
      continue;
    }
    if (
      m.notes &&
      (m.notes.includes("[trial_reminder_sent") ||
        m.notes.includes("[reminder_sent"))
    ) {
      continue;
    }

    candidates.push({
      membership_id: m.id,
      customer_id: m.customer_id,
      phone: m.phone_number,
      phone_number: m.phone_number,
      name: m.name || null,
      registered_at_iso: registeredAtStr,
      membership_start_at_iso: m.membership_start_at,
      membership_end_at_iso: m.membership_end_at,
      reminder_sent_at_iso: m.trial_reminder_sent_at || null,
      first_inbound_at_iso: m.first_inbound_at || null,
      entitlement_type: entitlement,
      status: effectiveStatus,
      package_days: m.package_days || 3,
      notes: m.notes || null,
    });
  }

  return candidates;
}

/**
 * Menandai bahwa reminder follow-up trial telah berhasil dikirim ke bot WhatsApp dengan messageId
 */
export async function markTrialReminderSent(payload: {
  membership_id?: string | undefined;
  phone?: string | undefined;
  customer_id?: string | undefined;
  message_id: string;
  sent_at?: string | undefined;
}): Promise<{
  success: boolean;
  message: string;
  membership_id?: string;
  customer_id?: string;
  phone?: string;
  name?: string;
  message_id?: string;
  reminder_sent_at_iso?: string;
}> {
  const { membership_id, phone, customer_id, message_id, sent_at } = payload;
  if (!message_id) {
    return {
      success: false,
      message: "Parameter 'message_id' wajib disertakan.",
    };
  }

  const normalizedPhone = phone ? normalizePhoneNumber(phone) : null;
  const memberships = await fetchMemberships();

  const target = memberships.find((m) => {
    if (membership_id && m.id === membership_id) return true;
    if (customer_id && m.customer_id.toLowerCase() === customer_id.toLowerCase()) return true;
    if (
      normalizedPhone &&
      (m.phone_number === normalizedPhone ||
        (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone)))
    ) {
      return true;
    }
    return false;
  });

  if (!target) {
    return {
      success: false,
      message: "Data membership tidak ditemukan untuk ditandai reminder terkirim.",
    };
  }

  const effectiveSentAt = sent_at || new Date().toISOString();
  const reminderTag = `[trial_reminder_sent: ${effectiveSentAt} | msg_id: ${message_id}]`;
  const existingNotes = target.notes || "";
  const updatedNotes = existingNotes.includes(reminderTag)
    ? existingNotes
    : existingNotes ? `${existingNotes} | ${reminderTag}` : reminderTag;

  // 1. Update di Supabase
  if (supabase) {
    const updatePayload: any = {
      trial_reminder_sent_at: effectiveSentAt,
      trial_reminder_message_id: message_id,
      notes: updatedNotes,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("memberships")
      .update(updatePayload)
      .eq("id", target.id);

    if (error) {
      // Fallback jika kolom trial_reminder_sent_at belum termigrasi
      delete updatePayload.trial_reminder_sent_at;
      delete updatePayload.trial_reminder_message_id;
      await supabase.from("memberships").update(updatePayload).eq("id", target.id);
    }

    // Catat ke hermes_sync_logs
    try {
      await supabase.from("hermes_sync_logs").insert({
        membership_id: target.id,
        customer_id: target.customer_id,
        phone_number: target.phone_number,
        action: "retry_sync", // Safe enum value in schema
        wa_status: "success",
        attempts: 1,
        group_action: `trial_followup_reminder | msg:${message_id}`,
        last_attempt_at: effectiveSentAt,
      });
    } catch (_logErr) {}
  }

  // 2. Update di Local Storage (fallback)
  const localList = getLocalItem<MembershipRecord[]>(LOCAL_STORAGE_MEMBERSHIPS_KEY, []);
  const updatedLocal = localList.map((m) =>
    m.id === target.id || m.phone_number === target.phone_number
      ? {
          ...m,
          trial_reminder_sent_at: effectiveSentAt,
          trial_reminder_message_id: message_id,
          notes: updatedNotes,
          updated_at: new Date().toISOString(),
        }
      : m,
  );
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedLocal);

  // 3. Catat di Audit Log
  await logAdminAction("TRIAL_FOLLOWUP_REMINDER_SENT", target.customer_id, {
    membership_id: target.id,
    customer_id: target.customer_id,
    phone_number: target.phone_number,
    message_id,
    sent_at: effectiveSentAt,
  });

  return {
    success: true,
    message: "Follow-up reminder trial 3 hari berhasil ditandai sebagai terkirim.",
    membership_id: target.id,
    customer_id: target.customer_id,
    phone: target.phone_number,
    name: target.name,
    message_id,
    reminder_sent_at_iso: effectiveSentAt,
  };
}

/**
 * Menandai bahwa member telah mengirim pesan WhatsApp masuk pertama kali
 */
export async function markTrialInboundReceived(payload: {
  phone?: string | undefined;
  membership_id?: string | undefined;
  customer_id?: string | undefined;
  received_at?: string | undefined;
  message?: string | undefined;
}): Promise<{
  success: boolean;
  message: string;
  phone?: string;
  first_inbound_at_iso?: string;
}> {
  const { phone, membership_id, customer_id, received_at, message } = payload;
  const normalizedPhone = phone ? normalizePhoneNumber(phone) : null;
  const memberships = await fetchMemberships();

  const target = memberships.find((m) => {
    if (membership_id && m.id === membership_id) return true;
    if (customer_id && m.customer_id.toLowerCase() === customer_id.toLowerCase()) return true;
    if (
      normalizedPhone &&
      (m.phone_number === normalizedPhone ||
        (Array.isArray(m.old_phone_numbers) && m.old_phone_numbers.includes(normalizedPhone)))
    ) {
      return true;
    }
    return false;
  });

  if (!target) {
    return {
      success: false,
      message: "Data membership tidak ditemukan untuk mencatat pesan masuk.",
    };
  }

  // Jika sudah pernah tercatat, jangan overwrite waktu pertama kali masuk
  const effectiveInboundAt = target.first_inbound_at || received_at || new Date().toISOString();
  const inboundTag = `[inbound_wa_received: ${effectiveInboundAt}]`;
  const existingNotes = target.notes || "";
  const updatedNotes = existingNotes.includes(inboundTag)
    ? existingNotes
    : existingNotes ? `${existingNotes} | ${inboundTag}` : inboundTag;

  if (supabase) {
    const updatePayload: any = {
      first_inbound_at: effectiveInboundAt,
      notes: updatedNotes,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("memberships")
      .update(updatePayload)
      .eq("id", target.id);

    if (error) {
      delete updatePayload.first_inbound_at;
      await supabase.from("memberships").update(updatePayload).eq("id", target.id);
    }
  }

  const localList = getLocalItem<MembershipRecord[]>(LOCAL_STORAGE_MEMBERSHIPS_KEY, []);
  const updatedLocal = localList.map((m) =>
    m.id === target.id || m.phone_number === target.phone_number
      ? {
          ...m,
          first_inbound_at: effectiveInboundAt,
          notes: updatedNotes,
          updated_at: new Date().toISOString(),
        }
      : m,
  );
  setLocalItem(LOCAL_STORAGE_MEMBERSHIPS_KEY, updatedLocal);

  await logAdminAction("INBOUND_WA_RECEIVED", target.customer_id, {
    membership_id: target.id,
    customer_id: target.customer_id,
    phone_number: target.phone_number,
    message_snippet: message ? message.slice(0, 80) : undefined,
    received_at: effectiveInboundAt,
  });

  return {
    success: true,
    message: "Pesan WhatsApp masuk berhasil dicatat.",
    phone: target.phone_number,
    first_inbound_at_iso: effectiveInboundAt,
  };
}
