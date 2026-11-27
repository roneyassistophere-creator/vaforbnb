/**
 * Cleaning checklist generator: the checklist library (stored content,
 * edited in Admin › Cleaning checklist). Minutes are our starting
 * assumptions. Translations are drafts until a fluent speaker checks them
 * and an admin marks the language "approved".
 */

export const library = { version: 1, versionDate: "2026-11-27", lastReviewed: "2026-11-27" };

export type CleanType = "turnover" | "deep" | "midstay" | "prearrival" | "inspection";
export type Frequency = "every-clean" | "weekly" | "monthly" | "quarterly";
export type Photo = "none" | "before" | "after" | "both";

export const cleanTypes: { id: CleanType; label: string; summary: string; hint: string }[] = [
  { id: "turnover", label: "Turnover", summary: "Turnover", hint: "Between guests: the standard clean." },
  { id: "deep", label: "Deep clean", summary: "Deep clean", hint: "Turnover plus the weekly, monthly and quarterly jobs." },
  { id: "midstay", label: "Mid-stay refresh", summary: "Mid-stay refresh", hint: "During a longer stay: fresh linen, towels, bins and a tidy." },
  { id: "prearrival", label: "Pre-arrival check", summary: "Pre-arrival check", hint: "Before guests arrive at a property that's been empty." },
  { id: "inspection", label: "Inspection", summary: "Inspection", hint: "For whoever checks the cleaner's work and photos." },
];

/** Areas in the recommended cleaning order. `repeat` areas get one section per room. */
export const areas: { id: string; label: string; repeat?: "bedroom" | "bathroom" | "wc" }[] = [
  { id: "arrival", label: "Arrival" },
  { id: "kitchen", label: "Kitchen" },
  { id: "bedroom", label: "Bedroom", repeat: "bedroom" },
  { id: "bathroom", label: "Bathroom", repeat: "bathroom" },
  { id: "wc", label: "WC", repeat: "wc" },
  { id: "living", label: "Living room" },
  { id: "dining", label: "Dining area" },
  { id: "hallway", label: "Hallway and stairs" },
  { id: "utility", label: "Utility room" },
  { id: "workspace", label: "Workspace" },
  { id: "outdoor", label: "Outdoor" },
  { id: "hottub", label: "Hot tub" },
  { id: "pool", label: "Pool" },
  { id: "fireplace", label: "Fireplace" },
  { id: "bbq", label: "BBQ" },
  { id: "safety", label: "Safety" },
  { id: "restock", label: "Restock" },
  { id: "final", label: "Final walkthrough" },
  { id: "report", label: "Report" },
];

/** The setup keys an appliesWhen condition may use (checked by the admin editor). */
export const conditionKeys = ["appliance", "extra", "pets", "smoking", "flooring", "perBedroom", "perBathroom", "perWc", "bedType", "room", "hob", "emptyAtLeastThreshold"];

export const bedTypes = [
  { id: "super-king", label: "super king" },
  { id: "king", label: "king" },
  { id: "double", label: "double" },
  { id: "small-double", label: "small double" },
  { id: "single", label: "single" },
  { id: "twin", label: "twin singles" },
  { id: "bunk", label: "bunk beds" },
  { id: "sofa-bed", label: "sofa bed" },
];
export const rooms = [
  { id: "living", label: "Living room" },
  { id: "kitchen", label: "Kitchen" },
  { id: "dining", label: "Dining area" },
  { id: "kitchenDiner", label: "Kitchen-diner" },
  { id: "hallway", label: "Hallway and stairs" },
  { id: "utility", label: "Utility room" },
  { id: "workspace", label: "Office or workspace" },
];
export const appliances = [
  { id: "oven", label: "Oven" },
  { id: "hob", label: "Hob" },
  { id: "microwave", label: "Microwave" },
  { id: "dishwasher", label: "Dishwasher" },
  { id: "washer", label: "Washing machine" },
  { id: "dryer", label: "Tumble dryer" },
  { id: "fridge", label: "Fridge-freezer" },
  { id: "coffee", label: "Coffee machine" },
  { id: "kettle", label: "Kettle" },
  { id: "toaster", label: "Toaster" },
  { id: "iron", label: "Iron" },
  { id: "hairdryer", label: "Hairdryer" },
  { id: "tv", label: "TV" },
];
export const hobTypes = ["gas", "electric", "induction"];
export const extras = [
  { id: "hot-tub", label: "Hot tub" },
  { id: "pool", label: "Pool" },
  { id: "bbq", label: "BBQ" },
  { id: "fireplace", label: "Fireplace or log burner" },
  { id: "balcony", label: "Balcony" },
  { id: "garden", label: "Patio or garden" },
  { id: "games-room", label: "Games room" },
  { id: "ev-charger", label: "EV charger" },
  { id: "cot", label: "Cot" },
  { id: "high-chair", label: "High chair" },
];

type Item = {
  id: string;
  area: string;
  text: string;
  order: number;
  frequency: Frequency;
  cleanTypes: CleanType[];
  appliesWhen?: Record<string, string | boolean>;
  photo: Photo;
  safety: boolean;
  minutes: number;
  notes?: string;
  translations?: Record<string, string>;
};
const T: CleanType[] = ["turnover"];
const TM: CleanType[] = ["turnover", "midstay"];
const TI: CleanType[] = ["turnover", "inspection"];
const TMI: CleanType[] = ["turnover", "midstay", "inspection"];
const TP: CleanType[] = ["turnover", "prearrival"];
const TPI: CleanType[] = ["turnover", "prearrival", "inspection"];
const ALL: CleanType[] = ["turnover", "midstay", "prearrival", "inspection"];
const i = (x: Item) => x;

export const items: Item[] = [
  // Arrival
  i({ id: "arr-before", area: "arrival", text: "Before photos of each room as you find it", order: 1, frequency: "every-clean", cleanTypes: T, photo: "before", safety: false, minutes: 5, translations: { pl: "Zdjęcia „przed” każdego pomieszczenia w stanie zastanym" } }),
  i({ id: "arr-damage", area: "arrival", text: "Check for damage, missing items or signs of extra guests, and photograph anything unusual", order: 2, frequency: "every-clean", cleanTypes: TI, photo: "before", safety: false, minutes: 5, translations: { pl: "Sprawdź uszkodzenia, brakujące rzeczy lub ślady dodatkowych gości i sfotografuj wszystko, co nietypowe" } }),
  i({ id: "arr-lost", area: "arrival", text: "Collect any lost property, photograph it and put it in the lost property bag", order: 3, frequency: "every-clean", cleanTypes: T, photo: "none", safety: false, minutes: 2, translations: { pl: "Zbierz rzeczy pozostawione przez gości, sfotografuj je i włóż do torby na rzeczy znalezione" } }),
  i({ id: "arr-air", area: "arrival", text: "Open windows to air the property and start the first laundry load", order: 4, frequency: "every-clean", cleanTypes: T, photo: "none", safety: false, minutes: 2, translations: { pl: "Otwórz okna, aby przewietrzyć mieszkanie, i nastaw pierwsze pranie" } }),
  i({ id: "arr-mid-hello", area: "arrival", text: "Knock, introduce yourself and check what the guests would like done", order: 5, frequency: "every-clean", cleanTypes: ["midstay"], photo: "none", safety: false, minutes: 2 }),
  // Kitchen
  i({ id: "kit-fridge", area: "kitchen", text: "Empty and wipe the fridge; discard guest food", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Opróżnij i przetrzyj lodówkę; wyrzuć jedzenie gości" } }),
  i({ id: "kit-hob", area: "kitchen", text: "Clean the hob, oven door and microwave inside and out", order: 2, frequency: "every-clean", cleanTypes: T, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 8, translations: { pl: "Wyczyść płytę kuchenną, drzwiczki piekarnika oraz mikrofalówkę w środku i na zewnątrz" } }),
  i({ id: "kit-dishwasher", area: "kitchen", text: "Run and empty the dishwasher; put dishes away", order: 3, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "dishwasher" }, photo: "none", safety: false, minutes: 4, translations: { pl: "Uruchom i opróżnij zmywarkę; odłóż naczynia" } }),
  i({ id: "kit-wash-up", area: "kitchen", text: "Wash, dry and put away any dishes left out", order: 4, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Umyj, wysusz i odłóż pozostawione naczynia" } }),
  i({ id: "kit-surfaces", area: "kitchen", text: "Wipe worktops, splashback, cupboard fronts and handles", order: 5, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Przetrzyj blaty, ścianę nad blatem, fronty szafek i uchwyty" } }),
  i({ id: "kit-sink", area: "kitchen", text: "Clean and shine the sink and taps", order: 6, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 2, translations: { pl: "Wyczyść i wypoleruj zlew oraz baterię" } }),
  i({ id: "kit-kettle", area: "kitchen", text: "Empty and wipe the kettle; check the toaster crumb tray", order: 7, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "kettle" }, photo: "none", safety: false, minutes: 2, translations: { pl: "Opróżnij i przetrzyj czajnik; sprawdź tackę na okruchy w tosterze" } }),
  i({ id: "kit-coffee", area: "kitchen", text: "Empty and rinse the coffee machine; refill water and pods", order: 8, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "coffee" }, photo: "none", safety: false, minutes: 3 }),
  i({ id: "kit-count", area: "kitchen", text: "Check the crockery, glasses and cutlery count", order: 9, frequency: "every-clean", cleanTypes: TI, appliesWhen: { room: "kitchen" }, photo: "after", safety: false, minutes: 3, translations: { pl: "Sprawdź liczbę naczyń, szklanek i sztućców" } }),
  i({ id: "kit-bins", area: "kitchen", text: "Empty the bins and recycling; fit new liners", order: 10, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 3, translations: { pl: "Opróżnij kosze na śmieci i segregację; włóż nowe worki" } }),
  i({ id: "kit-gas", area: "kitchen", text: "Gas hob: all burners off and lighting cleanly", order: 11, frequency: "every-clean", cleanTypes: TP, appliesWhen: { hob: "gas" }, photo: "none", safety: true, minutes: 1, translations: { pl: "Kuchenka gazowa: wszystkie palniki wyłączone i zapalają się prawidłowo" } }),
  i({ id: "kit-floor", area: "kitchen", text: "Sweep and mop the kitchen floor", order: 12, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Zamieć i umyj podłogę w kuchni" } }),
  i({ id: "kit-oven-deep", area: "kitchen", text: "Deep clean the oven, racks and trays", order: 13, frequency: "monthly", cleanTypes: T, appliesWhen: { appliance: "oven" }, photo: "none", safety: false, minutes: 30, translations: { pl: "Dokładnie wyczyść piekarnik, ruszty i blachy" } }),
  i({ id: "kit-fridge-deep", area: "kitchen", text: "Defrost the freezer and clean the fridge seals", order: 14, frequency: "quarterly", cleanTypes: T, appliesWhen: { appliance: "fridge" }, photo: "none", safety: false, minutes: 20 }),
  i({ id: "kit-cupboards", area: "kitchen", text: "Empty and wipe inside the cupboards and drawers", order: 15, frequency: "monthly", cleanTypes: T, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 20, translations: { pl: "Opróżnij i przetrzyj wnętrza szafek i szuflad" } }),
  i({ id: "kit-descale", area: "kitchen", text: "Descale the kettle and clean the dishwasher filter", order: 16, frequency: "monthly", cleanTypes: T, appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 10 }),
  i({ id: "kit-photo", area: "kitchen", text: "Kitchen: everything wiped, put away and in its place", order: 17, frequency: "every-clean", cleanTypes: ["inspection"], appliesWhen: { room: "kitchen" }, photo: "after", safety: false, minutes: 2, translations: { pl: "Kuchnia: wszystko przetarte, odłożone i na swoim miejscu" } }),
  // Bedrooms (per bedroom)
  i({ id: "bed-strip", area: "bedroom", text: "Strip and remake the bed with fresh linen", order: 1, frequency: "every-clean", cleanTypes: TMI, appliesWhen: { perBedroom: true }, photo: "after", safety: false, minutes: 10, translations: { pl: "Zdejmij pościel i pościel łóżko świeżą pościelą" } }),
  i({ id: "bed-mattress", area: "bedroom", text: "Check the mattress protector and mattress seams for stains or bed bugs", order: 2, frequency: "every-clean", cleanTypes: TI, appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 2, translations: { pl: "Sprawdź ochraniacz materaca i szwy materaca pod kątem plam lub pluskiew" } }),
  i({ id: "bed-under", area: "bedroom", text: "Check under the bed and in drawers for left items", order: 3, frequency: "every-clean", cleanTypes: T, appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 2, translations: { pl: "Sprawdź pod łóżkiem i w szufladach, czy nic nie zostało" } }),
  i({ id: "bed-sofa", area: "bedroom", text: "Make up the sofa bed if booked", order: 4, frequency: "every-clean", cleanTypes: T, appliesWhen: { perBedroom: true, bedType: "sofa-bed" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Rozłóż i pościel sofę, jeśli jest zarezerwowana" } }),
  i({ id: "bed-dust", area: "bedroom", text: "Dust surfaces, lamps and headboard; wipe mirrors", order: 5, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 4, translations: { pl: "Odkurz powierzchnie, lampy i zagłówek; przetrzyj lustra" } }),
  i({ id: "bed-hangers", area: "bedroom", text: "Wardrobe: hangers in place, spare blanket and pillows folded", order: 6, frequency: "every-clean", cleanTypes: T, appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 2 }),
  i({ id: "bed-pet", area: "bedroom", text: "Remove pet hair from the bed, throws and soft furnishings", order: 7, frequency: "every-clean", cleanTypes: T, appliesWhen: { perBedroom: true, pets: true }, photo: "none", safety: false, minutes: 4, translations: { pl: "Usuń sierść zwierząt z łóżka, narzut i tapicerki" } }),
  i({ id: "bed-carpet", area: "bedroom", text: "Vacuum the carpet, including under the bed", order: 8, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perBedroom: true, flooring: "carpets" }, photo: "none", safety: false, minutes: 4, translations: { pl: "Odkurz dywan, także pod łóżkiem" } }),
  i({ id: "bed-hard", area: "bedroom", text: "Vacuum and mop the floor, including under the bed", order: 9, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perBedroom: true, flooring: "hard" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Odkurz i umyj podłogę, także pod łóżkiem" } }),
  i({ id: "bed-rotate", area: "bedroom", text: "Rotate the mattress and wash pillows and duvets", order: 10, frequency: "quarterly", cleanTypes: T, appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 15 }),
  i({ id: "bed-curtains", area: "bedroom", text: "Vacuum curtains and blinds; wipe skirting boards", order: 11, frequency: "monthly", cleanTypes: T, appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 10 }),
  // Bathrooms (per bathroom)
  i({ id: "bath-clean", area: "bathroom", text: "Clean the toilet, sink, shower and bath; remove hair from drains", order: 1, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 15, translations: { pl: "Wyczyść toaletę, umywalkę, prysznic i wannę; usuń włosy z odpływów" } }),
  i({ id: "bath-towels", area: "bathroom", text: "Fresh towels set out", order: 2, frequency: "every-clean", cleanTypes: TMI, appliesWhen: { perBathroom: true }, photo: "after", safety: false, minutes: 2, translations: { pl: "Wyłożone świeże ręczniki" } }),
  i({ id: "bath-fan", area: "bathroom", text: "Check the extractor fan works", order: 3, frequency: "every-clean", cleanTypes: TP, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 1, translations: { pl: "Sprawdź, czy wentylator wyciągowy działa" } }),
  i({ id: "bath-mirror", area: "bathroom", text: "Shine mirrors, taps and the shower screen", order: 4, frequency: "every-clean", cleanTypes: T, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 3, translations: { pl: "Wypoleruj lustra, baterie i kabinę prysznicową" } }),
  i({ id: "bath-supplies", area: "bathroom", text: "Toilet roll, soap and shower gel topped up", order: 5, frequency: "every-clean", cleanTypes: TMI, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 2, translations: { pl: "Uzupełniony papier toaletowy, mydło i żel pod prysznic" } }),
  i({ id: "bath-floor", area: "bathroom", text: "Mop the floor and empty the bin", order: 6, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 3, translations: { pl: "Umyj podłogę i opróżnij kosz" } }),
  i({ id: "bath-grout", area: "bathroom", text: "Scrub grout and sealant; check for mould", order: 7, frequency: "monthly", cleanTypes: T, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 20, translations: { pl: "Wyszoruj fugi i silikon; sprawdź, czy nie ma pleśni" } }),
  i({ id: "bath-showerhead", area: "bathroom", text: "Descale the shower head and taps", order: 8, frequency: "quarterly", cleanTypes: T, appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 15 }),
  i({ id: "bath-photo", area: "bathroom", text: "Bathroom: no hair, marks or water spots", order: 9, frequency: "every-clean", cleanTypes: ["inspection"], appliesWhen: { perBathroom: true }, photo: "after", safety: false, minutes: 2, translations: { pl: "Łazienka: bez włosów, smug i zacieków" } }),
  // WC (per WC)
  i({ id: "wc-clean", area: "wc", text: "Clean the toilet and basin; mop the floor", order: 1, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perWc: true }, photo: "none", safety: false, minutes: 6, translations: { pl: "Wyczyść toaletę i umywalkę; umyj podłogę" } }),
  i({ id: "wc-supplies", area: "wc", text: "Toilet roll, hand soap and a fresh hand towel", order: 2, frequency: "every-clean", cleanTypes: TM, appliesWhen: { perWc: true }, photo: "none", safety: false, minutes: 1, translations: { pl: "Papier toaletowy, mydło do rąk i świeży ręcznik" } }),
  // Living
  i({ id: "liv-tidy", area: "living", text: "Tidy, plump cushions and fold throws", order: 1, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "living" }, photo: "none", safety: false, minutes: 4, translations: { pl: "Posprzątaj, wytrzep poduszki i złóż narzuty" } }),
  i({ id: "liv-dust", area: "living", text: "Dust surfaces, shelves and the TV; wipe remote controls", order: 2, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "living" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Odkurz powierzchnie, półki i telewizor; przetrzyj piloty" } }),
  i({ id: "liv-tv", area: "living", text: "TV works and streaming apps are logged out of guest accounts", order: 3, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "tv" }, photo: "none", safety: false, minutes: 2, translations: { pl: "Telewizor działa, a aplikacje są wylogowane z kont gości" } }),
  i({ id: "liv-sofa", area: "living", text: "Check under sofa cushions for crumbs and left items", order: 4, frequency: "every-clean", cleanTypes: T, appliesWhen: { room: "living" }, photo: "none", safety: false, minutes: 2, translations: { pl: "Sprawdź pod poduszkami sofy, czy nie ma okruchów lub zostawionych rzeczy" } }),
  i({ id: "liv-pet", area: "living", text: "Remove pet hair from sofas and beds", order: 5, frequency: "every-clean", cleanTypes: T, appliesWhen: { pets: true }, photo: "none", safety: false, minutes: 6, translations: { pl: "Usuń sierść zwierząt z sof i łóżek" } }),
  i({ id: "liv-carpet", area: "living", text: "Vacuum the carpet and rugs", order: 6, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "living", flooring: "carpets" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Odkurz wykładzinę i dywany" } }),
  i({ id: "liv-hard", area: "living", text: "Vacuum and mop the floor", order: 7, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "living", flooring: "hard" }, photo: "none", safety: false, minutes: 6, translations: { pl: "Odkurz i umyj podłogę" } }),
  i({ id: "liv-photo", area: "living", text: "Living room set up as in the listing photos", order: 8, frequency: "every-clean", cleanTypes: ["inspection"], appliesWhen: { room: "living" }, photo: "after", safety: false, minutes: 1, translations: { pl: "Salon urządzony jak na zdjęciach w ogłoszeniu" } }),
  i({ id: "liv-upholstery", area: "living", text: "Vacuum the sofa and spot-clean any marks", order: 9, frequency: "weekly", cleanTypes: T, appliesWhen: { room: "living" }, photo: "none", safety: false, minutes: 10 }),
  // Dining
  i({ id: "din-table", area: "dining", text: "Wipe the table and chairs; check for wobbly legs", order: 1, frequency: "every-clean", cleanTypes: TM, appliesWhen: { room: "dining" }, photo: "none", safety: false, minutes: 3, translations: { pl: "Przetrzyj stół i krzesła; sprawdź, czy się nie chwieją" } }),
  // Hallway and stairs
  i({ id: "hall-floor", area: "hallway", text: "Vacuum or mop the hallway and stairs; wipe banisters", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { room: "hallway" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Odkurz lub umyj korytarz i schody; przetrzyj poręcze" } }),
  i({ id: "hall-door", area: "hallway", text: "Wipe the front door, handles and light switches", order: 2, frequency: "every-clean", cleanTypes: T, appliesWhen: { room: "hallway" }, photo: "none", safety: false, minutes: 2, translations: { pl: "Przetrzyj drzwi wejściowe, klamki i włączniki światła" } }),
  // Utility
  i({ id: "util-laundry", area: "utility", text: "Wash, dry and fold the linen and towels", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "washer" }, photo: "none", safety: false, minutes: 10, notes: "Time on site only: machine time runs alongside other tasks.", translations: { pl: "Wypierz, wysusz i złóż pościel oraz ręczniki" } }),
  i({ id: "util-dryer", area: "utility", text: "Clean the tumble dryer filter and empty the water tank", order: 2, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "dryer" }, photo: "none", safety: true, minutes: 1, notes: "A blocked filter is a fire risk.", translations: { pl: "Wyczyść filtr suszarki i opróżnij zbiornik na wodę" } }),
  i({ id: "util-washer", area: "utility", text: "Leave the washing machine door open; wipe the seal and drawer", order: 3, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "washer" }, photo: "none", safety: false, minutes: 2 }),
  i({ id: "util-iron", area: "utility", text: "Iron and board put away; iron empty and cool", order: 4, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "iron" }, photo: "none", safety: false, minutes: 1 }),
  i({ id: "util-hairdryer", area: "utility", text: "Hairdryer works and is put back", order: 5, frequency: "every-clean", cleanTypes: T, appliesWhen: { appliance: "hairdryer" }, photo: "none", safety: false, minutes: 1 }),
  i({ id: "util-washer-deep", area: "utility", text: "Run a hot maintenance wash and clean the detergent drawer", order: 6, frequency: "monthly", cleanTypes: T, appliesWhen: { appliance: "washer" }, photo: "none", safety: false, minutes: 10 }),
  // Workspace
  i({ id: "work-desk", area: "workspace", text: "Wipe the desk, chair and lamp; check sockets and chargers", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { room: "workspace" }, photo: "none", safety: false, minutes: 3 }),
  // Outdoor
  i({ id: "out-sweep", area: "outdoor", text: "Sweep the patio or balcony; wipe outdoor furniture", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "garden" }, photo: "none", safety: false, minutes: 8, translations: { pl: "Zamieć taras lub balkon; przetrzyj meble ogrodowe" } }),
  i({ id: "out-balcony", area: "outdoor", text: "Balcony: furniture wiped, nothing left that could fall", order: 2, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "balcony" }, photo: "none", safety: true, minutes: 3, translations: { pl: "Balkon: meble przetarte, nic, co mogłoby spaść" } }),
  i({ id: "out-pet", area: "outdoor", text: "Check the garden for pet mess", order: 3, frequency: "every-clean", cleanTypes: T, appliesWhen: { pets: true }, photo: "none", safety: false, minutes: 4, translations: { pl: "Sprawdź ogród, czy nie ma odchodów zwierząt" } }),
  i({ id: "out-smoking", area: "outdoor", text: "Empty and rinse the outdoor ashtray; check for cigarette ends", order: 4, frequency: "every-clean", cleanTypes: T, appliesWhen: { smoking: true }, photo: "none", safety: true, minutes: 2, translations: { pl: "Opróżnij i opłucz popielniczkę na zewnątrz; sprawdź, czy nie ma niedopałków" } }),
  i({ id: "out-games", area: "outdoor", text: "Games room tidied; balls, cues and games all present", order: 5, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "games-room" }, photo: "after", safety: false, minutes: 5 }),
  i({ id: "out-ev", area: "outdoor", text: "EV charger cable coiled and stored; unit shows no faults", order: 6, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "ev-charger" }, photo: "none", safety: true, minutes: 1 }),
  // Hot tub
  i({ id: "tub-chem", area: "hottub", text: "Test and record the water chemistry", order: 1, frequency: "every-clean", cleanTypes: TP, appliesWhen: { extra: "hot-tub" }, photo: "after", safety: true, minutes: 10, notes: "hotTubGuidance", translations: { pl: "Zbadaj i zapisz parametry chemiczne wody" } }),
  i({ id: "tub-cover", area: "hottub", text: "Check the cover is secure and locked", order: 2, frequency: "every-clean", cleanTypes: TP, appliesWhen: { extra: "hot-tub" }, photo: "none", safety: true, minutes: 1, translations: { pl: "Sprawdź, czy pokrywa jest dobrze zamocowana i zamknięta" } }),
  i({ id: "tub-wipe", area: "hottub", text: "Wipe the waterline and headrests; rinse the filter", order: 3, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "hot-tub" }, photo: "none", safety: false, minutes: 10 }),
  i({ id: "tub-drain", area: "hottub", text: "Drain, clean and refill the hot tub; replace the filter", order: 4, frequency: "quarterly", cleanTypes: T, appliesWhen: { extra: "hot-tub" }, photo: "none", safety: false, minutes: 60 }),
  // Pool
  i({ id: "pool-skim", area: "pool", text: "Skim the pool and empty the skimmer baskets", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "pool" }, photo: "none", safety: false, minutes: 10 }),
  i({ id: "pool-gate", area: "pool", text: "Pool gate or cover closed and secure; safety signs in place", order: 2, frequency: "every-clean", cleanTypes: TP, appliesWhen: { extra: "pool" }, photo: "none", safety: true, minutes: 1 }),
  // Fireplace
  i({ id: "fire-ash", area: "fireplace", text: "Empty cold ash safely into a metal container; restock kindling", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "fireplace" }, photo: "none", safety: true, minutes: 5, translations: { pl: "Bezpiecznie usuń zimny popiół do metalowego pojemnika; uzupełnij rozpałkę" } }),
  i({ id: "fire-guard", area: "fireplace", text: "Fireguard in place and the area around the fire clear", order: 2, frequency: "every-clean", cleanTypes: TP, appliesWhen: { extra: "fireplace" }, photo: "none", safety: true, minutes: 1 }),
  // BBQ
  i({ id: "bbq-clean", area: "bbq", text: "Clean the BBQ grill; check the gas bottle is off", order: 1, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "bbq" }, photo: "none", safety: true, minutes: 8 }),
  // Safety
  i({ id: "saf-alarms", area: "safety", text: "Smoke and CO alarms present and not covered or removed", order: 1, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: true, minutes: 2, translations: { pl: "Czujniki dymu i czadu są na miejscu, niezakryte i niezdjęte" } }),
  i({ id: "saf-blanket", area: "safety", text: "Fire blanket and extinguisher in place", order: 2, frequency: "every-clean", cleanTypes: TPI, photo: "none", safety: true, minutes: 1, translations: { pl: "Koc gaśniczy i gaśnica na swoim miejscu" } }),
  i({ id: "saf-gauge", area: "safety", text: "Check the extinguisher pressure gauge", order: 3, frequency: "monthly", cleanTypes: T, photo: "none", safety: true, minutes: 1, translations: { pl: "Sprawdź wskaźnik ciśnienia gaśnicy" } }),
  i({ id: "saf-escape", area: "safety", text: "Escape routes and doors clear", order: 4, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: true, minutes: 1, translations: { pl: "Drogi ewakuacyjne i drzwi są wolne" } }),
  i({ id: "saf-firstaid", area: "safety", text: "First aid kit in place and stocked", order: 5, frequency: "every-clean", cleanTypes: TPI, photo: "none", safety: true, minutes: 1, translations: { pl: "Apteczka na miejscu i uzupełniona" } }),
  i({ id: "saf-trip", area: "safety", text: "No trip hazards (cables, rugs)", order: 6, frequency: "every-clean", cleanTypes: TP, photo: "none", safety: true, minutes: 1, translations: { pl: "Brak przeszkód, o które można się potknąć (kable, dywaniki)" } }),
  i({ id: "saf-cot", area: "safety", text: "Cot assembled correctly with a fitted sheet only; no gaps", order: 7, frequency: "every-clean", cleanTypes: TP, appliesWhen: { extra: "cot" }, photo: "none", safety: true, minutes: 2 }),
  i({ id: "saf-highchair", area: "safety", text: "High chair clean, with straps and tray working", order: 8, frequency: "every-clean", cleanTypes: T, appliesWhen: { extra: "high-chair" }, photo: "none", safety: true, minutes: 1 }),
  i({ id: "saf-flush", area: "safety", text: "Run all taps and showers for the stored time, and flush toilets", order: 9, frequency: "every-clean", cleanTypes: ["prearrival"], appliesWhen: { emptyAtLeastThreshold: true }, photo: "none", safety: true, minutes: 10, notes: "flushGuidance", translations: { pl: "Odkręć wszystkie krany i prysznice na zalecany czas i spuść wodę w toaletach" } }),
  i({ id: "saf-test", area: "safety", text: "Press the test button on every smoke and CO alarm", order: 10, frequency: "monthly", cleanTypes: T, photo: "none", safety: true, minutes: 3 }),
  // Pre-arrival
  i({ id: "pre-heating", area: "arrival", text: "Check heating and hot water work", order: 10, frequency: "every-clean", cleanTypes: ["prearrival"], photo: "none", safety: false, minutes: 3, translations: { pl: "Sprawdź, czy działa ogrzewanie i ciepła woda" } }),
  i({ id: "pre-dust", area: "arrival", text: "Quick dust and air the property", order: 11, frequency: "every-clean", cleanTypes: ["prearrival"], photo: "none", safety: false, minutes: 10, translations: { pl: "Szybko odkurz i przewietrz mieszkanie" } }),
  i({ id: "pre-pests", area: "arrival", text: "Look for leaks, damp, pests or anything that needs fixing", order: 12, frequency: "every-clean", cleanTypes: ["prearrival"], photo: "before", safety: false, minutes: 5 }),
  // Restock
  i({ id: "res-check", area: "restock", text: "Top up everything in the restock list below", order: 1, frequency: "every-clean", cleanTypes: TM, photo: "none", safety: false, minutes: 5, translations: { pl: "Uzupełnij wszystko z poniższej listy zapasów" } }),
  i({ id: "res-welcome", area: "restock", text: "Welcome basics out: tea, coffee, milk, sugar", order: 2, frequency: "every-clean", cleanTypes: TI, photo: "none", safety: false, minutes: 2, translations: { pl: "Podstawowe produkty powitalne: herbata, kawa, mleko, cukier" } }),
  // Final walkthrough
  i({ id: "fin-after", area: "final", text: "After photos of each finished room", order: 1, frequency: "every-clean", cleanTypes: TI, photo: "after", safety: false, minutes: 5, translations: { pl: "Zdjęcia „po” każdego posprzątanego pomieszczenia" } }),
  i({ id: "fin-lock", area: "final", text: "Lights off, windows closed and locked, heating set to the guest setting, keys back in place", order: 2, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: false, minutes: 3, translations: { pl: "Światła zgaszone, okna zamknięte, ogrzewanie ustawione dla gości, klucze na miejscu" } }),
  i({ id: "fin-smell", area: "final", text: "Final sniff test: no smells, bins out, everything as in the listing photos", order: 3, frequency: "every-clean", cleanTypes: TI, photo: "none", safety: false, minutes: 2 }),
  // Report
  i({ id: "rep-damage", area: "report", text: "Damage found (what, where, photo taken?)", order: 1, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: false, minutes: 1, translations: { pl: "Znalezione uszkodzenia (co, gdzie, czy zrobiono zdjęcie?)" } }),
  i({ id: "rep-missing", area: "report", text: "Missing items", order: 2, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: false, minutes: 1, translations: { pl: "Brakujące rzeczy" } }),
  i({ id: "rep-stock", area: "report", text: "Low stock", order: 3, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: false, minutes: 1, translations: { pl: "Kończące się zapasy" } }),
  i({ id: "rep-maint", area: "report", text: "Maintenance needed", order: 4, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: false, minutes: 1, translations: { pl: "Potrzebne naprawy" } }),
  i({ id: "rep-notes", area: "report", text: "Notes for the host", order: 5, frequency: "every-clean", cleanTypes: ALL, photo: "none", safety: false, minutes: 1, translations: { pl: "Uwagi dla gospodarza" } }),
];

/** Cleaner languages. Only "approved" languages are offered to hosts. */
export const languages: { code: string; label: string; approved: boolean; headings: Record<string, string>; labels: Record<string, string> }[] = [
  {
    code: "pl",
    label: "Polski (Polish)",
    approved: false,
    headings: { arrival: "Przyjście", kitchen: "Kuchnia", bedroom: "Sypialnia", bathroom: "Łazienka", wc: "WC", living: "Salon", dining: "Jadalnia", hallway: "Korytarz i schody", utility: "Pralnia", workspace: "Miejsce do pracy", outdoor: "Na zewnątrz", hottub: "Jacuzzi", pool: "Basen", fireplace: "Kominek", bbq: "Grill", safety: "Bezpieczeństwo", restock: "Uzupełnianie zapasów", final: "Końcowy obchód", report: "Raport", ensuite: "Łazienka przy sypialni" },
    labels: { photoPoint: "Zdjęcie", safetyCheck: "Kontrola bezpieczeństwa", before: "przed", after: "po", quirks: "Uwagi o mieszkaniu", restockItem: "Produkt", keepAtLeast: "Minimum", toppedUp: "Uzupełnione", low: "Mało", signOff: "Sprzątanie wykonane zgodnie ze standardem", signed: "Podpis", time: "Godzina", cleaner: "Osoba sprzątająca", date: "Data", start: "Początek", finish: "Koniec", photoNaming: "Nazwy zdjęć" },
  },
];

/** Fixed labels in English (printed and in phone mode). */
export const labels: Record<string, string> = { photoPoint: "Photo", safetyCheck: "Safety check", before: "before", after: "after", quirks: "Property quirks", restockItem: "Item", keepAtLeast: "Keep at least", toppedUp: "Topped up", low: "Low", signOff: "Clean completed to standard", signed: "Signed", time: "Time", cleaner: "Cleaner", date: "Date", start: "Start", finish: "Finish", photoNaming: "Photo names" };

export const rules = {
  photoNaming: "[YYYY-MM-DD]_[property]_[room]_[before|after]",
  /** Pre-arrival: run water after this many days empty (VERIFY against HSE legionella guidance). */
  prearrival: { emptyDays: 7, runMinutes: 2 },
  flushGuidance: "Run each tap and shower for about {runMinutes} minutes until the water runs clear and at temperature, and flush every toilet. Keep your face away from shower heads while they run.",
  /** VERIFY against the hot tub maker's and HSE (HSG282) guidance. */
  hotTubGuidance: "Test free chlorine or bromine and pH with the test kit, record the readings in the log, and only let guests use the tub when they're in the range on the log sheet.",
  summary: "{type} complete – {property} – {date}, {start}–{finish}. Tasks: {done} of {total} done. After photos: {photoDone} of {photoTotal}. Issues: {issues}. Low stock: {lowStock}.",
  none: "None",
};

/** Simple par levels when nothing is imported from the Linen and supplies calculator. */
export const defaultRestock = [
  { name: "Toilet roll (per bathroom)", par: 4 },
  { name: "Hand soap", par: 1 },
  { name: "Shower gel and shampoo", par: 1 },
  { name: "Dishwasher tablets", par: 10 },
  { name: "Washing-up liquid", par: 1 },
  { name: "Bin bags", par: 10 },
  { name: "Tea, coffee and sugar", par: 1 },
  { name: "Kitchen roll", par: 2 },
];

/** “Try an example”: a 2-bed flat with a dishwasher and washing machine. */
export const example = {
  note: "Example data: a sample 2-bedroom flat. Replace it with your own property.",
  propertyName: "Canal View Flat",
};
