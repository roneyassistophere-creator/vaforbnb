"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { buildSteps, builderVsCustom, channelManagers, faq, localNav, sources, themes, type SourceKey, type ThemeKey } from "../content";

/* "The browser": product-page pieces (browser windows, segmented controls, finish pickers). */

/** The page's own navigation: a product bar pinned while you scroll, marking the section you're in. */
export function ProductBar() {
  const [ids] = useState<string[]>(() => localNav.map(([id]) => id));
  const active = useActiveSection(ids);
  const row = useRef<HTMLDivElement>(null);
  // On narrow screens the links scroll sideways: keep the current one in view (without moving the page).
  useEffect(() => {
    const box = row.current;
    const link = box?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!box || !link || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: link.offsetLeft - (box.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);
  return (
    <nav aria-label="On this page" className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/80 backdrop-blur-xl">
      <div className="wrap flex h-[52px] items-center gap-4 lg:gap-6">
        <span className="hidden flex-none text-[17px] font-semibold tracking-[-0.02em] text-navy md:inline">Direct booking websites</span>
        <div ref={row} className="relative -mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 md:justify-end lg:gap-2 [&::-webkit-scrollbar]:hidden">
          {localNav.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className={cn(
                "flex-none rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap no-underline transition-colors",
                active === id ? "bg-navy text-white" : "text-grey-500 hover:text-navy",
              )}
            >
              {label}
            </a>
          ))}
        </div>
        <a href="#call" className="ui-btn ui-btn-pink ui-btn-sm hidden min-h-[30px] flex-none px-3.5 text-[12px] sm:inline-flex">
          Book a call
        </a>
      </div>
    </nav>
  );
}

/** Browser window chrome. */
export function Win({ url, right, children, className }: { url?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[22px] bg-white shadow-[0_30px_80px_-24px_rgba(20,33,43,0.28)] ring-1 ring-grey-200", className)}>
      <div className="flex items-center gap-2 border-b border-grey-100 bg-grey-50 px-4 py-3">
        <span className="size-3 rounded-full bg-grey-300" />
        <span className="size-3 rounded-full bg-grey-300" />
        <span className="size-3 rounded-full bg-grey-300" />
        {url && (
          <span className="mx-auto flex max-w-[360px] flex-1 items-center justify-center gap-1.5 truncate rounded-[8px] bg-white px-3 py-1 text-[12px] font-medium text-grey-500 ring-1 ring-grey-200">
            <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
              <rect x="5" y="10" width="14" height="10" rx="2" fill="#6E6E73" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#6E6E73" strokeWidth="2.4" />
            </svg>
            {url}
          </span>
        )}
        {right}
      </div>
      {children}
    </div>
  );
}

/** Apple-style segmented control. */
export function Segmented<K extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: K;
  onChange: (k: K) => void;
  options: readonly (readonly [K, string])[];
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex flex-wrap gap-1 rounded-full bg-grey-100 p-1", className)} role="group" aria-label={label}>
      {options.map(([k, t]) => (
        <button
          key={k}
          type="button"
          aria-pressed={value === k}
          onClick={() => onChange(k)}
          className={cn(
            "min-h-10 cursor-pointer rounded-full border-none px-4 text-[14px] font-medium tracking-[-0.01em] transition-all",
            value === k ? "bg-white text-navy shadow-[0_2px_8px_rgba(20,33,43,0.12)]" : "bg-transparent text-grey-500 hover:text-navy",
          )}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/** Hero: preview a site for your business type and style. */
export function PreviewBuilder() {
  const [type, setType] = useState<"db" | "pm">("db");
  const [theme, setTheme] = useState<ThemeKey>("coastal");
  const th = themes[theme];
  const isDb = type === "db";
  const brandName = th.names[0];

  return (
    <div>
      <Win url={`${brandName.toLowerCase().replace(/[^a-z]/g, "")}.co.uk`} className="mx-auto max-w-[1040px]">
        <div className="px-5 pt-5 pb-7 transition-colors duration-500 md:px-10 md:pt-7 md:pb-10" style={{ background: th.bg, color: th.fg }} aria-live="polite">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[18px] font-semibold tracking-[-0.02em]">{brandName}</span>
            <span className="flex flex-wrap items-center gap-5 text-[13px] font-medium">
              {(isDb ? ["Stays", "Local guide", "About"] : ["Portfolio", "For landlords", "About"]).map((n) => (
                <span key={n} className="max-sm:hidden">
                  {n}
                </span>
              ))}
              <span className="rounded-full px-3.5 py-1.5 font-semibold" style={{ background: th.acc, color: th.accFg }}>
                {isDb ? "Book now" : "List your property"}
              </span>
            </span>
          </div>
          <p className="m-0 mb-3 max-w-[600px] text-[30px] leading-[1.06] font-bold tracking-[-0.04em] md:text-[46px]">
            {isDb ? "Book direct. Best stays, no booking fees." : "We manage short lets that guests love and owners trust."}
          </p>
          <p className="m-0 mb-7 max-w-[460px] text-[15px] opacity-75">{isDb ? "Live availability, secure payment, a host who replies." : "Fully managed short lets for landlords. [Your city]."}</p>
          <div className="mb-8 flex max-w-[600px] flex-wrap items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_8px_24px_rgba(20,33,43,0.08)]">
            {["Check-in · 14 Nov", "Check-out · 17 Nov", "2 guests"].map((x) => (
              <span key={x} className="flex-[1_1_100px] px-3 py-2 text-[12px] text-grey-500">
                {x}
              </span>
            ))}
            <span className="rounded-full px-4 py-2 text-[12px] font-semibold" style={{ background: th.acc, color: th.accFg }}>
              {isDb ? "Check availability" : "Book a stay"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="overflow-hidden rounded-[16px] bg-white text-navy">
                <div className="h-20 transition-colors duration-500 md:h-32" style={{ background: th.imgs[i - 1] }} />
                <div className="p-3">
                  <p className="m-0 mb-0.5 truncate text-[13px] font-semibold">{th.names[i]}</p>
                  <p className="m-0 truncate text-[12px] text-grey-500">{isDb ? "from £[X] / night" : "Managed since [year]"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Win>

      {/* Controls under the "device", like choosing a finish. */}
      <div className="mt-10 flex flex-col items-center gap-6 md:flex-row md:justify-center md:gap-12">
        <Segmented
          label="Business type"
          value={type}
          onChange={setType}
          options={[
            ["db", "Direct bookings"],
            ["pm", "Property manager"],
          ]}
        />
        <div className="flex items-center gap-4" role="group" aria-label="Style">
          {(Object.keys(themes) as ThemeKey[]).map((k) => (
            <button key={k} type="button" aria-pressed={theme === k} onClick={() => setTheme(k)} className="group flex cursor-pointer flex-col items-center gap-2 border-none bg-transparent p-0">
              <span
                className={cn("size-8 rounded-full ring-1 ring-grey-300 ring-offset-[3px] transition-all", theme === k ? "ring-2 ring-navy" : "group-hover:ring-grey-400")}
                style={{ background: themes[k].bg }}
              />
              <span className={cn("text-[12px] font-medium", theme === k ? "text-navy" : "text-grey-500")}>{themes[k].label}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="m-0 mt-5 text-center text-[13px] text-grey-500">A playful preview, not a template. Every site we build is designed for your brand.</p>
    </div>
  );
}

/** Click dates to book them from a channel; every calendar mirrors it. */
export function SyncDemo() {
  const [source, setSource] = useState<SourceKey>("airbnb");
  const [booked, setBooked] = useState<Record<number, SourceKey>>({ 3: "airbnb", 4: "airbnb", 9: "booking" });
  const days = Array.from({ length: 14 }, (_, i) => i + 1);
  const n = Object.keys(booked).length;
  const toggle = (d: number) =>
    setBooked((b) => {
      const nb = { ...b };
      if (nb[d]) delete nb[d];
      else nb[d] = source;
      return nb;
    });

  return (
    <div className="mx-auto max-w-[1000px] rounded-[32px] bg-white p-5 shadow-[0_30px_80px_-30px_rgba(20,33,43,0.2)] md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[14px] font-medium text-grey-500">Booking from</span>
          <Segmented label="Booking comes from" value={source} onChange={setSource} options={(Object.keys(sources) as SourceKey[]).map((k) => [k, sources[k].t] as const)} />
        </div>
        <button type="button" onClick={() => setBooked({})} className="ui-btn ui-btn-secondary ui-btn-sm">
          Clear
        </button>
      </div>
      <div className="mb-7 grid grid-cols-7 gap-1.5 md:grid-cols-14" role="group" aria-label="November dates">
        {days.map((d) => {
          const b = booked[d];
          const s = b ? sources[b] : null;
          return (
            <button
              key={d}
              type="button"
              onClick={() => toggle(d)}
              aria-label={`November ${d}${s ? `, booked on ${s.t}` : ", available"}`}
              aria-pressed={!!b}
              className="min-h-12 cursor-pointer rounded-[12px] border-none p-0 text-[14px] font-semibold transition-colors"
              style={{ background: s ? s.c : "#F5F5F7", color: s ? s.fg : "#14212B" }}
            >
              {d}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3" aria-hidden="true">
        {["Airbnb calendar", "Booking.com calendar", "Your website calendar"].map((t) => (
          <div key={t} className="rounded-[20px] bg-grey-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[14px] font-semibold text-navy">{t}</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-grey-500">
                <span className="size-1.5 rounded-full bg-navy" />
                Synced
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((d) => {
                const s = booked[d] ? sources[booked[d]] : null;
                return (
                  <span
                    key={d}
                    className="flex h-[26px] items-center justify-center rounded-[7px] text-[10px] font-semibold transition-colors"
                    style={{ background: s ? s.c : "#FFFFFF", color: s ? s.fg : "#6E6E73" }}
                  >
                    {s ? s.i : d}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="m-0 mt-5 text-center text-[13px] text-grey-500" aria-live="polite">
        {n} {n === 1 ? "night" : "nights"} booked · the same dates are blocked on every channel, so no double bookings. Illustration.
      </p>
    </div>
  );
}

/** Channel manager list "plugged into" a site preview. */
export function PlugBoard() {
  const [idx, setIdx] = useState(0);
  const cm = channelManagers[idx];
  return (
    <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,0.9fr)_120px_minmax(0,1.1fr)] md:gap-0">
      <div className="grid gap-1">
        {channelManagers.map((c, i) => {
          const on = idx === i;
          return (
            <button
              key={c.n}
              type="button"
              aria-pressed={on}
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-[18px] border-none px-5 py-3 text-left transition-colors",
                on ? "bg-navy text-white" : "bg-transparent text-navy hover:bg-grey-50",
              )}
            >
              <span className="text-[17px] font-semibold tracking-[-0.015em]">{c.n}</span>
              <span className={cn("text-[12px] font-medium", on ? "text-grey-400" : "text-grey-500")}>{c.tag}</span>
            </button>
          );
        })}
      </div>
      <div className="hidden h-full items-center justify-center md:flex" aria-hidden="true">
        <span className="size-2 rounded-full bg-pink" />
        <div className="h-px flex-1 bg-[repeating-linear-gradient(90deg,#F0595A_0_6px,transparent_6px_12px)]" />
        <span className="size-2 rounded-full bg-pink" />
      </div>
      <Win
        right={
          <>
            <span className="ml-2 text-[12px] font-medium text-grey-500">yourbrand.co.uk</span>
            <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-navy">
              <span className="size-1.5 rounded-full bg-pink" />
              Connected
            </span>
          </>
        }
      >
        <div className="p-7 md:p-8" aria-live="polite">
          <p className="m-0 mb-3 text-[13px] font-semibold text-grey-500">{cm.n}</p>
          <p className="m-0 mb-4 text-[21px] leading-[1.35] font-semibold tracking-[-0.02em] text-navy">{cm.opt}</p>
          <p className="m-0 text-[15px] leading-[1.6] text-grey-500">
            <strong className="font-semibold text-navy">How we connect it:</strong> {cm.how}
          </p>
        </div>
      </Win>
    </div>
  );
}

/** Builder vs custom comparison. */
export function BuilderVsCustom() {
  const [mode, setMode] = useState<"builder" | "custom">("builder");
  return (
    <>
      <div className="mt-24 mb-8 flex flex-wrap items-end justify-between gap-5">
        <h3 className="m-0 max-w-[560px] text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-navy md:text-[34px]">
          Builder or custom? <span className="text-pink">We’ll recommend honestly.</span>
        </h3>
        <Segmented
          label="Compare options"
          value={mode}
          onChange={setMode}
          options={[
            ["builder", "Channel manager builder"],
            ["custom", "Custom site via API"],
          ]}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
        {builderVsCustom[mode].map((b) => (
          <div key={b.k} className="flex min-h-[170px] flex-col justify-between rounded-[24px] bg-grey-50 p-6">
            <p className="m-0 text-[13px] font-medium text-grey-500">{b.k}</p>
            <div>
              <p className="m-0 mb-4 text-[21px] leading-[1.25] font-semibold tracking-[-0.02em] text-navy">{b.v}</p>
              <div className="h-1 overflow-hidden rounded-full bg-grey-200">
                <div className="h-1 rounded-full bg-navy transition-[width] duration-500" style={{ width: b.w }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/** Checkout mock with deposit / full payment choice. */
export function CheckoutMock() {
  const [pay, setPay] = useState<"deposit" | "full">("deposit");
  const opts = [
    { k: "deposit" as const, t: "Pay 25% deposit now", d: "£120 now · £360 later" },
    { k: "full" as const, t: "Pay in full", d: "£480 now" },
  ];
  return (
    <Win className="w-full max-w-[460px] justify-self-center" url="Secure checkout">
      <div className="grid gap-4 p-6">
        <div className="flex items-center gap-3.5">
          <div className="size-16 flex-none rounded-[14px] bg-grey-100" />
          <div>
            <p className="m-0 text-[16px] font-semibold text-navy">Harbour View Apartment</p>
            <p className="m-0 text-[13px] text-grey-500">14–17 Nov · 3 nights · 2 guests</p>
          </div>
        </div>
        <div className="grid gap-2 border-y border-grey-100 py-4 text-[14px] text-grey-700">
          <div className="flex justify-between">
            <span>3 nights × £150</span>
            <span>£450</span>
          </div>
          <div className="flex justify-between">
            <span>Cleaning</span>
            <span>£30</span>
          </div>
          <div className="flex justify-between font-semibold text-navy">
            <span>Total</span>
            <span>£480</span>
          </div>
        </div>
        <div className="grid gap-2" role="radiogroup" aria-label="Payment option">
          {opts.map((o) => (
            <button
              key={o.k}
              type="button"
              role="radio"
              aria-checked={pay === o.k}
              onClick={() => setPay(o.k)}
              className={cn(
                "flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-[14px] border-none bg-white px-4 text-left text-[14px] text-navy transition-shadow",
                pay === o.k ? "ring-2 ring-navy" : "ring-1 ring-grey-200",
              )}
            >
              <span className="font-semibold">{o.t}</span>
              <span className="text-[13px] text-grey-500">{o.d}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-[13px] font-medium text-navy">
          Discount code
          <input type="text" placeholder="WELCOMEBACK" className="min-h-10 min-w-0 flex-1 rounded-[10px] border border-grey-200 px-3 text-[13px]" />
        </label>
        <label className="flex items-start gap-2 text-[12px] text-grey-500">
          <input type="checkbox" className="mt-0.5 accent-[#14212B]" /> I accept the booking terms, cancellation policy and house rules
        </label>
        <button type="button" className="ui-btn ui-btn-primary w-full">
          Pay {pay === "deposit" ? "£120" : "£480"} now
        </button>
        <p className="m-0 text-center text-[11px] text-grey-500">Illustration. Options depend on your channel manager and payment provider.</p>
      </div>
    </Win>
  );
}

/** Eight build steps with a progress bar. */
export function BuildProgress() {
  const [step, setStep] = useState(4);
  const prog = `${Math.round(((step + 1) / buildSteps.length) * 100)}%`;
  const bs = buildSteps[step];
  return (
    <div className="rounded-[32px] bg-grey-50 p-5 md:p-10">
      <div className="mb-2 flex items-baseline justify-between text-[13px] font-medium text-grey-500">
        <span>
          Step {step + 1} of {buildSteps.length}
        </span>
        <span className="text-navy">{prog} built</span>
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-grey-200">
        <div className="h-1.5 rounded-full bg-pink transition-[width] duration-500" style={{ width: prog }} />
      </div>
      <div className="mb-8 grid grid-cols-4 gap-1.5 md:grid-cols-8" role="tablist" aria-label="Build steps">
        {buildSteps.map((b, i) => {
          const on = i === step;
          const done = i < step;
          return (
            <button
              key={b.s}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setStep(i)}
              className={cn(
                "min-h-14 cursor-pointer rounded-[14px] border-none px-1 py-2 text-[13px] font-semibold transition-colors",
                on ? "bg-navy text-white" : done ? "bg-white text-navy" : "bg-transparent text-grey-400 hover:text-navy",
              )}
            >
              {String(i + 1).padStart(2, "0")}
              <span className="block text-[11px] font-medium max-md:hidden">{b.s}</span>
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-1 items-center gap-4 rounded-[24px] bg-white p-7 md:grid-cols-2 md:gap-10 md:p-10" aria-live="polite">
        <p className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] text-navy md:text-[38px]">{bs.h}</p>
        <p className="m-0 text-[17px] leading-[1.6] text-grey-500">{bs.t}</p>
      </div>
    </div>
  );
}

/** Searchable open FAQ list. */
export function FaqSearch() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase().trim();
  const shown = q ? faq.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : faq;
  return (
    <>
      <label className="mb-4 flex min-h-14 items-center gap-3 rounded-full bg-grey-100 px-5 transition-shadow focus-within:bg-white focus-within:ring-2 focus-within:ring-navy">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="#6E6E73" strokeWidth="2" />
          <path d="M16 16l5 5" stroke="#6E6E73" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="sr-only-label">Search questions</span>
        <input
          type="search"
          placeholder="Search: sync, payments, Airbnb, landlords…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-[52px] min-w-0 flex-1 border-none bg-transparent text-[16px] text-navy outline-none placeholder:text-grey-500"
        />
      </label>
      <p className="m-0 mb-4 px-5 text-[13px] text-grey-500" aria-live="polite">
        {shown.length} of {faq.length} questions
      </p>
      {shown.map((f) => (
        <div key={f.q} className="border-t border-grey-200 py-7">
          <h3 className="m-0 mb-2 text-[18px] font-semibold tracking-[-0.015em] text-navy">{f.q}</h3>
          <p className="m-0 text-[16px] leading-[1.65] text-grey-500">{f.a}</p>
        </div>
      ))}
    </>
  );
}
