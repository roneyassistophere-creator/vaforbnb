"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { trackResource } from "@/lib/resources/analytics";
import type { NationNote } from "@/lib/resources/packs/plan";
import type { PackNationKey } from "@/lib/resources/types";

/**
 * The pack's "Personalise" picker and launch plan stepper. Ticks and the
 * chosen nation are remembered on this device only (nothing is sent or
 * stored by us); with device storage blocked, everything still works for the
 * visit.
 */
export type PlannerButton = { label: string; href: string | null; action: "download" | "open" | "read"; live: boolean; external?: boolean };
export type PlannerStep = { n: number; stage: number; title: string; titleHref: string | null; why: string; kind: "read" | "tool" | "resource"; time: string; buttons: PlannerButton[]; soon: boolean; fallback: { label: string; href: string } | null; nationNote: boolean };

const kindChip: Record<PlannerStep["kind"], string> = { read: "Read", tool: "Free tool", resource: "Resource" };
const kindClass: Record<PlannerStep["kind"], string> = { read: "bg-violet-50 text-violet-deep", tool: "bg-green-50 text-green", resource: "bg-sand text-ink" };

function readStore<T>(key: string, fallback: T, ok: (v: unknown) => v is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return ok(v) ? v : fallback;
  } catch {
    return fallback;
  }
}
function writeStore(key: string, v: unknown) {
  try {
    if (v === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // Storage blocked: not remembered, still works.
  }
}

export function PackPlanner({
  slug,
  intro,
  stages,
  steps,
  nations,
  doneText,
  planTitle,
  eyebrow = "Launch plan",
  pickerHint = "Choose a nation to see what’s different for you on steps 2 and 4, from our UK Rules Hub. Remembered on this device only.",
  noteInPicker = false,
  between,
}: {
  slug: string;
  intro: string;
  stages: string[];
  steps: PlannerStep[];
  nations: NationNote[];
  doneText: string;
  /** Default: "Your N-week plan, step by step". */
  planTitle?: string;
  eyebrow?: string;
  pickerHint?: string;
  /** Show the chosen nation's note under the picker (instead of on steps). */
  noteInPicker?: boolean;
  /** Shown between the picker and the plan (e.g. "Who this guidance fits"). */
  between?: React.ReactNode;
}) {
  const doneKey = `vaforbnb:pack:${slug}:done:v1`;
  const nationKey = `vaforbnb:pack:${slug}:nation:v1`;
  const [done, setDone] = useState<number[]>([]);
  const [nation, setNation] = useState<PackNationKey | "">("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const isNums = (v: unknown): v is number[] => Array.isArray(v) && v.every((n) => Number.isInteger(n));
    const isNation = (v: unknown): v is PackNationKey => typeof v === "string" && nations.some((n) => n.key === v);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring this device's saved progress after hydration
    setDone(readStore(doneKey, [], isNums).filter((n) => steps.some((s) => s.n === n)));
    setNation(readStore<PackNationKey | "">(nationKey, "", isNation));
    setReady(true);
    trackResource("pack_viewed", { slug });
  }, [doneKey, nationKey, nations, steps, slug]);
  useEffect(() => {
    if (ready) writeStore(doneKey, done.length ? done : null);
  }, [done, ready, doneKey]);
  useEffect(() => {
    if (ready) writeStore(nationKey, nation || null);
  }, [nation, ready, nationKey]);

  const toggle = (n: number) =>
    setDone((d) => {
      const on = !d.includes(n);
      if (on) trackResource("pack_step_ticked", { slug, step: n });
      return on ? [...d, n].sort((a, b) => a - b) : d.filter((x) => x !== n);
    });
  const available = steps.filter((s) => !s.soon);
  const allDone = available.length > 0 && available.every((s) => done.includes(s.n));
  const pct = Math.round((done.length / steps.length) * 100);
  const note = nations.find((n) => n.key === nation);

  return (
    <div className="grid gap-10">
      {nations.length > 0 && (
        <section aria-labelledby="personalise" className="rounded-[20px] border border-sand-line bg-white p-5 md:p-6" data-personalise>
          <h2 id="personalise" className="m-0 text-[22px] font-extrabold tracking-[-0.4px]">
            Where’s your property?
          </h2>
          <p className="m-0 mt-1 text-[14.5px] text-body">{pickerHint}</p>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Where’s your property?">
            {nations.map((n) => (
              <button key={n.key} type="button" role="radio" aria-checked={nation === n.key} onClick={() => setNation(nation === n.key ? "" : n.key)} className={cn("btn min-h-11 rounded-full px-4", nation === n.key ? "btn-ink" : "btn-outline")} data-nation={n.key}>
                {n.label}
              </button>
            ))}
          </div>
          {noteInPicker && note && (
            <div className="mt-4">
              <NoteBox note={note} />
            </div>
          )}
        </section>
      )}

      {between}

      <section aria-labelledby="plan" data-launch-plan>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow m-0">{eyebrow}</p>
            <h2 id="plan" className="h2 m-0">
              {planTitle ?? `Your ${stages.length}-week plan, step by step`}
            </h2>
          </div>
          <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => setDone([])} disabled={!done.length} data-reset-progress>
            Reset progress
          </button>
        </div>
        <p className="m-0 mt-2 text-[15px] text-body">{intro}</p>
        <div className="mt-4 grid gap-2" data-progress>
          <p className="m-0 text-[15px] font-extrabold" aria-live="polite" data-progress-count>
            {done.length} of {steps.length} steps done
          </p>
          <div className="h-3 overflow-hidden rounded-full bg-sand" role="progressbar" aria-label="Launch plan progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done.length}>
            <div className="h-full rounded-full bg-green transition-[width]" style={{ width: `${pct}%` }} data-progress-bar />
          </div>
        </div>

        <div className="mt-8 grid gap-10">
          {stages.map((title, si) => (
            <section key={title} aria-labelledby={`stage-${si + 1}`} data-stage={si + 1}>
              <h3 id={`stage-${si + 1}`} className="m-0 mb-3 text-[19px] font-extrabold">
                {title}
              </h3>
              <ol className="m-0 grid grid-cols-1 gap-3 p-0">
                {steps
                  .filter((s) => s.stage === si)
                  .map((s) => {
                    const ticked = done.includes(s.n);
                    return (
                      <li key={s.n} className={cn("grid list-none gap-3 rounded-[18px] border bg-white p-4 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-start md:p-5", ticked ? "border-green-100 bg-green-50/40" : "border-sand-line")} data-step={s.n} data-step-done={ticked || undefined}>
                        <span className={cn("flex size-9 items-center justify-center rounded-full text-[14px] font-extrabold", ticked ? "bg-green text-white" : "bg-ink text-white")} aria-hidden="true">
                          {ticked ? "✓" : s.n}
                        </span>
                        <div className="grid min-w-0 gap-1.5">
                          <p className="m-0 flex flex-wrap items-center gap-2">
                            <span className={cn("rounded-full px-2.5 py-0.5 text-[12px] font-extrabold", kindClass[s.kind])} data-step-kind>
                              {kindChip[s.kind]}
                            </span>
                            {s.soon && (
                              <span className="rounded-full border border-dashed border-sand-border px-2.5 py-0.5 text-[12px] font-extrabold text-muted" data-coming-soon>
                                Coming soon
                              </span>
                            )}
                            {s.time && (
                              <span className="text-[13px] font-bold text-muted" data-step-time>
                                {s.time}
                              </span>
                            )}
                          </p>
                          <h4 className="m-0 text-[17px] font-extrabold">
                            <span className="sr-only">Step {s.n}: </span>
                            {s.titleHref ? (
                              <Link href={s.titleHref} className="text-ink">
                                {s.title}
                              </Link>
                            ) : (
                              s.title
                            )}
                          </h4>
                          <p className="m-0 text-[15px] leading-[1.5] text-body">{s.why}</p>
                          {s.soon && s.fallback && (
                            <p className="m-0 text-[14.5px]">
                              <Link href={s.fallback.href} className="font-bold text-brand" data-step-fallback>
                                {s.fallback.label}
                              </Link>
                            </p>
                          )}
                          {s.nationNote && note && <NoteBox note={note} />}
                        </div>
                        <div className="grid gap-2 md:min-w-[200px]">
                          {s.buttons.map((b) =>
                            b.live && b.href ? (
                              b.action === "download" ? (
                                <a key={b.label} href={b.href} className="btn btn-coral min-h-12 w-full" onClick={() => trackResource("resource_downloaded", { slug: b.href!.split("/")[2], from: "pack" })} data-step-button={b.action}>
                                  {b.label}
                                </a>
                              ) : (
                                <Link key={b.label} href={b.href} className="btn btn-ink min-h-12 w-full" data-step-button={b.action}>
                                  {b.label}
                                </Link>
                              )
                            ) : (
                              <span key={b.label} className="btn btn-outline min-h-12 w-full cursor-default opacity-70" aria-disabled="true" data-step-button="soon">
                                Coming soon
                              </span>
                            ),
                          )}
                          <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-sand-border px-3 text-[14px] font-bold">
                            <input type="checkbox" className="size-5" checked={ticked} onChange={() => toggle(s.n)} data-step-tick={s.n} />
                            Done<span className="sr-only">: step {s.n}</span>
                          </label>
                        </div>
                      </li>
                    );
                  })}
              </ol>
            </section>
          ))}
        </div>
        {allDone && (
          <div className="mt-8 rounded-[20px] bg-green-50 p-5 text-[16px] font-bold leading-[1.5] text-ink" role="status" data-plan-done>
            {doneText}
          </div>
        )}
      </section>
    </div>
  );
}

/** A nation's note: card status lines (and opening sentences), typed lines with their source, and links. */
function NoteBox({ note }: { note: NationNote }) {
  return (
    <div className="mt-1 grid gap-2 rounded-[14px] bg-violet-50 p-3 text-[14.5px] leading-[1.5]" data-nation-note={note.key}>
      <p className="m-0 text-[13px] font-extrabold">For {note.label}</p>
      {note.cards.map((c) => (
        <p key={c.anchor} className="m-0" data-note-card={c.anchor}>
          <span className="font-extrabold" data-note-status>
            {c.status}
          </span>
          {": "}
          {c.line}{" "}
          <Link href={c.href} className="font-bold whitespace-nowrap text-brand">
            Rules Hub →
          </Link>
        </p>
      ))}
      {note.brief.map((c) => (
        <p key={c.anchor} className="m-0" data-note-card={c.anchor}>
          <span className="font-extrabold" data-note-status>
            {c.status}
          </span>
          {": "}
          <Link href={c.href} className="font-bold text-brand">
            {c.q}
          </Link>
        </p>
      ))}
      {note.extra.map((e) => (
        <p key={e.text} className="m-0" data-note-extra>
          {e.text}{" "}
          <a href={e.href} target="_blank" rel="noopener noreferrer" className="text-[13px] font-bold text-brand">
            Source: {e.source}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ))}
      {note.links.map((l) => (
        <p key={l.href} className="m-0">
          See also:{" "}
          <Link href={l.href} className="font-bold text-brand" data-note-link>
            {l.label}
          </Link>
        </p>
      ))}
      {note.tools.map((t) => (
        <p key={t.href} className="m-0">
          Free tool:{" "}
          <Link href={t.href} className="font-bold text-brand" data-note-tool>
            {t.label}
          </Link>
        </p>
      ))}
      {note.external.map((e) => (
        <p key={e.href} className="m-0">
          Guidance:{" "}
          <a href={e.href} target="_blank" rel="noopener noreferrer" className="font-bold text-brand" data-note-external>
            {e.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ))}
    </div>
  );
}
