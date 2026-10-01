import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/webhooks/mayar")({
  loader: async () => {
    return {
      status: "online",
      service: "Mayar Webhook Integration Endpoint",
      webhook_verification: "ready",
      message: "Webhook Mayar aktif dan siap menerima notifikasi pembayaran otomatis.",
    };
  },
});

