"use client";

import { useEffect, useState } from "react";
import { brand } from "@/config/brand";

const OPEN = 8;
const CLOSE = 20;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Whether the team is working right now, in UK time (Mon–Sat, 8am–8pm). Pure: exported for tests. */
export function ukStatus(now: Date): { open: boolean; text: string } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(now);
  const day = DAYS.indexOf(parts.find((p) => p.type === "weekday")?.value ?? "Mon");
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const workday = day >= 1 && day <= 6;
  if (workday && hour >= OPEN && hour < CLOSE) return { open: true, text: `We’re working now, until 8pm UK time` };
  let next = day;
  if (!workday || hour >= CLOSE) next = (day + 1) % 7;
  if (next === 0) next = 1;
  const when = next === day ? "today" : next === (day + 1) % 7 ? "tomorrow" : DAY_NAMES[next];
  return { open: false, text: `We’re offline. Back ${when} at 8am UK time` };
}

/** Live "working now" pill. Shows the hours until it has run in the browser, so server and client markup match. */
export function OpenNow() {
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const tick = () => setStatus(ukStatus(new Date()));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="m-0 inline-flex items-center gap-2.5 rounded-full bg-grey-50 px-4 py-2 text-[13px] font-semibold text-grey-700" aria-live="polite" data-open-now>
      <span className="relative flex size-2.5" aria-hidden="true">
        {status?.open && <span className="absolute inset-0 animate-ping rounded-full bg-pink opacity-60 motion-reduce:animate-none" />}
        <span className={`relative size-2.5 rounded-full ${status && !status.open ? "bg-grey-400" : "bg-pink"}`} />
      </span>
      {status ? status.text : brand.hours.label}
    </p>
  );
}
