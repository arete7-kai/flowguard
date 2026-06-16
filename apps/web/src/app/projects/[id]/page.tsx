import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgressTrail } from "@/components/ProgressTrail";
import { ResumeCard } from "@/components/ResumeCard";
import { getCurrentUserId } from "@/lib/auth";
import { getProject, getResumeCard, listProgressUpdates } from "@/lib/db";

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

  const updates = listProgressUpdates(userId, id);
  const card = getResumeCard(userId, id);
  const hasProgress = updates.length > 0;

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
            {hasProgress ? "Add progress" : "Add first progress"}
          </Link>
        </div>
      </div>

      {hasProgress ? (
        <>
          <ResumeCard card={card} projectName={project.name} />
          <ProgressTrail updates={updates} />
        </>
      ) : (
        <div className="rounded-xl border border-zinc-200 border-dashed p-6 text-center dark:border-zinc-800">
          <p className="font-medium">No progress yet.</p>
          <p className="mt-1 text-sm text-zinc-500">
            Paste an AI conversation to capture the first resumable progress for
            this project.
          </p>
          <Link
            href={`/projects/${id}/capture`}
            className="mt-4 inline-block rounded-md bg-zinc-900 px-4 py-2 font-medium text-sm text-white dark:bg-white dark:text-zinc-900"
          >
            Add progress from AI
          </Link>
        </div>
      )}

      <Link href="/" className="text-sm text-zinc-500 hover:underline">
        ← All projects
      </Link>
    </div>
  );
}
