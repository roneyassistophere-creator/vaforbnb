"use client";

import { useEffect, useRef, useState } from "react";
import { toolSlug } from "@/content/tools/cleaningChecklistId";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { photoName, runSummary, summaryText, untickedSafety, type Checklist, type HistoryEntry, type Library, type Run, type Setup } from "@/lib/tools/cleaning-checklist";

type WakeLock = { release: () => Promise<void> };
const pad = (n: number) => String(n).padStart(2, "0");
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const mmss = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:` : ""}${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};
const elapsedOf = (r: Run, now: number) => r.elapsed + (r.runningSince ? now - r.runningSince : 0);
const BIG = "min-h-14 rounded-[14px] px-4 text-[16px] font-bold";

/** A fresh run; its id is set when the timer first starts (never during render). */
export const newRun = (setup: Setup): Run => ({ id: "", property: setup.propertyName.trim(), cleanType: setup.cleanType, date: "", start: "", finish: "", elapsed: 0, runningSince: null, ticked: [], report: { damage: "", missing: "", lowStock: [], maintenance: "", notes: "" }, finished: false });

/** Full-screen, on-site checklist: one area at a time, big taps, timer, report and summary. Everything stays on the device. */
export function PhoneMode({ list, setup, lib, run, setRun, history, onFinished, onClose }: { list: Checklist; setup: Setup; lib: Library; run: Run; setRun: (r: Run) => void; history: HistoryEntry[]; onFinished: (e: HistoryEntry) => void; onClose: () => void }) {
  const [area, setArea] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [awake, setAwake] = useState<"" | "on" | "off">("");
  const [copied, setCopied] = useState(false);
  const lock = useRef<WakeLock | null>(null);
  const sections = list.sections;
  const sec = sections[Math.min(area, sections.length - 1)];
  const tasks = sections.filter((s) => s.area !== "report").flatMap((s) => s.items);
  const done = tasks.filter((i) => run.ticked.includes(i.key)).length;
  const secDone = sec.items.filter((i) => run.ticked.includes(i.key)).length;
  const date = run.date || localDate(new Date(now));

  // Keep the screen on if the device allows it.
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLock> } };
    if (!nav.wakeLock) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- feature check in the browser
      setAwake("off");
      return;
    }
    nav.wakeLock
      .request("screen")
      .then((l) => {
        lock.current = l;
        setAwake("on");
      })
      .catch(() => setAwake("off"));
    return () => void lock.current?.release().catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!run.runningSince) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [run.runningSince]);

  const start = () => {
    const d = new Date();
    setRun({ ...run, id: run.id || Math.random().toString(36).slice(2, 10), date: run.date || localDate(d), start: run.start || clock(d), runningSince: d.getTime() });
    setNow(d.getTime());
    if (!run.start) track("phone_mode_started", toolSlug, { type: setup.cleanType });
  };
  const pause = () => {
    const t = Date.now();
    setRun({ ...run, elapsed: elapsedOf(run, t), runningSince: null });
    setNow(t);
  };
  const tick = (key: string) => setRun({ ...run, ticked: run.ticked.includes(key) ? run.ticked.filter((k) => k !== key) : [...run.ticked, key] });
  const finish = () => {
    const d = new Date();
    const r: Run = { ...run, date: run.date || localDate(d), start: run.start || clock(d), finish: clock(d), elapsed: elapsedOf(run, d.getTime()), runningSince: null, finished: true };
    setRun(r);
    const s = runSummary(r, list);
    onFinished({ date: r.date, minutes: Math.round(r.elapsed / 60000), done: s.done, total: s.total, issues: s.issues.length, cleanType: r.cleanType });
    track("phone_mode_finished", toolSlug, { type: setup.cleanType, count: s.done });
  };

  if (run.finished) {
    const s = runSummary(run, list);
    const text = summaryText(s, lib);
    const unsafe = untickedSafety(run, list);
    return (
      <Shell onClose={onClose} title="Finished">
        <div className="grid gap-4" data-finish>
          <p className="m-0 rounded-[14px] bg-cream p-4 text-[16px] leading-[1.6]" data-summary>
            {text}
          </p>
          {unsafe.length > 0 && (
            <div className="rounded-[14px] bg-coral-50 p-4 text-[15px]" data-unticked-safety>
              <b>Safety checks not ticked:</b> {unsafe.map((u) => `${u.text} (${u.section})`).join("; ")}
            </div>
          )}
          <button
            type="button"
            className={cn(BIG, "bg-violet text-white")}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
            data-copy-summary
          >
            {copied ? "Copied" : "Copy summary"}
          </button>
          <span className="sr-only-label" aria-live="polite">
            {copied ? "Summary copied" : ""}
          </span>
          <button type="button" className={cn(BIG, "border-2 border-ink bg-white")} onClick={() => setRun(newRun(setup))} data-new-run>
            Start a new run
          </button>
          <History history={history} list={list} />
        </div>
      </Shell>
    );
  }

  const running = !!run.runningSince;
  const elapsed = elapsedOf(run, now);
  return (
    <Shell onClose={onClose} title={setup.propertyName.trim() || "Cleaning checklist"}>
      <div className="grid gap-3">
        <div className="flex items-center gap-2">
          <span className="min-w-[88px] font-mono text-[22px] font-extrabold" data-timer aria-label={`Time ${mmss(elapsed)}`}>
            {mmss(elapsed)}
          </span>
          {running ? (
            <button type="button" className={cn(BIG, "flex-1 border-2 border-ink bg-white")} onClick={pause} data-pause>
              Pause
            </button>
          ) : (
            <button type="button" className={cn(BIG, "flex-1 bg-violet text-white")} onClick={start} data-start>
              {run.start ? "Resume" : "Start"}
            </button>
          )}
          <button type="button" className={cn(BIG, "flex-1 bg-ink text-white")} onClick={finish} data-finish-run>
            Finish
          </button>
        </div>
        {awake === "off" && <p className="m-0 text-[12px] text-muted">This device won&apos;t keep the screen on automatically. Your ticks are saved as you go.</p>}
        <p className="m-0 text-[15px] font-bold" aria-live="polite" data-progress>
          {sec.title} {secDone}/{sec.items.length} · Overall {done}/{tasks.length}
        </p>
        <div className="h-2 rounded-full bg-fog" aria-hidden="true">
          <div className="h-2 rounded-full bg-violet" style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} />
        </div>
        {sec.items.some((i) => i.photo !== "none") && <p className="m-0 text-[12px] text-muted">Photo names: {lib.rules.photoNaming}</p>}
        {sec.area === "report" ? (
          <ReportFields run={run} setRun={setRun} setup={setup} />
        ) : (
          <ul className="m-0 grid list-none gap-2 p-0">
            {sec.items.map((it, n) => {
              const on = run.ticked.includes(it.key);
              return (
                <li key={it.key}>
                  <button type="button" role="checkbox" aria-checked={on} aria-label={`${sec.title}, task ${n + 1} of ${sec.items.length}: ${it.text}${it.safety ? ". Safety check" : ""}${on ? ". Done" : ""}`} onClick={() => tick(it.key)} className={cn("flex min-h-14 w-full items-start gap-3 rounded-[14px] border-2 px-3 py-3 text-left", on ? "border-green bg-green-25" : "border-line bg-white")} data-phone-task={it.key}>
                    <span aria-hidden="true" className={cn("mt-0.5 grid size-7 flex-none place-items-center rounded-[8px] border-2 text-[16px] font-extrabold", on ? "border-green bg-green text-white" : "border-ink")}>
                      {on ? "✓" : ""}
                    </span>
                    <span className="grid gap-1">
                      <span className="text-[16px] leading-snug font-semibold">
                        {it.safety && <span className="mr-1.5 rounded-md bg-coral-50 px-1.5 text-[11px] font-extrabold text-brand">SAFETY</span>}
                        {it.text}
                        {it.en ? " (EN)" : ""}
                      </span>
                      {(it.photo === "before" || it.photo === "both") && <span className="text-[13px] text-violet">📷 Take a before photo: name it {photoName(date, setup.propertyName, sec.title, "before", lib)}</span>}
                      {(it.photo === "after" || it.photo === "both") && (
                        <span className="text-[13px] text-violet" data-photo-hint>
                          📷 Take an after photo: name it {photoName(date, setup.propertyName, sec.title, "after", lib)}
                        </span>
                      )}
                      {it.notes && <span className="text-[13px] text-muted">{it.notes}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="sticky bottom-0 flex gap-2 bg-white py-2">
          <button type="button" className={cn(BIG, "flex-1 border-2 border-ink bg-white disabled:opacity-40")} disabled={area === 0} onClick={() => setArea(area - 1)} data-prev-area>
            ← Back
          </button>
          {area < sections.length - 1 ? (
            <button type="button" className={cn(BIG, "flex-1 bg-violet text-white")} onClick={() => setArea(area + 1)} data-next-area>
              Next: {sections[area + 1].title}
            </button>
          ) : (
            <button type="button" className={cn(BIG, "flex-1 bg-ink text-white")} onClick={finish}>
              Finish
            </button>
          )}
        </div>
      </div>
    </Shell>
  );
}

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={`Phone checklist: ${title}`} className="fixed inset-0 z-[60] overflow-y-auto bg-white" data-phone-mode>
      <div className="mx-auto grid max-w-[640px] gap-3 px-4 pt-3 pb-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="m-0 truncate text-[20px] font-extrabold">{title}</h2>
          <button type="button" className="min-h-14 min-w-14 rounded-[14px] border-2 border-line text-[15px] font-bold" onClick={onClose} data-close-phone>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ReportFields({ run, setRun, setup }: { run: Run; setRun: (r: Run) => void; setup: Setup }) {
  const set = (k: keyof Run["report"], v: string | string[]) => setRun({ ...run, report: { ...run.report, [k]: v } });
  const field = (k: "damage" | "missing" | "maintenance" | "notes", label: string, hint: string) => (
    <label className="grid gap-1.5 text-[16px] font-bold">
      {label}
      <span className="text-[13px] font-normal text-muted">{hint}</span>
      <textarea rows={2} className="field min-h-14 p-3 text-[16px] font-normal" value={run.report[k]} onChange={(e) => set(k, e.target.value)} data-report={k} />
    </label>
  );
  return (
    <div className="grid gap-4" data-report-fields>
      {field("damage", "Damage", "What, where, and was a photo taken? One per line.")}
      {field("missing", "Missing items", "One per line.")}
      <fieldset className="m-0 grid gap-2 border-none p-0">
        <legend className="mb-1 p-0 text-[16px] font-bold">Low stock</legend>
        {setup.restock.map((r) => (
          <label key={r.name} className="flex min-h-14 items-center gap-3 rounded-[14px] border-2 border-line px-3 text-[16px]">
            <input type="checkbox" className="size-6" checked={run.report.lowStock.includes(r.name)} onChange={(e) => set("lowStock", e.target.checked ? [...run.report.lowStock, r.name] : run.report.lowStock.filter((x) => x !== r.name))} data-low={r.name} />
            {r.name}
          </label>
        ))}
      </fieldset>
      {field("maintenance", "Maintenance needed", "One per line.")}
      {field("notes", "Notes for the host", "Anything else.")}
    </div>
  );
}

function History({ history, list }: { history: HistoryEntry[]; list: Checklist }) {
  if (!history.length) return null;
  return (
    <div className="grid gap-2" data-history>
      <h3 className="m-0 text-[16px] font-extrabold">Recent runs (this device)</h3>
      <p className="m-0 text-[13px] text-muted">Our estimate: {list.estimate}.</p>
      <table className="w-full border-collapse text-[14px]">
        <thead className="text-[12px] text-muted uppercase">
          <tr>
            <th className="py-1 text-left">Date</th>
            <th className="py-1 text-left">Time</th>
            <th className="py-1 text-left">Done</th>
            <th className="py-1 text-left">Issues</th>
          </tr>
        </thead>
        <tbody>
          {history.map((h, i) => (
            <tr key={i} className="border-t border-line">
              <td className="py-1.5">{h.date}</td>
              <td className="py-1.5">
                {Math.floor(h.minutes / 60)} h {h.minutes % 60} m
              </td>
              <td className="py-1.5">
                {h.done}/{h.total}
              </td>
              <td className="py-1.5">{h.issues}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
