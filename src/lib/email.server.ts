const RESEND_API_URL = "https://api.resend.com";
export const FROM = "Les Parisii <contact@lesparisii.com>";

export async function sendEmail(to: string, subject: string, html: string, idempotencyKey: string, replyTo?: string, from: string = FROM): Promise<void> {
  const resend = process.env["RESEND_API_KEY"];
  if (!resend) throw new Error("Envoi d'emails non configuré");
  const res = await fetch(`${RESEND_API_URL}/emails`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${resend}`, "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo && { reply_to: replyTo }) }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend failed [${res.status}]: ${body}`);
    throw new Error(`Envoi refusé [${res.status}]`);
  }
}
