import { createFileRoute } from "@tanstack/react-router";
import { processMayarWebhook } from "@/lib/membership-service";

export const Route = createFileRoute("/api/webhooks/mayar")({
  loader: async ({ request }) => {
    const isConfigured = Boolean(
      typeof process !== "undefined" &&
        (process.env?.MAYAR_WEBHOOK_TOKEN || process.env?.MAYAR_API_KEY),
    );

    return {
      status: "online",
      service: "Mayar Webhook Integration Endpoint",
      webhook_verification: isConfigured ? "configured" : "token_not_set",
      message: isConfigured
        ? "Webhook Mayar siap menerima notifikasi pembayaran."
        : "Konfigurasi belum terhubung: Harap set MAYAR_WEBHOOK_TOKEN pada environment server.",
    };
  },
});
