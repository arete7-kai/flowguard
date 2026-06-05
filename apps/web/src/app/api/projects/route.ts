import { createProjectInputSchema } from "@flowguard/shared";
import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { createProject, getLatestSnapshot, listProjects } from "@/lib/db";

export async function GET() {
  const userId = getCurrentUserId();
  const projects = listProjects(userId).map((project) => ({
    ...project,
    latest_snapshot: project.latest_snapshot_id
      ? (getLatestSnapshot(userId, project.id) ?? null)
      : null,
  }));
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const userId = getCurrentUserId();
  const body = await request.json().catch(() => null);
  const parsed = createProjectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid project", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const project = createProject(userId, parsed.data);
  return NextResponse.json({ project }, { status: 201 });
}
