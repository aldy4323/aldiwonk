import { supabase, isSupabaseConfigured } from "./supabase";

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
  } catch {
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

export async function saveDiagnosticSubmission(payload: {
  test_type: DiagnosticTestType;
  initial_name: string;
  phone_number: string;
  score: number;
  max_score: number;
  level_title: string;
  verdict: string;
  answers_json?: number[];
}): Promise<{ success: boolean; submission?: DiagnosticSubmission; error?: string }> {
  const newSubmission: DiagnosticSubmission = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    test_type: payload.test_type,
    initial_name: payload.initial_name || "-",
    phone_number: payload.phone_number || "-",
    score: payload.score,
    max_score: payload.max_score,
    level_title: payload.level_title,
    verdict: payload.verdict,
    answers_json: payload.answers_json || [],
    status: "new",
    created_at: new Date().toISOString(),
  };

  // 1. Try Supabase if configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("diagnostic_submissions")
        .insert([
          {
            test_type: payload.test_type,
            initial_name: payload.initial_name || "-",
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

      if (error) {
        console.warn("Supabase insert error, falling back to local store:", error.message);
      } else if (data) {
        return { success: true, submission: data as DiagnosticSubmission };
      }
    } catch (err) {
      console.warn("Error inserting submission to Supabase:", err);
    }
  }

  // 2. Fallback to localStorage / local state
  const current = getLocalSubmissions();
  const updated = [newSubmission, ...current];
  saveLocalSubmissions(updated);

  return { success: true, submission: newSubmission };
}

export async function fetchDiagnosticSubmissions(): Promise<DiagnosticSubmission[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("diagnostic_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return data as DiagnosticSubmission[];
      }
    } catch (err) {
      console.warn("Gagal mengambil data dari Supabase:", err);
    }
  }

  return getLocalSubmissions();
}

export async function updateSubmissionStatus(
  id: string,
  status: SubmissionStatus,
  notes?: string
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from("diagnostic_submissions")
        .update({ status, notes, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (!error) return true;
    } catch (err) {
      console.warn("Gagal update di Supabase:", err);
    }
  }

  const current = getLocalSubmissions();
  const item = current.find((i) => i.id === id);
  if (item) {
    item.status = status;
    if (notes !== undefined) {
      item.notes = notes;
    }
    saveLocalSubmissions(current);
    return true;
  }

  return false;
}
