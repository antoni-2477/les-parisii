import Anthropic from "@anthropic-ai/sdk";
import { assertWithinRateLimit } from "./rate-limit.server";
import { buildReplyInput, buildReplyInstructions, checkDraft, type ReplyMessage } from "./contact-reply";

const DISABLED = "La génération IA est désactivée. Écris ta réponse ci-dessous.";
const UNAVAILABLE = "Le service IA est momentanément indisponible. Réessaie dans un instant, ou écris ta réponse ci-dessous.";
const EMPTY_DRAFT = "L'IA n'a pas pu proposer de réponse pour ce message, écris ta réponse ci-dessous.";
const DEFAULT_MODEL = "claude-haiku-5-5";

export type ReplyDraftResult =
  | { draft: string; warning?: string; error?: undefined }
  | { draft?: undefined; warning?: undefined; error: string };

function responseText(response: Anthropic.Messages.Message): string {
  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

function retryInput(m: ReplyMessage, draft: string, issues: string[]): string {
  const previous = draft || "[brouillon vide]";
  return [
    buildReplyInput(m),
    "",
    "Le brouillon précédent ne respecte pas toutes les consignes.",
    `Problèmes à corriger : ${issues.join(", ")}.`,
    "Réécris entièrement le brouillon en corrigeant chaque problème, sans ajouter de commentaire.",
    "<previous_draft>",
    previous.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"),
    "</previous_draft>",
  ].join("\n");
}

function apiErrorMessage(error: unknown): string {
  if (error instanceof Anthropic.APIError) {
    if (error.status === 401 || error.status === 403) {
      return "La clé Anthropic est refusée. Vérifie sa configuration, ou écris ta réponse ci-dessous.";
    }
    if (error.status === 429) {
      return "Le quota Anthropic est atteint ou le service est très demandé. Réessaie plus tard, ou écris ta réponse ci-dessous.";
    }
  }
  return UNAVAILABLE;
}

export async function generateReplyDraft(m: ReplyMessage, messageId?: string): Promise<ReplyDraftResult> {
  const apiKey = process.env["ANTHROPIC_API_KEY"];
  if (!apiKey) return { error: DISABLED };

  try {
    await assertWithinRateLimit("ai_draft", "fr");
  } catch (error) {
    return { error: error instanceof Error ? error.message : UNAVAILABLE };
  }

  const client = new Anthropic({ apiKey, timeout: 20_000, maxRetries: 0 });
  const model = process.env["ANTHROPIC_MODEL"] || DEFAULT_MODEL;
  const request = (input: string) => client.messages.create({
    model,
    max_tokens: 600,
    system: buildReplyInstructions(m),
    messages: [{ role: "user", content: input }],
  });

  try {
    const first = await request(buildReplyInput(m));
    const firstDraft = responseText(first);
    const firstIssues = checkDraft(firstDraft, m.prenom);
    if (firstDraft && firstIssues.length === 0) return { draft: firstDraft };

    // One explicit correction only; SDK retries are disabled so a click cannot multiply costs.
    const second = await request(retryInput(m, firstDraft, firstIssues));
    const secondDraft = responseText(second) || firstDraft;
    if (!secondDraft) {
      console.warn("Anthropic reply draft empty", { messageId, stopReason: second.stop_reason, firstStopReason: first.stop_reason });
      return { error: EMPTY_DRAFT };
    }
    const remainingIssues = checkDraft(secondDraft, m.prenom);
    if (remainingIssues.length === 0) return { draft: secondDraft };
    return {
      draft: secondDraft,
      warning: `Brouillon à vérifier avant envoi : ${remainingIssues.join(", ")}.`,
    };
  } catch (error) {
    console.error("Anthropic reply draft failed", error);
    return { error: apiErrorMessage(error) };
  }
}
