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

/**
 * Client answers and contacts are never kept in the browser. Older versions cached them here,
 * so remove what is left behind.
 */
export function clearLegacyClientData() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("aldiwonk_diagnostic_submissions_v1");
    localStorage.removeItem("aldiwonk_leads_v1");
  } catch (_e) {
    // storage unavailable
  }
}

// Keep the exact form import.meta.env.NAME: any other form makes Vite ship every VITE_* value
// (including secrets) to the browser.
const env: Record<string, string | undefined> = {
  VITE_WA_WEBHOOK_URL: import.meta.env.VITE_WA_WEBHOOK_URL,
};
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

  // Save to Supabase
  if (isSupabaseConfigured && supabase) {
    try {
      // A. Insert diagnostic submission
      // No .select(): visitors may add a row but not read the table.
      const { error } = await supabase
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
        ]);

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

      if (!error) return { success: true, submission: newSubmission };
      console.warn("Supabase insert warning:", error.message);
      return { success: false, error: error.message };
    } catch (err) {
      console.warn("Error inserting submission to Supabase:", err);
      return { success: false, error: String(err) };
    }
  }

  return { success: false, error: "Supabase is not configured" };
}

export async function fetchDiagnosticSubmissions(): Promise<DiagnosticSubmission[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("diagnostic_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      const list = (data as DiagnosticSubmission[]) || [];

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

      return list;
    } catch (err) {
      console.warn("Gagal mengambil data dari Supabase:", err);
      throw err;
    }
  }

  return [];
}

export async function updateSubmissionStatus(
  id: string,
  status: SubmissionStatus,
  notes?: string,
): Promise<boolean> {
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

  return false;
}
