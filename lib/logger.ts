import { createAdminClient } from "@/lib/supabase/admin";

const isProd = process.env.NODE_ENV === "production";

/**
 * Central error logger.
 *  - dev: console.error (readable, immediate)
 *  - prod: best-effort insert into the `logs` table (never throws)
 * Stack traces / raw API errors are NEVER returned to the client —
 * use genericError() for the client-facing message.
 */
export async function logError(
  scope: string,
  message: string,
  context?: Record<string, unknown>,
  userId?: string,
) {
  if (!isProd) {
    console.error(`[${scope}] ${message}`, context ?? "");
    return;
  }
  try {
    const admin = createAdminClient();
    await admin.from("logs").insert({
      level: "error",
      scope,
      message,
      context: context ?? null,
      user_id: userId ?? null,
    });
  } catch (e) {
    // Logging must never crash a request.
    console.error(`[logger] failed to persist log for ${scope}:`, e);
  }
}

/** Generic client-safe error message. Never leak internals. */
export function genericError(message = "Something went wrong. Please try again.") {
  return { error: message };
}
