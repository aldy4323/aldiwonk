export const WHATSAPP_NUMBER = "6281234567890"; // ganti dengan nomor WhatsApp resmi

export function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const WA_CONSULT = waLink(
  "Halo Kak Aldi, saya ingin menjadwalkan Konsultasi Privat 1-on-1 terkait pemulihan trauma perselingkuhan.\n\nInisial: \nUsia: \nKondisi singkat yang saya rasakan: \nWaktu yang saya inginkan: \n\nTerima kasih.",
);
