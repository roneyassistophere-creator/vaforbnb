"use client";

import { LockIcon } from "@/components/tools/page/LockIcon";
import Link from "next/link";
import { useId, useState } from "react";
import { copy, toolSlug } from "@/content/tools/certificateReminders";
import { track } from "@/lib/analytics";
import { formatLong } from "@/lib/tools/dates";
import { parseLog, type ImportResult } from "@/lib/tools/certificates";

const fill = (t: string, n: number) => t.replace("{n}", String(n));

/**
 * "Import from your log": a CSV saved from the Certificate and renewal log's
 * Certificates tab, or rows pasted in. Read on this device only (no upload).
 */
export function ImportLog({ today, logHref, onImport }: { today: string; logHref: string | null; onImport: (r: ImportResult) => void }) {
  const C = copy.importLog;
  const id = useId();
  const [text, setText] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [done, setDone] = useState("");

  const read = (t: string) => {
    setDone("");
    setResult(parseLog(t));
  };

  return (
    <details className="group mb-5 rounded-[28px] border border-white bg-white" data-import-log>
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-5 text-[16px] font-bold md:px-6">
        <span>{C.title}</span>
        <span aria-hidden="true" className="text-xl transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="grid gap-4 px-5 pb-5 md:px-6 md:pb-6">
        <p className="m-0 text-[15px] leading-[1.6] text-ink-copy">
          {C.intro}{" "}
          {logHref ? (
            <Link href={logHref} className="font-bold text-brand">
              {C.getLogLink}
            </Link>
          ) : (
            <span>{C.logSoon}</span>
          )}
        </p>
        <p className="m-0 flex items-center gap-2 text-sm font-semibold text-ink-copy">
          <LockIcon />
          {C.privacy}
        </p>
        <div>
          <h3 className="m-0 mb-2 text-[15px] font-bold">{C.stepsTitle}</h3>
          <ol className="m-0 grid gap-2 p-0 text-[14.5px] leading-[1.55] text-ink-copy" data-import-steps>
            {C.steps.map((s, i) => (
              <li key={s} className="flex list-none gap-2.5">
                <span aria-hidden="true" className="flex size-6 flex-none items-center justify-center rounded-full bg-ink text-[12px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <label className="grid gap-1.5 text-sm font-bold">
          {C.file}
          <input
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            className="field min-h-12 py-2.5"
            data-import-file
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const t = await f.text(); // read in the browser: nothing is uploaded
              setText(t);
              read(t);
            }}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-bold" htmlFor={`${id}-paste`}>
          {C.paste}
        </label>
        <textarea id={`${id}-paste`} className="field min-h-[120px] py-3 font-mono text-[13px]" placeholder={C.pastePlaceholder} value={text} onChange={(e) => setText(e.target.value)} data-import-paste spellCheck={false} />
        <div>
          <button type="button" className="btn btn-outline min-h-11" onClick={() => read(text)} data-import-read>
            {C.read}
          </button>
        </div>
        <p className="m-0 text-[13px] leading-[1.5] text-muted">{C.rule}</p>

        {result && (
          <div className="grid gap-4" aria-live="polite" data-import-result>
            {result.problem && (
              <p className="m-0 rounded-[12px] bg-coral-50 px-4 py-3 text-sm font-bold text-brand" role="alert" data-import-problem>
                {result.problem}
              </p>
            )}
            {result.errors.length > 0 && (
              <div className="rounded-[12px] border border-coral px-4 py-3" role="alert" data-import-errors>
                <p className="m-0 mb-1.5 text-sm font-bold">{C.errors}</p>
                <ul className="m-0 grid list-disc gap-1 pl-5 text-sm">
                  {result.errors.map((e) => (
                    <li key={e.row} data-import-error={e.row}>
                      {e.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.rows.length > 0 && (
              <div>
                <p className="m-0 mb-2 text-sm font-bold">{fill(C.found, result.rows.length)}</p>
                <ul className="m-0 grid list-none gap-1.5 p-0">
                  {result.rows.map((r) => (
                    <li key={r.row} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 rounded-[10px] bg-sand px-3.5 py-2 text-sm" data-import-row>
                      <span className="font-bold">{r.title}</span>
                      <span className={r.due < today ? "font-bold text-brand" : "text-ink-copy"}>
                        {r.due < today ? "Overdue: was due " : "Due "}
                        {formatLong(r.due)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.needsDate.length > 0 && (
              <div data-import-needs>
                <p className="m-0 mb-1.5 text-sm font-bold">{C.needsDate}</p>
                <ul className="m-0 grid list-disc gap-1 pl-5 text-sm text-ink-copy">
                  {result.needsDate.map((n) => (
                    <li key={n.row} data-import-need>
                      {n.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.rows.length > 0 && (
              <div>
                <button
                  type="button"
                  className="btn btn-coral min-h-11"
                  data-import-add
                  onClick={() => {
                    onImport(result);
                    track("item_added", toolSlug, { type: "import", count: result.rows.length });
                    setDone(fill(C.added, result.rows.length));
                    setResult(null);
                    setText("");
                  }}
                >
                  {fill(C.add, result.rows.length)}
                </button>
              </div>
            )}
          </div>
        )}
        <p aria-live="polite" className="m-0 min-h-5 text-sm font-bold text-green" data-import-done>
          {done}
        </p>
      </div>
    </details>
  );
}
