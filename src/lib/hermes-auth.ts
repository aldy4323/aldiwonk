import { isValidHermesSecret } from "./membership-service";

export interface HermesAuthResult {
  isValid: boolean;
  response?: Response;
}

const CORS_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization, x-hermes-api-key, x-hermes-secret, x-api-key",
};

/**
  * Centralized Authentication Helper for Hermes API Server-to-Server Endpoints.
  * Checks standard headers:
  * - x-hermes-api-key
  * - x-hermes-secret
  * - x-api-key
  * - Authorization: Bearer <secret>
  * Also supports query string ?secret= and request body secret as fallback.
  */
export function validateHermesAuth(
  request: Request,
  bodySecret?: string | null
): HermesAuthResult {
  const apiKeyHeader = request.headers.get("x-hermes-api-key");
  const secretHeader = request.headers.get("x-hermes-secret");
  const xApiKeyHeader = request.headers.get("x-api-key");
  const authHeader = request.headers.get("authorization");

  let bearerToken: string | null = null;
  if (authHeader) {
    const cleanAuth = authHeader.trim();
    if (/^bearer\s+/i.test(cleanAuth)) {
      bearerToken = cleanAuth.replace(/^bearer\s+/i, "").trim();
    } else {
      bearerToken = cleanAuth;
    }
  }

  let querySecret: string | null = null;
  try {
    const url = new URL(request.url);
    querySecret = url.searchParams.get("secret");
  } catch (_e) {
    // ignore URL parsing error
  }

  const passedSecret = (
    apiKeyHeader ||
    secretHeader ||
    xApiKeyHeader ||
    bearerToken ||
    querySecret ||
    bodySecret ||
    ""
  ).trim();

  const isValid = isValidHermesSecret(passedSecret);

  if (!isValid) {
    return {
      isValid: false,
      response: new Response(
        JSON.stringify({
          success: false,
          error: "UNAUTHORIZED_HERMES_SECRET",
          message: "Secret API Hermes server-ke-server tidak valid.",
        }),
        {
          status: 401,
          headers: CORS_HEADERS,
        }
      ),
    };
  }

  return { isValid: true };
}
