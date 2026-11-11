import { getMarketingConfig, type MarketingConfig } from "./content-store";
import {
  DEFAULT_AI_WHATSAPP_NUMBER,
  DEFAULT_COMPANION_WHATSAPP_NUMBER,
  DEFAULT_MAIN_WHATSAPP_NUMBER,
  resolveMainWhatsappNumber,
  resolveSubWhatsappNumber,
} from "./validation";

const env = (import.meta.env || {}) as Record<string, string | undefined>;

export const WHATSAPP_NUMBER = env["VITE_WHATSAPP_NUMBER"] || DEFAULT_MAIN_WHATSAPP_NUMBER;
export const COMPANION_WHATSAPP_NUMBER =
  env["VITE_COMPANION_WHATSAPP_NUMBER"] || DEFAULT_COMPANION_WHATSAPP_NUMBER;
export const AI_WHATSAPP_NUMBER =
  env["VITE_AI_WHATSAPP_NUMBER"] || DEFAULT_AI_WHATSAPP_NUMBER;
export const ADMIN_PASSCODE = env["VITE_ADMIN_PASSCODE"] || "aldiwonk2026";

export function formatPhoneForDisplay(phone: string): string {
  if (!phone) return "0878-5808-7062";
  const cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("62")) {
    const local = "0" + cleaned.slice(2);
    if (local.length >= 11) {
      return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
    }
    return local;
  }
  if (cleaned.startsWith("0") && cleaned.length >= 11) {
    return `${cleaned.slice(0, 4)}-${cleaned.slice(4, 8)}-${cleaned.slice(8)}`;
  }
  return phone;
}

export function cleanWhatsappNumber(phone: string): string {
  if (!phone) return "";
  let cleaned = phone.trim().replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (cleaned.startsWith("8")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

export function getActiveWhatsappNumber(customConfig?: MarketingConfig): string {
  try {
    const config = customConfig || getMarketingConfig();
    if (config?.whatsappNumber && config.whatsappNumber.trim()) {
      return resolveMainWhatsappNumber(config.whatsappNumber);
    }
  } catch (_e) {
    // fallback
  }
  return resolveMainWhatsappNumber(WHATSAPP_NUMBER);
}

export function getActiveCompanionWhatsappNumber(customConfig?: MarketingConfig): string {
  try {
    const config = customConfig || getMarketingConfig();
    if (config?.companionWhatsappNumber && config.companionWhatsappNumber.trim()) {
      return resolveSubWhatsappNumber(
        config.companionWhatsappNumber,
        DEFAULT_COMPANION_WHATSAPP_NUMBER,
      );
    }
  } catch (_e) {
    // fallback
  }
  return resolveSubWhatsappNumber(COMPANION_WHATSAPP_NUMBER, DEFAULT_COMPANION_WHATSAPP_NUMBER);
}

export function getActiveAiWhatsappNumber(customConfig?: MarketingConfig): string {
  try {
    const config = customConfig || getMarketingConfig();
    if (config?.aiWhatsappNumber && config.aiWhatsappNumber.trim()) {
      return resolveSubWhatsappNumber(config.aiWhatsappNumber, DEFAULT_AI_WHATSAPP_NUMBER);
    }
  } catch (_e) {
    // fallback
  }
  return resolveSubWhatsappNumber(AI_WHATSAPP_NUMBER, DEFAULT_AI_WHATSAPP_NUMBER);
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

