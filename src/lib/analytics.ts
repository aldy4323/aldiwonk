// Analytics & Tracking Pixel Helper for Meta Pixel & Google Analytics (GA4)

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    gtag?: (...args: any[]) => void;
  }
}

const env = (import.meta.env || {}) as Record<string, string | undefined>;

export const META_PIXEL_ID = env["VITE_META_PIXEL_ID"] || "";
export const GA4_MEASUREMENT_ID = env["VITE_GA4_MEASUREMENT_ID"] || "";

export interface LeadEventData {
  test_type: string;
  level_title: string;
  score: number;
  initial_name?: string;
}

export function trackLeadEvent(data: LeadEventData) {
  if (typeof window === "undefined") return;

  // 1. Track Meta Pixel Lead Event
  if (typeof window.fbq === "function") {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlTestCode = urlParams.get("test_event_code") || urlParams.get("testEventCode");
      if (urlTestCode) {
        window.fbq("option", "testEventCode", urlTestCode);
      }

      window.fbq("track", "Lead", {
        content_name: data.test_type,
        content_category: data.level_title,
        value: data.score,
        currency: "IDR",
      });
      console.log("[Analytics] Meta Pixel 'Lead' event tracked successfully.");
    } catch (err) {
      console.warn("[Analytics] Meta Pixel tracking error:", err);
    }
  }

  // 2. Track Google Analytics 4 (GA4) generate_lead Event
  if (typeof window.gtag === "function") {
    try {
      window.gtag("event", "generate_lead", {
        event_category: "Diagnostic Quiz",
        event_label: `${data.test_type} - ${data.level_title}`,
        value: data.score,
      });
      console.log("[Analytics] GA4 'generate_lead' event tracked successfully.");
    } catch (err) {
      console.warn("[Analytics] GA4 tracking error:", err);
    }
  }
}
