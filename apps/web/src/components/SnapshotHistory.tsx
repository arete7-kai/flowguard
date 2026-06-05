import type { StateSnapshot } from "@flowguard/shared";
import { formatRelativeTime, platformLabel } from "@/lib/format";

// Thinking trail — older snapshots, latest first. Title + time + source only.
export function SnapshotHistory({ snapshots }: { snapshots: StateSnapshot[] }) {
  if (snapshots.length <= 1) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold text-sm text-zinc-500 uppercase tracking-wide">
        Thinking trail
      </h2>
      <ul className="flex flex-col gap-2">
        {snapshots.slice(1).map((snapshot) => (
          <li
            key={snapshot.id}
            className="rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800"
          >
            <p className="font-medium">{snapshot.next_step}</p>
            <p className="text-xs text-zinc-500">
              {platformLabel(snapshot.source_platform)} ·{" "}
              {formatRelativeTime(snapshot.created_at)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
