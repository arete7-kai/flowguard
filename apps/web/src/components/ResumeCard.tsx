import { buildResumePrompt, type StateSnapshot } from "@flowguard/shared";
import { formatRelativeTime, platformLabel } from "@/lib/format";
import { CopyResumeButton } from "./CopyResumeButton";

// Resume card — Next Step first, then Last Focus / Why / Decisions / Blockers.
// Progress and Context are collapsed by default to keep it short (PROJECT_CONTEXT §33, §36).
export function ResumeCard({
  snapshot,
  projectName,
}: {
  snapshot: StateSnapshot;
  projectName: string;
}) {
  const resumePrompt = buildResumePrompt(snapshot, projectName);

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
      <section>
        <h3 className="font-semibold text-xs text-zinc-500 uppercase tracking-wide">
          Next step
        </h3>
        <p className="mt-1 font-medium text-lg">{snapshot.next_step}</p>
      </section>

      {snapshot.last_focus ? (
        <Section label="Last focus">{snapshot.last_focus}</Section>
      ) : null}
      {snapshot.why ? (
        <Section label="Why this mattered">{snapshot.why}</Section>
      ) : null}

      {snapshot.decisions.length > 0 ? (
        <BulletSection label="Recent decisions" items={snapshot.decisions} />
      ) : null}
      {snapshot.blockers.length > 0 ? (
        <BulletSection label="Current blockers" items={snapshot.blockers} />
      ) : null}

      {snapshot.progress ? (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-xs text-zinc-500 uppercase tracking-wide">
            Progress
          </summary>
          <p className="mt-1 text-sm">{snapshot.progress}</p>
        </details>
      ) : null}
      {snapshot.context ? (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-xs text-zinc-500 uppercase tracking-wide">
            Context
          </summary>
          <p className="mt-1 text-sm">{snapshot.context}</p>
        </details>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-zinc-100 border-t pt-4 dark:border-zinc-800">
        <p className="text-xs text-zinc-500">
          {platformLabel(snapshot.source_platform)} · {snapshot.capture_mode} ·{" "}
          updated {formatRelativeTime(snapshot.updated_at)}
          {typeof snapshot.confidence === "number"
            ? ` · confidence ${Math.round(snapshot.confidence * 100)}%`
            : ""}
        </p>
        <CopyResumeButton text={resumePrompt} />
      </div>
    </div>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="font-semibold text-xs text-zinc-500 uppercase tracking-wide">
        {label}
      </h3>
      <p className="mt-1 text-sm">{children}</p>
    </section>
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
