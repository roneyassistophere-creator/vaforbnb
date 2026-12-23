"use client";

import { useState } from "react";
import { brand } from "@/config/brand";
import { formatMoney, onboardingFee, prices, showPrice, PRICE_PLACEHOLDER, type PriceKey } from "@/config/pricing";
import { cn } from "@/lib/cn";
import { SmartLink } from "@/components/ui/SmartLink";
import { addOns } from "../content";

/** Run for N properties, plus optional Grow and Build services. Run is one package. */
export function Estimator() {
  const [props, setProps] = useState(2);
  const [add, setAdd] = useState<PriceKey[]>([]);

  const runP = prices.run;
  const chosen = addOns.filter((a) => add.includes(a.key));
  const allSet = [runP, ...chosen.map((a) => prices[a.key])].every((n) => n > 0);

  let monthly = runP * props;
  let oneOff = onboardingFee * props;
  chosen.forEach((a) => {
    if (a.type === "monthly") monthly += prices[a.key];
    else oneOff += prices[a.key];
  });

  const monthlyLines = [
    { t: `Run package × ${props}`, v: runP > 0 ? formatMoney(runP * props) : PRICE_PLACEHOLDER },
    ...chosen.filter((a) => a.type === "monthly").map((a) => ({ t: a.t, v: showPrice(prices[a.key]) })),
  ];
  const oneOffLines = [
    { t: `Onboarding × ${props}`, v: onboardingFee > 0 ? formatMoney(onboardingFee * props) : PRICE_PLACEHOLDER },
    ...chosen.filter((a) => a.type === "oneoff").map((a) => ({ t: a.t, v: showPrice(prices[a.key]) })),
  ];

  const quoteHref = `mailto:${brand.contact.email}?subject=${encodeURIComponent("Exact quote request")}&body=${encodeURIComponent(
    `Properties: ${props}\nRun package: yes\nGrow and Build services: ${chosen.map((a) => a.t).join(", ") || "none"}\n`,
  )}`;

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="rounded-[28px] bg-grey-50 p-7 md:p-9">
        <p className="m-0 mb-1 text-[17px] font-semibold text-navy" id="props-label">
          1. How many properties?
        </p>
        <p className="m-0 mb-5 text-[14px] text-grey-500">Every property gets the full Run package.</p>
        <div className="mb-10 flex flex-wrap items-center gap-4" role="group" aria-labelledby="props-label">
          <button
            type="button"
            aria-label="Fewer properties"
            onClick={() => setProps((n) => Math.max(1, n - 1))}
            className="size-12 cursor-pointer rounded-full bg-white text-xl font-semibold text-navy ring-1 ring-grey-200 hover:ring-navy"
          >
            −
          </button>
          <span className="min-w-[56px] text-center text-[40px] font-bold tracking-[-0.04em] text-navy" aria-live="polite">
            {props}
          </span>
          <button
            type="button"
            aria-label="More properties"
            onClick={() => setProps((n) => Math.min(50, n + 1))}
            className="size-12 cursor-pointer rounded-full bg-white text-xl font-semibold text-navy ring-1 ring-grey-200 hover:ring-navy"
          >
            +
          </button>
          <span className="text-[15px] text-grey-500">{props === 1 ? "property" : "properties"}</span>
        </div>

        <p className="m-0 mb-1 text-[17px] font-semibold text-navy">2. Add Grow or Build services</p>
        <p className="m-0 mb-5 text-[14px] text-grey-500">Optional. Each one is separate.</p>
        <div className="grid gap-2.5">
          {addOns.map((a) => {
            const on = add.includes(a.key);
            return (
              <button
                key={a.key}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setAdd((cur) => (on ? cur.filter((x) => x !== a.key) : [...cur, a.key]))}
                className={cn(
                  "flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 text-left text-navy transition-shadow",
                  on ? "ring-2 ring-navy" : "ring-1 ring-grey-200 hover:ring-grey-300",
                )}
              >
                <span className="flex items-center gap-3.5">
                  <span
                    className={cn(
                      "flex size-[22px] flex-none items-center justify-center rounded-full text-[12px] text-white",
                      on ? "bg-navy" : "ring-1 ring-grey-300",
                    )}
                    aria-hidden="true"
                  >
                    {on ? "✓" : ""}
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold">{a.t}</span>
                    <span className="block text-[13px] text-grey-500">{a.s}</span>
                  </span>
                </span>
                <span className="text-[14px] font-semibold whitespace-nowrap">
                  {showPrice(prices[a.key])}
                  <span className="font-normal text-grey-500">{a.type === "monthly" ? " /mo" : " one-off"}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="ui-dark rounded-[28px] p-7 md:p-9 lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]" aria-live="polite">
        <p className="m-0 mb-6 text-[14px] font-semibold text-grey-400">Your estimate</p>

        <p className="m-0 text-[14px] text-grey-400">Monthly</p>
        <p className="m-0 mb-4 text-[52px] leading-[1.1] font-bold tracking-[-0.045em] text-white">
          {allSet ? formatMoney(monthly) : PRICE_PLACEHOLDER}
        </p>
        <div className="mb-7 grid gap-2.5 border-b border-white/10 pb-7">
          {monthlyLines.map((l) => (
            <Line key={l.t} {...l} />
          ))}
        </div>

        <p className="m-0 text-[14px] text-grey-400">One-off, paid once</p>
        <p className="m-0 mb-4 text-[32px] leading-[1.15] font-bold tracking-[-0.04em] text-white">
          {allSet ? formatMoney(oneOff) : PRICE_PLACEHOLDER}
        </p>
        <div className="mb-8 grid gap-2.5">
          {oneOffLines.map((l) => (
            <Line key={l.t} {...l} />
          ))}
        </div>

        <SmartLink href={quoteHref} className="ui-btn ui-btn-pink mb-4 w-full">
          Get my exact quote
        </SmartLink>
        <p className="m-0 text-[13px] leading-[1.55] text-grey-400">
          Estimate only. The more properties you have with us, the lower the price per property. We’ll confirm yours on a free call.
        </p>
      </div>
    </div>
  );
}

function Line({ t, v }: { t: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 text-[14px]">
      <span className="text-grey-400">{t}</span>
      <span className="font-semibold text-white">{v}</span>
    </div>
  );
}
