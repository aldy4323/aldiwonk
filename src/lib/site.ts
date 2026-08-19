const env = (import.meta.env || {}) as Record<string, string | undefined>;

export const WHATSAPP_NUMBER = env["VITE_WHATSAPP_NUMBER"] || "6281271191841"; 
export const ADMIN_PASSCODE = env["VITE_ADMIN_PASSCODE"] || "aldiwonk2026";

export function waLink(message: string, phone?: string) {
  const targetPhone = (phone && phone !== "-" ? phone.replace(/[^0-9]/g, "") : WHATSAPP_NUMBER) || WHATSAPP_NUMBER;
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}

export const WA_CONSULT = waLink(
  "Halo Kak Aldi, saya ingin menjadwalkan Konsultasi Privat 1-on-1 terkait pemulihan trauma perselingkuhan.\n\nInisial: \nUsia: \nKondisi singkat yang saya rasakan: \nWaktu yang saya inginkan: \n\nTerima kasih.",
);

