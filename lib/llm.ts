// Pemanggil LLM bersama (dipakai fitur yang butuh AI selain /api/analyze,
// mis. /api/rewrite). Memilih provider dari kunci yang tersedia lalu menjalankan
// structured output. Kunci API HANYA di server.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GoogleGenAI } from "@google/genai";
import type * as z from "zod/v4";

export const GEMINI_MODEL = "gemini-3.6-flash";
export const ANTHROPIC_MODEL = "claude-haiku-4-5";

export type Provider = "gemini" | "anthropic";

/** Pilih provider dari kunci yang tersedia (Gemini didahulukan — ada free tier). */
export function pickProvider(): Provider | null {
  const explicit = process.env.ANALYSIS_PROVIDER?.trim().toLowerCase();
  if (explicit === "gemini") return process.env.GOOGLE_GENAI_API_KEY ? "gemini" : null;
  if (explicit === "anthropic") return process.env.ANTHROPIC_API_KEY ? "anthropic" : null;
  if (process.env.GOOGLE_GENAI_API_KEY) return "gemini";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

/** Gemini: JSON terstruktur via response_format.schema → objek (atau null). */
export async function runGeminiJson(
  system: string,
  input: string,
  schema: Record<string, unknown>,
): Promise<unknown> {
  const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });
  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input,
    system_instruction: system,
    response_format: { type: "text", mime_type: "application/json", schema },
  });
  const text = interaction.output_text;
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Claude: structured output via zod → objek (atau null). */
export async function runAnthropicParsed(
  system: string,
  input: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  zodSchema: z.ZodType<any>,
  maxTokens = 8000,
): Promise<unknown> {
  const client = new Anthropic();
  const message = await client.messages.parse({
    model: ANTHROPIC_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: input }],
    output_config: { format: zodOutputFormat(zodSchema) },
  });
  if (message.stop_reason === "refusal") throw new Error("refusal");
  return message.parsed_output ?? null;
}
