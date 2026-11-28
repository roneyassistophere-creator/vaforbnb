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
  <span className={cn("inline-flex items-center gap-1 rounded-full border border-sand-border bg-white px-2 py-[3px] text-[12px] font-bold text-ink", className)} data-format-chip={format}>
    <LineIcon name={formatIcon[format]} size={13} />
    {formats[format].label}
  </span>
);

export const FreeChip = () => <span className="rounded-full bg-green-100 px-2 py-[3px] text-[12px] font-extrabold text-green">Free</span>;
export const NewBadge = () => (
  <span className="rounded-full bg-coral px-2 py-[3px] text-[12px] font-extrabold text-ink" data-new-badge>
    New
  </span>
);

export const JobChip = ({ job }: { job: JobKey }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[12px] font-bold" style={{ background: jobs[job].tint, color: jobs[job].c }} data-job-chip={job}>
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
    <div className={cn("relative aspect-[1/1.3] w-full overflow-hidden rounded-[6px] bg-white shadow-[0_1px_0_rgba(20,33,43,0.06),0_10px_24px_-12px_rgba(20,33,43,0.35)]", className)} data-cover>
      {card.preview ? (
        // eslint-disable-next-line @next/next/no-img-element -- served from our storage through a short redirect; fixed size, lazy
        <img src={card.preview.src} width={card.preview.width} height={card.preview.height} alt={card.preview.alt} loading={eager ? "eager" : "lazy"} decoding="async" className="size-full object-cover object-top" />
      ) : (
        <div className="flex size-full flex-col p-[9%]" aria-hidden="true">
          <span className="block h-[5px] w-[34%] rounded-full" style={{ background: accent }} />
          {mini ? <span className="mt-[10%] block h-[6px] w-[70%] rounded-full bg-ink/70" /> : <span className="mt-[10%] block text-[clamp(11px,1.5vw,15px)] leading-tight font-extrabold text-ink">{card.title}</span>}
          <span className="mt-[8%] grid gap-[6px]">
            {[92, 78, 86, 64, 80].map((w, i) => (
              <span key={i} className="flex items-center gap-[6px]">
                <span className="size-[8px] flex-none rounded-[2px] border border-line-strong" />
                <span className="block h-[4px] rounded-full bg-sand-line" style={{ width: `${w}%` }} />
              </span>
            ))}
          </span>
          <span className="mt-auto flex items-center justify-between text-muted">
            <LineIcon name={formatIcon[card.format]} size={18} />
            {!mini && <span className="text-[10px] font-bold tracking-[1px] uppercase">VA for BnB</span>}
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
        <div className="relative z-[1] -mt-1 flex flex-1 flex-col gap-2 rounded-[14px] border border-dashed border-sand-border bg-white/70 p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <FormatChip format={card.format} className="opacity-80" />
            <span className="rounded-full bg-sand px-2 py-[3px] text-[12px] font-extrabold text-muted">Coming soon</span>
          </div>
          <h3 className="m-0 text-[17px] leading-snug font-extrabold tracking-[-0.2px] text-body">{card.title}</h3>
          {card.forLine && <p className="m-0 text-[14px] leading-[1.5] text-muted">{card.forLine}</p>}
        </div>
      </article>
    );
  return (
    <article className="group relative flex min-w-0 flex-col" data-resource-card={card.slug} data-job={card.job} data-format={card.format}>
      <div className="relative rounded-t-[14px] px-[12%] pt-5 pb-0">
        <Cover card={card} eager={eager} className="transition-transform duration-200 group-hover:-translate-y-1" />
        <span className="absolute top-3 left-3 flex gap-1">{card.isNew && <NewBadge />}</span>
      </div>
      <div className="relative z-[1] -mt-1 flex flex-1 flex-col gap-2 rounded-[14px] border border-sand-line bg-white p-4 shadow-[0_-6px_0_-2px_#e6e1d6]">
        <div className="flex flex-wrap items-center gap-1.5">
          <FormatChip format={card.format} />
          <FreeChip />
        </div>
        <h3 className="m-0 text-[17px] leading-snug font-extrabold tracking-[-0.2px]">
          <Link href={card.href} className="text-ink no-underline after:absolute after:inset-0 hover:text-ink" onClick={() => trackResource("resource_clicked", { slug: card.slug, from })}>
            {card.title}
          </Link>
        </h3>
        {card.forLine && <p className="m-0 text-[14px] leading-[1.5] text-body">{card.forLine}</p>}
        <p className="m-0 mt-auto flex flex-wrap gap-x-2 text-[12.5px] text-muted">
          {card.count && <span>{card.count}</span>}
          {card.count && card.updated && <span aria-hidden="true">·</span>}
          {card.updated && <span data-updated>{card.updated}</span>}
        </p>
        <span className="text-[14px] font-extrabold text-brand" aria-hidden="true">
          Get it free →
        </span>
      </div>
    </article>
  );
}

/** A starter pack card: fanned covers of its first resources, then the button. */
export function PackCard({ title, description, href, count, covers, comingSoon }: { title: string; description: string; href: string; count: number; covers: Pick<CardData, "title" | "format" | "job" | "preview">[]; comingSoon?: boolean }) {
  return (
    <article className={cn("flex flex-col rounded-[20px] border bg-white p-6", comingSoon ? "border-dashed border-sand-border" : "border-sand-line")} data-pack-card={href} data-coming-soon={comingSoon || undefined}>
      <div className="relative mb-5 h-[120px]" aria-hidden="true">
        {covers.slice(0, 3).map((c, i) => (
          <div key={i} className="absolute top-0 w-[78px]" style={{ left: `${i * 46}px`, transform: `rotate(${(i - 1) * 5}deg)`, zIndex: 3 - i }}>
            <Cover card={c} mini />
          </div>
        ))}
      </div>
      <span className="self-start rounded-full bg-sand px-2.5 py-[3px] text-[12px] font-bold text-ink">
        {comingSoon ? "Coming soon" : `${count} ${count === 1 ? "resource" : "resources"} · Free`}
      </span>
      <h3 className="m-0 mt-3 text-xl font-extrabold tracking-[-0.4px]">{title}</h3>
      <p className="m-0 mt-1.5 mb-5 flex-1 text-sm leading-[1.55] text-body">{description}</p>
      {comingSoon ? (
        <span className="btn btn-outline w-full cursor-default opacity-60" aria-disabled="true">
          Coming soon
        </span>
      ) : (
        <Link href={href} className="btn btn-outline w-full" onClick={() => trackResource("resource_clicked", { slug: href.split("/").pop(), from: "pack" })}>
          Get the pack
        </Link>
      )}
    </article>
  );
}

/** A free tool card ("Pair it with a free tool", "Make it yours"). */
export function ToolCard({ name, q, href, icon, job, cta = "Open the tool →" }: { name: string; q: string; href: string; icon: string; job: JobKey; cta?: string }) {
  return (
    <Link href={href} className="group flex min-h-11 flex-col gap-2 rounded-[18px] border border-sand-line bg-white p-5 text-ink no-underline hover:border-ink hover:text-ink" data-tool-card={href}>
      <span className="flex size-10 items-center justify-center rounded-[12px]" style={{ background: jobs[job].tint, color: jobs[job].c }}>
        <LineIcon name={icon} size={20} />
      </span>
      <span className="text-[16px] font-extrabold">{name}</span>
      <span className="text-[14px] leading-[1.5] text-body">{q}</span>
      <span className="mt-auto text-[14px] font-extrabold text-brand">{cta}</span>
    </Link>
  );
}
