import { buildReplyInput, buildReplyInstructions, type ReplyMessage } from "./contact-reply";

const FALLBACK = "L'IA n'a pas pu proposer de réponse. Écris la tienne ci-dessous.";
const AI_REPLY_DRAFTS_ENABLED = false;

export async function generateReplyDraft(m: ReplyMessage): Promise<{ draft: string; error?: undefined } | { error: string; draft?: undefined }> {
  if (!AI_REPLY_DRAFTS_ENABLED) return { error: "La génération IA est désactivée. Écris ta réponse ci-dessous." };
  // Retained for an explicit future reactivation; the disabled path never loads the SDK.
  const { PaymentRequiredError, RateLimitError, streamResponse } = await import("@lovable.dev/ai-gateway");
  try {
    const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions: buildReplyInstructions(m), input: buildReplyInput(m) });
    let text = "";
    for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
    return text.trim() ? { draft: text.trim() } : { error: FALLBACK };
  } catch (e) {
    console.error("reply draft failed", e);
    if (e instanceof PaymentRequiredError) return { error: "Crédits IA épuisés. Écris ta réponse ci-dessous." };
    if (e instanceof RateLimitError) return { error: "L'IA est très demandée : réessaie dans une minute, ou écris ta réponse ci-dessous." };
    return { error: FALLBACK };
  }
}
