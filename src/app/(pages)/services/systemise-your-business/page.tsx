import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { Anatomy, FaqIndex, FlowNav, LibraryFolders, OptionsFlow, SopViewer, TrainingPlan, VaChangeSim } from "./_components/Interactive";
import { access, benefits, folders, honest, priceRows, related, who } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The blueprint". Navy sheets with a fine dot grid, white line diagrams, flow nodes
 * joined by connectors, and a sticky nav drawn as a flow line. Brand palette only.
 */

const sec = "py-20 md:py-[120px]";
/** Fine dot grid: the blueprint paper. */
const dots = "bg-[radial-gradient(rgba(255,255,255,0.10)_1px,transparent_1px)] bg-[size:22px_22px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[820px]", className)}>{children}</h2>;
}

function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-lead mt-5 max-w-[640px]", className)}>{children}</p>;
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

export default function SystemisePage() {
  return (
    <>
      <FlowNav />

      {/* HERO */}
      <section className={cn("ui-dark overflow-hidden", dots)}>
        <div className="wrap pt-14 pb-20 md:pt-20 md:pb-28">
          <div className="mb-14 grid grid-cols-1 items-end gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
            <div>
              <Breadcrumbs seo={seo} onDark className="mb-8" />
              <h1 className="ui-h1 text-white">
                Your business, written down. <A>Your VA, trained by it.</A>
              </h1>
            </div>
            <div>
              <p className="ui-lead m-0">
                Get <strong className="text-white">the same SOPs we use to train our own VAs</strong>, ready-made or tailored to the way you run your properties. Share them with your in-house VA, your
                current VA or a new hire. <strong className="text-white">SOPs are your fundamentals:</strong> when a VA changes, your systems stay.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#library" className="ui-btn ui-btn-pink">
                  See the SOP library
                </a>
                <a href="#price" className="ui-btn ui-btn-ghost-light">
                  Book a 20-minute call
                </a>
              </div>
            </div>
          </div>
          <SopViewer />
          <p className="m-0 mt-4 text-center text-[12px] text-white/45">Sample pages for illustration. Your tailored SOPs use your properties, tools and rules.</p>
        </div>
      </section>

      {/* VA CHANGE */}
      <section id="va-change" className={sec}>
        <div className="wrap">
          <div className="mb-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Why SOPs are your fundamentals</Label>
              <H2>
                What happens <A>when your VA changes?</A>
              </H2>
            </div>
            <Lead className="mt-0">
              Without SOPs, everything lives in your head, and every new VA starts from zero. With SOPs, the knowledge stays with your business. Switch to see the difference over a year.
            </Lead>
          </div>
          <VaChangeSim />
          <p className="m-0 mt-4 text-[12px] text-grey-500">Illustration, not data. Training time depends on the person and your business.</p>
        </div>
      </section>

      {/* WHO: four inputs feeding one system */}
      <section id="who" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <div className="mx-auto max-w-[760px] text-center">
            <Label className="justify-center">Who it’s for</Label>
            <h2 className="ui-h2">
              Built for hosts <A>who work with a VA</A>
            </h2>
          </div>
          <div className="relative mt-14">
            <div className="mx-auto flex w-fit items-center gap-2.5 rounded-full bg-navy px-5 py-2.5 text-[14px] font-semibold text-white">
              <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
              Your SOPs
            </div>
            <div className="mx-auto h-8 w-px bg-grey-300" aria-hidden="true" />
            <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <span className="absolute -top-px right-[12.5%] left-[12.5%] hidden h-px bg-grey-300 lg:block" aria-hidden="true" />
              {who.map((w) => (
                <div key={w.k} className="relative pt-0 lg:pt-8">
                  <span className="absolute top-0 left-1/2 hidden h-8 w-px bg-grey-300 lg:block" aria-hidden="true" />
                  <div className="h-full rounded-[24px] bg-white p-6">
                    <p className="m-0 mb-4 text-[12px] font-semibold text-pink">{w.k}</p>
                    <p className="m-0 mb-2 text-[19px] leading-[1.25] font-semibold tracking-[-0.02em] text-navy">{w.h}</p>
                    <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{w.t}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-16 grid grid-cols-1 border-t border-navy sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b, i) => (
              <div key={b.h} className="border-b border-grey-200 py-6 pr-6">
                <p className="m-0 mb-2 flex items-baseline gap-3 text-[17px] font-semibold text-navy">
                  <span className="text-[12px] text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {b.h}
                </p>
                <p className="m-0 pl-7 text-[15px] leading-[1.55] text-grey-500">{b.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIBRARY */}
      <section id="library" className={cn(sec, "ui-dark", dots)}>
        <div className="wrap">
          <div className="mb-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>The SOP library</Label>
              <H2>
                [X] SOPs across <A>{folders.length} areas</A>
              </H2>
            </div>
            <Lead className="mt-0">Built from how our own team runs short lets every day. Open an area to see what’s inside.</Lead>
          </div>
          <LibraryFolders />
        </div>
      </section>

      {/* ANATOMY */}
      <section id="anatomy" className={sec}>
        <div className="wrap">
          <Anatomy
            heading={
              <>
                <Label>Anatomy of an SOP</Label>
                <H2>
                  Eight parts, <A>every time.</A>
                </H2>
                <Lead>Same structure on every page, so your VA always knows where to look. Tap a part.</Lead>
              </>
            }
          />
        </div>
      </section>

      {/* OPTIONS */}
      <section id="options" className={cn(sec, "pt-0 md:pt-0")}>
        <div className="wrap">
          <div className="mx-auto mb-14 max-w-[760px] text-center">
            <Label className="justify-center">Every business is different</Label>
            <h2 className="ui-h2">
              Ready-made, tailored <A>or built from scratch</A>
            </h2>
            <p className="ui-lead mx-auto mt-5 max-w-[620px]">Not every host runs their properties the same way, so we don’t force you into ours.</p>
          </div>
          <OptionsFlow />
        </div>
      </section>

      {/* TRAINING */}
      <section id="training" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <TrainingPlan
            heading={
              <>
                <Label>Training a VA with SOPs</Label>
                <H2>
                  A 4-week plan, <A>from reading to running.</A>
                </H2>
                <Lead>Drag through the weeks to see how responsibility moves from you to your VA.</Lead>
              </>
            }
          />
        </div>
      </section>

      {/* ACCESS */}
      <section id="access" className={sec}>
        <div className="wrap">
          <div className="mb-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Access, passwords and guest data</Label>
              <H2>
                Systemise <A>safely.</A>
              </H2>
            </div>
            <Lead className="mt-0">Every SOP set includes access rules and an offboarding checklist.</Lead>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {access.map((a) => (
              <div key={a.h} className="rounded-[24px] border border-grey-200 p-6">
                <p className="m-0 mb-5 flex items-center gap-2 text-[13px] text-grey-400">
                  <span className="line-through">{a.no}</span>
                </p>
                <div className="mb-5 flex items-center gap-2" aria-hidden="true">
                  <span className="h-px flex-1 bg-grey-200" />
                  <span className="size-2 rounded-full bg-pink" />
                </div>
                <p className="m-0 mb-2 text-[17px] leading-[1.3] font-semibold text-navy">{a.h}</p>
                <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{a.t}</p>
              </div>
            ))}
          </div>
          <p className="m-0 mt-5 text-[12px] leading-[1.6] text-grey-500">
            Sources: Airbnb Help Centre, What co-hosts can do (article 1534) · ICO, Contracts between controllers and processors (UK GDPR Article 28).
          </p>
          <div className="mt-14 grid grid-cols-1 border-t border-navy md:grid-cols-3">
            {honest.map((h, i) => (
              <div key={h.b} className={cn("pt-6 pr-6 pb-2", i > 0 && "md:border-l md:border-grey-200 md:pl-6")}>
                <p className="m-0 mb-2 text-[17px] font-semibold text-navy">{h.b}</p>
                <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{h.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICE */}
      <section id="price" className={cn(sec, "ui-dark", dots)}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <Label>Part of the Build package</Label>
            <H2>
              Stop training from scratch. <A>Start with a system.</A>
            </H2>
            <Lead>Optional VA handover session and SOP update plan available. [Proof: add a real host who trained a new VA with your SOPs, with permission.]</Lead>
            <div className="mt-10 flex flex-wrap gap-3">
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-pink">
                Book a 20-minute call
              </SmartLink>
              <a href="#library" className="ui-btn ui-btn-ghost-light">
                See the SOP library
              </a>
            </div>
          </div>
          <div className="relative grid gap-3">
            <span className="absolute top-8 bottom-8 left-6 w-px bg-white/20" aria-hidden="true" />
            {priceRows.map((p) => (
              <div key={p.t} className={cn("relative flex items-center gap-4 rounded-[22px] px-6 py-5", p.dark ? "bg-white text-navy" : "border border-white/15 text-white")}>
                <span className={cn("relative size-2.5 flex-none rounded-full", p.dark ? "bg-pink" : "border border-white/50 bg-navy")} aria-hidden="true" />
                <span className="text-[17px] font-semibold">{p.t}</span>
                <span className="ml-auto text-[18px] font-bold tracking-[-0.02em] tabular-nums">{p.v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)] lg:self-start">
            <Label>Index</Label>
            <H2>
              Frequently <A>asked questions</A>
            </H2>
            <div className="mt-8 flex flex-wrap gap-2">
              {related.map((r) => (
                <SmartLink key={r.label} href={r.href} className="rounded-full bg-grey-100 px-3.5 py-2 text-[13px] font-medium text-navy no-underline hover:bg-navy hover:text-white">
                  {r.label}
                </SmartLink>
              ))}
            </div>
          </div>
          <div>
            <FaqIndex />
            <p className="m-0 mt-8 text-[12px] text-grey-500">{reviewedBy("November 2026")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
