import Link from "next/link";
import { notFound } from "next/navigation";
import { ResumeCard } from "@/components/ResumeCard";
import { SnapshotHistory } from "@/components/SnapshotHistory";
import { getCurrentUserId } from "@/lib/auth";
import { getProject, listSnapshots } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = getCurrentUserId();
  const project = getProject(userId, id);
  if (!project) notFound();

  const snapshots = listSnapshots(userId, id);
  const latest = snapshots[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-bold text-2xl">{project.name}</h1>
          {project.description ? (
            <p className="mt-1 text-sm text-zinc-500">{project.description}</p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/projects/${id}/capture`}
            className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-sm text-white dark:bg-white dark:text-zinc-900"
          >
            {latest ? "Capture again" : "Capture"}
          </Link>
        </div>
      </div>

      {latest ? (
        <>
          <ResumeCard snapshot={latest} projectName={project.name} />
          <SnapshotHistory snapshots={snapshots} />
        </>
      ) : (
        <div className="rounded-xl border border-zinc-200 border-dashed p-6 text-center dark:border-zinc-800">
          <p className="font-medium">No snapshot yet.</p>
          <p className="mt-1 text-sm text-zinc-500">
            Capture an AI conversation to create the first resumable state for
            this project.
          </p>
          <Link
            href={`/projects/${id}/capture`}
            className="mt-4 inline-block rounded-md bg-zinc-900 px-4 py-2 font-medium text-sm text-white dark:bg-white dark:text-zinc-900"
          >
            Capture from AI
          </Link>
        </div>
      )}

      <Link href="/" className="text-sm text-zinc-500 hover:underline">
        ← All projects
      </Link>
    </div>
  );
}
