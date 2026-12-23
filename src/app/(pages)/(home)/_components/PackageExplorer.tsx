"use client";

import { useState } from "react";
import { anchors } from "@/config/navigation";
import { prices, showPrice } from "@/config/pricing";
import { services, type PackageKey } from "@/content/services";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";
import { SmartLink } from "@/components/ui/SmartLink";
import { packageIntro } from "../content";

const TABS: PackageKey[] = ["run", "grow", "build"];

export function PackageExplorer() {
  const [pk, setPk] = useState<PackageKey>("run");
  const intro = packageIntro[pk];
  const items = services.filter((s) => s.pack === pk);

  return (
    <div className="grid grid-cols-1 items-start gap-14 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="md:sticky transition-[top] duration-300 ease-out md:top-[calc(var(--hdr,0px)+1.5rem)]">
        <p className="ui-eyebrow">Everything we can take off your plate</p>
        <h2 className="ui-h2">
          Run it, grow it, or <span className="ui-accent">build systems</span>
        </h2>
        <p className="ui-lead mt-5 mb-9">
          One property virtual assistant team for every part of your short-term rental business. Choose a package, or
          just the services you need.
        </p>
        <div role="tablist" aria-label="Packages" className="mb-5 inline-flex gap-1 rounded-full bg-grey-200/70 p-1">
          {TABS.map((k) => {
            const on = pk === k;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="package-panel"
                onClick={() => setPk(k)}
                className={cn(
                  "min-h-10 min-w-[84px] cursor-pointer rounded-full border-none px-5 text-sm font-semibold transition-colors",
                  on ? "bg-white text-navy shadow-[0_2px_8px_rgba(20,33,43,0.12)]" : "bg-transparent text-grey-500 hover:text-navy",
                )}
              >
                {packageIntro[k].title}
              </button>
            );
          })}
        </div>
        <div className="rounded-[24px] bg-white p-7">
          <p className="m-0 mb-2 text-[26px] font-bold tracking-[-0.035em] text-navy">{intro.title}</p>
          <p className="m-0 mb-4 text-[15px] leading-[1.6] text-grey-500">{intro.who}</p>
          <p className="m-0 text-sm font-semibold text-navy">
            From {showPrice(prices[pk])} {intro.unit}
          </p>
        </div>
      </div>

      <div id="package-panel" role="tabpanel" className="grid overflow-hidden rounded-[28px] bg-white px-3 md:px-4">
        {items.map((i) => (
          <SmartLink
            key={i.id}
            href={anchors.service(i.id)}
            className="group grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-5 border-b border-grey-100 px-3 py-6 text-navy no-underline last:border-b-0 hover:text-navy"
          >
            <span className="flex size-12 items-center justify-center rounded-[14px] bg-grey-50">
              <Icon name={i.icon} color="#14212B" />
            </span>
            <span>
              <span className="mb-1 block text-[18px] font-semibold tracking-[-0.02em]">{i.name}</span>
              <span className="block text-[15px] text-grey-500">{i.summary}</span>
            </span>
            <span className="text-2xl leading-none text-grey-400 transition-[color,transform] group-hover:translate-x-1 group-hover:text-pink" aria-hidden="true">›</span>
          </SmartLink>
        ))}
      </div>
    </div>
  );
}
