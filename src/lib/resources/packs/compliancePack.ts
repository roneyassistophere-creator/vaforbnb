/**
 * Pack 2, the Compliance pack: a simple pack (no launch plan), so its page
 * lists the members with "Download all". Members as in the seed. Applied to
 * the pack record by `npm run resources:apply-pack -- compliance-pack`.
 */
import { packSeed } from "@/data/resources.seed";
import type { PackContent } from "../types";

export const slug = "compliance-pack";
export const title = "Compliance pack";
export const members = packSeed.find((p) => p.slug === slug)!.resources;

export const content: PackContent = {
  menuLabel: "",
  description: "The UK compliance and safety checklists, the fire safety pack, a certificate and renewal log and a printable guest register, in one download.",
  forLine: "The checklists, logs and records that help you keep a UK short let safe and legal",
  whoFor: ["New hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
  whoForLine: "",
  resources: members,
  relatedTools: ["uk-short-let-compliance-checker", "holiday-let-certificate-reminders", "guest-register-template", "london-90-night-counter"],
  seoTitle: "UK Short-Let Compliance Pack (Free)",
  seoDescription: "Free compliance pack for UK short-let hosts: compliance and safety checklists, fire safety pack, certificate log and guest register. No sign-up.",
  h1: "",
  shortAnswer: "",
  keywords: [
    "Airbnb compliance checklist UK",
    "holiday let compliance pack",
    "short let safety checklist",
    "holiday let fire safety",
    "Airbnb certificate log",
    "guest register template UK",
    "short let legal requirements UK",
  ],
  fileBase: "compliance-pack",
  plan: null,
  nations: [],
  howTo: [],
  faq: [],
  serviceLine: null,
  disclaimer: "General guidance for UK short-let hosts, not legal advice. Rules change and differ by nation and council: check the UK Rules Hub and your council. Rules last checked: [Rules Hub date].",
  changelog: [],
  build: null,
  preview: null,
};
