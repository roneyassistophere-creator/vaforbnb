"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** [section id, short label] pairs, in page order. */
export type TocItems = ReadonlyArray<readonly [string, string]>;

export type TocCta = {
  title?: string;
  text: string;
  label: string;
  href: string;
};

/** Tracks which section is currently being read. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        // The first section (in page order) inside the reading band wins.
        const first = ids.find((id) => visible.has(id));
        if (first) setActive(first);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/** Numbered "On this page" links, as designed on the finance check page. */
export function TocNav({ items }: { items: TocItems }) {
  const [ids] = useState(() => items.map(([id]) => id));
  const active = useActiveSection(ids);

  return (
    <nav aria-label="On this page">
      {items.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "location" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-full px-3.5 py-2 text-[14px] font-medium tracking-[-0.01em] text-grey-500 no-underline transition-colors hover:bg-grey-50 hover:text-navy",
            active === id && "bg-grey-50 text-navy",
          )}
        >
          <span className={cn("size-1.5 flex-none rounded-full bg-grey-300 transition-colors", active === id && "bg-pink")} aria-hidden="true" />
          {label}
        </a>
      ))}
    </nav>
  );
}

/** Dark call-to-action card under the links. */
export function TocCard({ title = "Prefer we do it?", text, label, href }: TocCta) {
  return (
    <div className="mt-6 rounded-[22px] bg-navy p-5 text-white">
      <p className="m-0 mb-1.5 text-[15px] font-semibold tracking-[-0.01em]">{title}</p>
      <p className="m-0 mb-4 text-[13px] leading-[1.55] text-grey-400">{text}</p>
      <a href={href} className="ui-btn ui-btn-pink ui-btn-sm w-full">
        {label}
      </a>
    </div>
  );
}

/**
 * Service page body with a sticky "On this page" sidebar on the left.
 * The sidebar shows from 1180px; below that the content runs full width.
 * Sections keep their own full-bleed backgrounds inside the content column.
 */
export function ServiceTocLayout({ items, cta, children }: { items: TocItems; cta: TocCta; children: ReactNode }) {
  return (
    <div className="toc:grid toc:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="hidden border-r border-grey-100 toc:block">
        <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] max-h-dvh overflow-y-auto px-4 pt-10 pb-8">
          <p className="m-0 mb-3 ml-3.5 text-[13px] font-semibold text-grey-400">On this page</p>
          <TocNav items={items} />
          <TocCard {...cta} />
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
