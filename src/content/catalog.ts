/**
 * GREYFILES — single source of truth for every business fact shown on the site.
 *
 * ⚠️  PLACEHOLDERS: prices, box contents, shipping and delivery copy below were
 * drafted by the developer and MUST be confirmed by GREYFILES before launch.
 * The checkout API reads prices from here, so the server is always authoritative.
 *
 * Never put solutions or Game Master material in this file (it ships to the browser).
 */

export type ProductId = "case-002" | "case-0714" | "bundle-all";

export interface Product {
  id: ProductId;
  code: string;
  title: string;
  /** One-line hook used on the sticky bar and checkout. */
  hook: string;
  price: number; // INR, inclusive of taxes
  shipping: number; // INR
  delivery: string;
  image: string;
  contents: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: "case-002",
    code: "CASE 002/2025",
    title: "The Thirteenth Thread",
    hook: "13 lamps. 5 suspects. One locked prayer room.",
    price: 1499,
    shipping: 99,
    delivery: "Ships across India • tracked courier",
    image: "/images/case-002-box.jpg",
    contents: [
      "5 suspect dossiers & statements",
      "Prayer room blueprint",
      "Forensic and ledger documents",
      "Sealed evidence envelopes",
    ],
  },
  {
    id: "case-0714",
    code: "CASE 07/14",
    title: "The Blue Folder",
    hook: "A hotel room. A missing folder. Seven missing minutes.",
    price: 1299,
    shipping: 99,
    delivery: "Ships across India • tracked courier",
    image: "/images/case-0714-box.jpg",
    contents: [
      "Hotel floor plan & keycard",
      "Redacted audit documents",
      "CCTV stills & witness transcripts",
      "Sealed evidence envelopes",
    ],
  },
  {
    id: "bundle-all",
    code: "BOTH FILES",
    title: "The Thirteenth Thread + The Blue Folder",
    hook: "Both open cases, one delivery.",
    price: 2499,
    shipping: 0,
    delivery: "Ships across India • free tracked courier",
    image: "/images/case-002-box.jpg",
    contents: [
      "Complete box: The Thirteenth Thread (Case 002/2025)",
      "Complete box: The Blue Folder (Case 07/14)",
    ],
  },
];

export function getProduct(id: string | undefined): Product {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

export function formatINR(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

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
