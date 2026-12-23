"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { replies, stays } from "../content";

const STAR = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z";

export function Stars({ n, size = 16, empty = "#E2E2E6" }: { n: number; size?: number; empty?: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path d={STAR} fill={i <= n ? "#F0595A" : empty} />
        </svg>
      ))}
    </span>
  );
}

/**
 * The page's own navigation: five stars that fill as you read down the page,
 * pinned to the top, with the free audit one tap away.
 */
export function StarProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  const filled = p * 5;

  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/85 backdrop-blur-xl">
      <div className="wrap flex h-[56px] items-center gap-4">
        <span className="hidden text-[15px] font-semibold tracking-[-0.015em] text-navy sm:inline">Review management</span>
        <span className="flex items-center gap-1 sm:ml-3" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => {
            const f = Math.min(1, Math.max(0, filled - i));
            return (
              <svg key={i} width="18" height="18" viewBox="0 0 24 24">
                <defs>
                  <clipPath id={`star-fill-${i}`}>
                    <rect x="0" y="0" width={24 * f} height="24" />
                  </clipPath>
                </defs>
                <path d={STAR} fill="#E2E2E6" />
                <path d={STAR} fill="#F0595A" clipPath={`url(#star-fill-${i})`} />
              </svg>
            );
          })}
        </span>
        <a href="#audit" className="ui-btn ui-btn-primary ui-btn-sm ml-auto min-h-[34px] px-4 text-[13px]">
          Free review audit
        </a>
      </div>
    </div>
  );
}

/** Same 3-star review, defensive vs professional reply. */
export function ReplySimulator() {
  const [mode, setMode] = useState<"good" | "bad">("good");
  const r = replies[mode];
  const good = mode === "good";

  return (
    <>
      <div className="mx-auto mb-14 max-w-[820px] text-center">
        <p className="ui-eyebrow">How we reply to a bad review</p>
        <h2 className="ui-h2">
          Same review. Two replies. <span className="ui-accent">Which would you book?</span>
        </h2>
        <div className="mt-10 inline-flex flex-wrap gap-1 rounded-full bg-white/10 p-1" role="group" aria-label="Choose reply style">
          {(["bad", "good"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={mode === k}
              onClick={() => setMode(k)}
              className={cn(
                "min-h-10 cursor-pointer rounded-full border-none px-5 text-[14px] font-medium transition-colors",
                mode === k ? "bg-white text-navy" : "bg-transparent text-white hover:text-white",
              )}
            >
              {replies[k].label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-2" aria-live="polite">
        <div className="rounded-[32px] bg-white p-7 text-navy md:p-9">
          <div className="mb-4">
            <Stars n={3} size={22} />
          </div>
          <p className="m-0 mb-6 text-[21px] leading-[1.4] font-semibold tracking-[-0.02em]">“Great location, but the oven was dirty and the shower was barely warm.”</p>
          <div className={cn("rounded-[22px] p-5 transition-colors", good ? "bg-grey-50" : "bg-[#FDECEC]")}>
            <p className="m-0 mb-2 text-[13px] font-semibold text-navy">Response from your host</p>
            <p className="m-0 text-[16px] leading-[1.65] text-grey-700">{r.t}</p>
          </div>
        </div>
        <div className={cn("flex flex-col justify-between gap-6 rounded-[32px] p-7 transition-colors md:p-9", good ? "bg-pink text-navy" : "bg-white/[0.06] text-white")}>
          <div>
            <p className={cn("m-0 mb-4 text-[13px] font-medium", good ? "text-navy/70" : "text-grey-400")}>What a future guest thinks</p>
            <p className="m-0 text-[30px] leading-[1.15] font-semibold tracking-[-0.035em] md:text-[38px]">“{r.verdict}”</p>
          </div>
          <div className="grid gap-3">
            {r.pts.map((p) => (
              <p key={p} className={cn("m-0 flex gap-3 text-[15px] leading-[1.55]", good ? "text-navy" : "text-grey-300")}>
                <span
                  className={cn("flex size-[22px] flex-none items-center justify-center rounded-full text-[12px] font-semibold", good ? "bg-navy text-white" : "bg-white/15 text-white")}
                  aria-hidden="true"
                >
                  {good ? "✓" : "!"}
                </span>
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/** Pick how the stay went; see how we'd ask for a review. */
export function StaySelector({ heading }: { heading: ReactNode }) {
  const [idx, setIdx] = useState(0);
  const s = stays[idx];
  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        {heading}
        <div className="grid gap-1" role="group" aria-label="How the stay went">
          {stays.map((x, i) => (
            <button
              key={x.t}
              type="button"
              aria-pressed={idx === i}
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[18px] border-none px-5 text-left text-[16px] font-medium transition-colors",
                idx === i ? "bg-white text-navy shadow-[0_4px_16px_rgba(20,33,43,0.08)]" : "bg-transparent text-grey-500 hover:text-navy",
              )}
            >
              {x.t}
              <span className="size-2.5 flex-none rounded-full" style={{ background: x.dot }} />
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <div className="rounded-[32px] bg-white p-7 md:p-9">
          <p className="m-0 mb-2 text-[13px] font-medium text-grey-500">What we do</p>
          <p className="m-0 mb-6 text-[19px] leading-[1.45] font-semibold tracking-[-0.015em] text-navy">{s.do}</p>
          <div className="rounded-[22px_22px_22px_6px] bg-grey-50 px-5 py-4 text-[15px] leading-[1.65] text-grey-700">{s.msg}</div>
          <p className="m-0 mt-3 text-[12px] text-grey-500">Example message. Written fresh for each guest.</p>
        </div>
        <p className="m-0 mt-5 border-l-2 border-pink pl-5 text-[15px] leading-[1.6] text-grey-500">
          <strong className="font-semibold text-navy">Honest note:</strong> Airbnb prompts every guest to review on check-out day anyway. The aim isn’t to stop anyone reviewing; it’s that every guest
          leaves feeling heard, with any problem already solved.
        </p>
      </div>
    </div>
  );
}
