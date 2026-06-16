import type { ProgressUpdate } from "@flowguard/shared";
import { formatRelativeTime } from "@/lib/format";

const TYPE_LABELS: Record<ProgressUpdate["type"], string> = {
  next_step: "Next step",
  why: "Why",
  decision: "Decision",
  blocker: "Blocker",
  progress: "Progress",
};

// Thinking trail — recent typed ProgressUpdates, newest first (Direction Update D6).
export function ProgressTrail({ updates }: { updates: ProgressUpdate[] }) {
  if (updates.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold text-sm text-zinc-500 uppercase tracking-wide">
        Thinking trail
      </h2>
      <ul className="flex flex-col gap-2">
        {updates.map((u) => (
          <li
            key={u.id}
            className="rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800"
          >
            <p className="font-medium">{u.content}</p>
            <p className="text-xs text-zinc-500">
              {TYPE_LABELS[u.type]} · {formatRelativeTime(u.created_at)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
