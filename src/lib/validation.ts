import { z } from "zod";

/**
 * Standardize Indonesian phone numbers to standard E.164 format without leading '+'
 * e.g., '087858087062' -> '6287858087062', '+62 878-5808-7062' -> '6287858087062'
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return "-";

  // Strip all non-digit characters
  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  } else if (digits.startsWith("8")) {
    digits = "62" + digits;
  }

  return digits || "-";
}

export const DEFAULT_MAIN_WHATSAPP_NUMBER = "6287858087062";
export const DEFAULT_COMPANION_WHATSAPP_NUMBER = "6285338351744";
export const DEFAULT_AI_WHATSAPP_NUMBER = "6287858087060";

const RETIRED_WHATSAPP_NUMBERS = new Set([
  "6283824381172",
  "6283844481172",
  "6285183041984",
]);

/**
 * Resolve Coach Aldi's primary WhatsApp number, migrating retired placeholder numbers.
 */
export function resolveMainWhatsappNumber(raw?: string | null): string {
  if (!raw) return DEFAULT_MAIN_WHATSAPP_NUMBER;
  const normalized = normalizePhoneNumber(raw);
  if (normalized === "-" || !normalized || RETIRED_WHATSAPP_NUMBERS.has(normalized)) {
    return DEFAULT_MAIN_WHATSAPP_NUMBER;
  }
  return normalized;
}

/**
 * Resolve specialized WhatsApp numbers (Pendampingan/Teman Siaga or AI Penggali Akar Luka Batin).
 */
export function resolveSubWhatsappNumber(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback;
  const normalized = normalizePhoneNumber(raw);
  if (normalized === "-" || !normalized || RETIRED_WHATSAPP_NUMBERS.has(normalized)) {
    return fallback;
  }
  return normalized;
}

/**
 * Zod Schema for Diagnostic Test Submissions
 */
export const DiagnosticSubmissionPayloadSchema = z.object({
  test_type: z.string().min(1, "tipe_test_wajib_diisi"),
  initial_name: z.string().default("-"),
  email: z.string().email("email_tidak_valid").optional().or(z.literal("")).or(z.literal("-")),
  phone_number: z.string().transform(normalizePhoneNumber),
  score: z.number().min(0, "skor_minimal_0"),
  max_score: z.number().gt(0, "max_skor_harus_lebih_dari_0"),
  level_title: z.string().min(1, "level_title_wajib_diisi"),
  verdict: z.string().optional().default(""),
  answers_json: z.array(z.number()).optional().default([]),
});

export type ValidatedDiagnosticSubmissionPayload = z.infer<
  typeof DiagnosticSubmissionPayloadSchema
>;

/**
 * Zod Schema for Landing Page Creation/Update
 */
export const LandingPagePayloadSchema = z.object({
  title: z.string().min(3, "Judul halaman minimal 3 karakter"),
  slug: z
    .string()
    .min(2, "Slug minimal 2 karakter")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-)"),
  prompt: z.string().optional(),
  html_content: z.string().min(10, "Konten HTML minimal 10 karakter"),
  meta_description: z.string().optional(),
  is_published: z.boolean().default(true),
});

export type ValidatedLandingPagePayload = z.infer<typeof LandingPagePayloadSchema>;

/**
 * Zod Schema for Site Marketing Settings
 */
export const SiteSettingsPayloadSchema = z.object({
  id: z.string().default("default"),
  whatsapp_number: z.string().transform(normalizePhoneNumber),
  wa_consult_template: z.string().optional(),
  wa_followup_template: z.string().optional(),
  email_provider: z.enum(["none", "mailchimp", "brevo", "custom"]).default("none"),
  email_api_key: z.string().optional(),
  email_list_id: z.string().optional(),
});

export type ValidatedSiteSettingsPayload = z.infer<typeof SiteSettingsPayloadSchema>;
