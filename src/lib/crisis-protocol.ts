// Crisis protocol shared by the Hermes (WhatsApp AI assistant) endpoints.
// Matching is deliberately broad: a false alarm costs little, a missed message may not.

export const CRISIS_KEYWORDS = [
  "bunuh diri",
  "bundir",
  "menyakiti diri",
  "nyakitin diri",
  "melukai diri",
  "self harm",
  "mati aja",
  "mati saja",
  "ingin mati",
  "pengen mati",
  "pingin mati",
  "mau mati",
  "gak mau hidup",
  "ga mau hidup",
  "nggak mau hidup",
  "tidak mau hidup",
  "tidak ingin hidup",
  "akhiri hidup",
  "mengakhiri hidup",
  "krisis",
  "darurat",
  "dipukul",
  "dicekik",
  "ditendang",
  "kekerasan",
  "kdrt",
  "diancam",
  "mau dibunuh",
  "bunuh aku",
  "bunuh saya",
];

export const CRISIS_EMERGENCY_MESSAGE = `🚨 Bunda, keselamatan Bunda adalah yang paling utama.\n\nBila Bunda memiliki pikiran untuk menyakiti diri, merasa tidak aman di rumah, atau mengalami situasi darurat, segera hubungi layanan bantuan darurat berikut:\n\n📞 Hotline Kesehatan Jiwa: 119 ext 8 (Bisa langsung ditelepon dari HP)\n📞 Sahabat Perempuan dan Anak (SAPA): 129\n📞 Layanan Darurat Terdekat: 112\n\nBunda tidak sendirian. Tolong utamakan keselamatan diri Bunda sekarang dan hubungi bantuan di atas.`;

export function detectCrisis(message: unknown): boolean {
  const text = String(message ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ");
  return CRISIS_KEYWORDS.some((k) => text.includes(k));
}
