"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { ICONS } from "@/lib/icons";
import { trackResource } from "@/lib/resources/analytics";
import type { CardData } from "@/lib/resources/logic";
import { formats, jobs, type FormatKey, type JobKey } from "@/lib/resources/types";
import { formatIcon } from "@/components/layout/ResourcesMenu";

export function LineIcon({ name, size = 16, className }: { name: string; size?: number; className?: string }) {
  const d = (ICONS as Record<string, string>)[name] ?? ICONS.doc;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const FormatChip = ({ format, className }: { format: FormatKey; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1 rounded-full bg-grey-50 px-2.5 py-[3px] text-[12px] font-semibold text-navy ring-1 ring-grey-200", className)} data-format-chip={format}>
    <LineIcon name={formatIcon[format]} size={13} />
    {formats[format].label}
  </span>
);

export const FreeChip = () => <span className="rounded-full bg-grey-100 px-2.5 py-[3px] text-[12px] font-semibold text-navy">Free</span>;
export const NewBadge = () => (
  <span className="rounded-full bg-pink px-2.5 py-[3px] text-[12px] font-semibold text-navy" data-new-badge>
    New
  </span>
);

export const JobChip = ({ job }: { job: JobKey }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-grey-50 px-2.5 py-[3px] text-[12px] font-semibold text-navy ring-1 ring-grey-200" data-job-chip={job}>
    <span className="size-[7px] rounded-full" style={{ background: jobs[job].c }} />
    {jobs[job].t}
  </span>
);

/**
 * A first-page thumbnail: the uploaded preview image (lazy, fixed size, so
 * nothing jumps), or a plain paper cover with the title and format icon.
 */
export function Cover({ card, eager, className, mini }: { card: Pick<CardData, "title" | "format" | "job" | "preview">; eager?: boolean; className?: string; mini?: boolean }) {
  const accent = jobs[card.job].c;
  return (
    <div className={cn("relative aspect-[1/1.3] w-full overflow-hidden rounded-[8px] bg-white shadow-[0_1px_0_rgba(20,33,43,0.05),0_14px_30px_-14px_rgba(20,33,43,0.3)]", className)} data-cover>
      {card.preview ? (
        // eslint-disable-next-line @next/next/no-img-element -- served from our storage through a short redirect; fixed size, lazy
        <img src={card.preview.src} width={card.preview.width} height={card.preview.height} alt={card.preview.alt} loading={eager ? "eager" : "lazy"} decoding="async" className="size-full object-cover object-top" />
      ) : (
        <div className="flex size-full flex-col p-[9%]" aria-hidden="true">
          <span className="block h-[5px] w-[34%] rounded-full" style={{ background: accent }} />
          {mini ? <span className="mt-[10%] block h-[6px] w-[70%] rounded-full bg-navy/70" /> : <span className="mt-[10%] block text-[clamp(11px,1.5vw,15px)] leading-tight font-semibold tracking-[-0.01em] text-navy">{card.title}</span>}
          <span className="mt-[8%] grid gap-[6px]">
            {[92, 78, 86, 64, 80].map((w, i) => (
              <span key={i} className="flex items-center gap-[6px]">
                <span className="size-[8px] flex-none rounded-[2px] border border-grey-300" />
                <span className="block h-[4px] rounded-full bg-grey-100" style={{ width: `${w}%` }} />
              </span>
            ))}
          </span>
          <span className="mt-auto flex items-center justify-between text-grey-400">
            <LineIcon name={formatIcon[card.format]} size={18} />
            {!mini && <span className="text-[10px] font-semibold tracking-[1px] uppercase">VA for BnB</span>}
          </span>
        </div>
      )}
    </div>
  );
}

/** A resource on the shelf: thumbnail, title, "for…" line, format and pages, updated, New, Free, and "Get it free →". Same tab. */
export function ResourceCard({ card, from = "hub", eager }: { card: CardData; from?: "hub" | "related" | "pack"; eager?: boolean }) {
  if (card.comingSoon)
    return (
      <article className="relative flex min-w-0 flex-col" data-resource-card={card.slug} data-job={card.job} data-format={card.format} data-coming-soon>
        <div className="relative px-[12%] pt-5 opacity-60 grayscale-[40%]">
          <Cover card={card} />
        </div>
        <div className="relative z-[1] -mt-1 flex flex-1 flex-col gap-2 rounded-[20px] bg-white/70 p-5 ring-1 ring-grey-200 ring-inset">
          <div className="flex flex-wrap items-center gap-1.5">
            <FormatChip format={card.format} className="opacity-80" />
            <span className="rounded-full bg-grey-50 px-2.5 py-[3px] text-[12px] font-semibold text-grey-500">Coming soon</span>
          </div>
          <h3 className="m-0 text-[17px] leading-snug font-semibold tracking-[-0.02em] text-grey-500">{card.title}</h3>
          {card.forLine && <p className="m-0 text-[14px] leading-[1.5] text-grey-400">{card.forLine}</p>}
        </div>
      </article>
    );
  return (
    <article className="group relative flex min-w-0 flex-col" data-resource-card={card.slug} data-job={card.job} data-format={card.format}>
      <div className="relative rounded-t-[14px] px-[12%] pt-5 pb-0">
        <Cover card={card} eager={eager} className="transition-transform duration-200 group-hover:-translate-y-1" />
        <span className="absolute top-3 left-3 flex gap-1">{card.isNew && <NewBadge />}</span>
      </div>
      <div className="relative z-[1] -mt-1 flex flex-1 flex-col gap-2 rounded-[20px] bg-white p-5 transition-shadow group-hover:shadow-[0_12px_32px_rgba(20,33,43,0.08)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <FormatChip format={card.format} />
          <FreeChip />
        </div>
        <h3 className="m-0 text-[17px] leading-snug font-semibold tracking-[-0.02em]">
          <Link href={card.href} className="text-navy no-underline after:absolute after:inset-0 hover:text-navy" onClick={() => trackResource("resource_clicked", { slug: card.slug, from })}>
            {card.title}
          </Link>
        </h3>
        {card.forLine && <p className="m-0 text-[14px] leading-[1.5] text-grey-500">{card.forLine}</p>}
        <p className="m-0 mt-auto flex flex-wrap gap-x-2 text-[12.5px] text-grey-500">
          {card.count && <span>{card.count}</span>}
          {card.count && card.updated && <span aria-hidden="true">·</span>}
          {card.updated && <span data-updated>{card.updated}</span>}
        </p>
        <span className="text-[14px] font-semibold text-navy" aria-hidden="true">
          Get it free <span className="text-pink">›</span>
        </span>
      </div>
    </article>
  );
}

/** A starter pack card: fanned covers of its first resources, then the button. */
export function PackCard({ title, description, href, count, covers, comingSoon }: { title: string; description: string; href: string; count: number; covers: Pick<CardData, "title" | "format" | "job" | "preview">[]; comingSoon?: boolean }) {
  return (
    <article className={cn("flex flex-col rounded-[28px] bg-white p-8", comingSoon && "opacity-70 ring-1 ring-grey-200 ring-inset")} data-pack-card={href} data-coming-soon={comingSoon || undefined}>
      <div className="relative mb-5 h-[120px]" aria-hidden="true">
        {covers.slice(0, 3).map((c, i) => (
          <div key={i} className="absolute top-0 w-[78px]" style={{ left: `${i * 46}px`, transform: `rotate(${(i - 1) * 5}deg)`, zIndex: 3 - i }}>
            <Cover card={c} mini />
          </div>
        ))}
      </div>
      <span className="self-start rounded-full bg-grey-100 px-3 py-1 text-[12px] font-semibold text-navy">
        {comingSoon ? "Coming soon" : `${count} ${count === 1 ? "resource" : "resources"} · Free`}
      </span>
      <h3 className="m-0 mt-5 text-[24px] leading-tight font-semibold tracking-[-0.03em] text-navy">{title}</h3>
      <p className="m-0 mt-2 mb-7 flex-1 text-[15px] leading-[1.55] text-grey-500">{description}</p>
      {comingSoon ? (
        <span className="ui-btn ui-btn-secondary w-full cursor-default opacity-60" aria-disabled="true">
          Coming soon
        </span>
      ) : (
        <Link href={href} className="ui-btn ui-btn-secondary w-full" onClick={() => trackResource("resource_clicked", { slug: href.split("/").pop(), from: "pack" })}>
          Get the pack
        </Link>
      )}
    </article>
  );
}

/** A free tool card ("Pair it with a free tool", "Make it yours"). */
export function ToolCard({ name, q, href, icon, job, cta = "Open the tool →" }: { name: string; q: string; href: string; icon: string; job: JobKey; cta?: string }) {
  return (
    <Link href={href} className="group flex min-h-11 flex-col gap-2 rounded-[24px] bg-grey-50 p-6 text-navy no-underline transition-shadow hover:text-navy hover:shadow-[0_12px_32px_rgba(20,33,43,0.08)]" data-tool-card={href} data-job={job}>
      <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-navy text-white">
        <LineIcon name={icon} size={20} />
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.02em]">{name}</span>
      <span className="text-[14.5px] leading-[1.5] text-grey-500">{q}</span>
      <span className="mt-auto pt-3 text-[14px] font-semibold">
        {cta.replace(/\s*→$/, "")} <span className="text-pink">›</span>
      </span>
    </Link>
  );
}
