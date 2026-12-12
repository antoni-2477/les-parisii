import { z } from "zod";
import type { Lang } from "@/i18n/routes";

export const RATE_LIMITS = { contact: 5, waitlist: 5, checkout: 20, ai_draft: 30, order_summary: 30 } as const;
export type RateLimitAction = keyof typeof RATE_LIMITS;

export function rateLimitMessage(lang: Lang): string {
  return lang === "en"
    ? "Too many attempts from this connection. Please try again in an hour."
    : "Trop de tentatives depuis cette connexion. Réessaie dans une heure.";
}

export function temporaryFailureMessage(lang: Lang): string {
  return lang === "en" ? "Service temporarily unavailable. Please try again shortly." : "Service temporairement indisponible. Réessaie dans un instant.";
}

/** Vercel supplies x-real-ip; x-forwarded-for is the fallback for other proxies. */
export function requestIp(headers: Pick<Headers, "get">): string {
  const valid = (value: string | null): string | null => {
    const ip = value?.trim() ?? "";
    return z.string().ip().safeParse(ip).success ? ip : null;
  };
  const realIp = valid(headers.get("x-real-ip"));
  if (realIp) return realIp;
  for (const part of (headers.get("x-forwarded-for") ?? "").split(",")) {
    const ip = valid(part);
    if (ip) return ip;
  }
  return "unknown";
}

/** A keyed HMAC prevents both plaintext storage and offline IP dictionary lookups. */
export async function hashIpForRateLimit(ip: string, secret: string): Promise<string> {
  if (!secret) throw new Error("RATE_LIMIT_SECRET is not configured");
  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(ip.toLowerCase()));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Dedicated secret; falls back to the service role key (with a warning) until RATE_LIMIT_SECRET is set. */
export function rateLimitSecret(env: Record<string, string | undefined>, warn: (msg: string) => void = console.warn): string {
  const own = env["RATE_LIMIT_SECRET"];
  if (own) return own;
  warn("RATE_LIMIT_SECRET is missing; falling back to SUPABASE_SERVICE_ROLE_KEY for rate-limit hashing");
  return env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
}
