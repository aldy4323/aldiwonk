import { eventHandler, getHeader, readBody, getQuery } from "h3";
import { processMayarWebhook } from "@/lib/membership-service";

export default eventHandler(async (event) => {
  try {
    if (event.method === "GET") {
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
    }

    const authHeader = getHeader(event, "x-mayar-token") || getHeader(event, "authorization");
    const query = getQuery(event);
    const queryToken = query?.token as string | undefined;

    const body = await readBody(event).catch(() => ({}));

    const result = await processMayarWebhook(body, authHeader || queryToken);

    if (!result.success) {
      return new Response(JSON.stringify(result), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return result;
  } catch (error: any) {
    console.error("[Mayar Webhook Exception]:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Terjadi kesalahan internal saat memproses webhook Mayar",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
});
