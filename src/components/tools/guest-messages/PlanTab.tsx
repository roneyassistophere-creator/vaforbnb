"use client";

import { useMemo, useState } from "react";
import { Toggle } from "@/components/tools/Toggle";
import { toolSlug } from "@/content/tools/guestMessagesId";
import { track } from "@/lib/analytics";
import { toCsv } from "@/lib/tools/csv";
import { downloadText } from "@/lib/tools/download";
import { buildPlan, channels, type Channel, type Content, type PlanItem, type Profile, type Tone } from "@/lib/tools/guest-messages";
import { copyText } from "./Preview";

export const planText = (items: PlanItem[]) => items.map((p) => `${p.step}. ${p.situation.label} (${p.at})${p.subject && p.text.includes("Best wishes") ? `\nSubject: ${p.subject}` : ""}\n${p.text}`).join("\n\n");
export const planCsv = (items: PlanItem[], email: boolean) => toCsv(["step", "send timing", "subject", "message"], items.map((p) => [String(p.step), p.at, email ? p.subject : "", p.text]), { bom: true });

export function PlanTab({ content, profile, tone }: { content: Content; profile: Profile; tone: Tone }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [channel, setChannel] = useState<Channel>("airbnb");
  const [guestName, setGuestName] = useState("");
  const [register, setRegister] = useState(false);
  const [copied, setCopied] = useState("");
  const dateError = checkIn && checkOut && checkOut <= checkIn ? "Check-out must be after check-in." : "";
  const items = useMemo(
    () => buildPlan(profile, { checkIn: dateError ? undefined : checkIn || undefined, checkOut: dateError ? undefined : checkOut || undefined, guestRegister: register, channel, tone, length: channel === "direct-sms" ? "brief" : "standard", guestName }, content),
    [profile, checkIn, checkOut, register, channel, tone, guestName, content, dateError],
  );
  const flash = (s: string) => {
    setCopied(s);
    setTimeout(() => setCopied(""), 2500);
  };
  const file = `guest-message-plan${checkIn ? `-${checkIn}` : ""}`;

  return (
    <div className="grid gap-5" data-plan>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1.5 text-sm font-bold">
          Check-in date (optional)
          <input type="date" className="field min-h-12" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} data-plan-checkin />
        </label>
        <label className="grid gap-1.5 text-sm font-bold">
          Check-out date (optional)
          <input type="date" className="field min-h-12" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} data-plan-checkout />
        </label>
        <label className="grid gap-1.5 text-sm font-bold">
          Channel
          <select className="field min-h-12" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
            {channels
              .filter((c) => c.id !== "public-reply")
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-bold">
          Guest name (optional)
          <input className="field min-h-12" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
        </label>
      </div>
      {dateError && (
        <p className="m-0 text-sm font-bold text-brand" role="alert">
          {dateError}
        </p>
      )}
      <Toggle checked={register} onChange={setRegister} label="I keep a guest register (adds the guest details request)" />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-coral min-h-12"
          data-plan-copy-all
          onClick={async () => {
            if (await copyText(planText(items))) flash("all");
            track("plan_copied", toolSlug, { type: channel, count: items.length });
          }}
        >
          {copied === "all" ? "Copied" : "Copy all"}
        </button>
        <button
          type="button"
          className="btn btn-outline min-h-12"
          onClick={() => {
            downloadText(`${file}.txt`, planText(items));
            track("plan_downloaded", toolSlug, { type: "txt" });
          }}
        >
          Download as text
        </button>
        <button
          type="button"
          className="btn btn-outline min-h-12"
          data-plan-csv
          onClick={() => {
            downloadText(`${file}.csv`, planCsv(items, channel === "direct-email"), "text/csv");
            track("plan_downloaded", toolSlug, { type: "csv" });
          }}
        >
          Download CSV
        </button>
        <span className="sr-only-label" aria-live="polite">
          {copied ? "Copied" : ""}
        </span>
      </div>
      <ol className="m-0 grid list-none gap-3 p-0">
        {items.map((p) => (
          <li key={p.situation.id} className="grid gap-2 rounded-[16px] border border-line bg-white p-4" data-plan-step={p.situation.id}>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="grid size-7 place-items-center rounded-full bg-violet-50 text-[13px] font-extrabold text-violet">{p.step}</span>
              <b className="text-[16px]">{p.situation.label}</b>
              <span className="text-sm font-bold text-violet" data-plan-at>
                {p.at}
              </span>
              <button
                type="button"
                className="ml-auto min-h-11 rounded-[10px] border border-line px-3 text-sm font-bold"
                onClick={async () => {
                  if (await copyText(p.text)) flash(p.situation.id);
                  track("message_copied", toolSlug, { type: p.situation.id, area: channel });
                }}
              >
                {copied === p.situation.id ? "Copied" : "Copy"}
              </button>
            </div>
            {channel === "direct-email" && p.subject && <p className="m-0 text-sm">Subject: {p.subject}</p>}
            <p className="m-0 rounded-[12px] bg-cream p-3 text-sm whitespace-pre-wrap">{p.text}</p>
            <p className="m-0 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
              {p.check.issues.map((i) => (
                <span key={i.type} className={i.severity === "blocking" ? "font-bold text-brand" : "text-amber"}>
                  {i.severity === "blocking" ? "✕" : "⚠"} {i.label}
                </span>
              ))}
              {!p.check.issues.length && <span className="text-green">✓ All checks passed</span>}
            </p>
          </li>
        ))}
      </ol>
      <p className="m-0 text-[13px] text-muted">Suggested send times are a starting point. Paste each message into your platform&apos;s scheduled messages and adjust the timing to your guests.</p>
    </div>
  );
}
