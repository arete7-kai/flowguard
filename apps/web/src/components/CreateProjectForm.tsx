"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreateProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error("create failed");
      const data = await res.json();
      router.push(`/projects/${data.project.id}/capture`);
    } catch {
      setError("Could not create project. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <h2 className="font-semibold text-sm text-zinc-500 uppercase tracking-wide">
        New project
      </h2>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Project name (e.g. Google interview prep)"
        maxLength={120}
        className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Short description (optional)"
        maxLength={2000}
        className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />
      {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      <button
        type="submit"
        disabled={!name.trim() || submitting}
        className="self-start rounded-md bg-zinc-900 px-4 py-2 font-medium text-sm text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
      >
        {submitting ? "Creating…" : "Create project"}
      </button>
    </form>
  );
}
