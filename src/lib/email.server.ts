const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";
export const FROM = "Les Parisii <contact@lesparisii.com>";

export async function sendEmail(to: string, subject: string, html: string, idempotencyKey: string, replyTo?: string, from: string = FROM): Promise<void> {
  const lovable = process.env["LOVABLE_API_KEY"];
  const resend = process.env["RESEND_API_KEY"];
  if (!lovable || !resend) throw new Error("Envoi d'emails non configuré");
  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": resend, "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo && { reply_to: replyTo }) }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend failed [${res.status}]: ${body}`);
    throw new Error(`Envoi refusé [${res.status}]`);
  }
}
