import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { routes } from "@/config/navigation";
import { isLive, toolLink, type Tool } from "@/content/tools/catalog";
import { cn } from "@/lib/cn";
import type { FaqEntry, PageSeo } from "@/lib/seo";
import { formatDate } from "@/lib/tools/figures";

/**
 * Shared sections for the free tool pages, in the site's minimal style:
 * a compact centred hero on white, the tool on the grey page, then
 * explanation sections that alternate white and grey.
 */

type DataProps = { [key: `data-${string}`]: string | number | boolean | undefined };

/** White hero: breadcrumbs, a centred title, a short answer and badges. Kept compact so the tool sits near the top. */
export function ToolHero({ seo, title, lead, badges, children }: { seo: PageSeo; title: ReactNode; lead?: ReactNode; badges?: ReactNode; children?: ReactNode }) {
  return (
    <section className="bg-white">
      <div className="wrap pt-6 pb-12 md:pt-8 md:pb-16">
        <Breadcrumbs seo={seo} className="mb-10 md:mb-12" />
        <div className="mx-auto max-w-[900px] text-center">
          <h1 className="ui-h1 text-[clamp(34px,4.8vw,58px)]">{title}</h1>
          {lead && <p className="ui-lead mx-auto mt-5 max-w-[740px] !text-[clamp(17px,1.4vw,19px)]">{lead}</p>}
          {badges && <div className="mt-7 flex flex-wrap justify-center gap-2">{badges}</div>}
          {children}
        </div>
      </div>
    </section>
  );
}

/** The section that holds the tool itself, on the grey page. */
export function ToolArea({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-4 pt-10 pb-14 md:pt-14 md:pb-20", className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

/** A white section with the standard spacing. */
export function WhiteSection({ id, children, className, ...data }: { id?: string; children: ReactNode; className?: string } & DataProps) {
  return (
    <section id={id} className={cn("scroll-mt-4 bg-white", className)} {...data}>
      <div className="wrap py-[72px] md:py-24">{children}</div>
    </section>
  );
}

/** A section heading: optional eyebrow, title and intro. */
export function ToolSectionHead({ eyebrow, title, intro, className }: { eyebrow?: ReactNode; title: ReactNode; intro?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-10 max-w-[760px] md:mb-12", className)}>
      {eyebrow && <p className="ui-eyebrow">{eyebrow}</p>}
      <h2 className="ui-h2 text-[clamp(30px,3.6vw,44px)]">{title}</h2>
      {intro && <p className="ui-lead mt-4 !text-[18px]">{intro}</p>}
    </div>
  );
}

/** Card class for explanation cards on a white section. */
export const infoCard = "rounded-[24px] bg-grey-50 p-6 md:p-7";
/** Card class for cards on the grey page. */
export const whiteCard = "rounded-[28px] bg-white p-6 md:p-9";

/** Navy "next step" panel. Actions go in children (use ui-btn ui-btn-pink for the main one). */
export function NextStepPanel({
  eyebrow = "Next step",
  title,
  text,
  children,
  className,
  ...data
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
  className?: string;
} & DataProps) {
  return (
    <div className={cn("ui-dark flex flex-col rounded-[28px] p-7 md:p-10", className)} {...data}>
      <p className="ui-eyebrow">{eyebrow}</p>
      <h2 className="m-0 text-[24px] leading-[1.2] font-semibold tracking-[-0.025em] text-white md:text-[28px]">{title}</h2>
      {text && <p className="m-0 mt-3 flex-1 text-[16px] leading-[1.6] text-grey-400">{text}</p>}
      {children && <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">{children}</div>}
    </div>
  );
}

/** Class for a secondary text link inside the navy panel. */
export const nextStepLink = "inline-flex min-h-11 items-center text-[15px] font-semibold text-white underline-offset-4 hover:underline";

/** A quiet note, e.g. "General information, not legal advice". */
export function ToolNote({ children, className, ...data }: { children: ReactNode; className?: string } & DataProps) {
  return (
    <p className={cn("m-0 flex gap-3 rounded-[20px] bg-grey-50 px-5 py-4 text-[14px] leading-[1.6] text-grey-700", className)} {...data}>
      <span aria-hidden="true" className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
        i
      </span>
      <span>{children}</span>
    </p>
  );
}

/** FAQ on grey: sticky title on the left, the questions on the right. */
export function ToolFaq({ title, items, children, className }: { title: ReactNode; items?: FaqEntry[]; children?: ReactNode; className?: string }) {
  return (
    <section className={cn("ui-grey", className)}>
      <div className="wrap grid grid-cols-1 items-start gap-10 py-[72px] md:py-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
        <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)]">
          <p className="ui-eyebrow">FAQ</p>
          <h2 className="ui-h2 text-[clamp(30px,3.6vw,44px)]">{title}</h2>
        </div>
        {items ? <Faq items={items} variant="home" /> : children}
      </div>
    </section>
  );
}

/** Related tools, plus an optional "All free tools" card. */
export function RelatedTools({
  title,
  tools,
  allTools = true,
  dataAttr = true,
}: {
  title: ReactNode;
  tools: Tool[];
  allTools?: boolean;
  /** Adds data-related="<id>" to each card. */
  dataAttr?: boolean;
}) {
  const cols = tools.length + (allTools ? 1 : 0) >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <div>
      <h2 className="ui-h2 mb-8 text-[clamp(28px,3vw,36px)]">{title}</h2>
      <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", cols)}>
        {tools.map((t) => (
          <Link
            key={t.id}
            href={toolLink(t)}
            className="group flex min-h-[168px] flex-col gap-2 rounded-[24px] bg-grey-50 p-6 text-navy no-underline transition-colors hover:bg-grey-100 hover:text-navy"
            {...(dataAttr ? { "data-related": t.id } : {})}
          >
            <span className={cn("self-start rounded-full px-2.5 py-[3px] text-[12px] font-semibold", isLive(t) ? "bg-white text-navy" : "bg-white text-grey-500")}>
              {isLive(t) ? "Free" : "Coming soon"}
            </span>
            <span className="mt-1 text-[18px] leading-[1.25] font-semibold tracking-[-0.02em]">{t.name}</span>
            <span className="flex-1 text-[15px] leading-[1.5] text-grey-500">{t.q}</span>
            <span aria-hidden="true" className="text-[20px] leading-none text-pink transition-transform group-hover:translate-x-1">
              ›
            </span>
          </Link>
        ))}
        {allTools && (
          <Link
            href={routes.freeTools}
            className="group flex min-h-[168px] flex-col justify-center gap-2 rounded-[24px] p-6 text-navy no-underline ring-1 ring-grey-200 transition-colors ring-inset hover:bg-grey-50 hover:text-navy"
          >
            <span className="text-[18px] font-semibold tracking-[-0.02em]">
              All free tools <span className="text-pink">›</span>
            </span>
            <span className="text-[15px] leading-[1.5] text-grey-500">Rules, bookings, numbers and time savers.</span>
          </Link>
        )}
      </div>
    </div>
  );
}

/** Changelog list: date and note per row. */
export function Changelog({ items, children, title = "Changelog" }: { items?: { date: string; note: ReactNode }[]; children?: ReactNode; title?: string }) {
  return (
    <div className="mt-16 max-w-[860px] border-t border-grey-200 pt-8" data-changelog>
      <h2 className="m-0 mb-3 text-[15px] font-semibold text-navy">{title}</h2>
      {items && (
        <ul className="m-0 grid list-none gap-2 p-0">
          {items.map((c) => (
            <li key={c.date + String(c.note)} className="flex flex-wrap gap-x-3 text-[14px] leading-[1.6] text-grey-500">
              <time dateTime={c.date} className="font-semibold text-navy">
                {formatDate(c.date)}
              </time>
              <span>{c.note}</span>
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}

/** Small tag that marks one of our own assumptions in "How it works". */
export function AssumptionTag({ className }: { className?: string }) {
  return (
    <span className={cn("mr-2 inline-block rounded-full bg-white px-2 py-[2px] align-[1px] text-[10px] font-semibold tracking-[0.06em] text-navy ring-1 ring-grey-200", className)}>ASSUMPTION</span>
  );
}

/** "Your figures stay on your device" line under the hero. */
export function PrivacyLine({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 mt-5 inline-flex items-center gap-2 text-[14px] text-grey-500">
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      {children}
    </p>
  );
}
