import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import type { FaqEntry } from "@/lib/seo";
import { SmartLink } from "@/components/ui/SmartLink";

/** Building blocks shared by the individual service pages (/services/*). */

/** Small label with a pink dot, used above section headings. */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

/** Centred section heading: kicker, h2 and lead. */
export function SectionHead({ kicker, title, lead, className, kickerClassName }: { kicker?: ReactNode; title: ReactNode; lead?: ReactNode; className?: string; kickerClassName?: string }) {
  return (
    <div className={cn("mx-auto mb-14 max-w-[760px] text-center", className)}>
      {kicker && <Kicker className={kickerClassName}>{kicker}</Kicker>}
      <h2 className="ui-h2">{title}</h2>
      {lead && <p className="ui-lead mx-auto mt-5 max-w-[640px]">{lead}</p>}
    </div>
  );
}

type Cta = { label: string; href: string };

/** Dark "Included in the Run package" band at the bottom of service pages. */
export function PackageCta({
  id = "call",
  kicker = "Included in the Run package",
  title,
  text,
  primary = { label: "Book a 20-minute call", href: brand.links.bookCall },
  secondary = { label: "Get a free listing audit", href: brand.links.freeAudit },
}: {
  id?: string;
  kicker?: string;
  title: ReactNode;
  text: ReactNode;
  primary?: Cta;
  secondary?: Cta | null;
}) {
  return (
    <section id={id} className="ui-dark">
      <div className="wrap py-20 text-center md:py-[120px]">
        <p className="ui-eyebrow">{kicker}</p>
        <h2 className="ui-h2 mx-auto max-w-[780px]">{title}</h2>
        <p className="ui-lead mx-auto mt-5 max-w-[620px]">{text}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <SmartLink href={primary.href} className="ui-btn ui-btn-pink">
            {primary.label}
          </SmartLink>
          {secondary && (
            <SmartLink href={secondary.href} className="ui-btn ui-btn-ghost-light">
              {secondary.label}
            </SmartLink>
          )}
        </div>
      </div>
    </section>
  );
}

/** Open (non-accordion) two-column FAQ grid. */
export function FaqGrid({ items }: { items: FaqEntry[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-14 md:grid-cols-2">
      {items.map((q) => (
        <div key={q.q} className="border-t border-grey-200 py-7">
          <h3 className="m-0 mb-2.5 text-[18px] font-semibold tracking-[-0.015em] text-navy">{q.q}</h3>
          <p className="m-0 text-[15px] leading-[1.65] text-grey-500">{q.a}</p>
        </div>
      ))}
    </div>
  );
}

/** Boxed accordion FAQ using native <details> (works without JavaScript). */
export function DetailsFaq({ items, className, boxClassName }: { items: FaqEntry[]; className?: string; boxClassName?: string }) {
  return (
    <div className={cn("grid grid-cols-1 items-start gap-2.5 md:grid-cols-2", className)}>
      {items.map((q) => (
        <details key={q.q} className={cn("group rounded-[22px] bg-grey-50 px-6", boxClassName)}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold tracking-[-0.015em] text-navy [&::-webkit-details-marker]:hidden">
            {q.q}
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="flex-none transition-transform group-open:rotate-45">
              <path d="M12 5v14M5 12h14" stroke="#F0595A" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </summary>
          <p className="m-0 mb-6 text-[15px] leading-[1.65] text-grey-500">{q.a}</p>
        </details>
      ))}
    </div>
  );
}

export type RelatedLink = { k: string; h: string; href: string };

/** Row of related pages, with an optional sources note underneath. */
export function RelatedLinks({ items, sources, className }: { items: RelatedLink[]; sources?: ReactNode; className?: string }) {
  return (
    <section className={cn("bg-grey-50", className)}>
      <div className="wrap py-20">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          {items.map((r) => (
            <SmartLink
              key={r.h}
              href={r.href}
              className="group box-border flex min-h-[84px] items-center justify-between gap-3 rounded-[22px] bg-white px-6 py-[22px] text-navy no-underline transition-shadow hover:text-navy hover:shadow-[0_12px_32px_rgba(20,33,43,0.08)]"
            >
              <span>
                <span className="mb-1 block text-[13px] font-medium text-grey-500">{r.k}</span>
                <span className="text-[16px] font-semibold tracking-[-0.01em]">{r.h}</span>
              </span>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="flex-none transition-transform group-hover:translate-x-0.5">
                <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="#F0595A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </SmartLink>
          ))}
        </div>
        {sources && <div className="mt-10 text-[13px] leading-[1.7] text-grey-500">{sources}</div>}
      </div>
    </section>
  );
}

/** Dashed placeholder cards for proof numbers that still need real evidence. */
export function ProofGrid({ items }: { items: { v: string; k: string; e: string }[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
      {items.map((p) => (
        <div key={p.k} className="rounded-[24px] border border-dashed border-grey-300 p-7">
          <div className="mb-2 text-[44px] leading-none font-bold tracking-[-0.04em] text-navy">{p.v}</div>
          <p className="m-0 mt-4 mb-3 text-[15px] leading-[1.45] font-semibold text-navy">{p.k}</p>
          <p className="m-0 text-[13px] text-grey-500">{p.e}</p>
        </div>
      ))}
    </div>
  );
}

/** "Reviewed by" line used under sources. */
export const reviewedBy = (updated: string) => `Reviewed by ${brand.team.founder.name}, ${brand.team.founder.role} · Updated ${updated}.`;
