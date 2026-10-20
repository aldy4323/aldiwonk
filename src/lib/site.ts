import { getMarketingConfig, type MarketingConfig } from "./content-store";

const env = (import.meta.env || {}) as Record<string, string | undefined>;

export const WHATSAPP_NUMBER = env["VITE_WHATSAPP_NUMBER"] || "";
export const ADMIN_PASSCODE = env["VITE_ADMIN_PASSCODE"] || "aldiwonk2026";

export function cleanWhatsappNumber(phone: string): string {
  if (!phone) return "";
  let cleaned = phone.trim().replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  }
  return cleaned;
}

export function getActiveWhatsappNumber(customConfig?: MarketingConfig): string {
  try {
    const config = customConfig || getMarketingConfig();
    if (config?.whatsappNumber && config.whatsappNumber.trim()) {
      return cleanWhatsappNumber(config.whatsappNumber);
    }
  } catch (_e) {
    // fallback
  }
  return cleanWhatsappNumber(WHATSAPP_NUMBER);
}

export function getActiveWaConsultTemplate(customConfig?: MarketingConfig): string {
  try {
    const config = customConfig || getMarketingConfig();
    if (config?.waConsultTemplate && config.waConsultTemplate.trim()) {
      return config.waConsultTemplate;
    }
  } catch (_e) {
    // fallback
  }
  return "Halo Coach Aldi Wonk, saya ingin menjadwalkan Konsultasi Privat 1-on-1 terkait pemulihan trauma perselingkuhan.\n\nInisial: \nUsia: \nKondisi singkat yang saya rasakan: \nWaktu yang saya inginkan: \n\nTerima kasih.";
}

export function waLink(message: string, phone?: string, customConfig?: MarketingConfig) {
  const targetPhone =
    (phone && phone !== "-" ? cleanWhatsappNumber(phone) : getActiveWhatsappNumber(customConfig)) ||
    getActiveWhatsappNumber(customConfig);
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}

export function getWaConsultLink(customMessage?: string, customConfig?: MarketingConfig): string {
  return waLink(customMessage || getActiveWaConsultTemplate(customConfig), undefined, customConfig);
}

export const WA_CONSULT = getWaConsultLink();

export const DEFAULT_GROUP_INVITE_URL = "https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo";

export function getActiveGroupInviteUrl(customConfig?: MarketingConfig): string {
  try {
    const config = customConfig || getMarketingConfig();
    if (config?.waGroupInviteUrl && config.waGroupInviteUrl.trim()) {
      return config.waGroupInviteUrl.trim();
    }
  } catch (_e) {
    // fallback
  }
  return DEFAULT_GROUP_INVITE_URL;
}

