/**
 * Guest message generator: the template library (stored content, edited in
 * Admin › Message templates). Messages are only ever built from these
 * templates. Templates use straight apostrophes so SMS stays in the cheaper
 * GSM character set.
 */
export type Channel = "airbnb" | "booking" | "direct-email" | "direct-sms" | "public-reply" | "any";
export type Tone = "friendly" | "professional" | "short";
export type Length = "standard" | "brief";
export type FieldType = "text" | "time" | "date" | "number" | "choice" | "secret";

export const library = { version: 1, versionDate: "2026-11-26", lastReviewed: "2026-11-26" };

export const groups = [
  { id: "before", label: "Before booking" },
  { id: "booked", label: "Booked" },
  { id: "arrival", label: "Arrival" },
  { id: "stay", label: "During stay" },
  { id: "departure", label: "Departure" },
  { id: "after", label: "After stay" },
  { id: "problems", label: "Problems" },
];

/** Every field a template can use. `profile` = filled from My property. */
export const fields: Record<string, { label: string; type: FieldType; hint?: string; profile?: string; options?: string[] }> = {
  guestName: { label: "Guest name", type: "text", hint: "First name is friendliest." },
  propertyName: { label: "Property name", type: "text", profile: "propertyName" },
  hostName: { label: "Your name or team name", type: "text", profile: "hostName" },
  checkInDate: { label: "Check-in date", type: "date" },
  checkInTime: { label: "Check-in time", type: "time", profile: "checkInTime" },
  checkOutTime: { label: "Check-out time", type: "time", profile: "checkOutTime" },
  quietFrom: { label: "Quiet hours start", type: "time", profile: "quietFrom" },
  quietTo: { label: "Quiet hours end", type: "time", profile: "quietTo" },
  accessMethod: { label: "Access method", type: "choice", profile: "accessMethod", options: ["keypad", "key safe", "smart lock", "meet in person"] },
  accessCode: { label: "Access code", type: "secret", profile: "accessCode" },
  wifiName: { label: "Wi-Fi name", type: "text", profile: "wifiName" },
  wifiPassword: { label: "Wi-Fi password", type: "secret", profile: "wifiPassword" },
  parking: { label: "Parking", type: "text", profile: "parking" },
  directions: { label: "Directions or arrival notes", type: "text", profile: "directions" },
  station: { label: "Nearest station", type: "text", profile: "station" },
  rubbish: { label: "Rubbish and recycling", type: "text", profile: "rubbish" },
  bookingLink: { label: "Your booking website", type: "text", profile: "bookingLink", hint: "Direct channels only." },
  welcomeGuideLink: { label: "Welcome guide link", type: "text", profile: "welcomeGuideLink", hint: "Direct channels only." },
  contactDetails: { label: "Your contact details", type: "text", profile: "contactDetails", hint: "Direct channels only: added under your name." },
  emergency: { label: "Emergency line", type: "text", profile: "emergency", hint: "For example: For emergencies call 999, then message us." },
  lateFee: { label: "Late check-out fee", type: "text", profile: "lateFee" },
  earlyFee: { label: "Early check-in fee", type: "text", profile: "earlyFee" },
  pets: { label: "Pets policy", type: "text", profile: "pets" },
  cancellationPolicy: { label: "Cancellation policy", type: "text", profile: "cancellationPolicy" },
  supportHours: { label: "Support hours", type: "text", profile: "supportHours" },
  otherDates: { label: "Other free dates", type: "text", hint: "For example 18 to 21 March." },
  nights: { label: "Number of nights", type: "number" },
  changeDetails: { label: "The change", type: "text", hint: "For example moving check-in to 15 March." },
  earlyCheckInTime: { label: "Early check-in time", type: "time" },
  lateCheckOutTime: { label: "Late check-out time", type: "time" },
  issue: { label: "The issue", type: "text", hint: "For example the shower pressure." },
  fixAction: { label: "What you did", type: "text", hint: "Optional." },
  visitReason: { label: "Who is visiting", type: "text", hint: "For example a plumber." },
  visitDate: { label: "Visit date", type: "date" },
  visitTime: { label: "Visit time", type: "time" },
  maxGuests: { label: "Guests on the booking", type: "number" },
  item: { label: "Item found", type: "text" },
  reviewPoint: { label: "What the guest mentioned", type: "text" },
  damage: { label: "Damage found", type: "text", hint: "Facts only, for example a cracked shower screen." },
};

/** Situations: guest-journey menu. Variants appear as chips. */
export const situations: { id: string; group: string; label: string; useWhen: string; icon: string; variants?: { id: string; label: string }[]; postBookingOnly?: boolean; publicReply?: boolean; reviewRequest?: boolean; subject: string; notes?: string; link?: { href: string; label: string } }[] = [
  { id: "enquiry-available", group: "before", label: "Enquiry reply: available", useWhen: "A guest asks if your dates are free, and they are.", icon: "💬", subject: "Your enquiry about {propertyName}" },
  { id: "enquiry-unavailable", group: "before", label: "Enquiry reply: not available", useWhen: "The dates are taken; offer other dates or a waitlist.", icon: "📅", variants: [{ id: "other-dates", label: "Suggest other dates" }, { id: "waitlist", label: "Suggest a waitlist" }], subject: "Your enquiry about {propertyName}" },
  { id: "long-stay", group: "before", label: "Long-stay enquiry", useWhen: "A guest asks about staying a week or more.", icon: "🗓️", subject: "A longer stay at {propertyName}" },
  { id: "pet-enquiry", group: "before", label: "Pet enquiry", useWhen: "A guest asks if they can bring a pet.", icon: "🐾", variants: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }], subject: "Pets at {propertyName}", notes: "Assistance dogs must always be accepted, even if you don't allow pets.", link: { href: "/uk-short-let-rules#assistance-dogs", label: "Assistance dogs" } },
  { id: "group-event", group: "before", label: "Group or event enquiry: no parties", useWhen: "A guest mentions a party, celebration or big group.", icon: "🎉", subject: "Your enquiry about {propertyName}" },
  { id: "booking-confirmation", group: "booked", label: "Booking confirmation", useWhen: "Straight after a booking comes in.", icon: "✅", postBookingOnly: true, subject: "Your booking at {propertyName}" },
  { id: "guest-details", group: "booked", label: "Guest details request", useWhen: "You need guests' names for your guest register.", icon: "📝", postBookingOnly: true, subject: "Guest details for your stay", notes: "Keep guest records securely and only as long as needed.", link: { href: "/uk-short-let-rules#guest-register", label: "Guest register" } },
  { id: "booking-change", group: "booked", label: "Booking change request", useWhen: "A guest asks to change dates or guest numbers.", icon: "🔁", variants: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }], postBookingOnly: true, subject: "Your booking change" },
  { id: "pre-arrival", group: "arrival", label: "Pre-arrival (1–2 days before)", useWhen: "A day or two before arrival.", icon: "🧳", postBookingOnly: true, subject: "Arriving at {propertyName}" },
  { id: "check-in-day", group: "arrival", label: "Check-in day instructions", useWhen: "On the morning of arrival, with access details.", icon: "🔑", postBookingOnly: true, subject: "Your check-in details" },
  { id: "early-check-in", group: "arrival", label: "Early check-in request", useWhen: "A guest asks to arrive early.", icon: "⏰", variants: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }, { id: "maybe", label: "Maybe, we'll confirm on the day" }, { id: "fee", label: "Yes, for a fee" }], postBookingOnly: true, subject: "Early check-in" },
  { id: "late-arrival", group: "arrival", label: "Late arrival", useWhen: "A guest says they'll arrive late.", icon: "🌙", postBookingOnly: true, subject: "Arriving late" },
  { id: "mid-stay", group: "stay", label: "Mid-stay check-in", useWhen: "The day after arrival on longer stays.", icon: "👋", postBookingOnly: true, subject: "How's your stay?" },
  { id: "issue-acknowledge", group: "stay", label: "Issue reported: acknowledge", useWhen: "A guest reports a problem.", icon: "🛠️", postBookingOnly: true, subject: "We're on it" },
  { id: "issue-fixed", group: "stay", label: "Issue fixed: follow-up", useWhen: "Once the problem is sorted.", icon: "👍", postBookingOnly: true, subject: "All sorted" },
  { id: "maintenance-visit", group: "stay", label: "Maintenance visit notice", useWhen: "A tradesperson needs to visit during a stay.", icon: "🔧", postBookingOnly: true, subject: "A quick visit to {propertyName}" },
  { id: "noise-reminder", group: "stay", label: "Noise complaint: gentle reminder", useWhen: "A neighbour reports noise.", icon: "🔇", postBookingOnly: true, subject: "A quick note about noise" },
  { id: "extra-guests", group: "stay", label: "Extra guests or visitors not allowed", useWhen: "More people than booked are staying.", icon: "👥", postBookingOnly: true, subject: "Guests on your booking" },
  { id: "suspected-party", group: "stay", label: "Suspected party: firm and clear", useWhen: "There are signs of a party.", icon: "🚫", postBookingOnly: true, subject: "Parties at {propertyName}" },
  { id: "check-out-reminder", group: "departure", label: "Check-out reminder", useWhen: "The evening before check-out.", icon: "🚪", postBookingOnly: true, subject: "Check-out tomorrow" },
  { id: "late-check-out", group: "departure", label: "Late check-out request", useWhen: "A guest asks to leave later.", icon: "🕐", variants: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }, { id: "fee", label: "Yes, for a fee" }], postBookingOnly: true, subject: "Late check-out" },
  { id: "lost-property", group: "departure", label: "Lost property found", useWhen: "Something was left behind.", icon: "🎒", postBookingOnly: true, subject: "Something you left behind" },
  { id: "review-request", group: "after", label: "Review request (the same for every guest)", useWhen: "The day after check-out. Ask every guest the same way.", icon: "⭐", postBookingOnly: true, reviewRequest: true, subject: "Thank you for staying" },
  { id: "review-reply-positive", group: "after", label: "Review reply: positive", useWhen: "Replying publicly to a good review.", icon: "😊", publicReply: true, postBookingOnly: true, subject: "" },
  { id: "review-reply-mixed", group: "after", label: "Review reply: mixed", useWhen: "Replying publicly to a review with a complaint.", icon: "😐", publicReply: true, postBookingOnly: true, variants: [{ id: "fixed", label: "Issue was fixed" }, { id: "fixing", label: "Issue being fixed" }, { id: "couldnt", label: "Couldn't fix it" }], subject: "" },
  { id: "review-reply-negative", group: "after", label: "Review reply: negative", useWhen: "Replying publicly to an unhappy review.", icon: "😟", publicReply: true, postBookingOnly: true, variants: [{ id: "fixed", label: "Issue was fixed" }, { id: "fixing", label: "Issue being fixed" }, { id: "couldnt", label: "Couldn't fix it" }], subject: "" },
  { id: "thank-you", group: "after", label: "Thank you and welcome back", useWhen: "A warm goodbye after a good stay.", icon: "💌", postBookingOnly: true, subject: "Thank you from {propertyName}" },
  { id: "refund-decline", group: "problems", label: "Refund request: decline politely", useWhen: "A guest asks for money back that your policy doesn't cover.", icon: "💷", postBookingOnly: true, subject: "Your refund request" },
  { id: "damage-found", group: "problems", label: "Damage found", useWhen: "Factual, through the platform's resolution process.", icon: "📸", postBookingOnly: true, subject: "After your stay at {propertyName}" },
  { id: "guest-cancellation", group: "problems", label: "Guest cancellation", useWhen: "A guest cancels: follow your cancellation policy.", icon: "↩️", postBookingOnly: true, subject: "Your cancellation", link: { href: "/uk-short-let-rules#cancellation-policy", label: "Cancellation policies" } },
];

type T = { situation: string; variant?: string; channel?: Channel; tone?: Tone; length?: Length; subject?: string; body: string; fields: string[]; required?: string[] };
const t = (x: T) => x;

/** Templates. Unset channel = any; tone = friendly; length = standard; variant = default. `required` defaults to every field outside [[optional]] parts. */
export const templates: T[] = [
  // Before booking
  t({ situation: "enquiry-available", body: "Hi {guestName}, thanks for your message! Good news: {propertyName} is available for your dates. Check-in is from {checkInTime} and check-out is by {checkOutTime}. If you have any questions, just ask here, and you can book whenever you're ready. {hostName}", fields: ["guestName", "propertyName", "checkInTime", "checkOutTime", "hostName"] }),
  t({ situation: "enquiry-unavailable", variant: "other-dates", body: "Hi {guestName}, thanks for getting in touch. Sorry, {propertyName} isn't available for those dates. [[We do have {otherDates} free, if that works for you. ]]Let us know and we'll be happy to help. {hostName}", fields: ["guestName", "propertyName", "otherDates", "hostName"] }),
  t({ situation: "enquiry-unavailable", variant: "waitlist", body: "Hi {guestName}, thanks for getting in touch. Sorry, {propertyName} is booked for those dates. If anything changes, we'll let you know here straight away. {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  t({ situation: "long-stay", body: "Hi {guestName}, thanks for your interest in a longer stay at {propertyName}. We'd be happy to host you for {nights} nights. Weekly and monthly discounts are applied automatically when you book. Let us know your dates and any questions, and we'll check everything for you. {hostName}", fields: ["guestName", "propertyName", "nights", "hostName"] }),
  t({ situation: "pet-enquiry", variant: "yes", body: "Hi {guestName}, thanks for asking. Pets are welcome at {propertyName}. [[{pets} ]]Just let us know what you're bringing when you book. {hostName}", fields: ["guestName", "propertyName", "pets", "hostName"] }),
  t({ situation: "pet-enquiry", variant: "no", body: "Hi {guestName}, thanks for asking. We're sorry, but we can't accept pets at {propertyName}. Assistance dogs are always welcome, of course. Let us know if you have any other questions. {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  t({ situation: "group-event", body: "Hi {guestName}, thanks for your message. {propertyName} is a quiet home in a residential area, so we don't allow parties or events. [[Quiet hours are {quietFrom} to {quietTo}. ]]If you're planning a relaxed stay, we'd be happy to host you. {hostName}", fields: ["guestName", "propertyName", "quietFrom", "quietTo", "hostName"] }),
  // Booked
  t({ situation: "booking-confirmation", body: "Hi {guestName}, thank you for booking {propertyName}! We're looking forward to hosting you from {checkInDate}. Check-in is from {checkInTime} and check-out is by {checkOutTime}. We'll send arrival details closer to the day. If you have any questions before then, just message us here. {hostName}", fields: ["guestName", "propertyName", "checkInDate", "checkInTime", "checkOutTime", "hostName"] }),
  t({ situation: "booking-confirmation", tone: "short", length: "brief", body: "Hi {guestName}, thanks for booking {propertyName}! See you on {checkInDate}. Check-in from {checkInTime}, check-out by {checkOutTime}. {hostName}", fields: ["guestName", "propertyName", "checkInDate", "checkInTime", "checkOutTime", "hostName"] }),
  t({ situation: "guest-details", body: "Hi {guestName}, thanks again for booking {propertyName}. Before you arrive, could you send the full name of each adult guest? We keep a short guest record, as required for short lets. Thank you! {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  t({ situation: "booking-change", variant: "yes", body: "Hi {guestName}, thanks for letting us know. We can make that change: {changeDetails}. We'll update your booking and confirm here. {hostName}", fields: ["guestName", "changeDetails", "hostName"] }),
  t({ situation: "booking-change", variant: "no", body: "Hi {guestName}, thanks for asking. Sorry, we can't make that change this time: {changeDetails}. Your original booking stays as it is. Let us know if there's anything else we can help with. {hostName}", fields: ["guestName", "changeDetails", "hostName"] }),
  // Arrival
  t({ situation: "pre-arrival", body: "Hi {guestName}, we're looking forward to welcoming you to {propertyName} on {checkInDate}! Check-in is from {checkInTime}. [[Directions: {directions}. ]][[The nearest station is {station}. ]][[Parking: {parking}. ]]We'll send your access details on the day. Let us know your arrival time if you can. {hostName}", fields: ["guestName", "propertyName", "checkInDate", "checkInTime", "directions", "station", "parking", "hostName"] }),
  t({ situation: "pre-arrival", channel: "direct-email", body: "Hi {guestName}, we're looking forward to welcoming you to {propertyName} on {checkInDate}! Check-in is from {checkInTime}. [[Directions: {directions}. ]][[The nearest station is {station}. ]][[Parking: {parking}. ]][[Your welcome guide is here: {welcomeGuideLink} ]]We'll send your access details on the day. Let us know your arrival time if you can. {hostName}", fields: ["guestName", "propertyName", "checkInDate", "checkInTime", "directions", "station", "parking", "welcomeGuideLink", "hostName"] }),
  t({ situation: "pre-arrival", tone: "short", length: "brief", body: "Hi {guestName}, see you on {checkInDate}! Check-in from {checkInTime}. [[Parking: {parking}. ]]Access details coming on the day. {hostName}", fields: ["guestName", "checkInDate", "checkInTime", "parking", "hostName"] }),
  t({ situation: "check-in-day", body: "Hi {guestName}, welcome day! You can check in from {checkInTime}. [[Parking: {parking}. ]]Access: {accessMethod}, code {accessCode}. Wi-Fi: {wifiName}, password {wifiPassword}. The welcome guide in the property has everything else you need. Message us here if anything isn't right and we'll sort it. Enjoy your stay! {hostName}", fields: ["guestName", "checkInTime", "parking", "accessMethod", "accessCode", "wifiName", "wifiPassword", "hostName"] }),
  t({ situation: "check-in-day", tone: "short", length: "brief", body: "Hi {guestName}, welcome day! Check in from {checkInTime}. Access: {accessMethod}, code {accessCode}. Wi-Fi: {wifiName} / {wifiPassword}. Message us if you need anything. {hostName}", fields: ["guestName", "checkInTime", "accessMethod", "accessCode", "wifiName", "wifiPassword", "hostName"] }),
  t({ situation: "early-check-in", variant: "yes", body: "Hi {guestName}, good news: you're welcome to check in early, from {earlyCheckInTime}. See you then! {hostName}", fields: ["guestName", "earlyCheckInTime", "hostName"] }),
  t({ situation: "early-check-in", variant: "no", body: "Hi {guestName}, thanks for asking. Sorry, we can't offer an early check-in this time, as we need the time to get everything ready for you. Check-in is from {checkInTime}. {hostName}", fields: ["guestName", "checkInTime", "hostName"] }),
  t({ situation: "early-check-in", variant: "maybe", body: "Hi {guestName}, thanks for asking. We'll know on the day whether an early check-in is possible, once the cleaning is done. We'll message you here as soon as it's ready. Check-in is from {checkInTime} at the latest. {hostName}", fields: ["guestName", "checkInTime", "hostName"] }),
  t({ situation: "early-check-in", variant: "fee", body: "Hi {guestName}, thanks for asking. An early check-in from {earlyCheckInTime} is possible for {earlyFee}. Let us know if you'd like it and we'll arrange it. {hostName}", fields: ["guestName", "earlyCheckInTime", "earlyFee", "hostName"] }),
  t({ situation: "late-arrival", body: "Hi {guestName}, thanks for letting us know. Arriving late is no problem: your access details will work whenever you arrive. [[Parking: {parking}. ]]Safe travels, and message us here if anything changes. {hostName}", fields: ["guestName", "parking", "hostName"] }),
  // During stay
  t({ situation: "mid-stay", body: "Hi {guestName}, we hope you're enjoying your stay at {propertyName}! Just checking everything is OK. If you need anything at all, message us here. {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  t({ situation: "issue-acknowledge", body: "Hi {guestName}, thank you for letting us know about {issue}, and sorry for the trouble. We're on it and will update you here as soon as we can. {hostName}", fields: ["guestName", "issue", "hostName"] }),
  t({ situation: "issue-acknowledge", tone: "professional", body: "Hello {guestName}, thank you for reporting {issue}. We apologise for the inconvenience. We are arranging a fix now and will update you here shortly. {hostName}", fields: ["guestName", "issue", "hostName"] }),
  t({ situation: "issue-fixed", body: "Hi {guestName}, just following up: {issue} has now been sorted. [[{fixAction}. ]]Thanks for your patience, and let us know if anything else isn't right. {hostName}", fields: ["guestName", "issue", "fixAction", "hostName"] }),
  t({ situation: "maintenance-visit", body: "Hi {guestName}, a quick heads-up: {visitReason} is booked for {visitDate} at {visitTime}. If that time doesn't suit you, let us know and we'll rearrange. {hostName}", fields: ["guestName", "visitReason", "visitDate", "visitTime", "hostName"] }),
  t({ situation: "noise-reminder", body: "Hi {guestName}, we hope you're having a lovely stay. We've had a note about noise from the property this evening. Could you keep it down, especially after {quietFrom}? Thank you for understanding. {hostName}", fields: ["guestName", "quietFrom", "hostName"] }),
  t({ situation: "extra-guests", body: "Hi {guestName}, a quick reminder that the booking is for {maxGuests} guests, and visitors can't stay overnight at {propertyName}. Thank you for understanding. If your plans have changed, let us know and we'll help. {hostName}", fields: ["guestName", "maxGuests", "propertyName", "hostName"] }),
  t({ situation: "suspected-party", body: "Hi {guestName}, we've been made aware of a gathering at {propertyName}. Parties and events aren't allowed, as set out in the house rules you agreed to when booking. Please ask any visitors to leave now and keep the noise down. If this continues, we may need to end the stay. {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  // Departure
  t({ situation: "check-out-reminder", body: "Hi {guestName}, we hope you've had a great stay! A reminder that check-out is by {checkOutTime} tomorrow. [[Before you go: {rubbish}. ]]Please make sure the door is locked when you leave. Safe travels! {hostName}", fields: ["guestName", "checkOutTime", "rubbish", "hostName"] }),
  t({ situation: "check-out-reminder", tone: "short", length: "brief", body: "Hi {guestName}, check-out is by {checkOutTime} tomorrow. Thanks for staying with us! {hostName}", fields: ["guestName", "checkOutTime", "hostName"] }),
  t({ situation: "late-check-out", variant: "yes", body: "Hi {guestName}, of course! You're welcome to check out later, at {lateCheckOutTime}. Enjoy the extra time. {hostName}", fields: ["guestName", "lateCheckOutTime", "hostName"] }),
  t({ situation: "late-check-out", variant: "no", body: "Hi {guestName}, thanks for asking. Sorry, we can't offer a late check-out this time, as we have guests arriving. Check-out is by {checkOutTime}. {hostName}", fields: ["guestName", "checkOutTime", "hostName"] }),
  t({ situation: "late-check-out", variant: "fee", body: "Hi {guestName}, thanks for asking. A late check-out at {lateCheckOutTime} is possible for {lateFee}. Let us know if you'd like it and we'll arrange it. {hostName}", fields: ["guestName", "lateCheckOutTime", "lateFee", "hostName"] }),
  t({ situation: "lost-property", body: "Hi {guestName}, our team found {item} after your stay. Would you like us to send it back to you? Just reply here and we'll arrange it. {hostName}", fields: ["guestName", "item", "hostName"] }),
  // After stay
  t({ situation: "review-request", body: "Hi {guestName}, thank you for staying at {propertyName}. We hope you enjoyed it! If you have a moment, we'd really appreciate a review. It helps future guests and helps us keep improving. Safe travels! {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  t({ situation: "review-reply-positive", channel: "public-reply", body: "Thank you, {guestName}! We're so glad you enjoyed your stay at {propertyName}[[ and especially {reviewPoint}]]. You'd be very welcome back. {hostName}", fields: ["guestName", "propertyName", "reviewPoint", "hostName"] }),
  t({ situation: "review-reply-mixed", variant: "fixed", channel: "public-reply", body: "Thank you for your review, {guestName}. We're glad you enjoyed your stay, and thank you for mentioning {reviewPoint}. We've already fixed it for future guests. {hostName}", fields: ["guestName", "reviewPoint", "hostName"] }),
  t({ situation: "review-reply-mixed", variant: "fixing", channel: "public-reply", body: "Thank you for your review, {guestName}. We're glad you enjoyed your stay, and thank you for mentioning {reviewPoint}. We're sorting it out now so future guests won't have the same problem. {hostName}", fields: ["guestName", "reviewPoint", "hostName"] }),
  t({ situation: "review-reply-mixed", variant: "couldnt", channel: "public-reply", body: "Thank you for your review, {guestName}. We're glad you enjoyed your stay, and we're sorry {reviewPoint} wasn't as expected. We've noted your feedback and will keep it in mind. {hostName}", fields: ["guestName", "reviewPoint", "hostName"] }),
  t({ situation: "review-reply-negative", variant: "fixed", channel: "public-reply", body: "Thank you for your feedback, {guestName}. We're sorry {reviewPoint} wasn't up to standard during your stay. We've since fixed it, and we hope future guests will see the difference. {hostName}", fields: ["guestName", "reviewPoint", "hostName"] }),
  t({ situation: "review-reply-negative", variant: "fixing", channel: "public-reply", body: "Thank you for your feedback, {guestName}. We're sorry {reviewPoint} wasn't up to standard during your stay. We're sorting it out now so it doesn't happen again. {hostName}", fields: ["guestName", "reviewPoint", "hostName"] }),
  t({ situation: "review-reply-negative", variant: "couldnt", channel: "public-reply", body: "Thank you for your feedback, {guestName}. We're sorry {reviewPoint} affected your stay. We looked into it carefully, and we've taken your feedback on board. {hostName}", fields: ["guestName", "reviewPoint", "hostName"] }),
  t({ situation: "thank-you", body: "Hi {guestName}, thank you again for staying at {propertyName}. It was a pleasure hosting you, and we'd love to welcome you back. {hostName}", fields: ["guestName", "propertyName", "hostName"] }),
  t({ situation: "thank-you", channel: "direct-email", body: "Hi {guestName}, thank you again for staying at {propertyName}. It was a pleasure hosting you, and we'd love to welcome you back. [[You can book your next stay directly at {bookingLink}. ]]{hostName}", fields: ["guestName", "propertyName", "bookingLink", "hostName"] }),
  t({ situation: "thank-you", channel: "direct-sms", body: "Hi {guestName}, thanks for staying at {propertyName}! We'd love to have you back. [[Book direct: {bookingLink} ]]{hostName}", fields: ["guestName", "propertyName", "bookingLink", "hostName"] }),
  // Problems
  t({ situation: "refund-decline", body: "Hi {guestName}, thank you for your message, and we're sorry {issue} affected your stay. We've looked into it carefully. As the booking falls under the {cancellationPolicy} cancellation policy, we aren't able to offer a refund this time. If you'd like it reviewed further, you can contact the platform's support team. {hostName}", fields: ["guestName", "issue", "cancellationPolicy", "hostName"] }),
  t({ situation: "refund-decline", tone: "professional", body: "Hello {guestName}, thank you for your message. We are sorry that {issue} affected your stay. Having reviewed your request, we are unable to offer a refund, as the booking is covered by the {cancellationPolicy} cancellation policy. You are welcome to ask the platform's support team to review it. {hostName}", fields: ["guestName", "issue", "cancellationPolicy", "hostName"] }),
  t({ situation: "refund-decline", channel: "direct-email", body: "Hi {guestName}, thank you for your message, and we're sorry {issue} affected your stay. We've looked into it carefully. As the booking falls under our {cancellationPolicy} cancellation policy, we aren't able to offer a refund this time. If you'd like to discuss it further, just reply to this email. {hostName}", fields: ["guestName", "issue", "cancellationPolicy", "hostName"] }),
  t({ situation: "damage-found", body: "Hi {guestName}, thank you for staying at {propertyName}. During the turnover our team found {damage}. We've taken photos and will raise this through the platform's resolution process, so everything is handled fairly. If you'd like to tell us what happened, just reply here. {hostName}", fields: ["guestName", "propertyName", "damage", "hostName"] }),
  t({ situation: "damage-found", channel: "direct-email", body: "Hi {guestName}, thank you for staying at {propertyName}. During the turnover our team found {damage}. We've taken photos, and we'd like to agree how to resolve this fairly. Could you reply to let us know what happened? {hostName}", fields: ["guestName", "propertyName", "damage", "hostName"] }),
  t({ situation: "guest-cancellation", body: "Hi {guestName}, we're sorry your plans have changed. Your booking falls under the {cancellationPolicy} cancellation policy, and any refund due is processed under that policy. We hope to host you another time. {hostName}", fields: ["guestName", "cancellationPolicy", "hostName"] }),
];

/** Safety checker: word lists and messages (stored, editable). */
export const rules = {
  contact: { phoneMinDigits: 7, webMarkers: ["www.", "http", ".com", ".co.uk", ".uk", ".net", ".org", ".io"], emails: true, handles: true },
  offPlatform: ["whatsapp me", "on whatsapp", "message me on whatsapp", "text me", "call me", "email me", "book direct", "book with us directly", "book directly", "cheaper on our website", "our own website", "contact me directly"],
  gating: {
    phrases: ["5 stars", "five stars", "5-star review", "5 star review", "5-star rating", "only review if", "if you enjoyed your stay, please review", "if you enjoyed your stay please review", "if you were happy, please leave a review"],
    incentiveWords: ["discount", "% off", "refund", "voucher", "free night", "money back", "gift"],
  },
  codeWords: ["door code", "access code", "key safe code", "lockbox code", "keypad code", "wi-fi password", "wifi password", "password"],
  argumentative: ["lie", "lies", "lying", "liar", "ridiculous", "rude", "ungrateful", "never again", "nonsense", "pathetic", "how dare"],
  compensation: ["refund", "compensation", "money back", "reimburse"],
  publicReplyMax: 1000,
  twentyFourSeven: ["24/7", "24 / 7", "24-7", "any time day or night", "24 hours a day", "round the clock"],
  smsLimits: { gsm: 160, gsmPart: 153, unicode: 70, unicodePart: 67 },
  messages: {
    contact: "Remove before sending: platforms don't allow off-platform contact details or links.",
    earlyCodes: "Don't send codes before the booking is confirmed.",
    gating: "Ask every guest for a review the same way, and don't ask for a rating or offer anything in return.",
    publicReply: "Keep public replies calm and brief. Don't argue or share personal details.",
    discrimination: "Messages can't discriminate against guests.",
    empty: "{n} details are still empty.",
    twentyFourSeven: "Only promise the hours you actually cover.",
  },
};

/** Message plan: suggested send times. */
export const plan = [
  { step: 1, situation: "booking-confirmation", when: "Straight after booking", anchor: "booking" as const },
  { step: 2, situation: "guest-details", when: "At booking (if you keep a guest register)", anchor: "booking" as const, needsRegister: true },
  { step: 3, situation: "pre-arrival", when: "2 days before check-in, 10am", anchor: "checkIn" as const, days: -2, time: "10:00" },
  { step: 4, situation: "check-in-day", when: "Check-in day, 10am", anchor: "checkIn" as const, days: 0, time: "10:00" },
  { step: 5, situation: "mid-stay", when: "Day after arrival, 6pm (stays of 3+ nights)", anchor: "checkIn" as const, days: 1, time: "18:00", minNights: 3 },
  { step: 6, situation: "check-out-reminder", when: "Evening before check-out, 6pm", anchor: "checkOut" as const, days: -1, time: "18:00" },
  { step: 7, situation: "review-request", when: "The day after check-out, 11am", anchor: "checkOut" as const, days: 1, time: "11:00" },
];

/** “Try an example”: a sample property and the check-in day message (clearly labelled). */
export const example = {
  note: "Example data: a sample property. Replace it with your own details.",
  situation: "check-in-day",
  guestName: "Sam",
  profile: { propertyName: "Canal View Flat", hostName: "Kazi", checkInTime: "15:00", checkOutTime: "11:00", quietFrom: "22:00", quietTo: "08:00", accessMethod: "keypad", accessCode: "4821", wifiName: "CanalView", wifiPassword: "sunny-river-42", parking: "Free on-street parking on Lock Lane", directions: "", station: "", rubbish: "please use the bins in the courtyard", bookingLink: "", welcomeGuideLink: "", contactDetails: "", lateFee: "£20", earlyFee: "£20", pets: "", cancellationPolicy: "Moderate", supportHours: "We reply 8am–8pm, Mon–Sat", emergency: "For emergencies call 999" },
};
