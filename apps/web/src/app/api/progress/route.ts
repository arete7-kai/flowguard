import { saveProgressRequestSchema } from "@flowguard/shared";
import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { getProject, saveProgress } from "@/lib/db";

// Persists ONLY the structured, user-confirmed progress as typed ProgressUpdates
// (PROJECT_CONTEXT "Direction Update" D5/D6). Raw pasted text is never stored.
export async function POST(request: Request) {
  const userId = getCurrentUserId();
  const body = await request.json().catch(() => null);
  const parsed = saveProgressRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid progress", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const project = getProject(userId, parsed.data.project_id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const { session, updates } = saveProgress({
    userId,
    projectId: parsed.data.project_id,
    sourcePlatform: parsed.data.source_platform,
    state: parsed.data.state,
  });

  return NextResponse.json(
    {
      session_id: session.id,
      project_id: project.id,
      saved_count: updates.length,
      resume_url: `/projects/${project.id}`,
    },
    { status: 201 },
  );
}
