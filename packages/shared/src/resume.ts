// Build a copyable "Resume Prompt" from a confirmed State Snapshot.
//
// This is deterministic formatting — NOT an AI call. It turns the structured
// state into a short, Next-Step-first block the user can read (or paste back
// into an AI) to resume work in ~30 seconds (PROJECT_CONTEXT §32, §34).

import type { StateSnapshot } from "./types";

/** The snapshot fields the resume prompt renders. */
export type ResumeSource = Pick<
  StateSnapshot,
  | "next_step"
  | "last_focus"
  | "why"
  | "decisions"
  | "blockers"
  | "progress"
  | "context"
>;

/**
 * Format a snapshot as a concise Markdown resume prompt. Next Step is first.
 * Empty optional sections are omitted to keep it short.
 */
export function buildResumePrompt(
  snapshot: ResumeSource,
  projectName?: string,
): string {
  const lines: string[] = [];

  if (projectName) lines.push(`# Resume: ${projectName}`, "");

  lines.push(`**Next step:** ${snapshot.next_step}`, "");

  if (snapshot.last_focus) lines.push(`**I was working on:** ${snapshot.last_focus}`);
  if (snapshot.why) lines.push(`**Why it matters:** ${snapshot.why}`);

  if (snapshot.decisions.length > 0) {
    lines.push("", "**Decisions so far:**");
    for (const d of snapshot.decisions) lines.push(`- ${d}`);
  }

  if (snapshot.blockers.length > 0) {
    lines.push("", "**Open blockers:**");
    for (const b of snapshot.blockers) lines.push(`- ${b}`);
  }

  if (snapshot.progress) lines.push("", `**Progress:** ${snapshot.progress}`);
  if (snapshot.context) lines.push("", `**Context:** ${snapshot.context}`);

  lines.push("", "Please help me continue from the next step above.");

  return lines.join("\n");
}
