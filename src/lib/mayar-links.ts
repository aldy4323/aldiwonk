// Mayar checkout links used on /membership-offer.
//
// To rename the products: create or rename them in Mayar first, then change the two slugs below to
// ruang-pendampingan-mandiri-7-hari and program-mandiri-7-hari. The webhook already recognises both
// the old and the new names (see resolveMayarPackageDays). Changing the slugs before the products
// exist in Mayar breaks checkout.

const MAYAR_BASE = "https://aldi-wonk-aksan.myr.id/pl/";

/** Ruang Pendampingan Mandiri 7 Hari, Rp 97.000 (with AI assistant). */
export const MAYAR_PENDAMPINGAN_7_HARI_URL = `${MAYAR_BASE}pendampingan-7-hari-konsultasi-luka-batin`;

/** Program Mandiri 7 Hari, Rp 56.000 (audio and video only). */
export const MAYAR_MANDIRI_7_HARI_URL = `${MAYAR_BASE}program-pemulihan-mandiri-7-hari`;
