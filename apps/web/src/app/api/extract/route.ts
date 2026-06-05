import { extractRequestSchema } from "@flowguard/shared";
import { NextResponse } from "next/server";
import { extractState } from "@/lib/ai/extract";
import { getCurrentUserId } from "@/lib/auth";
import { listProjects } from "@/lib/db";

// Extracts a structured State from transient pasted text.
// The raw text is used only to call the extractor — it is never stored or logged
// (PROJECT_CONTEXT §8, §25).
export async function POST(request: Request) {
  const userId = getCurrentUserId();
  const body = await request.json().catch(() => null);
  const parsed = extractRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Pass existing project names (names only — minimal data) to aid matching.
  const existingProjectNames =
    parsed.data.existing_project_names ??
    listProjects(userId).map((p) => p.name);

  try {
    const { state, usedMock } = await extractState({
      rawText: parsed.data.raw_text,
      sourcePlatform: parsed.data.source_platform,
      existingProjectNames,
    });
    return NextResponse.json({ state, used_mock: usedMock });
  } catch (error) {
    // Log only a safe message — never the captured text.
    console.error(
      "extract failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "Could not generate State. You can retry or edit manually." },
      { status: 502 },
    );
  }
}
