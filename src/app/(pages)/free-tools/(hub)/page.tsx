import { brand } from "@/config/brand";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { MailtoForm } from "@/components/ui/MailtoForm";
import { SectionHead } from "@/components/ui/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import Link from "next/link";
import { TrackedLink } from "@/components/tools/TrackedLink";
import { ComplianceCheckerSection } from "@/components/tools/compliance-checker/ComplianceCheckerSection";
import { toolPath as compliancePath } from "@/content/tools/complianceChecker";
import { isToolLive } from "@/content/tools/catalog";
import { cn } from "@/lib/cn";
import { ToolsBrowser } from "./_components/ToolsBrowser";
import { faq, featuredAi, kits, trust } from "./content";
import { seo } from "./seo";

const FIELD =
  "w-full min-h-[52px] rounded-2xl bg-grey-50 px-5 text-[16px] font-normal text-navy ring-1 ring-grey-200 outline-none transition-shadow placeholder:text-grey-400 focus:bg-white focus:ring-2 focus:ring-navy";
const FIELD_DARK =
  "w-full min-h-[52px] rounded-full bg-white/10 px-5 text-[16px] font-normal text-white ring-1 ring-white/15 outline-none placeholder:text-grey-400 focus:ring-2 focus:ring-white";

export default function FreeToolsPage() {
  return (
    <>
      <ToolsBrowser breadcrumbs={<Breadcrumbs seo={seo} />}>
        {/* KITS */}
        <section className="ui-section ui-grey">
          <div className="wrap">
            <SectionHead eyebrow="Starter kits" lead="Five tools in the right order, for where you are now.">
              Not sure where to start? <span className="ui-accent">Follow a kit.</span>
            </SectionHead>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {kits.map((k, ki) => (
                <div key={k.tag} className={cn("flex flex-col rounded-[28px] p-8 md:p-9", ki === 0 ? "ui-dark" : "bg-white text-navy")}>
                  <span className={cn("self-start rounded-full px-3 py-1 text-[12px] font-semibold", ki === 0 ? "bg-pink text-navy" : "bg-grey-100 text-navy")}>{k.tag}</span>
                  <h3 className={cn("ui-h3 mt-6 mb-2 text-[24px]", ki === 0 && "text-white")}>{k.t}</h3>
                  <p className={cn("m-0 mb-7 text-[15px] leading-[1.55] md:min-h-[46px]", ki === 0 ? "text-grey-400" : "text-grey-500")}>{k.d}</p>
                  <ol className={cn("m-0 mb-8 grid flex-1 list-none content-start gap-3 border-t p-0 pt-7", ki === 0 ? "border-white/15" : "border-grey-100")}>
                    {k.steps.map((s, i) => (
                      <li key={s} className="flex items-center gap-3 text-[15px] font-medium">
                        <span
                          className={cn(
                            "flex size-6 flex-none items-center justify-center rounded-full text-[12px] font-semibold",
                            ki === 0 ? "bg-white/10 text-white" : "bg-grey-50 text-navy",
                          )}
                        >
                          {i + 1}
                        </span>
                        {s}
                      </li>
                    ))}
                  </ol>
                  {k.toolSlug && k.href.startsWith("/") ? (
                    <TrackedLink href={k.href} event="kit_started" toolSlug={k.toolSlug} className={cn("ui-btn w-full", ki === 0 ? "ui-btn-pink" : "ui-btn-secondary")}>
                      Start the kit
                    </TrackedLink>
                  ) : (
                    <SmartLink href={k.href} className={cn("ui-btn w-full", ki === 0 ? "ui-btn-pink" : "ui-btn-secondary")}>
                      Start the kit
                    </SmartLink>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED TOOL: COMPLIANCE CHECKER (the live tool, embedded) */}
        <section className="ui-section" id="compliance-checker" aria-labelledby="featured-tool">
          <div className="wrap">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-[720px]">
                <p className="ui-eyebrow">Featured tool · Stay legal</p>
                <h2 id="featured-tool" className="ui-h2">
                  Which short-let rules <span className="ui-accent">apply to your property?</span>
                </h2>
                <p className="ui-lead mt-5">Six quick questions, then your checklist of UK rules, each with its official source.</p>
              </div>
              <Link href={compliancePath} className="ui-btn ui-btn-secondary">
                Open the full checker
              </Link>
            </div>
            <ComplianceCheckerSection />
            {isToolLive(featuredAi.slug) && (
              <div className="ui-dark mt-6 grid grid-cols-1 items-center gap-8 rounded-[36px] px-8 py-12 md:grid-cols-[minmax(0,1.4fr)_auto] md:px-14 md:py-14" data-featured-ai>
                <div>
                  <span className="inline-block rounded-full bg-pink px-3 py-1 text-[12px] font-semibold text-navy">Featured tool · {featuredAi.tag}</span>
                  <h2 className="ui-h2 mt-5 text-[clamp(28px,3.4vw,44px)] text-white">{featuredAi.title}</h2>
                  <p className="ui-lead mt-4 !text-grey-400">{featuredAi.text}</p>
                </div>
                <TrackedLink href={featuredAi.href} event="next_step_clicked" toolSlug={featuredAi.slug} className="ui-btn ui-btn-pink">
                  {featuredAi.cta}
                </TrackedLink>
              </div>
            )}
          </div>
        </section>
      </ToolsBrowser>

      {/* TRUST */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="Why trust these tools">
            Built carefully, <span className="ui-accent">checked monthly</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trust.map((t) => (
              <div key={t.h} className="rounded-[28px] bg-grey-50 p-7 md:p-8">
                <span className="flex size-12 items-center justify-center rounded-full bg-navy">
                  <Icon name={t.icon} size={22} color="#FFFFFF" />
                </span>
                <h3 className="ui-h3 mt-6 mb-2 text-[19px]">{t.h}</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-grey-500">{t.t}</p>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-10 mb-0 max-w-[760px] text-center text-[14px] leading-[1.6] text-grey-500">
            <strong className="font-semibold text-navy">Honest note:</strong> these tools give general information to help you plan. They aren’t
            legal, tax or financial advice. For decisions about your property, check with your council, an accountant or a solicitor.
          </p>
        </div>
      </section>

      {/* SUGGEST + UPDATES */}
      <section className="ui-section ui-grey">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-2">
          <MailtoForm
            ariaLabel="Suggest a tool"
            subject="Free tool suggestion"
            className="flex flex-col gap-5 rounded-[28px] bg-white p-8 md:p-10"
            labelClassName="grid gap-2 text-[14px] font-medium text-navy"
            fieldClassName={FIELD}
            heading={
              <div>
                <h2 className="ui-h3 mb-2 text-[26px]">What tool would save you time?</h2>
                <p className="m-0 text-[15px] leading-[1.6] text-grey-500">Tell us the job you’d like a tool for. We build the ones hosts ask for most.</p>
              </div>
            }
            fields={[
              { name: "idea", label: "Describe the tool or the problem", type: "textarea", required: true },
              { name: "email", label: "Email (optional)", type: "email" },
            ]}
            submitLabel="Send suggestion"
            submitClassName="ui-btn ui-btn-primary self-start"
          />
          <MailtoForm
            ariaLabel="Get updates"
            subject="Subscribe: new tools and rule changes"
            className="ui-dark flex flex-col gap-5 rounded-[28px] p-8 md:p-10 [&_label]:text-white"
            labelClassName="grid gap-2 text-[14px] font-medium text-white"
            fieldClassName={FIELD_DARK}
            heading={
              <div>
                <h2 className="ui-h3 mb-2 text-[26px] text-white">Get told when we add a tool or a rule changes</h2>
                <p className="m-0 text-[15px] leading-[1.6] text-grey-400">One short email when something changes for UK hosts. No spam.</p>
              </div>
            }
            fields={[{ name: "email", label: "Email", type: "email", required: true, placeholder: "you@example.com" }]}
            consent={`Email me new tools, rule changes and occasional updates from ${brand.name}. Unsubscribe any time.`}
            submitLabel="Get updates"
            submitClassName="ui-btn ui-btn-pink self-start"
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Questions about <span className="ui-accent">the tools</span>
            </h2>
          </div>
          <Faq items={faq} variant="home" />
        </div>
      </section>

      {/* NEXT STEP */}
      <section className="pb-20 md:pb-28">
        <div className="wrap">
          <div className="ui-dark rounded-[36px] px-8 py-14 text-center md:px-16 md:py-20">
            <h2 className="ui-h2 mx-auto max-w-[800px] text-white">
              Want us to <span className="ui-accent">do the work for you?</span>
            </h2>
            <p className="ui-lead mx-auto mt-5 max-w-[640px] !text-grey-400">
              Our team runs guest communication, pricing, listings, cleaning coordination and more for UK hosts, {brand.hours.sentenceShort}.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-pink">
                Get a free listing audit
              </SmartLink>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-ghost-light">
                Book a 20-minute call
              </SmartLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
