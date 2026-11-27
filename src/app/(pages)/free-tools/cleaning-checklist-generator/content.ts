import type { FaqEntry } from "@/lib/seo";

/** Page copy for /free-tools/cleaning-checklist-generator. Tasks, minutes and thresholds are stored content. */

export const hero = {
  shortAnswer: "Tick your rooms, beds, appliances and extras, like a hot tub, pets or a fireplace. You'll get a turnover checklist for your property, room by room, with safety checks, photo-evidence points and a damage report. Print it, or let your cleaner tick it off on their phone.",
  privacy: "Your checklist stays on your device.",
};

export const faq: FaqEntry[] = [
  { q: "What should an Airbnb cleaning checklist include?", a: "Every room, a linen change, restocking, appliance checks, safety checks, damage checks and a final walkthrough with photos." },
  { q: "Why take photos before and after cleaning?", a: "Before photos record the condition guests left. After photos show the standard was met. Both help with complaints and damage claims." },
  { q: "How should cleaners name photos?", a: "A simple, consistent format, such as date_property_room_after, so photos are easy to find later." },
  { q: "How long does a turnover take?", a: "It depends on size, condition and laundry. We give an estimate, but agree the real time with your cleaner." },
  { q: "What's a pre-arrival check?", a: "A quick check before guests arrive at a property that's been empty: run taps and showers, check heating and hot water, dust, and look for anything that needs fixing." },
  { q: "Can my cleaner use it on their phone?", a: "Yes. Open the phone checklist, tick tasks as they go, then copy the summary and send it to you." },
];

export const how = [
  { id: "built", title: "How the checklist is built", text: "Our library of tasks is filtered to your property: only the rooms, appliances and extras you tick, repeated for each bedroom and bathroom, in a sensible cleaning order. Deep cleans add the weekly, monthly and quarterly jobs. You can edit, add, reorder or remove tasks, and your changes are kept for that property." },
  { id: "photos", title: "Why photo evidence matters", text: "Before photos record how guests left the property. After photos show the standard was met. Both matter if there's a complaint or a damage claim. The checklist marks where photos are needed and suggests a naming format, so they're easy to find later. It never takes or uploads photos itself." },
  { id: "safety", title: "The safety checks", text: "Smoke and CO alarms, fire blanket and extinguisher, escape routes, first aid and trip hazards are built in, plus checks for your extras, like the hot tub cover or the fireguard. Removing one asks you to confirm, and the summary shows how many you've removed." },
  { id: "time", title: "What the time estimate means", text: "Each task has a number of minutes: our starting assumptions from running turnovers. The estimate adds them up and rounds to 5 minutes. Use it as a starting point, agree real timings with your cleaner, and compare against the real times in the phone checklist's run history." },
];

export const limits = {
  title: "Limits",
  points: [
    "It only knows the rooms and features you tick.",
    "Minutes are our starting assumptions, not a quote.",
    "Translations are only offered once a fluent speaker has checked them.",
  ],
  disclaimer: "Adapt it to your cleaner's routine and your property's quirks. Time estimates are our starting assumptions, so agree real timings with your cleaner. Safety checks don't replace your fire risk assessment or required certificates.",
};

export const related = { title: "Related tools", ids: ["linen-and-supplies-calculator", "cleaning-fee-calculator", "certificate-reminders"] };
