import { pipeline, cos_sim } from "@huggingface/transformers";
import type { ParsedCredential } from "./credential-parser";

type ClassificationResult = {
  type: ParsedCredential["type"];
  score: number;
}[];

const TEMPLATES: Record<ParsedCredential["type"], string[]> = {
  password: [
    "username admin password secret123 login email",
    "user pass login credentials website account",
    "sign in email password username credential",
  ],
  apikey: [
    "api key token secret access key authentication",
    "sk-proj ghp_ AKIA secret key token",
    "API_KEY SECRET_KEY access token private key",
  ],
  creditcard: [
    "credit card number 4111 5555 expiry cvv visa mastercard",
    "card number expiration date security code bank",
    "cc number 1234 5678 9012 3456 cvc amex",
  ],
  personal: [
    "name address phone email personal information contact",
    "first name last name street city zip code country",
    "full name date of birth social security number",
  ],
  note: [
    "note text content information document memory",
    "remember write down important thing meeting",
    "notes reminder info thoughts random text message",
  ],
};

let extractor: Awaited<ReturnType<typeof pipeline>> | null = null;
let templateEmbeddings: Record<string, number[]> | null = null;

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    password: "website login credential",
    apikey: "API key token credential",
    creditcard: "credit card payment credential",
    personal: "personal identity information",
    note: "general text note document",
  };
  return labels[type] || type;
}

export async function loadAIClassifier(): Promise<boolean> {
  if (extractor) return true;
  try {
    extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
      quantized: true,
    });
    const embeddings: Record<string, number[]> = {};
    for (const [type, texts] of Object.entries(TEMPLATES)) {
      const result = await extractor!(texts.join(" "), {
        pooling: "mean",
        normalize: true,
      });
      embeddings[type] = Array.from(result.data as Float32Array);
    }
    templateEmbeddings = embeddings;
    return true;
  } catch (err) {
    console.warn("[AI] Failed to load classifier:", err);
    return false;
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

export async function classifyWithAI(text: string): Promise<ClassificationResult> {
  if (!extractor || !templateEmbeddings) {
    const loaded = await loadAIClassifier();
    if (!loaded) return [];
  }

  const result = await extractor!(text.slice(0, 1000), {
    pooling: "mean",
    normalize: true,
  });
  const inputEmbedding = Array.from(result.data as Float32Array);

  const scores: ClassificationResult = [];
  for (const [type, embedding] of Object.entries(templateEmbeddings!)) {
    const score = cosineSimilarity(inputEmbedding, embedding);
    scores.push({ type: type as ParsedCredential["type"], score });
  }

  scores.sort((a, b) => b.score - a.score);
  return scores;
}
