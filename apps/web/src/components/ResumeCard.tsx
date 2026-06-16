import {
  buildResumePrompt,
  type ResumeCard as ResumeCardData,
} from "@flowguard/shared";
import { formatRelativeTime } from "@/lib/format";
import { CopyResumeButton } from "./CopyResumeButton";

// Resume card — Next Step first, then Decisions / Blockers, with latest Progress
// collapsed (PROJECT_CONTEXT §32, §33, §36). Derived from a project's
// ProgressUpdates (Direction Update D6).
export function ResumeCard({
  card,
  projectName,
}: {
  card: ResumeCardData;
  projectName: string;
}) {
  const resumePrompt = buildResumePrompt(card, projectName);

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
      <section>
        <h3 className="font-semibold text-xs text-zinc-500 uppercase tracking-wide">
          Next step
        </h3>
        <p className="mt-1 font-medium text-lg">
          {card.next_step ??
            "No next step yet — save some progress to set one."}
        </p>
      </section>

      {card.why ? (
        <section>
          <h3 className="font-semibold text-xs text-zinc-500 uppercase tracking-wide">
            Why this mattered
          </h3>
          <p className="mt-1 text-sm">{card.why}</p>
        </section>
      ) : null}

      {card.decisions.length > 0 ? (
        <BulletSection label="Recent decisions" items={card.decisions} />
      ) : null}
      {card.blockers.length > 0 ? (
        <BulletSection label="Current blockers" items={card.blockers} />
      ) : null}

      {card.latest_progress ? (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-xs text-zinc-500 uppercase tracking-wide">
            Progress
          </summary>
          <p className="mt-1 text-sm">{card.latest_progress}</p>
        </details>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-zinc-100 border-t pt-4 dark:border-zinc-800">
        <p className="text-xs text-zinc-500">
          {card.updated_at
            ? `updated ${formatRelativeTime(card.updated_at)}`
            : "no progress yet"}
        </p>
        <CopyResumeButton text={resumePrompt} />
      </div>
    </div>
  );
}

function BulletSection({ label, items }: { label: string; items: string[] }) {
  return (
    <section>
      <h3 className="font-semibold text-xs text-zinc-500 uppercase tracking-wide">
        {label}
      </h3>
      <ul className="mt-1 list-disc pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
