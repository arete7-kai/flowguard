import { saveSnapshotRequestSchema } from "@flowguard/shared";
import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { getProject, saveSnapshot } from "@/lib/db";

// Persists ONLY the structured, user-confirmed state (PROJECT_CONTEXT §5, §25).
export async function POST(request: Request) {
  const userId = getCurrentUserId();
  const body = await request.json().catch(() => null);
  const parsed = saveSnapshotRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid snapshot", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const project = getProject(userId, parsed.data.project_id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const snapshot = saveSnapshot({
    userId,
    projectId: parsed.data.project_id,
    sourcePlatform: parsed.data.source_platform,
    captureMode: parsed.data.capture_mode,
    confidence: parsed.data.confidence ?? null,
    state: parsed.data.state,
  });

  return NextResponse.json(
    {
      snapshot_id: snapshot.id,
      project_id: project.id,
      resume_url: `/projects/${project.id}`,
    },
    { status: 201 },
  );
}
