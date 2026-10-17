import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { updateHermesLogStatus, isValidHermesSecret } from "@/lib/membership-service";

export const updateHermesLogStatusFn = createServerFn({ method: "POST" })
  .validator(
    (data: {
      log_id: string;
      wa_status: "pending" | "success" | "failed";
      error_message?: string;
      secret?: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const passedSecret = data?.secret;

    if (!isValidHermesSecret(passedSecret)) {
      return {
        success: false,
        error: "UNAUTHORIZED_HERMES_SECRET",
        message: "Secret API Hermes server-ke-server tidak valid.",
      };
    }

    const { log_id, wa_status, error_message } = data;
    if (!log_id || !wa_status) {
      return {
        success: false,
        error: "MISSING_PARAMETERS",
        message: "log_id dan wa_status wajib diberikan.",
      };
    }

    await updateHermesLogStatus({
      log_id,
      wa_status,
      error_message: error_message ?? null,
    });

    return {
      success: true,
      message: `Status log Hermes ID ${log_id} diperbarui menjadi '${wa_status}'.`,
    };
  });

export const Route = createFileRoute("/api/hermes/update-status")({
  loader: async ({ location }) => {
    const searchParams = new URLSearchParams(location.search);
    const log_id = searchParams.get("log_id") || "";
    const wa_status = (searchParams.get("wa_status") || "pending") as
      "pending" | "success" | "failed";
    const secret = searchParams.get("secret") || "";

    return updateHermesLogStatusFn({
      data: { log_id, wa_status, secret },
    });
  },
});
