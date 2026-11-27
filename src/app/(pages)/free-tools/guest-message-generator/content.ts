import type { FaqEntry } from "@/lib/seo";

/** Page copy for /free-tools/guest-message-generator. Templates and checker word lists are stored content (Admin › Message templates). */

export const hero = {
  shortAnswer: "Choose the situation and channel, fill in a few details, and copy a clear, friendly message. Built from the templates our team uses every day, with checks that keep you within platform rules.",
  privacy: "Your property details and messages stay on your device.",
};

export const faq: FaqEntry[] = [
  { q: "What should I send before check-in?", a: "Arrival time, directions, access steps, parking and Wi-Fi, ideally a day or two before arrival." },
  { q: "How do I ask for a review?", a: "After the stay, thank the guest personally and ask simply. Ask every guest the same way. Don't ask only happy guests, and don't ask for a specific star rating or offer anything in return." },
  { q: "How should I reply to a bad review?", a: "Calmly and briefly: thank them, acknowledge the issue, say what you've done, and never argue or share personal details. Future guests read your reply more than the review." },
  { q: "Can I add my phone number on Airbnb?", a: "Don't share contact details to move guests off the platform: it's against platform policy. Use the platform's messaging." },
  { q: "When should I send door codes?", a: "Only after the booking is confirmed, close to arrival, and only in a private message." },
  { q: "Can I use these for direct bookings?", a: "Yes. Choose “Direct (email)” or “Direct (WhatsApp/SMS)”, and you can add your contact details and links." },
];

export const standards = [
  { id: "clear", title: "Clear, warm and specific", text: "Every template says one thing well: the guest's name, the real times, the next step. Times read the UK way (3pm, 10.30am, 12 noon) and dates in full (Sunday 14 March). Optional details are left out cleanly when you don't fill them in." },
  { id: "platform", title: "On the platform, stay on the platform", text: "Airbnb and Booking.com messages and public replies never include phone numbers, email addresses, links, social handles or invitations to book direct. Direct email and WhatsApp/SMS can include your contact details and booking link." },
  { id: "reviews", title: "Ask every guest the same way", text: "The review request is the same for every guest. It never asks for a star rating, never asks only happy guests, and never offers anything in return." },
  { id: "public", title: "Never argue in public", text: "Review replies thank the guest, acknowledge the point, say what you've done and stop there. They use the first name only." },
];

export const checks = [
  "Off-platform contact details on platforms: phone numbers (7 or more digits), email addresses, web addresses, @handles and invitations such as “WhatsApp me” or “book direct”. These must be removed before you can copy.",
  "Door codes or Wi-Fi passwords in messages sent before a booking is confirmed. These must be removed.",
  "Wording that could discriminate against guests (the same list as our House rules generator). This must be reworded.",
  "Review gating or incentives, like asking for 5 stars or offering a discount for a review.",
  "Argumentative words, refund talk, surnames and length in public review replies.",
  "Details still empty, shown as [Guest name] in the message, and promises of 24/7 cover.",
  "For WhatsApp/SMS: characters and SMS parts (160 per text, or 153 per part when longer; 70 / 67 with emoji).",
];

export const limits = {
  title: "Limits",
  points: [
    "It only builds messages from our stored templates; it doesn't write anything new or know your guest.",
    "The checker catches common problems, not every one. You're responsible for what you send.",
    "Suggested send times in the message plan are a starting point, not a rule.",
  ],
  disclaimer: "Read every message before sending and adjust it to the guest. Don't share door codes in public places or before a booking is confirmed. Platform rules change, so check your platform's policies.",
};

export const related = { title: "Related tools", ids: ["welcome-guide-builder", "guest-register-builder", "house-rules-generator"] };
