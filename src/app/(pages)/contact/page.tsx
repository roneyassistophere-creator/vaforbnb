import { brand } from "@/config/brand";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { MailtoForm } from "@/components/ui/MailtoForm";
import { SmartLink } from "@/components/ui/SmartLink";
import { faq, hero } from "./content";
import { seo } from "./seo";

const ICON = {
  mail: "M3 6h18v12H3z M3 6l9 7 9-7",
  phone: "M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z",
  chat: "M4 5h16v11H8l-4 4z",
  calendar: "M3 10h18 M7 3v4 M17 3v4 M5 5h14v16H5z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};
const Glyph = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const methods = [
  { key: "email", icon: ICON.mail, title: "Email", value: brand.contact.email, href: brand.links.contact, note: "For anything: questions, quotes, your listing link." },
  { key: "phone", icon: ICON.phone, title: "Call (UK)", value: brand.contact.phone, href: brand.contact.phoneHref, note: brand.hours.label },
  { key: "whatsapp", icon: ICON.chat, title: "WhatsApp", value: brand.contact.whatsappDisplay, href: brand.contact.whatsapp, note: "Message us any time; we reply in working hours." },
];

const socials = [
  { key: "facebook", label: "Facebook", href: brand.social.facebook },
  { key: "instagram", label: "Instagram", href: brand.social.instagram },
  { key: "linkedin", label: "LinkedIn", href: brand.social.linkedin },
  { key: "tiktok", label: "TikTok", href: brand.social.tiktok },
].filter((s) => s.href);

export default function ContactPage() {
  const booking = brand.links.calendly;
  return (
    <>
      {/* HERO */}
      <section className="border-b border-sand-line bg-sand">
        <div className="wrap pt-10 pb-12 md:pt-14">
          <Breadcrumbs seo={seo} className="mb-6" />
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="font-outfit m-0 mb-4 text-[40px] leading-[1.06] font-semibold tracking-[-1.6px] md:text-[54px]">{hero.title}</h1>
          <p className="lead m-0 max-w-[640px]">{hero.lead}</p>
        </div>
      </section>

      {/* WAYS TO REACH US */}
      <section className="sec" aria-label="Ways to reach us">
        <div className="wrap grid grid-cols-1 gap-5 md:grid-cols-3">
          {methods.map((m) => (
            <a key={m.key} href={m.href} {...(m.key === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex flex-col gap-2 rounded-[22px] border border-line bg-white p-6 text-ink no-underline transition-colors hover:border-ink" data-contact={m.key}>
              <span className="flex size-11 items-center justify-center rounded-full bg-sand text-ink">
                <Glyph d={m.icon} />
              </span>
              <span className="mt-2 text-xs font-extrabold tracking-[0.8px] text-muted uppercase">{m.title}</span>
              <span className="text-[18px] font-extrabold break-all group-hover:text-brand" data-contact-value>
                {m.value}
              </span>
              <span className="text-sm leading-[1.5] text-body">{m.note}</span>
              {m.key === "whatsapp" && <span className="sr-only"> (opens WhatsApp)</span>}
            </a>
          ))}
        </div>
      </section>

      {/* FORM + SIDE */}
      <section className="pb-[72px]">
        <div className="wrap grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="rounded-[22px] border border-line bg-white p-6 md:p-8" data-contact-form>
            <h2 className="font-outfit m-0 mb-1.5 text-[26px] font-semibold tracking-[-0.6px]">Send us a message</h2>
            <p className="m-0 mb-5 text-sm leading-[1.6] text-body">This opens your email app with your message filled in, so nothing is stored on this website.</p>
            <MailtoForm
              subject="Enquiry from the website"
              ariaLabel="Contact form"
              className="grid gap-4"
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Your email", type: "email", required: true },
                { name: "properties", label: "How many properties, and where?", type: "text" },
                { name: "listing", label: "Your listing link (optional)", type: "text" },
                { name: "message", label: "How can we help?", type: "textarea", required: true },
              ]}
              submitLabel="Write the email"
            />
          </div>

          <div className="grid gap-5">
            <div className="rounded-[22px] bg-ink p-6 text-white md:p-7" data-book-call>
              <span className="flex size-11 items-center justify-center rounded-full bg-white/10">
                <Glyph d={ICON.calendar} />
              </span>
              <h2 className="font-outfit m-0 mt-3 mb-1.5 text-[22px] font-semibold">Book a 20-minute call</h2>
              <p className="m-0 mb-5 text-sm leading-[1.6] text-mist">{booking ? "Pick a time that suits you. Honest advice, no obligation." : "Online booking is coming soon. For now, email us a few times that suit you and we’ll confirm one."}</p>
              <SmartLink href={brand.links.bookCall} className="btn btn-coral" data-book-link>
                {booking ? "Choose a time" : "Email to book a call"}
              </SmartLink>
              <p className="m-0 mt-4 text-sm text-mist">
                Or send your listing for a{" "}
                <SmartLink href={brand.links.freeAudit} className="font-bold text-coral-200">
                  free listing audit
                </SmartLink>
                .
              </p>
            </div>

            <div className="rounded-[22px] border border-line bg-white p-6 md:p-7" data-office>
              <span className="flex size-11 items-center justify-center rounded-full bg-sand text-ink">
                <Glyph d={ICON.pin} />
              </span>
              <h2 className="m-0 mt-3 mb-2 text-[17px] font-extrabold">{brand.office.label}</h2>
              <address className="text-[15px] leading-[1.6] text-body not-italic">
                {brand.office.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <p className="m-0 mt-3 text-sm text-body">
                <strong className="text-ink">Hours:</strong> {brand.hours.sentence}
              </p>
              <p className="m-0 mt-1 text-sm text-body">We work with UK hosts remotely, so there’s no need to visit.</p>
            </div>

            {socials.length > 0 && (
              <div className="rounded-[22px] border border-line bg-white p-6 md:p-7" data-socials>
                <h2 className="m-0 mb-3 text-[17px] font-extrabold">Follow us</h2>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {socials.map((s) => (
                    <li key={s.key}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-bold text-ink no-underline hover:border-ink" data-social={s.key}>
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
      <section className="sec bg-cloud-2">
        <div className="wrap grid grid-cols-1 items-start gap-12 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="h2">Before you get in touch</h2>
          </div>
          <Faq items={faq} variant="who" />
        </div>
      </section>
    </>
  );
}
