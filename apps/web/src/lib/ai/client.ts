// Anthropic client — the single AI entry point for FlowGuard (per CLAUDE.md).
// Model is configurable via ANTHROPIC_MODEL; defaults to the cheapest reliable
// model that supports tool use (Haiku 4.5). API key is server-side only.

import Anthropic from "@anthropic-ai/sdk";

export const EXTRACTION_MODEL =
  process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5";

/** True when real AI extraction is available; otherwise the mock fallback is used. */
export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }
  // The SDK reads ANTHROPIC_API_KEY from the environment.
  if (!client) client = new Anthropic();
  return client;
}
