"use client";

import { useState } from "react";

export function CopyResumeButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-md border border-zinc-300 px-3 py-1.5 font-medium text-sm dark:border-zinc-700"
    >
      {copied ? "Copied ✓" : "Copy resume prompt"}
    </button>
  );
}
