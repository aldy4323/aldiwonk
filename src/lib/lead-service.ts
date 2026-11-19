import { supabase, isSupabaseConfigured } from "./supabase";
import { normalizePhoneNumber, DiagnosticSubmissionPayloadSchema } from "./validation";

export type SubmissionStatus = "new" | "contacted" | "scheduled" | "completed" | "archived";

export type DiagnosticTestType =
  | "luka-batin"
  | "suami-pelakor"
  | "tulus-berubah"
  | "bertahan-vs-lepas"
  | "nikah-siri"
  | "dampak-anak"
  | "pernikahan"
  | (string & {});

export interface DiagnosticSubmission {
  id: string;
  test_type: DiagnosticTestType;
  initial_name: string;
  email?: string;
  phone_number: string;
  score: number;
  max_score: number;
  level_title: string;
  verdict: string;
  answers_json?: number[];
  status: SubmissionStatus;
  notes?: string;
  created_at: string;
}

export interface LeadRecord {
  id: string;
  phone_number: string;
  initial_name: string;
  email?: string;
  total_submissions: number;
  status: SubmissionStatus;
  notes?: string;
  last_activity_at: string;
  created_at: string;
}

const LOCAL_STORAGE_SUBMISSIONS_KEY = "aldiwonk_diagnostic_submissions_v1";
const LOCAL_STORAGE_LEADS_KEY = "aldiwonk_leads_v1";

function getLocalSubmissions(): DiagnosticSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_SUBMISSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_e) {
    return [];
  }
}

function saveLocalSubmissions(data: DiagnosticSubmission[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_SUBMISSIONS_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Gagal menyimpan ke localStorage:", err);
  }
}

const env = (import.meta.env || {}) as Record<string, string | undefined>;
const WA_WEBHOOK_URL = env["VITE_WA_WEBHOOK_URL"] || "";

async function triggerHighRiskWebhook(payload: {
  phone_number: string;
  initial_name: string;
  email?: string;
  test_type: string;
  level_title: string;
  score: number;
}) {
  if (!WA_WEBHOOK_URL) return;
  try {
    await fetch(WA_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "HIGH_RISK_LEAD_ALERT",
        timestamp: new Date().toISOString(),
        client: payload,
        message: `ALERT: Lead berisiko tinggi terdeteksi!\nNama: ${payload.initial_name}\nEmail: ${payload.email || "-"}\nNomor WA: ${payload.phone_number}\nTest: ${payload.test_type}\nHasil: ${payload.level_title} (Skor: ${payload.score})`,
      }),
    });
    console.log("[Webhook] High risk lead notification sent successfully.");
  } catch (err) {
    console.warn("[Webhook] Failed to send high risk webhook:", err);
  }
}

export async function saveDiagnosticSubmission(payload: {
  test_type: DiagnosticTestType;
  initial_name: string;
  email?: string;
  phone_number: string;
  score: number;
  max_score: number;
  level_title: string;
  verdict: string;
  answers_json?: number[];
}): Promise<{ success: boolean; submission?: DiagnosticSubmission; error?: string }> {
  // Validate and normalize input payload using Zod
  const validationResult = DiagnosticSubmissionPayloadSchema.safeParse(payload);
  const validatedData = validationResult.success
    ? validationResult.data
    : {
        ...payload,
        phone_number: normalizePhoneNumber(payload.phone_number),
      };

  const formattedPhone = validatedData.phone_number || "-";

  const newSubmission: DiagnosticSubmission = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    test_type: payload.test_type,
    initial_name: payload.initial_name || "-",
    email: payload.email || "-",
    phone_number: formattedPhone,
    score: payload.score,
    max_score: payload.max_score,
    level_title: payload.level_title,
    verdict: payload.verdict,
    answers_json: payload.answers_json || [],
    status: "new",
    created_at: new Date().toISOString(),
  };

  const isHighRisk =
    payload.level_title.toLowerCase().includes("sangat tinggi") ||
    payload.level_title.toLowerCase().includes("berat");

  if (isHighRisk) {
    triggerHighRiskWebhook({
      phone_number: payload.phone_number || "-",
      initial_name: payload.initial_name || "-",
      email: payload.email || "-",
      test_type: payload.test_type,
      level_title: payload.level_title,
      score: payload.score,
    });
  }

  // 1. Always save to local store as immediate local cache
  const currentLocal = getLocalSubmissions();
  const updatedLocal = [newSubmission, ...currentLocal];
  saveLocalSubmissions(updatedLocal);

  // 2. Try Supabase if configured
  if (isSupabaseConfigured && supabase) {
    try {
      // A. Insert diagnostic submission
      const { data, error } = await supabase
        .from("diagnostic_submissions")
        .insert([
          {
            id: newSubmission.id,
            test_type: payload.test_type,
            initial_name: payload.initial_name || "-",
            email: payload.email || "-",
            phone_number: payload.phone_number || "-",
            score: payload.score,
            max_score: payload.max_score,
            level_title: payload.level_title,
            verdict: payload.verdict,
            answers_json: payload.answers_json || [],
            status: "new",
          },
        ])
        .select()
        .single();

      // B. Master Leads Aggregation (Upsert to public.leads)
      if (payload.phone_number && payload.phone_number !== "-") {
        try {
          await supabase.from("leads").upsert(
            {
              phone_number: payload.phone_number,
              initial_name: payload.initial_name || "-",
              email: payload.email || "-",
              last_activity_at: new Date().toISOString(),
              status: "new",
            },
            { onConflict: "phone_number" },
          );
        } catch (upsertErr) {
          console.warn("Failed upsert to leads master table:", upsertErr);
        }
      }

      if (!error) {
        return { success: true, submission: (data as DiagnosticSubmission) || newSubmission };
      } else {
        console.warn("Supabase insert warning, local cache preserved:", error.message);
      }
    } catch (err) {
      console.warn("Error inserting submission to Supabase:", err);
    }
  }

  return { success: true, submission: newSubmission };
}

export async function fetchDiagnosticSubmissions(): Promise<DiagnosticSubmission[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("diagnostic_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      let list = !error && data ? (data as DiagnosticSubmission[]) : [];

      // Auto-heal check: if there are leads in public.leads table (e.g. trial opt-in) not yet in diagnostic_submissions
      try {
        const { data: trialLeads } = await supabase
          .from("leads")
          .select("*")
          .ilike("notes", "%trial%")
          .order("created_at", { ascending: false });

        if (trialLeads && trialLeads.length > 0) {
          const existingPhones = new Set(list.map((s) => (s.phone_number || "").replace(/\D/g, "")));
          for (const lead of trialLeads) {
            const cleanPhone = (lead.phone_number || "").replace(/\D/g, "");
            if (cleanPhone && !existingPhones.has(cleanPhone)) {
              const subItem: DiagnosticSubmission = {
                id: `lead-${lead.id || Date.now()}`,
                test_type: "pendampingan-3hari",
                initial_name: lead.initial_name && lead.initial_name !== "-" ? lead.initial_name : "Bunda",
                email: lead.email || "-",
                phone_number: lead.phone_number,
                score: 3,
                max_score: 3,
                level_title: "Trial Pendampingan 3 Hari",
                verdict: lead.notes || "Pendaftaran Program Pendampingan Batin 3 Hari Gratis",
                status: (lead.status as SubmissionStatus) || "new",
                notes: lead.notes,
                created_at: lead.created_at || lead.last_activity_at || new Date().toISOString(),
              };
              list.unshift(subItem);
              existingPhones.add(cleanPhone);
            }
          }
        }
      } catch (_leadsErr) {
        console.warn("Notice checking trial leads:", _leadsErr);
      }

      if (list.length > 0) {
        // Cache to local storage for offline resilience
        saveLocalSubmissions(list);
        return list;
      }
    } catch (err) {
      console.warn("Gagal mengambil data dari Supabase, memuat dari penyimpanan lokal:", err);
    }
  }

  return getLocalSubmissions();
}

export async function updateSubmissionStatus(
  id: string,
  status: SubmissionStatus,
  notes?: string,
): Promise<boolean> {
  // Always update local cache first
  const current = getLocalSubmissions();
  const item = current.find((i) => i.id === id);
  if (item) {
    item.status = status;
    if (notes !== undefined) {
      item.notes = notes;
    }
    saveLocalSubmissions(current);
  }

  // Update Supabase if available
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from("diagnostic_submissions")
        .update({ status, notes, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) {
        console.warn("Gagal update status di Supabase:", error.message);
      } else {
        return true;
      }
    } catch (err) {
      console.warn("Gagal update di Supabase:", err);
    }
  }

  return Boolean(item);
}
