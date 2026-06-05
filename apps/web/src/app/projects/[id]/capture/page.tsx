import Link from "next/link";
import { notFound } from "next/navigation";
import { CaptureFlow } from "@/components/CaptureFlow";
import { getCurrentUserId } from "@/lib/auth";
import { getProject } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CapturePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = getCurrentUserId();
  const project = getProject(userId, id);
  if (!project) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-bold text-2xl">Capture</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Project: <strong>{project.name}</strong>
        </p>
      </div>

      <CaptureFlow projectId={project.id} projectName={project.name} />

      <Link
        href={`/projects/${id}`}
        className="text-sm text-zinc-500 hover:underline"
      >
        ← Back to project
      </Link>
    </div>
  );
}
