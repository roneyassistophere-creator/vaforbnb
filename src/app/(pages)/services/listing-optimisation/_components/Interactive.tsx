"use client";

import { useEffect, useState, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { handoffKey, readHandoffData } from "@/lib/tools/handoff";
import { useActiveSection } from "@/components/service/ServiceToc";
import { needs, readinessChecks, tour } from "../content";

const ids: string[] = tour.map(([id]) => id);

function Sparkle({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="#F0595A" />
    </svg>
  );
}

/** Sticky nav as a photo tour: a strip of numbered thumbnails, the current one framed in pink. */
export function PhotoTourNav() {
  const active = useActiveSection(ids);
  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/85 backdrop-blur-xl">
      <div className="wrap flex h-[64px] items-center gap-4">
        <span className="hidden flex-none text-[14px] font-semibold tracking-[-0.01em] text-navy xl:inline">Listing optimisation</span>
        <nav aria-label="On this page" className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tour.map(([id, l], i) => {
            const on = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "flex flex-none items-center gap-2 rounded-[12px] p-1 pr-3 text-[12px] font-medium whitespace-nowrap transition-colors",
                  on ? "bg-navy text-white" : "text-grey-500 hover:bg-grey-50 hover:text-navy",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-[9px] text-[11px] font-semibold tabular-nums",
                    on ? "bg-pink text-white" : i % 3 === 0 ? "bg-grey-200 text-grey-500" : i % 3 === 1 ? "bg-grey-100 text-grey-500" : "bg-grey-300 text-grey-700",
                  )}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {l}
              </a>
            );
          })}
        </nav>
        <a href="#audit" className="ui-btn ui-btn-primary ui-btn-sm hidden min-h-[34px] flex-none px-4 text-[13px] sm:inline-flex">
          Free audit
        </a>
      </div>
    </div>
  );
}

/** How AI search sees a listing: pick a guest need, toggle vague vs AI-ready. */
export function AiSimulator() {
  const [need, setNeed] = useState(2);
  const [mode, setMode] = useState<"vague" | "ready">("ready");
  const nd = needs[need];
  const ready = mode === "ready";
  const rows = ready ? nd.ready : nd.vague;

  return (
    <div className="mt-20 rounded-[36px] bg-navy p-6 text-white md:p-12">
      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2">
        <div>
          <p className="ui-eyebrow text-white/70">Try it: how AI search sees a listing</p>
          <h3 className="m-0 mb-6 text-[30px] leading-[1.15] font-bold tracking-[-0.035em] md:text-[36px]">Pick what a guest asks for</h3>
          <div className="mb-[22px] flex flex-wrap gap-2" role="group" aria-label="Guest needs">
            {needs.map((n, i) => (
              <button
                key={n.t}
                type="button"
                aria-pressed={need === i}
                onClick={() => setNeed(i)}
                className={cn(
                  "min-h-10 cursor-pointer rounded-full border px-3.5 text-[13px] font-medium transition-colors",
                  need === i ? "border-white bg-white text-navy" : "border-white/20 bg-transparent text-white/80 hover:border-white/50",
                )}
              >
                {n.t}
              </button>
            ))}
          </div>
          <div className="mb-6 flex min-h-14 items-center gap-3 rounded-full bg-white px-5 text-navy">
            <Sparkle />
            <span className="text-[15px]">“{nd.q}”</span>
          </div>
          <p className="m-0 mb-2.5 text-[13px] font-medium text-white/60">Your listing is written…</p>
          <div className="inline-flex gap-1 rounded-full bg-white/10 p-1" role="group" aria-label="Listing version">
            {(
              [
                ["vague", "Vaguely"],
                ["ready", "AI-ready"],
              ] as const
            ).map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-pressed={mode === k}
                onClick={() => setMode(k)}
                className={cn("min-h-[42px] cursor-pointer rounded-full border-none px-[18px] text-sm font-medium", mode === k ? "bg-pink text-white" : "bg-transparent text-white/75")}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="m-0 mt-6 text-[12px] leading-[1.6] text-white/45">Illustration of the logic, not Airbnb’s actual system. Airbnb hasn’t published how AI search matches listings.</p>
        </div>
        <div className="rounded-[28px] bg-white p-6 text-navy md:p-7" aria-live="polite">
          <div className="mb-4 flex items-center gap-3.5">
            <div className="size-16 flex-none rounded-[14px] bg-grey-200" />
            <div>
              <p className="m-0 mb-1 text-base font-semibold">{nd.title}</p>
              <p className="m-0 text-[13px] text-grey-500">Entire flat · 2 guests</p>
            </div>
          </div>
          <div className={cn("mb-4 rounded-[14px] px-4 py-3", ready ? "bg-[#FDECEC]" : "bg-grey-50")}>
            <p className="m-0 mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-pink">
              <Sparkle size={14} />
              AI summary
            </p>
            <p className={cn("m-0 text-sm leading-normal", ready ? "text-navy" : "text-grey-500")}>
              {ready
                ? nd.ready
                    .map((r) => r[1])
                    .slice(0, 2)
                    .join(" · ")
                : "Cosy flat in a great location, close to everything."}
            </p>
          </div>
          <p className="m-0 mb-2 text-[13px] font-semibold">Evidence for “{nd.short}”</p>
          {rows.map(([k, v]) => (
            <div key={k + v} className="flex items-start gap-3 border-t border-grey-200 py-2.5">
              <span className={cn("flex size-[22px] flex-none items-center justify-center rounded-full text-xs font-bold text-white", ready ? "bg-navy" : "bg-grey-300")} aria-hidden="true">
                {ready ? "✓" : "?"}
              </span>
              <span className="text-sm leading-normal">
                <strong className="font-semibold">{k}:</strong> <span className={ready ? "text-navy" : "text-grey-500"}>{v}</span>
              </span>
            </div>
          ))}
          <div className={cn("mt-4 rounded-[14px] px-4 py-3 text-sm font-medium", ready ? "bg-navy text-white" : "bg-[#FDECEC] text-pink")}>
            {ready ? `Clear evidence in three places: easy to match and summarise for “${nd.short}”.` : `Nothing specific to match. A guest asking for “${nd.short}” may never see this listing.`}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Self-check: 10 items, scored out of 10. */
export function ReadinessCheck() {
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const done = readinessChecks.filter((_, i) => checks[i]).length;
  const label = done >= 9 ? "AI-ready" : done >= 5 ? "Getting there" : "Needs work";
  const lc = done >= 9 ? "text-navy" : done >= 5 ? "text-grey-500" : "text-pink";
  return (
    <div className="rounded-[32px] border border-grey-200 bg-white p-7 md:p-8">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="m-0 text-[14px] font-semibold text-navy">AI-readiness check</p>
        <span className={cn("text-[13px] font-semibold", lc)} aria-live="polite">
          {label}
        </span>
      </div>
      <p className="m-0 mb-2 text-[48px] leading-none font-bold tracking-[-0.045em] text-navy tabular-nums">
        {done}
        <span className="text-lg font-medium tracking-normal text-grey-400"> / 10</span>
      </p>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-grey-100">
        <div className="h-1.5 rounded-full bg-pink transition-[width]" style={{ width: `${done * 10}%` }} />
      </div>
      <div className="grid gap-1.5">
        {readinessChecks.map((t, i) => {
          const on = !!checks[i];
          return (
            <button
              key={t}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => setChecks((c) => ({ ...c, [i]: !on }))}
              className={cn(
                "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[12px] border-none px-3 py-2.5 text-left text-sm leading-[1.45] text-navy transition-colors",
                on ? "bg-grey-50" : "bg-white hover:bg-grey-50",
              )}
            >
              <span
                className={cn("flex size-5 flex-none items-center justify-center rounded-[6px] border-[1.5px] text-xs font-bold text-white", on ? "border-pink bg-pink" : "border-grey-300 bg-white")}
              >
                {on ? "✓" : ""}
              </span>
              {t}
            </button>
          );
        })}
      </div>
      <a href="#audit" className="ui-btn ui-btn-primary mt-5 w-full">
        Get a free AI-readiness audit
      </a>
      {isLive(scorer) && (
        <a href={toolLink(scorer!)} className="ui-btn ui-btn-secondary mt-2 w-full" data-scorer-link>
          Get your full readiness score (free tool)
        </a>
      )}
    </div>
  );
}

const scorer = toolById("ai-readiness-listing-scorer");

type AuditPrefill = { score: number; band: string; town: string };
const checkPrefill = (d: unknown): AuditPrefill | null => {
  if (!d || typeof d !== "object") return null;
  const o = d as Partial<AuditPrefill>;
  if (typeof o.score !== "number" || o.score < 0 || o.score > 100 || typeof o.band !== "string") return null;
  return { score: Math.round(o.score), band: o.band.slice(0, 30), town: typeof o.town === "string" ? o.town.slice(0, 80) : "" };
};

/** Free listing audit request (opens the visitor's email app). */
export function AuditForm() {
  const [sent, setSent] = useState(false);
  // Score, band and town the host chose to share from the AI-readiness scorer (never listing text).
  const [prefill, setPrefill] = useState<AuditPrefill | null>(null);
  useEffect(() => {
    // Read once after hydration: saved on this device by the scorer.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefill(readHandoffData("audit-prefill", checkPrefill)?.data ?? null);
  }, []);
  const dropPrefill = () => {
    try {
      window.localStorage.removeItem(handoffKey("audit-prefill"));
    } catch {
      // ignore
    }
    setPrefill(null);
  };
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [
      `Listing link: ${d.get("listing") ?? ""}`,
      `First name: ${d.get("name") ?? ""}`,
      `Number of listings: ${d.get("count") ?? ""}`,
      `Email: ${d.get("email") ?? ""}`,
      ...(prefill ? [`AI-readiness score: ${prefill.score} / 100 (${prefill.band})${prefill.town ? `, ${prefill.town}` : ""}`] : []),
    ].join("\n");
    window.location.href = `mailto:${brand.contact.email}?subject=${encodeURIComponent("Free listing audit")}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const field = "field rounded-[12px]";
  return (
    <form onSubmit={onSubmit} aria-label="Free listing audit" className="flex flex-col gap-4 rounded-[32px] bg-white p-7 text-navy md:p-9">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Your listing link
        <input name="listing" type="url" required placeholder="https://airbnb.co.uk/rooms/…" className={field} />
      </label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          First name
          <input name="name" type="text" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Number of listings
          <input name="count" type="number" min={1} className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Email
        <input name="email" type="email" required className={field} />
      </label>
      {prefill && (
        <div className="flex flex-wrap items-center gap-2 rounded-[14px] bg-[#FDECEC] px-4 py-3 text-sm text-navy" data-audit-prefill>
          <span className="flex-1">
            Included: your AI-readiness score <strong>{prefill.score} / 100</strong> ({prefill.band}){prefill.town ? `, ${prefill.town}` : ""}.
          </span>
          <button type="button" onClick={dropPrefill} className="min-h-11 cursor-pointer border-none bg-transparent p-0 text-sm font-semibold text-pink underline">
            Don’t include
          </button>
        </div>
      )}
      <button type="submit" className="ui-btn ui-btn-pink mt-1 w-full">
        Audit my listing
      </button>
      <p className="m-0 text-center text-[13px] text-grey-500" role="status">
        {sent ? `Your email app should open. If not, email us at ${brand.contact.email}.` : "Free. No obligation. Report within 48 hours (Mon–Sat)."}
      </p>
    </form>
  );
}
