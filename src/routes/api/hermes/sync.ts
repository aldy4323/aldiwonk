import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { fetchHermesLogs, isValidHermesSecret } from "@/lib/membership-service";

export const getHermesSyncLogsFn = createServerFn({ method: "GET" })
  .validator((data?: { secret?: string }) => data)
  .handler(async ({ data }) => {
    const passedSecret = data?.secret;

    if (!isValidHermesSecret(passedSecret)) {
      return {
        success: false,
        error: "UNAUTHORIZED_HERMES_SECRET",
        message: "Secret API Hermes server-ke-server tidak valid.",
      };
    }

    const allLogs = await fetchHermesLogs();
    const pendingActions = allLogs.filter((l) => l.wa_status === "pending");

    return {
      success: true,
      total_pending: pendingActions.length,
      pending_actions: pendingActions,
      timestamp: new Date().toISOString(),
    };
  });

export const Route = createFileRoute("/api/hermes/sync")({
  loader: async ({ location }) => {
    const searchParams = new URLSearchParams(location.search);
    const secret = searchParams.get("secret");
    return getHermesSyncLogsFn({ data: { secret: secret || "" } });
  },
});
