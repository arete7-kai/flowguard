import { createProjectInputSchema } from "@flowguard/shared";
import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { createProject, getResumeCard, listProjects } from "@/lib/db";

export async function GET() {
  const userId = getCurrentUserId();
  const projects = listProjects(userId).map((project) => ({
    ...project,
    // Derived Resume summary (Direction Update D6) — replaces latest_snapshot.
    resume_card: getResumeCard(userId, project.id),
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
