import { brand } from "@/config/brand";
import type { FaqEntry } from "@/lib/seo";

/** All copy for /contact. Every detail comes from src/config/brand.ts. */

export const hero = {
  eyebrow: "Contact",
  title: "Get in touch",
  lead: `Questions about your short let, or want to see if we’re a good fit? Email, call or message us on WhatsApp. We reply ${brand.hours.sentence}.`,
};

export const faq: FaqEntry[] = [
  { q: "When can I reach you?", a: `We work ${brand.hours.sentence}. Messages sent outside those hours are answered when we’re back.` },
  { q: "Can I message you on WhatsApp?", a: `Yes. WhatsApp us on ${brand.contact.whatsappDisplay}, or call our UK number, ${brand.contact.phone}. Email works too: ${brand.contact.email}.` },
  { q: "Where is your team?", a: `Our operations team is based in ${brand.team.location} and works UK hours. We support hosts in England, Scotland, Wales and Northern Ireland, remotely.` },
];
