// All AI prompts live here. The system prompt is static (not assembled at
// runtime) so it can be prompt-cached. See PROJECT_CONTEXT §39, §40.

import type Anthropic from "@anthropic-ai/sdk";
import { MAX_BLOCKERS, MAX_DECISIONS } from "@flowguard/shared";

// Static system prompt — encodes the snapshot quality + extraction rules.
// Token estimate: ~280 input tokens (well under Haiku's 4096-token cache
// minimum, so the cache_control marker on this block is future-proofing only).
export const EXTRACTION_SYSTEM_PROMPT = `You convert a captured AI-tool conversation into a concise, resumable project STATE for FlowGuard. Your output helps a user return to work in about 30 seconds.

Rules:
- next_step: ONE concrete action that starts with a verb and is doable now. Never vague ("continue", "think about it" are forbidden).
- Keep every field short. decisions: at most ${MAX_DECISIONS} bullets. blockers: at most ${MAX_BLOCKERS}, and only UNRESOLVED ones.
- Extract decisions, not all details. Do NOT summarize the whole conversation.
- focus_suggestion: short and specific (e.g. "Designing Auto Capture"), never generic ("Working", "AI", "Project").
- project_suggestion: infer the ongoing workstream the user is continuing.
- Do NOT invent facts. Use only the provided conversation. Prefer uncertainty over hallucination, and lower the confidence score when unsure.
- Do NOT include raw or long original text. Output compressed STATE only.`;

// Forced-tool schema mirrors extractedStateSchema in @flowguard/shared.
export const EMIT_STATE_TOOL: Anthropic.Tool = {
  name: "emit_state",
  description:
    "Emit the structured, resumable project state extracted from the conversation.",
  input_schema: {
    type: "object",
    properties: {
      project_suggestion: {
        type: "string",
        description: "The ongoing workstream this conversation belongs to.",
      },
      focus_suggestion: {
        type: "string",
        description: "Short, specific current thinking thread.",
      },
      next_step: {
        type: "string",
        description: "ONE concrete next action, verb-first, doable now.",
      },
      why: {
        type: "string",
        description: "Why this work matters (1-2 sentences).",
      },
      decisions: {
        type: "array",
        items: { type: "string" },
        description: `Up to ${MAX_DECISIONS} key decisions affecting future work.`,
      },
      blockers: {
        type: "array",
        items: { type: "string" },
        description: `Up to ${MAX_BLOCKERS} unresolved blockers.`,
      },
      progress: {
        type: "string",
        description: "Brief summary of what's done.",
      },
      context: {
        type: "string",
        description: "Where this came from / related info.",
      },
      confidence: {
        type: "number",
        description: "0..1 confidence in this extraction.",
      },
    },
    required: [
      "project_suggestion",
      "focus_suggestion",
      "next_step",
      "why",
      "decisions",
      "blockers",
      "progress",
      "context",
      "confidence",
    ],
  },
};

export type ExtractionUserMessageArgs = {
  rawText: string;
  sourcePlatform: string;
  existingProjectNames?: string[];
};

/** Per-request user message. Sends only the minimum data (names, not full project rows). */
export function buildExtractionUserMessage(
  args: ExtractionUserMessageArgs,
): string {
  const known =
    args.existingProjectNames && args.existingProjectNames.length > 0
      ? `\n\nThe user's existing projects (match project_suggestion to one of these if it fits): ${args.existingProjectNames.join(", ")}.`
      : "";
  return `Source platform: ${args.sourcePlatform}.${known}\n\nCAPTURED CONVERSATION:\n${args.rawText}`;
}
