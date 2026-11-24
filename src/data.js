// ALL site content lives here. Rule: never invent menu items, prices, hours or claims.
// Anything unknown is null / empty and renders as "Owner to confirm".

export const TBC = "Owner to confirm";

export const SHOP = {
  name: "Mensi's Dairy Bar",
  street: "162 Washington St",
  city: "Collierville",
  region: "TN",
  zip: "38017",
  phone: "(901) 853-2161",
  tel: "+19018532161",
};
export const ADDRESS = `${SHOP.street}, ${SHOP.city}, ${SHOP.region} ${SHOP.zip}`;
const q = encodeURIComponent(`${SHOP.name}, ${ADDRESS}`);
export const MAP_EMBED = `https://www.google.com/maps?q=${q}&output=embed`;
export const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${q}`;

// HOURS: null until the owner confirms. When known, fill in 24h local time (America/Chicago), e.g.
// { 0: ["12:00", "21:00"], 1: ["11:00", "21:00"], ... }  (0 = Sunday; omit a day = closed that day)
// The live open/closed pill and the footer table switch on automatically.
export const HOURS = null;
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// returns { state: "open" | "closed" | "unknown", label }
export function shopStatus(now = new Date()) {
  if (!HOURS) return { state: "unknown", label: "Hours: owner to confirm" };
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(now).map((x) => [x.type, x.value]));
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    const mins = (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10);
    const toM = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
    const today = HOURS[day];
    if (today && mins >= toM(today[0]) && mins < toM(today[1])) return { state: "open", label: `Open now · until ${fmt(today[1])}` };
    return { state: "closed", label: "Closed now" };
  } catch (e) {
    return { state: "unknown", label: "Hours: owner to confirm" };
  }
}
export function fmt(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${ap}` : `${h12} ${ap}`;
}

// Most popular: three placeholder slots. Fill `name` (and optionally `note`) when the owner confirms.
// Colors are design only. `fg` is the text color that passes contrast on that flood.
export const TOP3 = [
  { n: "01", name: null, note: null, flood: "#C21B2B", glow: "#5E0910", fg: "#FFF6E6", garnish: "cherry",
    model: "cone", colors: ["#F6A3B6", "#FFF0D2"], palette: ["#F6A3B6", "#FFF0D2"], word: "Scoop" },
  { n: "02", name: null, note: null, flood: "#1F5A3E", glow: "#0B2618", fg: "#FFF6E6", garnish: "mint",
    model: "shake", colors: ["#6FCBA8", "#FFF6E8"], palette: ["#A8E3CB", "#FFF6E8"], word: "Shake" },
  { n: "03", name: null, note: null, flood: "#E9B23A", glow: "#9A6410", fg: "#1A1A1A", garnish: "butterscotch",
    model: "sundae", colors: ["#FFE3A6", "#F6A3B6", "#6B3B22"], palette: ["#FFE3A6", "#6B3B22"], word: "Treat" },
];
// Note: models, colors and "word" are illustration only (generic dairy-bar shapes), not claims about the real top 3.

// MENU: transcribed from the user's photo of the menu board (Nov 2026). Only items on the board.
// Uncertain readings are flagged with `confirm` and shown on the site. Prices: confirm they're current with the owner.
export const MENU_SOURCE = "Prices from the menu board photo · confirm current prices with the owner";

export const FLAVORS = {
  // Ice cream board: two price columns. Read as "Vanilla, chocolate, swirl" vs "New flavors" (column headings: confirm).
  icecream: [
    { id: "vanilla", name: "Vanilla", colors: ["#FFF3DC"], group: "classic" },
    { id: "chocolate", name: "Chocolate", colors: ["#6B3B22"], group: "classic" },
    { id: "swirl", name: "Swirl", colors: ["#FFF3DC", "#6B3B22"], group: "classic" },
    { id: "new", name: "New flavors", colors: ["#F4B9CB"], group: "new", note: "Ask which new flavors are in" },
  ],
  shake: [
    { id: "vanilla", name: "Vanilla", colors: ["#FFF3DC"] }, { id: "chocolate", name: "Chocolate", colors: ["#7A4A2E"] },
    { id: "strawberry", name: "Strawberry", colors: ["#F6A3B6"] }, { id: "oreo", name: "Oreo", colors: ["#CFC6BB"] },
    { id: "butterscotch", name: "Butterscotch", colors: ["#E9B860"] }, { id: "grape", name: "Grape", colors: ["#9B6FC3"] },
    { id: "pineapple", name: "Pineapple", colors: ["#F7DC6F"] }, { id: "bubblegum", name: "Bubblegum", colors: ["#FF9ECF"] },
    { id: "banana", name: "Banana", colors: ["#F3E08A"] }, { id: "cherry", name: "Cherry", colors: ["#E8506A"] },
  ],
  sundae: [
    { id: "hotfudge", name: "Hot fudge", colors: ["#3B1C0E"] }, { id: "chocolate", name: "Chocolate", colors: ["#5A2A12"] },
    { id: "strawberry", name: "Strawberry", colors: ["#D7263D"] }, { id: "pineapple", name: "Pineapple", colors: ["#F5C542"] },
    { id: "butterscotch", name: "Butterscotch", colors: ["#D9902F"] },
  ],
  float: [{ id: "rootbeer", name: "Root beer", colors: ["#5A2E14"] }, { id: "coke", name: "Coke", colors: ["#3A1A0C"] }],
  slushie: [{ id: "cherry", name: "Cherry", colors: ["#D7263D"] }, { id: "coke", name: "Coke", colors: ["#4A2512"] }],
};

export const ADDONS = {
  nuts: { name: "Nuts", price: 0.5, confirm: "Partly cut off in the photo" },
  whip: { name: "Whipped cream", price: 0.5 },
};

// sizes: { id, label, price | prices: { classic, new }, scale, model?, opts? }. price null = "Ask at counter".
export const MENU = [
  { id: "icecream", title: "Ice cream", tint: "#F1AFA8", items: [
    { id: "icecream", name: "Ice cream", blurb: "Cone, cup, pint or quart.", model: "softcone", flavorSet: "icecream",
      confirm: "Price column headings are hard to read on the board",
      sizes: [
        { id: "kiddie", label: "Kiddie", prices: { classic: 1.10, new: 1.40 }, scale: 0.7 },
        { id: "small", label: "Small", prices: { classic: 1.50, new: 1.75 }, scale: 0.84 },
        { id: "large", label: "Large", prices: { classic: 1.75, new: 2.00 }, scale: 1 },
        { id: "waffle", label: "Waffle", prices: { classic: 2.35, new: 2.75 }, scale: 1, opts: { waffle: true } },
        { id: "cup8", label: "8 oz cup", prices: { classic: 1.85, new: 2.75 }, scale: 0.95, model: "cup" },
        { id: "pint", label: "Pint (16 oz)", prices: { classic: 3.25, new: 5.50 }, scale: 0.82, model: "tub" },
        { id: "quart", label: "Quart (32 oz)", prices: { classic: 5.75, new: null }, scale: 1.02, model: "tub" },
      ] },
  ] },
  { id: "sundaes", title: "Sundaes & treats", tint: "#E9B23A", items: [
    { id: "sundae", name: "Sundae", blurb: "Pick a topping.", model: "sundae", flavorSet: "sundae", addons: ["nuts", "whip"],
      sizes: [{ id: "one", label: "Sundae", price: 3.50, scale: 1 }] },
    { id: "hotfudgecake", name: "Hot fudge cake", model: "cake", sizes: [{ id: "one", label: "Hot fudge cake", price: 3.85, scale: 1 }] },
    { id: "bananasplit", name: "Banana split", model: "split", sizes: [{ id: "one", label: "Banana split", price: 5.75, scale: 1 }] },
  ] },
  { id: "shakes", title: "Shakes", tint: "#A9D6BE", items: [
    { id: "shake", name: "Shake", blurb: "Ten flavors.", model: "shake", flavorSet: "shake",
      confirm: "The heading above these flavors is cut off in the photo; “J” is read as jumbo",
      sizes: [{ id: "s", label: "Small", price: 3.00, scale: 0.82 }, { id: "l", label: "Large", price: 3.50, scale: 0.95 }, { id: "j", label: "Jumbo (J)", price: 5.50, scale: 1.08 }] },
  ] },
  { id: "floats", title: "Floats & frosties", tint: "#E8C9A8", items: [
    { id: "float", name: "Float", blurb: "Root beer or Coke.", model: "shake", flavorSet: "float", opts: { float: true },
      sizes: [{ id: "s", label: "Small", price: 3.00, scale: 0.85 }, { id: "l", label: "Large", price: 3.50, scale: 1 }] },
    { id: "frosty", name: "Coke frosty", model: "slushie", colors: ["#6B4128"], opts: { frosty: true },
      sizes: [{ id: "s", label: "Small", price: 3.00, scale: 0.85 }, { id: "l", label: "Large", price: 3.50, scale: 1 }] },
  ] },
  { id: "icy", title: "Snow cones & slushies", tint: "#A8C8E0", items: [
    { id: "snowcone", name: "Snow cone", blurb: "Flavors: ask at the counter.", model: "snowcone",
      sizes: [{ id: "s", label: "Small", price: 1.50, scale: 0.8 }, { id: "m", label: "Medium", price: 1.75, scale: 0.92 }, { id: "l", label: "Large", price: 2.00, scale: 1.04 }] },
    { id: "slushie", name: "Frozen slushie", blurb: "Cherry or Coke.", model: "slushie", flavorSet: "slushie",
      sizes: [{ id: "s", label: "Small", price: 1.85, scale: 0.82 }, { id: "m", label: "Medium", price: 2.10, scale: 0.92 }, { id: "l", label: "Large", price: 2.75, scale: 1.04 }] },
  ] },
];
export const ALL_ITEMS = MENU.flatMap((c) => c.items.map((it) => ({ ...it, cat: c.title, catId: c.id, tint: c.tint })));

export const money = (n) => (n == null ? "Ask at counter" : `$${n.toFixed(2)}`);
export function sizePrice(size, flavor) {
  if (size.prices) return size.prices[flavor?.group || "classic"] ?? null;
  return size.price ?? null;
}
export function fromPrice(item) {
  const ps = item.sizes.flatMap((s) => (s.prices ? Object.values(s.prices) : [s.price])).filter((x) => x != null);
  return ps.length ? Math.min(...ps) : null;
}

// About: PITCH COPY, not confirmed by the owner. No dates, names, recipes or awards.
export const STORY = {
  kicker: "Pitch copy · owner to confirm",
  title: ["A Town Square", "tradition."],
  body: [
    "Some places are part of the town's routine. Walk up to the window, order, and carry it out to the Square: past the storefronts, to the gazebo, by the old red caboose.",
    "Mensi's has been part of that walk for decades. This is where the owner's own story goes: how it started, who's behind the counter, and what regulars always order.",
  ],
  pillars: [
    { title: "Walk-up window", text: "To-go only, so the Town Square is your seat. 162 Washington St." },
    { title: "One call away", text: "Questions about today's menu? Call (901) 853-2161." },
    { title: "Your story here", text: "Owner to confirm: history, family, favorites." },
  ],
};

// Gallery: drop the shop's own photos in public/photos/ and list the file names here (e.g. "gallery-1.jpg").
// While this is empty, illustrated stand-ins are shown, each clearly labeled.
export const GALLERY_PHOTOS = [];
export const GALLERY_STANDINS = [
  { scene: "cone", label: "Storefront", bg: "#F1AFA8" },
  { scene: "shake", label: "At the counter", bg: "#A9D6BE" },
  { scene: "scoops", label: "Scoops up close", bg: "#E9B23A" },
  { scene: "cherry", label: "Little details", bg: "#A8C8E0" },
  { scene: "sign", label: "Washington St", bg: "#FFD9C2" },
  { scene: "cup", label: "Regulars", bg: "#D9C6F2" },
];

export const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Sources used across Heritage, Square and Press. Quotes are verbatim; keep them that way.
const SRC = {
  tnv: { label: "TNVacation (Tennessee Dept. of Tourist Development), Aug 15, 2025", url: "https://www.tnvacation.com/articles/find-southern-small-town-charm-collierville-0" },
  sbp: { label: "StyleBlueprint, Nov 3, 2025", url: "https://styleblueprint.com/everyday/guide-to-collierville-memphis-tn/" },
  ilm: { label: "I Love Memphis, June 28, 2010", url: "https://ilovememphisblog.com/2010/06/8-of-memphis-favorite-frozen-treats" },
  wiki: { label: "Wikipedia: Collierville, Tennessee", url: "https://en.wikipedia.org/wiki/Collierville,_Tennessee" },
  museum: { label: "Town of Collierville · Morton Museum", url: "https://www.colliervilletn.gov/government/town-departments/morton-museum/exhibitions/collierville-the-dairy-town" },
};

// Heritage: ONLY sourced facts, each with its source, plus owner slots. Verify everything with the owner before launch.
// Founding year: sources disagree (TNVacation says "since the 1960s"; directory listings say 1974 or 1991). Shown as unconfirmed.
export const HERITAGE = {
  kicker: "Heritage · sourced, owner to verify",
  intro: "Collierville is a dairy town with a historic square, and Mensi's has been serving that square for decades. Here's what the record shows, and what only the owner can fill in.",
  timeline: [
    { when: "1836", title: "Collierville is laid out", tag: "Town history",
      text: "The second oldest town in Shelby County, Collierville was laid out in 1836.", source: SRC.wiki },
    { when: "Dairy Town", title: "A town built on milk", tag: "Town history",
      text: "Collierville's own Morton Museum runs an exhibit called “Collierville the Dairy Town” about the local dairy farms that shaped the area.", source: SRC.museum },
    { when: "1960s?", unsure: true, title: "Mensi's starts serving the Square", tag: "Owner to confirm",
      text: "Tennessee's travel site says Mensi's has served the Town Square “Since the 1960s.” Other listings say 1974 or 1991. Only the owner knows for sure.", source: SRC.tnv },
    { when: "2010", title: "A local favorite in print", tag: "Press",
      text: "I Love Memphis listed Mensi's among “8 of Memphis’ Favorite Frozen Treats,” calling it “an old-school burger shack and ice cream stand just east of the Collierville town square.”", source: SRC.ilm },
    { when: "2014", title: "The Square is America's “Best Main Street”", tag: "Town pride",
      text: "Collierville's historic town square was ranked by Parade as the “Best Main Street” in America. Mensi's is right next door.", source: SRC.wiki },
    { when: "2025", title: "In the state's travel guide", tag: "Press",
      text: "TNVacation's guide to Collierville sends visitors to Mensi's for “a waffle cone or cup of ice cream,” and StyleBlueprint's guide says “For an old-school experience, check out Mensi’s Dairy Bar.”", source: SRC.tnv },
    { when: "Today", title: "Still walk-up at 162 Washington St", tag: "Verified address",
      text: "Same window, same Square. Order, then take it out to the Square. Call (901) 853-2161." },
  ],
  asks: ["The year it really opened", "Who started it, and who runs it now", "The order regulars always get", "An old photo of the stand"],
};

// "Your table is the Town Square": illustrated, NOT to scale. Positions are artistic; only Mensi's being east of the
// square is sourced (I Love Memphis). Facts per landmark are verbatim-sourced.
export const SQUARE = {
  title: ["No tables.", "The Square is your table."],
  intro: "Mensi's is walk-up and to-go only, so every cone ends up somewhere on Collierville's historic Town Square. Tap a stop to take a walk.",
  stops: [
    { id: "mensis", name: "Mensi's Dairy Bar", x: 86, y: 50, color: "#D21F2E",
      fact: "“The old-school shop is walk-up style, to-go only, so you can pick up a waffle cone or cup of ice cream”", source: SRC.tnv },
    { id: "gazebo", name: "The bandstand gazebo", x: 50, y: 48, color: "#E9B23A",
      fact: "The Square's centerpiece: TNVacation points to “a charming bandstand gazebo” on the Town Square.", source: SRC.tnv },
    { id: "depot", name: "The train depot", x: 24, y: 82, color: "#A8C8E0",
      fact: "“a restored 1940s historic train depot” sits on the Square.", source: SRC.tnv },
    { id: "caboose", name: "The red caboose", x: 46, y: 86, color: "#E8506A",
      fact: "The Square's trains include “a business train car and a 1940s red caboose.”", source: SRC.tnv },
    { id: "historic", name: "The historic storefronts", x: 22, y: 20, color: "#A9D6BE",
      fact: "“Downtown Collierville is listed on the National Register of Historic Places.”", source: SRC.wiki },
  ],
  badge: { title: "Best Main Street", text: "Parade, 2014", source: SRC.wiki },
};

// Word around town: verbatim quotes, credited and linked.
export const PRESS = [
  { quote: "The old-school shop is walk-up style, to-go only", who: "TNVacation", note: "Tennessee travel guide · 2025", source: SRC.tnv },
  { quote: "For an old-school experience, check out Mensi’s Dairy Bar", who: "StyleBlueprint", note: "Guide to Collierville · 2025", source: SRC.sbp },
  { quote: "an old-school burger shack and ice cream stand just east of the Collierville town square", who: "I Love Memphis", note: "Favorite Frozen Treats · 2010", source: SRC.ilm },
];
