"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { CheckResult, Issue } from "@/lib/tools/guest-messages";

/** Copy to the clipboard; false if the browser doesn't allow it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** The message with checker matches highlighted (blocking red, warnings amber, empty fields violet). */
export function Highlighted({ text, issues }: { text: string; issues: Issue[] }) {
  const marks = issues
    .flatMap((i) => i.spans.map((s) => ({ ...s, type: i.type, severity: i.severity })))
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .filter((s, i, xs) => !xs.slice(0, i).some((p) => s.start < p.end));
  const out: ReactNode[] = [];
  let at = 0;
  marks.forEach((m, n) => {
    if (m.start > at) out.push(text.slice(at, m.start));
    out.push(
      <mark key={n} data-issue={m.type} className={cn("rounded-[4px] px-0.5", m.type === "empty" ? "bg-violet-100 text-ink" : m.severity === "blocking" ? "bg-coral-100 text-ink underline decoration-brand decoration-2" : "bg-amber-50 text-ink")}>
        {text.slice(m.start, m.end)}
      </mark>,
    );
    at = m.end;
  });
  if (at < text.length) out.push(text.slice(at));
  return <>{out}</>;
}

/** Checker results with icons and words; one-click Remove where possible. */
export function CheckerList({ check, onFix }: { check: CheckResult; onFix: (i: Issue) => void }) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0" data-checker aria-label="Message checks">
      {check.issues.map((i) => (
        <li key={i.type} data-check={i.type} data-severity={i.severity} className={cn("grid gap-1 rounded-[12px] px-3 py-2 text-sm", i.severity === "blocking" ? "bg-coral-50" : "bg-amber-25")}>
          <span className="flex flex-wrap items-center gap-2">
            <span aria-hidden="true" className={cn("font-extrabold", i.severity === "blocking" ? "text-brand" : "text-amber")}>
              {i.severity === "blocking" ? "✕" : "⚠"}
            </span>
            <b>{i.label}</b>
            <span className="sr-only-label">{i.severity === "blocking" ? "(must fix)" : "(check)"}</span>
            {i.fix === "remove" && i.spans.length > 0 && (
              <button type="button" className="ml-auto min-h-11 rounded-[10px] border border-ink bg-white px-3 text-[13px] font-bold" onClick={() => onFix(i)} data-fix={i.type}>
                Remove
              </button>
            )}
          </span>
          <span className="text-ink-copy">{i.severity === "blocking" && i.message.startsWith("Remove") ? i.message : i.severity === "blocking" ? `Remove before sending: ${i.message}` : i.message}</span>
        </li>
      ))}
      {check.passes.map((p) => (
        <li key={p} className="flex items-center gap-2 px-3 text-sm text-green" data-pass>
          <span aria-hidden="true" className="font-extrabold">
            ✓
          </span>
          {p}
        </li>
      ))}
    </ul>
  );
}
