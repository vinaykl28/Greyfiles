import type { ProductId } from "@/content/catalog";

export interface VisitLead {
  id: string;
  tag: string;
  headline: string;
  note: string;
  featuredProductId: ProductId;
  sectionId: string;
}

export const VISIT_LEADS: VisitLead[] = [
  {
    id: "lead-kallur",
    tag: "DISPATCH · KALLUR, KARNATAKA",
    headline: "13 lamps were lit. Only 12 were supposed to burn.",
    note: "Devraj Hegde locked the prayer room from inside. Five people had spare keys.",
    featuredProductId: "case-002",
    sectionId: "thirteenth-thread",
  },
  {
    id: "lead-harbour",
    tag: "DISPATCH · HOTEL HARBOUR, ROOM 412",
    headline: "Seven minutes of corridor CCTV vanished at 02:04 AM.",
    note: "Mira Saran was auditing Project Kaveri when the blue folder disappeared.",
    featuredProductId: "case-0714",
    sectionId: "blue-folder",
  },
  {
    id: "lead-delhi",
    tag: "UPCOMING · NEW DELHI",
    headline: "Why was a crimson silk thread coiled inside the car boot?",
    note: "Case 003: The Silk Thread unseals soon. Join the waitlist for first access.",
    featuredProductId: "bundle-all",
    sectionId: "case-003",
  },
  {
    id: "lead-bundle",
    tag: "WEEKEND ARCHIVE · FREE INDIA SHIPPING",
    headline: "Two unsolved files. One table. Zero screens required.",
    note: "Pair The Thirteenth Thread + The Blue Folder and save ₹299 with free courier.",
    featuredProductId: "bundle-all",
    sectionId: "shop",
  },
];

export function pickFreshLead(excludeId?: string): VisitLead {
  const pool = excludeId
    ? VISIT_LEADS.filter((l) => l.id !== excludeId)
    : VISIT_LEADS;
  return pool[Math.floor(Math.random() * pool.length)] ?? VISIT_LEADS[0];
}
