// Build a copyable "Resume Prompt" from a derived ResumeCard.
//
// This is deterministic formatting — NOT an AI call. It turns the aggregated
// project state into a short, Next-Step-first block the user can read (or paste
// back into an AI) to resume work in ~30 seconds (PROJECT_CONTEXT §32, §34).

import type { ResumeCard } from "./types";

/** The ResumeCard fields the resume prompt renders. */
export type ResumeSource = Pick<
  ResumeCard,
  "next_step" | "why" | "latest_progress" | "decisions" | "blockers"
>;

/**
 * Format a ResumeCard as a concise Markdown resume prompt. Next Step is first.
 * Empty sections are omitted to keep it short.
 */
export function buildResumePrompt(
  card: ResumeSource,
  projectName?: string,
): string {
  const lines: string[] = [];

  if (projectName) lines.push(`# Resume: ${projectName}`, "");

  lines.push(`**Next step:** ${card.next_step ?? "(not set yet)"}`, "");

  if (card.why) lines.push(`**Why it matters:** ${card.why}`, "");

  if (card.decisions.length > 0) {
    lines.push("**Decisions so far:**");
    for (const d of card.decisions) lines.push(`- ${d}`);
    lines.push("");
  }

  if (card.blockers.length > 0) {
    lines.push("**Open blockers:**");
    for (const b of card.blockers) lines.push(`- ${b}`);
    lines.push("");
  }

  if (card.latest_progress) lines.push(`**Progress:** ${card.latest_progress}`, "");

  lines.push("Please help me continue from the next step above.");

  return lines.join("\n");
}
