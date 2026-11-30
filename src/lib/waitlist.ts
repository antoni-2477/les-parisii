import { z } from "zod";

export const waitlistEmailSchema = z.string().trim().toLowerCase().email().max(255);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** A paid checkout joins the waitlist only when the buyer ticked the box. */
export function waitlistEmailFromCheckout(session: { payment_status?: string | null; metadata?: Record<string, string> | null; customer_details?: { email?: string | null } | null }): string | null {
  if (session.payment_status === "unpaid") return null;
  if (session.metadata?.["notify"] !== "1") return null;
  const parsed = waitlistEmailSchema.safeParse(session.customer_details?.email ?? "");
  return parsed.success ? parsed.data : null;
}

export function remainingStock(current: number, sold: number): number {
  return Math.max(current - sold, 0);
}

export type WaitlistRow = { email: string; source: string; created_at: string };

function csvCell(v: string): string {
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function waitlistToCsv(rows: WaitlistRow[]): string {
  const lines = [["email", "date_inscription", "provenance"].join(",")];
  for (const r of rows) lines.push([r.email, r.created_at, r.source].map(csvCell).join(","));
  return lines.join("\r\n") + "\r\n";
}
