"use client";

import { useState } from "react";
import { brand } from "@/config/brand";
import { formatMoney, onboardingFee, prices } from "@/config/pricing";
import { cn } from "@/lib/cn";
import { Tick } from "@/components/ui/Marks";
import { sameWork } from "../content";

const LADDER = [1000, 2000, 3000, 4000, 5000];

/** Monthly fee vs commission, on the visitor's own numbers. Uses the starting Run price, so it never overstates savings. */
export function CommissionCompare() {
  const [income, setIncome] = useState(2500);
  const [rateText, setRateText] = useState("20");
  const [props, setProps] = useState(1);

  const rate = Math.min(60, Math.max(0, parseFloat(rateText) || 0));
  const run = prices.run;
  const commission = (income * rate) / 100;
  const monthlyDiff = (commission - run) * props;
  const yearCommission = commission * 12 * props;
  const yearOurs = (run * 12 + onboardingFee) * props;
  const yearDiff = yearCommission - yearOurs;
  const max = Math.max(commission, run, 1);
  const ladderMax = Math.max(...LADDER.map((v) => (v * rate) / 100), run, 1);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Inputs + monthly bars */}
      <div className="flex flex-col rounded-[28px] bg-white p-7 md:p-9">
        <div className="grid gap-6">
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <label htmlFor="cc-income" className="text-[15px] font-semibold text-navy">
                Monthly booking income per property
              </label>
              <span className="text-[22px] font-bold tracking-[-0.03em] text-navy">{formatMoney(income)}</span>
            </div>
            <input
              id="cc-income"
              type="range"
              min={500}
              max={8000}
              step={100}
              value={income}
              onChange={(e) => setIncome(Number(e.target.value))}
              className="w-full accent-[#14212B]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cc-rate" className="mb-2 block text-[14px] font-semibold text-navy">
                Commission rate (%)
              </label>
              <input
                id="cc-rate"
                type="number"
                inputMode="decimal"
                min={0}
                max={60}
                value={rateText}
                onChange={(e) => setRateText(e.target.value)}
                className="h-12 w-full rounded-full bg-grey-50 px-5 text-[17px] font-semibold text-navy ring-1 ring-grey-200 outline-none focus:bg-white focus:ring-2 focus:ring-navy"
              />
              <p className="m-0 mt-1.5 text-[12.5px] text-grey-500">Example. Enter the rate you were quoted.</p>
            </div>
            <div>
              <p className="m-0 mb-2 text-[14px] font-semibold text-navy" id="cc-props-label">
                Properties
              </p>
              <div className="flex h-12 items-center justify-between rounded-full bg-grey-50 px-2 ring-1 ring-grey-200" role="group" aria-labelledby="cc-props-label">
                <button type="button" aria-label="Fewer properties" onClick={() => setProps((n) => Math.max(1, n - 1))} className="size-9 cursor-pointer rounded-full bg-white text-lg font-semibold text-navy">
                  −
                </button>
                <span className="text-[17px] font-semibold text-navy" aria-live="polite">
                  {props}
                </span>
                <button type="button" aria-label="More properties" onClick={() => setProps((n) => Math.min(20, n + 1))} className="size-9 cursor-pointer rounded-full bg-white text-lg font-semibold text-navy">
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-9 grid gap-5" aria-live="polite">
          <p className="m-0 text-[14px] font-semibold text-grey-500">Per property, per month</p>
          <Bar label="Commission model" value={commission} max={max} tone="grey" note={`${rate}% of ${formatMoney(income)}, rises with income`} />
          <Bar label={`${brand.name} Run`} value={run} max={max} tone="navy" note="Fixed fee, stays the same" />
        </div>

        <div className="mt-auto pt-9">
          <p className="m-0 mb-3 text-[14px] font-semibold text-grey-500">
            Your first year{props > 1 ? `, ${props} properties` : ""}
          </p>
          <dl className="m-0 grid gap-2.5 rounded-2xl bg-grey-50 p-5 text-[14px]">
            <Row t={`Commission, 12 months`} v={formatMoney(yearCommission)} />
            <Row t={`Run, 12 months`} v={formatMoney(run * 12 * props)} />
            <Row t="Onboarding, one-off" v={formatMoney(onboardingFee * props)} />
            <div className="mt-1 flex justify-between gap-3 border-t border-grey-200 pt-3">
              <dt className="font-semibold text-navy">{yearDiff >= 0 ? "You keep" : "Commission costs less by"}</dt>
              <dd className="m-0 font-bold text-navy">{formatMoney(Math.abs(yearDiff))}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Result + ladder */}
      <div className="ui-dark flex flex-col rounded-[28px] p-7 md:p-9" aria-live="polite">
        {yearDiff > 0 ? (
          <>
            <p className="m-0 text-[15px] font-semibold text-grey-400">In your first year, you’d keep</p>
            <p className="m-0 mt-2 text-[clamp(48px,6vw,68px)] leading-none font-bold tracking-[-0.05em] text-white">
              {formatMoney(yearDiff)}
            </p>
            <p className="m-0 mt-3 text-[15px] leading-[1.55] text-grey-400">
              more than with commission, after our one-off onboarding fee. That’s{" "}
              <span className="font-semibold text-white">{formatMoney(monthlyDiff)} a month</span> from year two.
            </p>
          </>
        ) : (
          <>
            <p className="m-0 text-[15px] font-semibold text-grey-400">On these numbers</p>
            <p className="m-0 mt-2 text-[34px] leading-[1.1] font-bold tracking-[-0.04em] text-white">Commission costs less.</p>
            <p className="m-0 mt-3 text-[15px] leading-[1.55] text-grey-400">
              A fixed fee helps most as your income grows. Move the slider to see where it changes.
            </p>
          </>
        )}

        <p className="m-0 mt-9 mb-4 text-[14px] font-semibold text-white">As your income grows</p>
        <div className="grid gap-3">
          {LADDER.map((v) => {
            const c = (v * rate) / 100;
            return (
              <div key={v} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 text-[13px]">
                <span className="text-grey-400">{formatMoney(v)}</span>
                <span className="grid gap-1">
                  <span className="flex items-center gap-2">
                    <span className="h-2 rounded-full bg-white/30" style={{ width: `${Math.max(2, (c / ladderMax) * 100)}%` }} />
                    <span className="whitespace-nowrap text-grey-400">{formatMoney(c)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-2 rounded-full bg-pink" style={{ width: `${Math.max(2, (run / ladderMax) * 100)}%` }} />
                    <span className="whitespace-nowrap text-white">{formatMoney(run)}</span>
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <p className="m-0 mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-grey-400">
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-white/30" /> Commission at {rate}%
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-pink" /> {brand.name} Run
          </span>
        </p>

        <div className="mt-auto border-t border-white/10 pt-6">
          <p className="m-0 mb-3 mt-8 text-[14px] font-semibold text-white">The same daily remote work, at a fixed price</p>
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {sameWork.map((w) => (
              <li key={w} className="flex items-start gap-2 text-[13.5px] text-grey-400">
                <Tick size={16} className="mt-px" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Row({ t, v }: { t: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-grey-500">{t}</dt>
      <dd className="m-0 font-semibold text-navy">{v}</dd>
    </div>
  );
}

function Bar({ label, value, max, tone, note }: { label: string; value: number; max: number; tone: "grey" | "navy"; note: string }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-semibold text-navy">{label}</span>
        <span className="text-[24px] font-bold tracking-[-0.03em] text-navy">{formatMoney(value)}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-grey-100">
        <div
          className={cn("h-3 rounded-full transition-[width] duration-500", tone === "navy" ? "bg-navy" : "bg-grey-400")}
          style={{ width: `${Math.max(2, (value / max) * 100)}%` }}
        />
      </div>
      <p className="m-0 mt-1.5 text-[12.5px] text-grey-500">{note}</p>
    </div>
  );
}
