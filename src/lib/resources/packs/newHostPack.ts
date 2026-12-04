/**
 * Pack 1, the New host starter pack: the 4-week launch plan, nation notes
 * (Rules Hub card anchors, never typed text), FAQ and page copy. Applied to the
 * pack record by `npm run resources:apply-pack -- new-host-pack`.
 */
import type { PackContent, PackStep } from "../types";

export const slug = "new-host-pack";
export const title = "New host starter pack";

const step = (title: string, why: string, kind: PackStep["kind"], refs: string[], labels: string[], o: Partial<Pick<PackStep, "time" | "fallback" | "nationNote">> = {}): PackStep => ({ title, why, kind, refs, labels, time: o.time ?? "", fallback: o.fallback ?? null, nationNote: o.nationNote ?? false });

export const members = [
  "uk-host-guidebook",
  "uk-short-let-compliance-checklist",
  "uk-safety-checklist",
  "house-rules-template",
  "welcome-book-template",
  "guest-message-templates",
  "check-in-check-out-guide",
  "new-listing-launch-checklist",
  "short-let-finance-sheet",
];

export const content: PackContent = {
  menuLabel: "New host starter pack",
  description: "A 4-week launch plan with the checklists, templates, guide and finance sheet a new UK host needs, in order.",
  forLine: "A 4-week launch plan with every checklist, template and tool a new UK host needs",
  whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners"],
  whoForLine: "New hosts, people thinking about short-letting, and anyone setting up a first holiday let in the UK",
  resources: members,
  relatedTools: ["uk-short-let-compliance-checker", "short-let-profit-calculator", "holiday-let-certificate-reminders", "guest-register-template", "airbnb-ai-readiness-score"],
  seoTitle: "New Airbnb Host Checklist & Starter Pack (UK)",
  seoDescription: "Free starter pack for new UK Airbnb hosts: a 4-week launch plan with checklists, templates, a guide and a finance sheet. Download all at once. No sign-up.",
  h1: "New Airbnb host checklist and starter pack for the UK",
  shortAnswer:
    "This free starter pack gives new UK Airbnb hosts everything to go from idea to first booking: a 4-week launch plan, the UK compliance and safety checklists, house rules and welcome book templates, guest messages, a check-in guide, the host guidebook and a monthly finance sheet. Tick off each step as you go, or download everything at once.",
  keywords: [
    "new Airbnb host checklist UK",
    "Airbnb starter pack",
    "Airbnb host starter kit",
    "first time Airbnb host UK",
    "what do I need to start an Airbnb UK",
    "holiday let starter pack",
    "Airbnb setup checklist",
    "new holiday let owner checklist",
    "how to launch an Airbnb listing",
  ],
  fileBase: "new-host-starter-pack",
  plan: {
    intro: "Work through one week at a time. Tick each step as you finish it. Your progress is saved on this device only.",
    stages: [
      {
        title: "Week 1 · Check it works",
        steps: [
          step("UK host guidebook, chapters 1 and 2", "Understand the whole journey before you spend money.", "read", ["resource:uk-host-guidebook"], ["Read the guide"], { time: "reading:uk-host-guidebook:right-for-you,legal-and-safe" }),
          step("UK compliance checker", "Find out which rules apply to your property.", "tool", ["tool:uk-short-let-compliance-checker"], ["Open the tool"], { time: "about 2 minutes", nationNote: true }),
          step("Short-let profit calculator", "Check the numbers work after every cost.", "tool", ["tool:short-let-profit-calculator"], ["Open the tool"]),
          step("UK compliance checklist", "Your full list of legal must-dos, for your nation.", "resource", ["resource:uk-short-let-compliance-checklist"], ["Download"], { nationNote: true }),
        ],
      },
      {
        title: "Week 2 · Make it safe and legal",
        steps: [
          step("UK safety checklist", "Fire, gas, electrical and water safety, room by room.", "resource", ["resource:uk-safety-checklist"], ["Download"]),
          step("Certificate reminders", "Never miss a renewal date.", "tool", ["tool:holiday-let-certificate-reminders"], ["Open the tool"]),
          step("Guest register builder", "Keep the guest records the law requires.", "tool", ["tool:guest-register-template"], ["Open the tool"]),
        ],
      },
      {
        title: "Week 3 · Get ready for guests",
        steps: [
          step("House rules template", "Friendly, reasonable rules for your listing, welcome book and door.", "resource", ["resource:house-rules-template"], ["Download"]),
          step("Welcome book template", "Answer guests' questions before they ask, with a safety page.", "resource", ["resource:welcome-book-template"], ["Download"]),
          step("Guest message templates and Check-in and check-out guide", "Timed messages and a smooth arrival and departure.", "resource", ["resource:guest-message-templates", "resource:check-in-check-out-guide"], ["Messages", "Check-in guide"]),
        ],
      },
      {
        title: "Week 4 · Launch and track",
        steps: [
          step("AI-readiness listing scorer", "Check your listing is clear and complete before it goes live.", "tool", ["tool:airbnb-ai-readiness-score"], ["Open the tool"]),
          step("New listing launch checklist", "Everything to check on launch day.", "resource", ["resource:new-listing-launch-checklist"], ["Download"], { fallback: { label: "Meanwhile, read chapter 4 of the UK host guidebook", href: "/free-resources/uk-host-guidebook#listing" } }),
          step("Monthly finance sheet", "Track every booking and cost from day one.", "resource", ["resource:short-let-finance-sheet"], ["Download"]),
        ],
      },
    ],
    doneText: "Done all 13? You're ready for your first guests. Keep the guidebook handy for pricing, reviews and growing.",
  },
  nations: [
    { key: "england", label: "England", cards: ["england-register"], links: ["planning-permission"], tools: [] },
    { key: "london", label: "London", cards: ["england-register", "london-90-nights"], links: ["planning-permission"], tools: ["london-90-night-counter"] },
    // "scotland-licence-number" is the same card as "scotland-licence" (an alias), so it shows once.
    { key: "scotland", label: "Scotland", cards: ["scotland-licence"], links: [], tools: [] },
    // The visitor levy card says some Welsh areas charge a levy, so Wales links to it (its opening lines are about Edinburgh).
    { key: "wales", label: "Wales", cards: ["wales-register"], links: ["visitor-levy"], tools: [] },
    { key: "ni", label: "Northern Ireland", cards: ["ni-certificate"], links: [], tools: [] },
  ],
  howTo: [
    "Follow the plan in order, one week at a time. Some hosts go faster; that's fine.",
    "Each resource has its own page with the details and FAQs. Use “Download all” if you'd rather have everything in one folder.",
    "Free tools run in your browser. Nothing you type is sent to us.",
  ],
  faq: [
    {
      q: "What do I need to start an Airbnb in the UK?",
      a: "Check you’re allowed to short-let the property and that the numbers work. Then you need a fire risk assessment, a gas safety check if you have gas, fire-safe furniture and insurance for paying guests, plus any licence or registration for your nation. After that: house rules, a welcome book, guest messages and a way to track your money. This pack covers each step.",
    },
    {
      q: "What should a new Airbnb host do first?",
      a: "Check the rules and the numbers before you buy, furnish or list. Run our UK compliance checker to see which rules apply to your property, then use the profit calculator to check it pays after every cost. Week 1 of this plan takes you through both.",
    },
    {
      q: "How long does it take to set up an Airbnb?",
      a: "It depends on your property, the safety work needed and whether your nation needs a licence or registration, which can take longer. This plan spreads the work over 4 weeks, but go at your own pace. Start any licence or registration application early, as it may need to be in place before you take bookings.",
    },
    {
      q: "What’s in the new host starter pack?",
      a: "A 4-week launch plan, the UK host guidebook, the UK compliance and safety checklists, house rules and welcome book templates, guest message templates, a check-in and check-out guide, and a monthly finance sheet. A new listing launch checklist is coming soon. The plan also links to free tools, like the compliance checker and profit calculator.",
    },
    {
      q: "Do I need to download everything?",
      a: "No. Each resource has its own page and download, so you can take only what you need. If you’d rather have everything in one folder, use “Download all”. It always includes the latest version of each resource, and the launch plan as a printable PDF, so you can work offline.",
    },
    {
      q: "Is the starter pack really free?",
      a: "Yes. Every resource and tool in the pack is free, with no sign-up. If you’d like help running your listing later, our services are there, but you don’t need them to use anything here. Downloads and tools stay free, and we never ask for your email to get them.",
    },
  ],
  serviceLine: { text: "Not sure where to start? Book a free listing audit", linkText: "Book a free listing audit", href: "brand:freeAudit" },
  disclaimer: "General guidance for UK short-let hosts, not legal, tax or financial advice. Rules change and differ by nation and council: check the UK Rules Hub and your council. Rules last checked: [Rules Hub date].",
  changelog: [],
  build: null,
  preview: { src: "/images/packs/new-host-pack-launch-plan.png", alt: "New host starter pack launch plan preview" },
};
