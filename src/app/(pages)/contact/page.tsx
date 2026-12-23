import { brand } from "@/config/brand";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { MailtoForm } from "@/components/ui/MailtoForm";
import { SmartLink } from "@/components/ui/SmartLink";
import { OpenNow } from "./_components/OpenNow";
import { faq, hero } from "./content";
import { seo } from "./seo";

const ICON = {
  mail: "M3 6h18v12H3z M3 6l9 7 9-7",
  phone: "M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z",
  chat: "M4 5h16v11H8l-4 4z",
  calendar: "M3 10h18 M7 3v4 M17 3v4 M5 5h14v16H5z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};
const Glyph = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const methods = [
  { key: "email", icon: ICON.mail, title: "Email", value: brand.contact.email, href: brand.links.contact, note: "Questions, quotes or your listing link.", cta: "Send an email" },
  { key: "phone", icon: ICON.phone, title: "Call our UK number", value: brand.contact.phone, href: brand.contact.phoneHref, note: brand.hours.label, cta: "Call us" },
  { key: "whatsapp", icon: ICON.chat, title: "WhatsApp", value: brand.contact.whatsappDisplay, href: brand.contact.whatsapp, note: "Message any time. We reply in working hours.", cta: "Open WhatsApp" },
];

const socials = [
  { key: "facebook", label: "Facebook", href: brand.social.facebook },
  { key: "instagram", label: "Instagram", href: brand.social.instagram },
  { key: "linkedin", label: "LinkedIn", href: brand.social.linkedin },
  { key: "tiktok", label: "TikTok", href: brand.social.tiktok },
].filter((s) => s.href);

const FIELD =
  "w-full min-h-[52px] rounded-2xl bg-grey-50 px-5 text-[16px] font-normal text-navy ring-1 ring-grey-200 outline-none transition-shadow placeholder:text-grey-400 focus:bg-white focus:ring-2 focus:ring-navy";

export default function ContactPage() {
  const booking = brand.links.calendly;
  return (
    <>
      {/* HERO */}
      <section className="pt-8 pb-14 md:pb-16">
        <div className="wrap">
          <Breadcrumbs seo={seo} className="mb-12 md:mb-16" />
          <div className="mx-auto max-w-[820px] text-center">
            <p className="ui-eyebrow">{hero.eyebrow}</p>
            <h1 className="ui-h1 text-[clamp(44px,6vw,80px)]">
              Get in <span className="ui-accent">touch</span>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[640px]">{hero.lead}</p>
            <div className="mt-8">
              <OpenNow />
            </div>
          </div>
        </div>
      </section>

      {/* WAYS TO REACH US */}
      <section className="pb-20 md:pb-28" aria-label="Ways to reach us">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-3">
          {methods.map((m) => (
            <a
              key={m.key}
              href={m.href}
              {...(m.key === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex flex-col rounded-[28px] bg-grey-50 p-7 text-navy no-underline transition-shadow hover:shadow-[0_12px_32px_rgba(20,33,43,0.08)] md:p-8"
              data-contact={m.key}
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white">
                <Glyph d={m.icon} />
              </span>
              <span className="mt-7 text-[14px] font-medium text-grey-500">{m.title}</span>
              <span className="mt-1 text-[21px] font-semibold tracking-[-0.02em] break-all" data-contact-value>
                {m.value}
              </span>
              <span className="mt-2 text-[14.5px] leading-[1.55] text-grey-500">{m.note}</span>
              <span className="mt-auto pt-7 text-[15px] font-semibold">
                {m.cta} <span className="text-pink transition-transform group-hover:translate-x-0.5">›</span>
              </span>
              {m.key === "whatsapp" && <span className="sr-only"> (opens WhatsApp)</span>}
            </a>
          ))}
        </div>
      </section>

      {/* FORM + SIDE */}
      <section className="ui-section ui-grey">
        <div className="wrap grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10" data-contact-form>
            <p className="ui-eyebrow">Message us</p>
            <h2 className="ui-h2 text-[clamp(30px,3.4vw,42px)]">
              Send us a <span className="ui-accent">message</span>
            </h2>
            <p className="m-0 mt-4 mb-8 text-[15px] leading-[1.6] text-grey-500">
              This opens your email app with your message filled in, so nothing is stored on this website.
            </p>
            <MailtoForm
              subject="Enquiry from the website"
              ariaLabel="Contact form"
              className="grid gap-5"
              labelClassName="grid gap-2 text-[14px] font-medium text-navy"
              fieldClassName={FIELD}
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Your email", type: "email", required: true },
                { name: "properties", label: "How many properties, and where?", type: "text", placeholder: "For example: 3 flats in Edinburgh" },
                { name: "listing", label: "Your listing link (optional)", type: "text", placeholder: "airbnb.co.uk/rooms/…" },
                { name: "message", label: "How can we help?", type: "textarea", required: true },
              ]}
              submitLabel="Write the email"
              submitClassName="ui-btn ui-btn-primary mt-2 justify-self-start"
            />
          </div>

          <div className="grid gap-4 lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <div className="ui-dark rounded-[28px] p-7 md:p-9" data-book-call>
              <span className="flex size-12 items-center justify-center rounded-full bg-white/10 text-white">
                <Glyph d={ICON.calendar} />
              </span>
              <h2 className="ui-h3 mt-7 mb-2 text-[24px] text-white">Book a 20-minute call</h2>
              <p className="m-0 mb-7 text-[15px] leading-[1.6] text-grey-400">
                {booking
                  ? "Pick a time that suits you. Honest advice, no obligation."
                  : "Online booking is coming soon. For now, email us a few times that suit you and we’ll confirm one."}
              </p>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-pink w-full" data-book-link>
                {booking ? "Choose a time" : "Email to book a call"}
              </SmartLink>
              <p className="m-0 mt-5 text-center text-[14px] text-grey-400">
                Or send your listing for a{" "}
                <SmartLink href={brand.links.freeAudit} className="font-semibold text-white underline-offset-2 hover:underline">
                  free listing audit
                </SmartLink>
              </p>
            </div>

            <div className="rounded-[28px] bg-white p-7 md:p-9" data-office>
              <span className="flex size-12 items-center justify-center rounded-full bg-grey-50 text-navy">
                <Glyph d={ICON.pin} />
              </span>
              <h2 className="ui-h3 mt-7 mb-2 text-[20px]">{brand.office.label}</h2>
              <address className="text-[15px] leading-[1.6] text-grey-500 not-italic">
                {brand.office.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <dl className="m-0 mt-6 grid gap-2 border-t border-grey-100 pt-6 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-grey-500">Hours</dt>
                  <dd className="m-0 text-right font-medium text-navy">{brand.hours.label}</dd>
                </div>
              </dl>
              <p className="m-0 mt-3 text-[14px] leading-[1.55] text-grey-500">We work with UK hosts remotely, so there’s no need to visit.</p>
            </div>

            {socials.length > 0 && (
              <div className="rounded-[28px] bg-white p-7 md:p-9" data-socials>
                <h2 className="ui-h3 mb-4 text-[20px]">Follow us</h2>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {socials.map((s) => (
                    <li key={s.key}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center rounded-full px-5 text-[14px] font-medium text-navy no-underline ring-1 ring-grey-200 transition-shadow hover:ring-navy"
                        data-social={s.key}
                      >
                        {s.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Before you <span className="ui-accent">get in touch</span>
            </h2>
          </div>
          <Faq items={faq} variant="home" />
        </div>
      </section>
    </>
  );
}
