import { eventHandler, getHeader, getQuery } from "h3";
import { fetchHermesLogs } from "@/lib/membership-service";

export default eventHandler(async (event) => {
  try {
    const authHeader = getHeader(event, "x-hermes-secret") || getHeader(event, "authorization");
    const passedSecret = authHeader?.replace(/^Bearer\s+/i, "");

    const expectedSecret =
      typeof process !== "undefined" ? process.env?.HERMES_API_SECRET : null;

    if (expectedSecret && passedSecret !== expectedSecret) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "UNAUTHORIZED_HERMES_SECRET",
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const query = getQuery(event);
    const secretFromQuery = (query.secret as string) || "";
    if (expectedSecret && secretFromQuery !== expectedSecret && passedSecret !== expectedSecret) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "UNAUTHORIZED_HERMES_SECRET",
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const allLogs = await fetchHermesLogs();
    const pendingActions = allLogs.filter((l) => l.wa_status === "pending");

    return {
      success: true,
      total_pending: pendingActions.length,
      pending_actions: pendingActions,
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    console.error("[Hermes Sync Exception]:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
