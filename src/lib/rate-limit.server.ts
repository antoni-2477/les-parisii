import { getRequest } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Lang } from "@/i18n/routes";
import { hashIpForRateLimit, RATE_LIMITS, rateLimitMessage, requestIp, temporaryFailureMessage, type RateLimitAction } from "./rate-limit";

/** Atomic counters in Postgres work across isolated Vercel serverless invocations. */
export async function assertWithinRateLimit(action: RateLimitAction, lang: Lang): Promise<void> {
  const request = getRequest();
  const ip = requestIp(request?.headers ?? new Headers());
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
  const ipHash = await hashIpForRateLimit(ip, secret);
  const { data, error } = await supabaseAdmin.rpc("consume_rate_limit", {
    _action: action,
    _ip_hash: ipHash,
    _limit: RATE_LIMITS[action],
  });
  if (error) {
    console.error("Rate limit check failed", action, error);
    throw new Error(temporaryFailureMessage(lang));
  }
  if (data !== true) throw new Error(rateLimitMessage(lang));
}
