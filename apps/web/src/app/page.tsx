import Link from "next/link";
import { CreateProjectForm } from "@/components/CreateProjectForm";
import { getCurrentUserId } from "@/lib/auth";
import { getLatestSnapshot, listProjects } from "@/lib/db";

// Reads mutable in-memory state, so render dynamically.
export const dynamic = "force-dynamic";

export default function Home() {
  const userId = getCurrentUserId();
  const projects = listProjects(userId);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-bold text-2xl">Your projects</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Capture an AI conversation into a resumable state, then pick up where
          you left off.
        </p>
      </div>

      {projects.length === 0 ? (
        <p className="text-sm text-zinc-500">
          No projects yet. Create one below to get started.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {projects.map((project) => {
            const latest = getLatestSnapshot(userId, project.id);
            return (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="block rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
                >
                  <p className="font-semibold">{project.name}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    {latest
                      ? `Next: ${latest.next_step}`
                      : "No snapshot yet — capture one to enable Resume."}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <CreateProjectForm />
    </div>
  );
}
