"use client";

import {
  type ExtractedState,
  MAX_BLOCKERS,
  MAX_DECISIONS,
  type SourcePlatform,
} from "@flowguard/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Step = "input" | "review";

const inputClass =
  "w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

function linesToList(text: string, max: number): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, max);
}

export function CaptureFlow({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("input");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedMock, setUsedMock] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);

  const [rawText, setRawText] = useState("");
  const [sourcePlatform, setSourcePlatform] =
    useState<SourcePlatform>("manual");

  // Editable snapshot fields (Next Step first).
  const [nextStep, setNextStep] = useState("");
  const [lastFocus, setLastFocus] = useState("");
  const [why, setWhy] = useState("");
  const [decisionsText, setDecisionsText] = useState("");
  const [blockersText, setBlockersText] = useState("");
  const [progress, setProgress] = useState("");
  const [context, setContext] = useState("");

  function applyExtracted(state: ExtractedState) {
    setNextStep(state.next_step);
    setLastFocus(state.focus_suggestion);
    setWhy(state.why);
    setDecisionsText(state.decisions.join("\n"));
    setBlockersText(state.blockers.join("\n"));
    setProgress(state.progress);
    setContext(state.context);
    setConfidence(state.confidence);
  }

  async function handleExtract() {
    if (!rawText.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          raw_text: rawText,
          source_platform: sourcePlatform,
        }),
      });
      if (!res.ok) throw new Error("extract failed");
      const data = await res.json();
      applyExtracted(data.state as ExtractedState);
      setUsedMock(Boolean(data.used_mock));
      setStep("review");
    } catch {
      setError(
        "Could not generate State. You can retry, or edit manually below.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!nextStep.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/snapshots", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          project_id: projectId,
          source_platform: sourcePlatform,
          capture_mode: "manual_paste",
          confidence,
          state: {
            next_step: nextStep.trim(),
            last_focus: lastFocus.trim(),
            why: why.trim(),
            decisions: linesToList(decisionsText, MAX_DECISIONS),
            blockers: linesToList(blockersText, MAX_BLOCKERS),
            progress: progress.trim(),
            context: context.trim(),
          },
        }),
      });
      if (!res.ok) throw new Error("save failed");
      const data = await res.json();
      router.push(data.resume_url ?? `/projects/${projectId}`);
    } catch {
      setError("Could not save snapshot. Please try again.");
      setBusy(false);
    }
  }

  if (step === "input") {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm" htmlFor="rawText">
            Paste your recent AI conversation
          </label>
          <p className="text-sm text-zinc-500">
            FlowGuard extracts a structured state and{" "}
            <strong>does not save the pasted text</strong>. Only the snapshot
            you confirm is stored.
          </p>
          <textarea
            id="rawText"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={12}
            placeholder="Paste the recent messages from ChatGPT or Claude here…"
            className={`${inputClass} font-mono`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm text-zinc-500" htmlFor="platform">
            Source
          </label>
          <select
            id="platform"
            value={sourcePlatform}
            onChange={(e) =>
              setSourcePlatform(e.target.value as SourcePlatform)
            }
            className="rounded-md border border-zinc-300 px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="manual">Other / manual</option>
            <option value="chatgpt">ChatGPT</option>
            <option value="claude">Claude</option>
          </select>
        </div>
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
        <button
          type="button"
          onClick={handleExtract}
          disabled={!rawText.trim() || busy}
          className="self-start rounded-md bg-zinc-900 px-4 py-2 font-medium text-sm text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
        >
          {busy ? "Extracting…" : "Extract state"}
        </button>
      </div>
    );
  }

  // step === "review"
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-zinc-500">
        Review and edit, then confirm. Saving to <strong>{projectName}</strong>.
      </p>
      {usedMock ? (
        <p className="rounded-md bg-amber-100 px-3 py-2 text-amber-900 text-sm dark:bg-amber-950 dark:text-amber-200">
          AI extraction is off (no API key) — this is a mock snapshot. Set
          ANTHROPIC_API_KEY for real extraction.
        </p>
      ) : null}

      <Field label="Next step" hint="One concrete action, verb-first.">
        <input
          value={nextStep}
          onChange={(e) => setNextStep(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Last focus">
        <input
          value={lastFocus}
          onChange={(e) => setLastFocus(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Why this mattered">
        <textarea
          value={why}
          onChange={(e) => setWhy(e.target.value)}
          rows={2}
          className={inputClass}
        />
      </Field>
      <Field label="Decisions" hint={`One per line, up to ${MAX_DECISIONS}.`}>
        <textarea
          value={decisionsText}
          onChange={(e) => setDecisionsText(e.target.value)}
          rows={3}
          className={inputClass}
        />
      </Field>
      <Field label="Blockers" hint={`One per line, up to ${MAX_BLOCKERS}.`}>
        <textarea
          value={blockersText}
          onChange={(e) => setBlockersText(e.target.value)}
          rows={2}
          className={inputClass}
        />
      </Field>
      <Field label="Progress">
        <textarea
          value={progress}
          onChange={(e) => setProgress(e.target.value)}
          rows={2}
          className={inputClass}
        />
      </Field>
      <Field label="Context">
        <textarea
          value={context}
          onChange={(e) => setContext(e.target.value)}
          rows={2}
          className={inputClass}
        />
      </Field>

      {error ? <p className="text-red-600 text-sm">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={!nextStep.trim() || busy}
          className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-sm text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
        >
          {busy ? "Saving…" : "Save snapshot"}
        </button>
        <button
          type="button"
          onClick={handleExtract}
          disabled={busy}
          className="rounded-md border border-zinc-300 px-4 py-2 font-medium text-sm disabled:opacity-50 dark:border-zinc-700"
        >
          Regenerate
        </button>
        <button
          type="button"
          onClick={() => setStep("input")}
          disabled={busy}
          className="rounded-md px-4 py-2 font-medium text-sm text-zinc-500 disabled:opacity-50"
        >
          Back
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-medium text-sm">{label}</span>
      {hint ? <span className="text-xs text-zinc-500">{hint}</span> : null}
      {children}
    </div>
  );
}
