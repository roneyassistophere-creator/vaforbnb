import type { FaqEntry } from "@/lib/seo";

/** Page copy for /free-tools/welcome-guide-builder. Numbers, starter text, weights and questions are stored content. */

export const hero = {
  shortAnswer: "Fill in your Wi-Fi, check-in, heating and appliances, bins, parking, house rules and local tips. You'll get a printable welcome guide and a phone-friendly version, with an emergencies and fire safety page included. Nothing you type leaves your device.",
  privacy: "Your guide is built on your device and never uploaded.",
};

export const faq: FaqEntry[] = [
  { q: "What should be in an Airbnb welcome book?", a: "Wi-Fi, check-in and check-out, heating and appliances, bins, house rules, local tips, how to contact you, and emergency and fire information." },
  { q: "Why include the full address and postcode?", a: "Guests need it to direct emergency services quickly, especially if they don't know the area." },
  { q: "Should I print the door code?", a: "No. Send codes privately, close to arrival. The builder won't put codes in a printed guide." },
  { q: "Should I print the Wi-Fi password?", a: "Most hosts do, inside the property. The Wi-Fi card's QR code lets guests join without typing." },
  { q: "How long should a welcome guide be?", a: "Short enough to read in a few minutes. Put the essentials on the Quick facts page and keep each section brief." },
  { q: "Can I send the guide before arrival?", a: "Yes. Download the phone-friendly version and send it in your pre-arrival message. Leave out anything you don't want shared." },
];

export const how = [
  { id: "sections", title: "Short, guided sections", text: "Cover, Quick facts, arrival, Wi-Fi and TV, heating and power, kitchen, bins, house rules, local guide, getting around, check-out, contact, plus up to 3 of your own. Most fields start with text you can tweak, and a lot can be imported from our other free tools. Switch sections off, or reorder them." },
  { id: "emergency", title: "Why the emergency page matters", text: "In an emergency, guests don't know the area. The Safety and emergencies section is always included: the official numbers for your property's nation, the full address and postcode to give to emergency services, your fire escape plan, where the first aid kit, fire blanket and alarms are, and what to do if they smell gas." },
  { id: "codes", title: "No codes in print", text: "A printed guide stays in the property and anyone can read it. The builder looks for door, key safe, lockbox, keypad and alarm codes in everything you type, and won't let you download until they're replaced with “See your arrival message”. Wi-Fi passwords are fine." },
  { id: "strength", title: "Guide strength and the 12 questions", text: "Guide strength is weighted completion of the things guests rely on most. The checklist tracks the 12 questions guests ask most, from “What's the Wi-Fi?” to “What are the house rules?”, and each gap links straight to the field that answers it." },
];

export const limits = {
  title: "Limits",
  points: [
    "It only knows what you type or import, so check every detail before you print.",
    "Emergency numbers and gas guidance are checked regularly but can change.",
    "Local opening hours and bus routes change: review your guide every few months.",
  ],
};

export const related = { title: "Related tools", ids: ["house-rules-generator", "guest-message-generator", "cleaning-checklist-generator"] };
