/**
 * GREYFILES — single source of truth for every business fact shown on the site.
 *
 * ⚠️  PLACEHOLDERS: prices, box contents, shipping and delivery copy below were
 * drafted by the developer and MUST be confirmed by GREYFILES before launch.
 * The checkout API reads prices from here, so the server is always authoritative.
 *
 * Story copy is drawn only from details already written for each case. Do not add
 * specifications (difficulty, ratings, stock, awards) that GREYFILES has not confirmed.
 *
 * Never put solutions or Game Master material in this file (it ships to the browser).
 */

export type ProductId = "case-002" | "case-0714" | "bundle-all";

/** A framing of a product photograph, used for gallery details and evidence previews. */
export interface ImageView {
  src: string;
  alt: string;
  /** CSS object-position, e.g. "42% 38%". */
  position?: string;
  /** Zoom factor applied to the framing (1 = full photograph). */
  zoom?: number;
}

export interface ContentItem {
  label: string;
  /** Only set when the photograph clearly shows this item. */
  view?: ImageView;
}

export interface Product {
  id: ProductId;
  /** URL segment for /cases/[slug]. */
  slug: string;
  code: string;
  title: string;
  /** One-line hook used on cards, the sticky bar and checkout. */
  hook: string;
  /** Where and when the case is set. */
  setting: string;
  /** Spoiler-free synopsis. */
  synopsis: string;
  genre: string;
  players: string;
  duration: string;
  /** Leave undefined until GREYFILES confirms a difficulty rating. */
  difficulty?: string;
  price: number; // INR, inclusive of taxes
  shipping: number; // INR
  delivery: string;
  image: string;
  gallery: ImageView[];
  /** Plain list kept for existing components. */
  contents: string[];
  /** Same contents, with optional photo framing for evidence previews. */
  evidence: ContentItem[];
  /** For bundles: the cases included. */
  includes?: ProductId[];
}

const IMG_002 = "/images/case-002-box.jpg";
const IMG_0714 = "/images/case-0714-box.jpg";

export const PRODUCTS: Product[] = [
  {
    id: "case-002",
    slug: "the-thirteenth-thread",
    code: "CASE 002/2025",
    title: "The Thirteenth Thread",
    hook: "Thirteen lamps. Five keys. One locked prayer room.",
    setting: "Kallur, Karnataka",
    synopsis:
      "Devraj Hegde, 58, is found dead inside his locked prayer room, surrounded by thirteen brass oil lamps. Five people held keys to the door. Only one of them knew why the thirteenth lamp was never meant to burn.",
    genre: "Horror",
    players: "1–6 players",
    duration: "2.5–3.5 hours",
    price: 1499,
    shipping: 99,
    delivery: "Ships across India by tracked courier",
    image: IMG_002,
    gallery: [
      { src: IMG_002, alt: "The Thirteenth Thread case box, opened on a wooden table with dossiers and sealed envelopes" },
      { src: IMG_002, alt: "Wax-sealed envelopes inside The Thirteenth Thread case tray", position: "42% 40%", zoom: 2.1 },
      { src: IMG_002, alt: "Case files and a sealed burgundy envelope from The Thirteenth Thread", position: "80% 62%", zoom: 1.9 },
      { src: IMG_002, alt: "A brass oil lamp beside the case files", position: "60% 85%", zoom: 2.2 },
    ],
    contents: [
      "5 suspect dossiers & statements",
      "Prayer room blueprint",
      "Forensic and ledger documents",
      "Sealed evidence envelopes",
    ],
    evidence: [
      { label: "5 suspect dossiers & statements" },
      { label: "Prayer room blueprint" },
      { label: "Forensic and ledger documents" },
      {
        label: "Sealed evidence envelopes",
        view: { src: IMG_002, alt: "Wax-sealed evidence envelopes", position: "42% 40%", zoom: 2.1 },
      },
    ],
  },
  {
    id: "case-0714",
    slug: "the-blue-folder",
    code: "CASE 07/14",
    title: "The Blue Folder",
    hook: "A hotel room. A missing folder. Seven missing minutes.",
    setting: "Hotel Harbour, Room 412",
    synopsis:
      "Mira Saran was reviewing the accounts of a coastal development project when she was found dead in Room 412 of Hotel Harbour. The blue folder she carried was gone, and the corridor camera had lost seven minutes and fourteen seconds of footage.",
    genre: "Thriller & noir",
    players: "1–4 players",
    duration: "1.5–2.5 hours",
    price: 1299,
    shipping: 99,
    delivery: "Ships across India by tracked courier",
    image: IMG_0714,
    gallery: [
      { src: IMG_0714, alt: "The Blue Folder case box laid out on slate with documents, keycard and CCTV stills" },
      { src: IMG_0714, alt: "Room 412 hotel keycard", position: "41% 18%", zoom: 2.6 },
      { src: IMG_0714, alt: "Corridor CCTV stills from The Blue Folder", position: "80% 72%", zoom: 2 },
      { src: IMG_0714, alt: "Redacted audit documents from The Blue Folder", position: "78% 26%", zoom: 2 },
    ],
    contents: [
      "Hotel floor plan & keycard",
      "Redacted audit documents",
      "CCTV stills & witness transcripts",
      "Sealed evidence envelopes",
    ],
    evidence: [
      {
        label: "Hotel floor plan & keycard",
        view: { src: IMG_0714, alt: "Room 412 keycard", position: "41% 18%", zoom: 2.6 },
      },
      {
        label: "Redacted audit documents",
        view: { src: IMG_0714, alt: "Redacted audit documents", position: "78% 26%", zoom: 2 },
      },
      {
        label: "CCTV stills & witness transcripts",
        view: { src: IMG_0714, alt: "Corridor CCTV stills", position: "80% 72%", zoom: 2 },
      },
      {
        label: "Sealed evidence envelopes",
        view: { src: IMG_0714, alt: "Evidence envelope in the case tray", position: "40% 55%", zoom: 2 },
      },
    ],
  },
  {
    id: "bundle-all",
    slug: "the-collection",
    code: "BOTH FILES",
    title: "The Thirteenth Thread + The Blue Folder",
    hook: "Both open cases, one delivery.",
    setting: "Kallur, Karnataka · Hotel Harbour",
    synopsis:
      "A locked prayer room in Karnataka and a missing folder in a seaside hotel. Both open files, packed together and delivered free.",
    genre: "Horror · Thriller & noir",
    players: "1–4 players for both",
    duration: "4–6 hours in total",
    price: 2499,
    shipping: 0,
    delivery: "Ships across India by tracked courier, free",
    image: IMG_002,
    gallery: [
      { src: IMG_002, alt: "The Thirteenth Thread case box, opened" },
      { src: IMG_0714, alt: "The Blue Folder case box, laid out" },
    ],
    contents: [
      "Complete box: The Thirteenth Thread (Case 002/2025)",
      "Complete box: The Blue Folder (Case 07/14)",
    ],
    evidence: [
      { label: "Complete box: The Thirteenth Thread (Case 002/2025)" },
      { label: "Complete box: The Blue Folder (Case 07/14)" },
    ],
    includes: ["case-002", "case-0714"],
  },
];

/** The case given the editorial spotlight on the homepage. */
export const FEATURED_PRODUCT_ID: ProductId = "case-002";

/** Spec rows shown on cards and product pages. Difficulty appears only once confirmed. */
export function getSpecs(p: Product): { label: string; value: string }[] {
  const specs = [
    { label: "Players", value: p.players },
    { label: "Duration", value: p.duration },
    { label: "Genre", value: p.genre },
  ];
  if (p.difficulty) specs.push({ label: "Difficulty", value: p.difficulty });
  return specs;
}

/** Lenient lookup kept for the legacy checkout API (falls back to the first case). */
export function getProduct(id: string | undefined): Product {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

/** Strict lookup: returns undefined for unknown IDs. */
export function findProduct(id: string | undefined): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function findProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function formatINR(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

/* ------------------------------------------------------------------ */
/* Order pricing — shared by the bag, checkout page and checkout API. */
/* ------------------------------------------------------------------ */

export const STANDARD_SHIPPING = 99;
export const FREE_SHIPPING_THRESHOLD = 1999;
export const MAX_QTY_PER_ITEM = 10;

export interface OrderLine {
  productId: ProductId;
  qty: number;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  total: number;
  /** INR still needed to unlock free shipping (0 when already free). */
  toFreeShipping: number;
}

/**
 * Shipping is free when the order includes a free-shipping item (the bundle)
 * or the subtotal reaches the threshold; otherwise a single flat courier fee.
 * For single-item orders this matches each product's listed shipping.
 */
export function computeTotals(lines: OrderLine[]): OrderTotals {
  const valid = lines.filter((l) => findProduct(l.productId) && l.qty > 0);
  const subtotal = valid.reduce((sum, l) => sum + getProduct(l.productId).price * l.qty, 0);
  const hasFreeShippingItem = valid.some((l) => getProduct(l.productId).shipping === 0);
  const free = valid.length === 0 || hasFreeShippingItem || subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = free ? 0 : STANDARD_SHIPPING;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    toFreeShipping: free ? 0 : FREE_SHIPPING_THRESHOLD - subtotal,
  };
}

/* ------------------------------------------------------------------ */
/* Store facts                                                         */
/* ------------------------------------------------------------------ */

export const STORE = {
  supportEmail: "support@greyfiles.in",
  paymentMethods: "UPI, cards and netbanking via Razorpay",
  /** Add real profile URLs here; the footer hides this list while empty. */
  social: [] as { label: string; href: string }[],
};

/**
 * Case 003 release. Leave `releaseAtISO` as null until there is a REAL date —
 * the site then shows "date to be announced" instead of a fake countdown.
 * Example: "2027-02-14T19:00:00+05:30"
 */
export const CASE_003 = {
  code: "CASE 003",
  title: "The Silk Thread",
  tagline:
    "An unexplained death. A marriage surrounded by secrets. A thread that may hold the answer.",
  location: "New Delhi · 17 January 2014",
  image: "/images/case-003-box.jpg",
  releaseAtISO: null as string | null,
};
