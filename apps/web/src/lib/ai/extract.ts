// State extraction: turns transient captured text into a structured ExtractedState.
//
// - Real extraction via Anthropic forced tool-use when ANTHROPIC_API_KEY is set.
// - Safe mock fallback otherwise, so the Phase 1 loop works without a key.
//
// The raw text is used only to build the request; it is never persisted or logged.

import { type ExtractedState, extractedStateSchema } from "@flowguard/shared";
import { EXTRACTION_MODEL, getAnthropic, isAiConfigured } from "./client";
import {
  buildExtractionUserMessage,
  EMIT_STATE_TOOL,
  EXTRACTION_SYSTEM_PROMPT,
} from "./prompts";

export type ExtractArgs = {
  rawText: string;
  sourcePlatform: string;
  existingProjectNames?: string[];
};

export type ExtractResult = {
  state: ExtractedState;
  usedMock: boolean;
};

export async function extractState(args: ExtractArgs): Promise<ExtractResult> {
  if (!isAiConfigured()) {
    return { state: mockExtract(args), usedMock: true };
  }

  const client = getAnthropic();
  const message = await client.messages.create({
    model: EXTRACTION_MODEL,
    max_tokens: 1024,
    system: [
      {
        type: "text",
        text: EXTRACTION_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    tools: [EMIT_STATE_TOOL],
    tool_choice: { type: "tool", name: EMIT_STATE_TOOL.name },
    messages: [{ role: "user", content: buildExtractionUserMessage(args) }],
  });

  const toolUse = message.content.find((block) => block.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("Model did not return structured state");
  }

  // Validate the model's tool input against the shared contract.
  const state = extractedStateSchema.parse(toolUse.input);
  return { state, usedMock: false };
}

/** Fallback extraction used when no API key is configured. Clearly labeled. */
function mockExtract(args: ExtractArgs): ExtractedState {
  const firstLine =
    args.rawText
      .split("\n")
      .map((l) => l.trim())
      .find(Boolean)
      ?.slice(0, 200) ?? "";

  return {
    project_suggestion: args.existingProjectNames?.[0] ?? "Untitled Project",
    focus_suggestion: "Review pasted conversation",
    next_step:
      "Set ANTHROPIC_API_KEY to enable AI extraction, then re-capture. Meanwhile, continue from where the conversation left off.",
    why: "AI extraction is unavailable (no ANTHROPIC_API_KEY); this is a fallback snapshot so you can still test the loop.",
    decisions: [],
    blockers: ["ANTHROPIC_API_KEY not set — using FlowGuard mock extractor."],
    progress: firstLine
      ? `Captured text begins: "${firstLine}"`
      : "Captured text received.",
    context: `Mock extraction from ${args.sourcePlatform} input (no AI call).`,
    confidence: 0,
  };
}
