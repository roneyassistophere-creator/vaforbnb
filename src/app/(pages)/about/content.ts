import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import type { FaqEntry } from "@/lib/seo";

/** All copy for /about. Facts only from the founder's own story and brand config: no invented figures or dates. */

const founder = brand.team.founder.name;

export const hero = {
  eyebrow: "About us",
  titleStart: "From SEO to short lets:",
  titleAccent: "the story behind VA for BnB",
  lead: `I’m ${founder}. I started out as an SEO specialist, helped a friend launch his short let business in the UK, and found my niche. Today my small team and I support short-let hosts across the UK, including Northern Ireland, and we work in one industry only: short-term rentals.`,
};

export const facts = [
  { k: "Founder", v: founder },
  { k: "Team based in", v: brand.team.location },
  { k: "Working hours", v: brand.hours.short },
  { k: "Our one niche", v: "Short-term rentals" },
];

export const story: { h: string; t: string }[] = [
  { h: "It started with SEO", t: "I was an SEO specialist. My work was understanding how people search online: the words they type, what they expect to find, and what makes them click." },
  { h: "A friend’s short let in the UK", t: "A friend of mine in the UK started a short-term rental business and needed a website. I built it and did the SEO, so his guests could find him." },
  { h: "Learning the business from the inside", t: "The more I worked with him, the more I learned. I started helping with everything that can be done remotely: guest messages, listing updates and the day-to-day admin. Step by step, I understood how the whole business works." },
  { h: "From Google to Airbnb", t: "Guests weren’t only searching on Google any more: they were searching on Airbnb. My SEO background made the difference. I knew how people search and which words matter, so I could write listings that answer what guests are looking for." },
  { h: "Word of mouth", t: "My friend started recommending me to other hosts he knew. They liked the work too, and many of them still work with us today." },
  { h: "A small team for UK hosts", t: `As the work grew, I built a small team in ${brand.team.location}. Together we now support hosts across the UK, including Northern Ireland, during UK working hours.` },
];

export const quote = {
  text: "Learning never ends. I keep learning, and I keep training my team, so we can adapt to new technology, new tools and AI, and to the way guests search and book.",
  by: `${founder}, ${brand.team.founder.role}`,
};

export const niche = {
  eyebrow: "One niche",
  title: "Why we only work with short-term rentals",
  lead: "I’d rather know one industry deeply than a little about many. Short lets are all we do, so we can be confident in every message we send, every listing we write and every check we run.",
  points: [
    { h: "We know how guests search", t: "Years of SEO taught us how people look for a place to stay, on Google and on booking platforms." },
    { h: "We know the day-to-day work", t: "Guest messages, listings, pricing, cleaning schedules and reviews: the work we learned by doing it." },
    { h: "We keep up with the UK rules", t: "Our free UK Rules Hub explains the rules in each nation, in plain English." },
  ],
};

export const howWeWork = [
  { h: "Remote, during UK hours", t: `We work ${brand.hours.sentence}, from ${brand.team.location}. Everything that can be done remotely, we do.` },
  { h: "Your local team on site", t: "On-site work is done by your own cleaners and trades. We coordinate them, so you don’t have to." },
  { h: "You stay in control", t: "You approve every big change. We keep you updated, and the business stays yours." },
  { h: "Always learning", t: "We train the team continually and adopt new tools, including AI, where they help hosts and guests." },
];

export const links = {
  services: routes.services,
  whoWeHelp: routes.whoWeHelp,
  rules: routes.ukRules,
  tools: routes.freeTools,
};

export const faq: FaqEntry[] = [
  { q: "Who runs VA for BnB?", a: `${brand.name} was founded by ${founder}, an SEO specialist who moved into short-term rentals after helping a friend launch his short let business in the UK. ${founder} leads a small team that supports UK hosts every day.` },
  { q: "Where is your team based?", a: `Our team is based in ${brand.team.location} and works UK hours, ${brand.hours.sentenceShort}. We do everything that can be done remotely: messages, listings, pricing, scheduling and admin. On-site work is done by your local cleaners and trades, which we coordinate.` },
  { q: "Do you only work with short lets?", a: "Yes. We only work in the short-term rental industry: Airbnb and other booking platforms, holiday lets, serviced accommodation and direct bookings. Knowing one industry well means we can be confident in what we do." },
  { q: "Which parts of the UK do you cover?", a: "We support hosts in England, Scotland, Wales and Northern Ireland. Each nation has different rules, and our free UK Rules Hub explains them in plain English." },
];
