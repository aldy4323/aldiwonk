// Analytics & Tracking Pixel Helper for Meta Pixel & Google Analytics (GA4)

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    gtag?: (...args: any[]) => void;
    /** Pixel + CAPI with one shared event ID (meta-event-tracker.ts, inlined in __root.tsx). */
    __metaTrack?: (name: "InitiateCheckout" | "Lead", params?: Record<string, unknown>) => void;
  }
}

// Keep the exact form import.meta.env.NAME: any other form makes Vite ship every VITE_* value
// (including secrets) to the browser.
const env: Record<string, string | undefined> = {
  VITE_GA4_MEASUREMENT_ID: import.meta.env.VITE_GA4_MEASUREMENT_ID,
  VITE_META_PIXEL_ID: import.meta.env.VITE_META_PIXEL_ID,
};

export const META_PIXEL_ID = env["VITE_META_PIXEL_ID"] || "";
export const GA4_MEASUREMENT_ID = env["VITE_GA4_MEASUREMENT_ID"] || "";

export interface LeadEventData {
  test_type: string;
  level_title: string;
  score: number;
  initial_name?: string;
}

export function trackLeadEvent(_data?: LeadEventData) {
  if (typeof window === "undefined") return;

  // Domain restriction: Pixel active in production (any live domain except localhost)
  const isProductionDomain =
    !window.location.hostname.includes("localhost") &&
    !window.location.hostname.includes("127.0.0.1");
  if (!isProductionDomain) return;

  // 1. Track Meta Pixel Lead Event (Netral tanpa mengirim skor, level, atau data kesehatan mental)
  if (typeof window.fbq === "function") {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlTestCode = urlParams.get("test_event_code") || urlParams.get("testEventCode");
      if (urlTestCode) {
        window.fbq("option", "testEventCode", urlTestCode);
      }

      window.__metaTrack?.("Lead");
      console.log("[Analytics] Meta Pixel 'Lead' event tracked successfully (clean, no health data).");
    } catch (err) {
      console.warn("[Analytics] Meta Pixel tracking error:", err);
    }
  }

  // 2. Track Google Analytics 4 (GA4) generate_lead Event (Clean, no health data)
  if (typeof window.gtag === "function") {
    try {
      window.gtag("event", "generate_lead");
      console.log("[Analytics] GA4 'generate_lead' event tracked successfully.");
    } catch (err) {
      console.warn("[Analytics] GA4 tracking error:", err);
    }
  }
}
