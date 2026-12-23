/**
 * SOP starter pack page copy, applied to the admin record by
 * `npm run resources:apply -- sop-starter-pack` (the record stays a draft).
 * Its seven items and Start here come from ./sopStarterPack.
 */
import type { ResourceContent } from "../types";
import * as sp from "./sopStarterPack";

export const record = {
  slug: sp.slug,
  title: sp.title,
  job: "time" as const,
  format: "pack" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: sp.zipFile, label: "ZIP", version: sp.version },
    ...sp.items.flatMap((i) => [
      { file: sp.fileName(i, "pdf"), label: sp.pdfLabel(i), version: sp.version },
      { file: sp.fileName(i, i.editable), label: sp.editLabel(i), version: sp.version },
    ]),
  ],
  previews: [
    { file: "preview-turnover-sop.png", alt: "SOP starter pack: turnover SOP" },
    { file: "preview-guest-issue-sop.png", alt: "SOP starter pack: guest issue SOP" },
    { file: "preview-sop-template.png", alt: "SOP starter pack: blank SOP template" },
    { file: "preview-start-here.png", alt: "SOP starter pack: start here routine" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb SOP starter pack: ready-made SOPs for the whole guest journey",
    shortAnswer:
      "This free SOP starter pack gives UK short-let hosts five ready-made standard operating procedures, for a new booking, arrival day, a guest issue, the turnover and after check-out, plus a blank SOP template and a tracker for reviews. Editable, printable, no sign-up.",
    forLine: "Five ready-made SOPs for the guest journey, a blank SOP template and an SOP tracker",
    keywords: [
      "Airbnb SOP",
      "Airbnb SOP template",
      "short let standard operating procedures",
      "holiday let SOPs",
      "Airbnb turnover SOP",
      "Airbnb check-in SOP",
      "how to systemise an Airbnb",
      "Airbnb VA SOPs",
    ],
    inside: [],
    notes: [{ text: "Need the messages your SOPs point to? Our Guest message templates have each one, ready to copy.", linkText: "Guest message templates", href: "/free-resources/guest-message-templates" }],
    howTo: [],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Property managers", "Co-hosts and VAs"],
    relatedTool: "guest-message-generator",
    alsoTools: ["airbnb-hosting-time-calculator", "cleaning-checklist-generator"],
    // Shown only once each is published.
    relatedResources: ["cleaner-onboarding-pack", "guest-message-templates", "damage-incident-report", "check-in-check-out-guide"],
    relatedService: "sops",
    serviceLine: "We write SOPs around how you really work, and keep them up to date",
    sources: [],
    rulesAnchors: [],
    nationNotes: [],
    faq: [
      {
        q: "What is an SOP for an Airbnb?",
        a: "A standard operating procedure is a short written routine for a task you do again and again, like a turnover or a check-in. It says why the task matters, when it happens, who does it, the steps, and what to do if something goes wrong. It means the job is done the same way whoever does it.",
      },
      {
        q: "Which SOPs should an Airbnb host write first?",
        a: "Start with the tasks that happen at every stay: a new booking, arrival day, the turnover, after check-out, and what to do when a guest reports a problem. That's what this pack covers. Then add SOPs for the jobs that cause you the most stress or take the most time, using the blank template.",
      },
      {
        q: "How do I write an SOP for my holiday let?",
        a: "Do the task yourself once and write down each step as you go. Keep each step to one action, in the order it happens. Add the checks to make before you finish and the problems you've already met. Then ask whoever does the task to follow it, and fix anything that isn't clear.",
      },
      {
        q: "How often should I review my SOPs?",
        a: "We suggest every 6 months, and whenever something changes: a new cleaner, a new lock, a new platform rule or a problem that the SOP didn't cover. The SOP tracker works out when each one is next due and flags any that are overdue.",
      },
      {
        q: "Can my VA or co-host use these SOPs?",
        a: "Yes, that's what they're for. Fill in the owner on each SOP, save them somewhere everyone can open, and walk through each one together the first time. The SOPs point to message numbers in our Guest message templates, so everyone sends the same messages.",
      },
      {
        q: "Does the SOP tracker work in Google Sheets?",
        a: "Yes. We've tested the Excel tracker in Microsoft Excel and Google Sheets: the Next review dates and the Due soon, OK and Overdue statuses give the same results in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer: sp.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb SOP Starter Pack (Free Templates) | VA for BnB". */
    seoTitle: "Airbnb SOP Starter Pack (Free Templates)",
    seoDescription: "Free SOP starter pack for UK short-let hosts: new booking, arrival day, guest issue, turnover and after check-out SOPs, a blank SOP template and a tracker.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: null,
    guide: null,
    sheet: null,
    pack: sp.pack,
  } satisfies ResourceContent,
};
