"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import {
  Archive,
  Bell,
  Briefcase,
  Check,
  ChevronDown,
  Download,
  FileText,
  Fingerprint,
  Folder,
  HelpCircle,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  Minus,
  Moon,
  MoreHorizontal,
  Phone,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  CASE_003,
  PRODUCTS,
  formatINR,
  getProduct,
  type ProductId,
} from "@/content/catalog";
import { audioManager } from "@/lib/audio";
import { downloadCard } from "@/lib/card";
import { initInvestigation, markFound, useInvestigation } from "@/lib/investigation";
import { downloadArchivePdf } from "@/lib/pdfExport";
import { track } from "@/lib/track";

type SidebarItemId =
  | "grey-file"
  | "case-002"
  | "case-0714"
  | "bundle-all"
  | "case-003"
  | "mini-case";

interface ArchiveFile {
  id: SidebarItemId;
  sidebarLabel: string;
  sidebarSub: string;
  countBadge: string;
  filename: string;
  subtitle: string;
  badge: string;
  badgeTone: "crimson" | "amber" | "green" | "slate";
  productId?: ProductId;
  fileType: string;
  size: string;
  created: string;
  modified: string;
  accessLevel: string;
  caseCode: string;
  description: string;
  reportId: string;
  referenceBlock: string[];
  classificationTitle: string;
  mission: string;
  objectLine: string;
  paragraphs: string[];
  authorized: string;
  stampMain: string;
  stampRing: string;
}

const ARCHIVE_FILES: ArchiveFile[] = [
  {
    id: "grey-file",
    sidebarLabel: "All Documents",
    sidebarSub: "grey_file.pdf",
    countBadge: "6",
    filename: "grey_file.pdf",
    subtitle: "Case File • Archive 000",
    badge: "Classified",
    badgeTone: "crimson",
    productId: "case-002",
    fileType: "PDF",
    size: "842 KB",
    created: "16 Sep 2025, 14:32",
    modified: "16 Sep 2025, 14:47",
    accessLevel: "Top Secret",
    caseCode: "ARCHIVE-000",
    description: "Mission related document. Handle with care.",
    reportId: "REPORT: 00345261",
    referenceBlock: ["No 4360", "CASE REF", "GF-ARCHIVE", "238659"],
    classificationTitle: "C L A S S I F I E D",
    mission: "GREYFILES Physical Case Archive — Briefing",
    objectLine: "Active Case Files & Evidence Dispatch",
    paragraphs: [
      "Welcome to the GREY FILES Intelligence Archive. Each dossier in the directory represents a real physical detective box printed on archival stock with wax-sealed envelopes.",
      "Inspect CASE 002/2025 (The Thirteenth Thread), CASE 07/14 (The Blue Folder), or order Both Files together with free tracked courier across India.",
      "Scroll down to explore physical case boxes, run the 30-second Case Matcher, test your deduction in the 3-minute File 000 challenge, or place an order.",
      "All shipments contain zero-spoiler physical clues. Built for solo nights, date nights, and late-night friend groups.",
    ],
    authorized: "Authorized: ARCHIVE DIRECTORATE · INDIA",
    stampMain: "TOP SECRET",
    stampRing: "CONFIDENTIAL • GREYFILES ARCHIVE •",
  },
  {
    id: "case-002",
    sidebarLabel: "The Thirteenth Thread",
    sidebarSub: "Case 002/2025 · ₹1,499",
    countBadge: "₹1,499",
    filename: "The Thirteenth Thread.pdf",
    subtitle: "Case 002/2025 • Horror Mystery",
    badge: "Classified",
    badgeTone: "crimson",
    productId: "case-002",
    fileType: "Physical Box + PDF",
    size: "1.4 MB",
    created: "12 Oct 2025, 09:15",
    modified: "18 Oct 2025, 19:04",
    accessLevel: "Top Secret",
    caseCode: "CASE 002/2025",
    description:
      "13 lamps. 5 suspects. One locked prayer room in Kallur, Karnataka. Includes 5 suspect dossiers, blueprint, forensic ledger & sealed envelopes.",
    reportId: "REPORT: 00220250",
    referenceBlock: ["No 4361", "KALLUR", "CASE 002", "13 LAMPS"],
    classificationTitle: "C A S E   0 0 2 / 2 0 2 5",
    mission: "The Thirteenth Thread — Devraj Hegde Inquiry",
    objectLine: "Locked Prayer Room & 13th Oil Lamp",
    paragraphs: [
      "Twelve brass oil lamps were scheduled for the evening observance in Kallur. A thirteenth lamp was lit inside a room deadbolted from within.",
      "Five family and household members held duplicate keys. Cross-examine witness statements against the prayer room architectural blueprint and camphor ash ledger.",
      "Box Contents: 5 suspect dossiers & statements, prayer room blueprint, forensic & ledger documents, and sealed evidence envelopes. ₹1,499 + ₹99 India courier.",
    ],
    authorized: "Authorized: FIELD UNIT KARNATAKA",
    stampMain: "CASE 002",
    stampRing: "THE THIRTEENTH THREAD • HORROR •",
  },
  {
    id: "case-0714",
    sidebarLabel: "The Blue Folder",
    sidebarSub: "Case 07/14 · ₹1,299",
    countBadge: "₹1,299",
    filename: "The Blue Folder.pdf",
    subtitle: "Case 07/14 • Thriller & Noir",
    badge: "Restricted",
    badgeTone: "amber",
    productId: "case-0714",
    fileType: "Physical Box + PDF",
    size: "968 KB",
    created: "03 Nov 2025, 11:08",
    modified: "11 Nov 2025, 16:40",
    accessLevel: "Restricted",
    caseCode: "CASE 07/14",
    description:
      "Hotel Harbour, Room 412. A missing blue folder and seven vanished minutes of corridor CCTV at 02:04 AM.",
    reportId: "REPORT: 07140412",
    referenceBlock: ["No 4368", "HARBOUR", "RM 412", "02:04 AM"],
    classificationTitle: "C A S E   0 7 / 1 4",
    mission: "The Blue Folder — Project Kaveri Audit",
    objectLine: "Room 412 Keycard & CAM-04 Blackout",
    paragraphs: [
      "Auditor Mira Saran checked into Hotel Harbour Room 412 with a sealed blue ledger detailing Project Kaveri irregularities.",
      "At 02:04 AM, corridor camera CAM-04 lost seven minutes of footage while an unscheduled service keycard swiped the floor latch.",
      "Box Contents: Hotel floor plan & keycard, redacted audit documents, CCTV stills & witness transcripts, and sealed evidence envelopes. ₹1,299 + ₹99 India courier.",
    ],
    authorized: "Authorized: INTERNAL AUDIT BUREAU",
    stampMain: "RESTRICTED",
    stampRing: "THE BLUE FOLDER • THRILLER •",
  },
  {
    id: "bundle-all",
    sidebarLabel: "Both Files Bundle",
    sidebarSub: "Save ₹299 · ₹2,499",
    countBadge: "BUNDLE",
    filename: "The Thirteenth Thread + The Blue Folder.pdf",
    subtitle: "2 Physical Boxes • Free Shipping",
    badge: "Save ₹299",
    badgeTone: "green",
    productId: "bundle-all",
    fileType: "2 Physical Boxes",
    size: "2.3 MB",
    created: "20 Nov 2025, 12:00",
    modified: "19 Dec 2025, 15:12",
    accessLevel: "Top Secret",
    caseCode: "BOTH FILES",
    description:
      "Both open cases in one tracked delivery: The Thirteenth Thread + The Blue Folder. Save ₹299 with free courier across India.",
    reportId: "REPORT: 00991042",
    referenceBlock: ["No 4402", "BUNDLE", "2 BOXES", "FREE SHIP"],
    classificationTitle: "C O M B I N E D   A R C H I V E",
    mission: "Dual Case Dispatch — Weekend Table Set",
    objectLine: "Case 002/2025 + Case 07/14 Physical Boxes",
    paragraphs: [
      "Combines both flagship GREY FILES mysteries in one parcel with zero screens required: Case 002/2025 (The Thirteenth Thread) and Case 07/14 (The Blue Folder).",
      "Ideal for two separate date nights or a full weekend investigation with friends. Includes every suspect folder, floor plan, keycard, ledger, and wax-sealed solution envelope.",
      "Bundle Price: ₹2,499 (Save ₹299) with complimentary tracked shipping anywhere in India.",
    ],
    authorized: "Authorized: ARCHIVE LOGISTICS",
    stampMain: "BOTH FILES",
    stampRing: "SAVE 299 • FREE INDIA COURIER •",
  },
  {
    id: "case-003",
    sidebarLabel: "The Silk Thread",
    sidebarSub: "Case 003 · Upcoming",
    countBadge: "SOON",
    filename: "The Silk Thread (Case 003).pdf",
    subtitle: "Case 003 • New Delhi Cold File",
    badge: "Sealed",
    badgeTone: "crimson",
    fileType: "Pre-Release Dossier",
    size: "1.1 MB",
    created: "17 Jan 2025, 22:05",
    modified: "05 Dec 2025, 08:50",
    accessLevel: "Top Secret",
    caseCode: "CASE 003",
    description:
      "New Delhi · 17 January 2014. An unexplained death, a marriage surrounded by secrets, and a crimson silk thread inside the car boot.",
    reportId: "REPORT: 00317014",
    referenceBlock: ["No 4419", "DELHI", "CASE 003", "SEALED"],
    classificationTitle: "C A S E   0 0 3   ·   S E A L E D",
    mission: "The Silk Thread — New Delhi Cold File",
    objectLine: "Vehicle Boot Exhibit & Marriage Registry",
    paragraphs: [
      "An unexplained death. A marriage surrounded by secrets. A crimson silk thread coiled inside a locked vehicle boot in New Delhi (17 January 2014).",
      "This dossier is currently undergoing final archival print checks. Join the waitlist below to receive priority dispatch notice when Case 003 unseals.",
    ],
    authorized: "Authorized: COLD CASE DIVISION",
    stampMain: "SEALED",
    stampRing: "CASE 003 • THE SILK THREAD •",
  },
  {
    id: "mini-case",
    sidebarLabel: "3-Min Challenge",
    sidebarSub: "File 000 · Free Play",
    countBadge: "FREE",
    filename: "File 000 - 3-Minute Mini Case.pdf",
    subtitle: "File 000 • Training Assessment",
    badge: "Open Test",
    badgeTone: "slate",
    fileType: "Interactive Verdict",
    size: "418 KB",
    created: "22 Nov 2025, 17:44",
    modified: "22 Nov 2025, 18:01",
    accessLevel: "Open Clearance",
    caseCode: "FILE 000",
    description:
      "Test your deduction against a 3-minute timer. Inspect the tea stall receipt, watchman chalk log, and padlock tag.",
    reportId: "REPORT: 00003000",
    referenceBlock: ["No 4450", "FILE 000", "3-MIN", "TRAINING"],
    classificationTitle: "T R A I N I N G   F I L E   0 0 0",
    mission: "Bellary Yard Gate Entry — 3-Minute Test",
    objectLine: "Tea Stall Receipt, Chalk Log & Padlock Tag",
    paragraphs: [
      "Clue 01 (Tea Stall Receipt): Dated 23:40. Two cutting chais billed to 'Driver Suresh' — who claims he departed Bellary at 21:00.",
      "Clue 02 (Watchman's Chalk Log): Gate chalk tally shows 3 entries after midnight while the written register lists only 2 trucks.",
      "Clue 03 (Padlock Tag): Spare key #4 was signed out by Clerk Menon at 18:30 and never returned. Scroll to the Mini Case section to file your timed verdict.",
    ],
    authorized: "Authorized: TRAINING DIVISION",
    stampMain: "FILE 000",
    stampRing: "3-MINUTE TRAINING CHALLENGE •",
  },
];

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "browse", label: "Browse" },
  { id: "cases", label: "Cases" },
  { id: "matcher", label: "Matcher" },
  { id: "mini-case", label: "Mini Case" },
  { id: "order", label: "Order" },
  { id: "about", label: "About" },
];

const SIDEBAR_ICONS: Record<
  SidebarItemId,
  React.ComponentType<{ className?: string }>
> = {
  "grey-file": Folder,
  "case-002": Lock,
  "case-0714": FileText,
  "bundle-all": Briefcase,
  "case-003": Archive,
  "mini-case": Timer,
};

const CASE_META: Record<ProductId, { tag: string; players: string }> = {
  "case-002": { tag: "Horror Mystery · 1–6 Players", players: "2.5–3.5 hrs" },
  "case-0714": { tag: "Thriller & Noir · 1–4 Players", players: "1.5–2.5 hrs" },
  "bundle-all": { tag: "Save ₹299 + Free Courier", players: "2 Boxes · 4–6 hrs" },
};

const MINI_CLUES = [
  {
    title: "Clue 01 · Tea Stall Receipt",
    body: "Dated 23:40. Two cutting chais billed to 'Driver Suresh' — who says he left Bellary at 21:00.",
  },
  {
    title: "Clue 02 · Watchman's Chalk Log",
    body: "The gate chalk tally shows 3 entries after midnight. The register lists only 2 trucks.",
  },
  {
    title: "Clue 03 · Padlock Tag",
    body: "Spare key #4 was signed out by Clerk Menon at 18:30 and never returned to the pegboard.",
  },
];

const MINI_OPTIONS = [
  { id: "suresh", label: "Driver Suresh acted alone" },
  { id: "menon", label: "Clerk Menon acted alone" },
  { id: "both", label: "Suresh and Menon worked together" },
];

const HOW_TO_PLAY_STEPS = [
  {
    num: "01",
    title: "Unseal the box",
    body: "Every GREY FILES box arrives with physical dossiers, floor plans, witness statements, and wax-sealed envelopes. No boards to assemble—just open the file.",
  },
  {
    num: "02",
    title: "Spread the evidence",
    body: "Lay everything out on your dining table, coffee table, or bed. Cross-check timestamps, receipts, call logs, and maps like a real investigation.",
  },
  {
    num: "03",
    title: "Break the alibi",
    body: "Spot who lied, how they pulled it off, and why. When your group agrees on the killer, open the final sealed envelope to verify your theory.",
  },
];

const FAQS = [
  {
    q: "How many people can play one box?",
    a: "1 to 6 players. It works great as a solo late-night puzzle, a couple's date night, or a loud group hangout with friends.",
  },
  {
    q: "Do we need an app, Wi-Fi, or extra screens?",
    a: "No app required. Everything you need to solve the case is printed inside the physical box. Optional online hint portals are available if you ever get stuck.",
  },
  {
    q: "Can we pass the box to friends after solving it?",
    a: "Yes! As long as you don't write directly on the printed sheets with permanent pen, you can pack the dossiers back and hand the case to another group.",
  },
  {
    q: "How does shipping & payment work in India?",
    a: "We ship via tracked courier across India. Checkout runs on Razorpay (UPI, cards, netbanking). Orders above ₹1,999 ship free.",
  },
];

interface CartItem {
  productId: ProductId;
  qty: number;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function GreyFilesLogoMark({
  className,
  isLight,
}: {
  className?: string;
  isLight: boolean;
}) {
  const metalStroke = isLight ? "#241914" : "url(#gfMetalStroke)";
  const metalFill = isLight ? "#241914" : "url(#gfMetalFill)";
  const bracketColor = isLight ? "#881518" : "#9e1c20";
  const starColor = isLight ? "#881518" : "#a61d22";

  // 4 concentric C-arcs centered at (48, 44) ending cleanly before the nested G-spur
  const radii = [27, 23.2, 19.4, 15.6];
  const startAngle = (-42 * Math.PI) / 180;
  const endAngle = (46 * Math.PI) / 180;

  return (
    <svg
      viewBox="0 0 340 88"
      fill="none"
      className={className}
      aria-label="GREYFILES"
    >
      <defs>
        <linearGradient id="gfMetalFill" x1="0" y1="12" x2="0" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5f1e8" />
          <stop offset="50%" stopColor="#d4cfc4" />
          <stop offset="100%" stopColor="#9c968b" />
        </linearGradient>
        <linearGradient id="gfMetalStroke" x1="18" y1="15" x2="78" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5f1e8" />
          <stop offset="55%" stopColor="#d6d0c5" />
          <stop offset="100%" stopColor="#9a9488" />
        </linearGradient>
      </defs>

      {/* Four crimson corner brackets */}
      <g stroke={bracketColor} strokeWidth="2.6" strokeLinecap="square">
        <path d="M16 26V14H28" />
        <path d="M312 14H324V26" />
        <path d="M16 62V74H28" />
        <path d="M312 74H324V62" />
      </g>

      {/* Concentric 4-line Art-Deco 'G' monogram */}
      <g stroke={metalStroke} strokeWidth="1.9" strokeLinecap="butt">
        {radii.map((r) => {
          const x1 = 48 + r * Math.cos(startAngle);
          const y1 = 44 + r * Math.sin(startAngle);
          const x2 = 48 + r * Math.cos(endAngle);
          const y2 = 44 + r * Math.sin(endAngle);
          return (
            <path
              key={r}
              d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 1 0 ${x2.toFixed(2)} ${y2.toFixed(2)}`}
            />
          );
        })}
        {/* Nested 4-line horizontal crossbar + vertical drop spur */}
        <path d="M 48 41.5 H 74.5 V 67.5" />
        <path d="M 48 45.3 H 70.7 V 67.5" />
        <path d="M 48 49.1 H 66.9 V 67.5" />
        <path d="M 48 52.9 H 63.1 V 67.5" />
      </g>

      {/* Serif 'REYFILES' wordmark */}
      <text
        x="86"
        y="59"
        fill={metalFill}
        fontFamily="var(--font-newsreader), Georgia, 'Times New Roman', serif"
        fontSize="43"
        fontWeight="500"
        letterSpacing="5.5"
      >
        REYFILES
      </text>

      {/* Bottom tapered divider lines + crimson 4-point star */}
      <polygon points="88,69.5 190,68.7 190,70.3" fill={metalFill} opacity="0.85" />
      <polygon points="310,69.5 208,68.7 208,70.3" fill={metalFill} opacity="0.85" />
      <path
        d="M199 61.5 L201.3 67.2 L207 69.5 L201.3 71.8 L199 77.5 L196.7 71.8 L191 69.5 L196.7 67.2 Z"
        fill={starColor}
      />
    </svg>
  );
}

function DocumentGlyphIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 4C5 2.34315 6.34315 1 8 1H25.5L35 10.5V44C35 45.6569 33.6569 47 32 47H8C6.34315 47 5 45.6569 5 44V4Z"
        fill="#6e727a"
      />
      <path d="M25 1L35 11H27C25.8954 11 25 10.1046 25 9V1Z" fill="#9ca0a8" />
      <rect x="11" y="18" width="18" height="2.6" rx="1" fill="#17181c" />
      <rect x="11" y="24.5" width="18" height="2.6" rx="1" fill="#17181c" />
      <rect x="11" y="31" width="18" height="2.6" rx="1" fill="#17181c" />
      <rect x="11" y="37.5" width="11" height="2.6" rx="1" fill="#17181c" />
    </svg>
  );
}

const SecureGlobeWidget = React.memo(function SecureGlobeWidget({
  isLight,
}: {
  isLight: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-[var(--arch-border)] p-4 text-center relative overflow-hidden ${
        isLight
          ? "bg-gradient-to-b from-[#f7f0e3] to-[#e6dac3]"
          : "bg-gradient-to-b from-[#1a1b1f] to-[#131417]"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(220,38,38,0.22), transparent 70%)",
        }}
      />
      <div className="relative mx-auto w-20 h-20 flex items-center justify-center mb-2.5">
        <svg viewBox="0 0 96 96" className="w-full h-full" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="globeSphere" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor={isLight ? "#8c919b" : "#525660"} />
              <stop offset="70%" stopColor={isLight ? "#4b5059" : "#23252a"} />
              <stop offset="100%" stopColor={isLight ? "#24272d" : "#121316"} />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="26" fill="url(#globeSphere)" stroke="#4b4f58" strokeWidth="1" />
          <ellipse cx="48" cy="48" rx="12" ry="26" stroke="#9ca3af" strokeWidth="0.7" strokeOpacity="0.55" />
          <ellipse cx="48" cy="48" rx="20" ry="26" stroke="#9ca3af" strokeWidth="0.6" strokeOpacity="0.4" />
          <line x1="22" y1="48" x2="74" y2="48" stroke="#9ca3af" strokeWidth="0.7" strokeOpacity="0.5" />
          <path d="M26 37C33 40 40 41 48 41C56 41 63 40 70 37" stroke="#9ca3af" strokeWidth="0.6" strokeOpacity="0.5" />
          <path d="M26 59C33 56 40 55 48 55C56 55 63 56 70 59" stroke="#9ca3af" strokeWidth="0.6" strokeOpacity="0.5" />
          <ellipse
            cx="48"
            cy="48"
            rx="38"
            ry="13"
            transform="rotate(-18 48 48)"
            stroke="#dc2626"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          <ellipse
            cx="48"
            cy="48"
            rx="41"
            ry="10"
            transform="rotate(14 48 48)"
            stroke="#ef4444"
            strokeWidth="0.9"
            strokeOpacity="0.45"
          />
          <circle cx="81" cy="36" r="2" fill="#ef4444" />
          <circle cx="15" cy="57" r="1.5" fill="#ef4444" />
        </svg>
      </div>
      <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--arch-text)]">
        SECURE ARCHIVE
      </div>
      <div className="text-[10.5px] text-[var(--arch-text-subtle)] mt-0.5">
        Trusted by intelligence.
      </div>
    </div>
  );
});

const TopSecretStamp = React.memo(function TopSecretStamp({
  mainText,
  ringText,
}: {
  mainText: string;
  ringText: string;
}) {
  return (
    <div
      className="pointer-events-none select-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 -rotate-[21deg] w-[225px] sm:w-[260px] opacity-[0.88]"
      style={{ mixBlendMode: "multiply" }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 280 220" className="w-full h-auto">
        <defs>
          <path id="stampArcTop" d="M 55,110 A 85,85 0 1,1 225,110" fill="none" />
          <path id="stampArcBottom" d="M 225,110 A 85,85 0 1,1 55,110" fill="none" />
          <filter id="distress" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.18"
              numOctaves="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.4"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        <g filter="url(#distress)" fill="#961c18" stroke="#961c18">
          <circle cx="140" cy="110" r="88" fill="none" strokeWidth="3.5" />
          <circle cx="140" cy="110" r="82" fill="none" strokeWidth="1.2" />
          <circle cx="140" cy="110" r="59" fill="none" strokeWidth="2.4" />

          <text
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="3"
            stroke="none"
            fontFamily="serif"
          >
            <textPath href="#stampArcTop" startOffset="50%" textAnchor="middle">
              {ringText}
            </textPath>
          </text>

          <text
            fontSize="14.5"
            fontWeight="700"
            letterSpacing="4"
            stroke="none"
            fontFamily="serif"
          >
            <textPath href="#stampArcBottom" startOffset="50%" textAnchor="middle">
              CONFIDENTIAL
            </textPath>
          </text>

          <rect
            x="16"
            y="82"
            width="248"
            height="56"
            rx="4"
            fill="#961c18"
            stroke="#5a100e"
            strokeWidth="2.5"
          />
          <rect
            x="21"
            y="87"
            width="238"
            height="46"
            rx="2"
            fill="none"
            stroke="#e4dfda"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <text
            x="140"
            y="120"
            textAnchor="middle"
            fill="#e4dfda"
            stroke="none"
            fontSize={mainText.length > 10 ? "23" : "30"}
            fontWeight="800"
            letterSpacing="2.4"
            fontFamily="Georgia, serif"
          >
            {mainText}
          </text>
        </g>
      </svg>
    </div>
  );
});

const THEME_KEY = "greyfiles:theme";
const themeListeners = new Set<() => void>();

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    themeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function getThemeSnapshot(): "dark" | "light" {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getThemeServerSnapshot(): "dark" | "light" {
  return "dark";
}

function setStoredTheme(next: "dark" | "light") {
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore storage restrictions
  }
  themeListeners.forEach((l) => l());
}

export function IntelligenceArchive() {
  const investigation = useInvestigation();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const isLight = theme === "light";

  const [activeSection, setActiveSection] = useState("home");
  const [selectedFileId, setSelectedFileId] = useState<SidebarItemId>("grey-file");
  const [searchQuery, setSearchQuery] = useState("");
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [blacklight, setBlacklight] = useState(false);

  // Cart / Bag state
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { productId: "case-002", qty: 1 },
  ]);
  const [bagToast, setBagToast] = useState<string | null>(null);

  // Checkout / Order state
  const [checkoutProductId, setCheckoutProductId] =
    useState<ProductId>("case-002");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [address, setAddress] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [receipt, setReceipt] = useState<{
    orderId: string;
    paymentId: string;
    productTitle: string;
    total: number;
  } | null>(null);

  // Case 003 Waitlist state
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [waitlistMsg, setWaitlistMsg] = useState("");

  // Case Matcher state
  const [party, setParty] = useState<"solo" | "couple" | "group">("couple");
  const [genre, setGenre] = useState<"horror" | "thriller" | "noir" | "all">("horror");
  const [sessionLength, setSessionLength] = useState<"sprint" | "deep">("deep");

  // Mini Case (File 000) state
  const [miniStarted, setMiniStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [miniSelected, setMiniSelected] = useState("");
  const [miniSubmitting, setMiniSubmitting] = useState(false);
  const [miniResult, setMiniResult] = useState<{
    rank: string;
    timeUsed: number;
    accurate: boolean;
    debrief: string;
  } | null>(null);

  // Tip-off audio state
  const [tipoffPlaying, setTipoffPlaying] = useState(false);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initInvestigation();
  }, []);

  const toggleTheme = () => {
    audioManager.playTactile("click");
    setStoredTheme(theme === "dark" ? "light" : "dark");
  };

  useEffect(() => {
    const ids = NAV_LINKS.map((n) => n.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!miniStarted || miniResult || secondsLeft <= 0) return;
    const id = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        setMiniResult({
          rank: "Out of Time",
          timeUsed: 180,
          accurate: false,
          debrief:
            "The clock won this round. Real investigators get a second look — so do you.",
        });
      } else {
        setSecondsLeft(secondsLeft - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [miniStarted, secondsLeft, miniResult]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ARCHIVE_FILES;
    return ARCHIVE_FILES.filter((file) =>
      `${file.filename} ${file.sidebarLabel} ${file.caseCode} ${file.description} ${file.badge}`
        .toLowerCase()
        .includes(q)
    );
  }, [searchQuery]);

  const activeFile = useMemo(() => {
    return (
      filteredFiles.find((f) => f.id === selectedFileId) ??
      filteredFiles[0] ??
      ARCHIVE_FILES[0]
    );
  }, [filteredFiles, selectedFileId]);

  const selectedProduct = getProduct(checkoutProductId);
  const checkoutTotal = selectedProduct.price + selectedProduct.shipping;
  const totalBagCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + getProduct(item.productId).price * item.qty,
    0
  );
  const cartHasBundle = cartItems.some((i) => i.productId === "bundle-all");
  const cartShipping =
    cartItems.length === 0 || cartHasBundle || cartSubtotal >= 1999 ? 0 : 99;
  const cartTotal = cartSubtotal + cartShipping;

  const scrollTo = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const addToBag = (productId: ProductId) => {
    audioManager.playTactile("chime");
    setCheckoutProductId(productId);
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { productId, qty: 1 }];
    });
    const p = getProduct(productId);
    setBagToast(`${p.title} (${formatINR(p.price)})`);
    window.setTimeout(() => setBagToast(null), 4000);
  };

  const openOrderFor = (productId: ProductId) => {
    setCheckoutProductId(productId);
    setReceipt(null);
    setOrderError("");
    scrollTo("order");
  };

  const inspectFileInWorkbench = (id: SidebarItemId) => {
    audioManager.playTactile("paper");
    setSelectedFileId(id);
    if (id === "case-002" || id === "case-0714" || id === "bundle-all") {
      setCheckoutProductId(id);
    }
    scrollTo("browse");
  };

  const handleDownload = () => {
    audioManager.playTactile("paper");
    downloadArchivePdf({
      filename: activeFile.filename,
      reportId: activeFile.reportId,
      classification: activeFile.classificationTitle.replace(/\s+/g, " "),
      mission: activeFile.mission,
      objectLine: activeFile.objectLine,
      paragraphs: activeFile.paragraphs,
      stampText: activeFile.stampMain,
      accessLevel: activeFile.accessLevel,
    });
  };

  const toggleFullscreen = async () => {
    if (!viewerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await viewerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError("");

    if (
      !name.trim() ||
      !email.trim() ||
      !email.includes("@") ||
      !phone.trim() ||
      !address.trim() ||
      pincode.trim().length < 6
    ) {
      setOrderError(
        "Enter recipient name, valid email, phone, address, and 6-digit PIN code."
      );
      return;
    }

    setOrderLoading(true);
    track("checkout_started", {
      product: selectedProduct.id,
      value: checkoutTotal,
    });

    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          pincode: pincode.trim(),
        }),
      });
      if (!res.ok) throw new Error("Order creation failed");

      const data = (await res.json()) as {
        mode: "razorpay_test" | "simulated_test";
        keyId: string;
        orderId: string;
        amount: number;
        currency: string;
      };

      if (data.mode === "razorpay_test" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: "GREY FILES",
          description: `Evidence Sign-Out: ${selectedProduct.title}`,
          order_id: data.orderId,
          prefill: {
            name: name.trim(),
            email: email.trim(),
            contact: phone.trim(),
          },
          theme: { color: "#961c18" },
          handler: (response: { razorpay_payment_id: string }) => {
            audioManager.playTactile("chime");
            setReceipt({
              orderId: data.orderId,
              paymentId: response.razorpay_payment_id,
              productTitle: selectedProduct.title,
              total: checkoutTotal,
            });
          },
        });
        rzp.open();
      } else {
        audioManager.playTactile("chime");
        setReceipt({
          orderId: data.orderId,
          paymentId: `pay_test_${data.orderId.slice(-8)}`,
          productTitle: selectedProduct.title,
          total: checkoutTotal,
        });
      }
    } catch {
      setOrderError("Could not initialize Razorpay test checkout. Please try again.");
    } finally {
      setOrderLoading(false);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim() || !waitlistEmail.includes("@")) {
      setWaitlistState("error");
      setWaitlistMsg("Enter a valid email address.");
      return;
    }
    setWaitlistState("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail.trim() }),
      });
      if (!res.ok) throw new Error("failed");
      setWaitlistState("done");
      setWaitlistMsg("Registered. We'll notify you when Case 003 unseals.");
      setWaitlistEmail("");
    } catch {
      setWaitlistState("error");
      setWaitlistMsg("Could not register right now. Please try again.");
    }
  };

  const handleMiniSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!miniSelected || miniSubmitting) return;
    setMiniSubmitting(true);
    try {
      const res = await fetch("/api/mini-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          choice: miniSelected,
          timeUsed: 180 - secondsLeft,
        }),
      });
      if (!res.ok) throw new Error("bad response");
      const data = (await res.json()) as {
        rank: string;
        timeUsed: number;
        accurate: boolean;
        debrief: string;
      };
      audioManager.playTactile("chime");
      markFound("minicase");
      setMiniResult(data);
    } catch {
      setMiniResult({
        rank: "Filed",
        timeUsed: 180 - secondsLeft,
        accurate: false,
        debrief: "Unable to verify right now. Re-check the clues and try again.",
      });
    } finally {
      setMiniSubmitting(false);
    }
  };

  const recommendedMatcherId: ProductId =
    genre === "all" || (party === "group" && genre !== "thriller" && genre !== "noir")
      ? "bundle-all"
      : genre === "thriller" || (sessionLength === "sprint" && genre !== "horror")
      ? "case-0714"
      : "case-002";
  const matchedProduct = getProduct(recommendedMatcherId);

  const badgeStyles = isLight
    ? activeFile.badgeTone === "crimson"
      ? "bg-[#7a1414] text-[#f7efe2] border-[#5c0d0d]"
      : activeFile.badgeTone === "amber"
      ? "bg-[#e7d3ae] text-[#5c3a12] border-[#c4a874]"
      : activeFile.badgeTone === "green"
      ? "bg-[#d4e7d4] text-[#1d4d27] border-[#9ec49f]"
      : "bg-[#e2d6c0] text-[#3a2c22] border-[#bfa986]"
    : activeFile.badgeTone === "crimson"
    ? "bg-[#5a1919]/90 text-[#f3a6a6] border-[#8b2828]"
    : activeFile.badgeTone === "amber"
    ? "bg-[#4a3416] text-[#e8be76] border-[#735224]"
    : activeFile.badgeTone === "green"
    ? "bg-[#173d28] text-[#84d9a6] border-[#266341]"
    : "bg-[#2b2e34] text-[#c7cbd1] border-[#42464f]";

  const fmtTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <div
      className={`min-h-screen w-full font-ui bg-[var(--arch-bg)] text-[var(--arch-text)] ${
        isLight ? "archive-theme-light" : "archive-theme-dark"
      } ${blacklight ? "ring-1 ring-inset ring-purple-400/35" : ""}`}
    >
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      {/* STICKY TOP NAVBAR */}
      <header
        className="sticky top-0 z-40 h-[64px] border-b border-[var(--arch-border)] px-4 sm:px-8 flex items-center justify-between gap-4"
        style={{ backgroundColor: "var(--arch-nav)" }}
      >
        <button
          type="button"
          onClick={() => scrollTo("home")}
          className="flex items-center shrink-0 text-left group"
          aria-label="GREYFILES Home"
        >
          <GreyFilesLogoMark className="h-10 sm:h-11 w-auto" isLight={isLight} />
        </button>

        {/* Center Smooth-Scroll Links */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-3 xl:gap-5 h-[64px]"
        >
          {NAV_LINKS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  audioManager.playTactile("click");
                  scrollTo(item.id);
                }}
                className={`relative flex items-center text-[13px] font-medium ${
                  isLight
                    ? active
                      ? "bg-[#6d1010] text-[#f7f0e4] px-3.5 py-1.5 rounded-md shadow-sm"
                      : "text-[#3f3128] hover:text-[#6d1010] px-2.5 py-1.5"
                    : active
                    ? "h-full text-white px-2"
                    : "h-full text-[#9ca0a6] hover:text-white px-2"
                }`}
              >
                {item.label}
                {!isLight && active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#dc2626] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="relative hidden sm:block w-40 xl:w-56">
            <Search className="w-3.5 h-3.5 text-[var(--arch-text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim()) {
                  scrollTo("browse");
                }
              }}
              placeholder="Search files..."
              aria-label="Search files"
              className="w-full rounded-full bg-[var(--arch-surface-2)] border border-[var(--arch-border)] focus:border-[#dc2626]/60 focus:outline-none pl-9 pr-4 py-1.5 text-[12.5px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              audioManager.playTactile("click");
              setCartOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--arch-surface-3)] hover:bg-[var(--arch-surface-hover)] border border-[var(--arch-border)] px-3 py-1.5 text-[12px] font-medium text-[var(--arch-text)] transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#dc2626]" />
            <span>Bag ({totalBagCount})</span>
          </button>

          {/* LIGHT / DARK THEME TOGGLE BUTTON */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            title={isLight ? "Switch to Dark Theme" : "Switch to Light Theme"}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--arch-surface-3)] hover:bg-[var(--arch-surface-hover)] border border-[var(--arch-border)] px-2.5 sm:px-3 py-1.5 text-[12px] font-medium text-[var(--arch-text)] transition-colors"
          >
            {isLight ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#dc2626]" />
                <span className="hidden md:inline">Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#f59e0b]" />
                <span className="hidden md:inline">Light</span>
              </>
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAlertsOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label="Dispatch alerts"
              className="relative w-8 h-8 rounded-full bg-[var(--arch-surface-3)] hover:bg-[var(--arch-surface-hover)] border border-[var(--arch-border)] flex items-center justify-center text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-[#ef4444]" />
            </button>

            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--arch-border-strong)] bg-[var(--arch-surface)] shadow-2xl p-4 text-[12px] z-50 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--arch-text)]">
                    Incoming Dispatch · 02:14 AM
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
                </div>
                <p className="text-[var(--arch-text-muted)] leading-relaxed">
                  &ldquo;Devraj Hegde&apos;s prayer room. Thirteen lamps were lit,
                  not twelve. Check the ash before dawn.&rdquo;
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (tipoffPlaying) {
                        audioManager.stopTipoff();
                        setTipoffPlaying(false);
                      } else {
                        setTipoffPlaying(true);
                        audioManager.playTipoff(() => setTipoffPlaying(false));
                      }
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#8e1b18] hover:bg-[#a6221e] text-white font-medium flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {tipoffPlaying ? "Stop Call" : "Play Tip-Off"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAlertsOpen(false);
                      inspectFileInWorkbench("case-002");
                    }}
                    className="py-1.5 px-2.5 rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] text-[var(--arch-text)]"
                  >
                    Open File
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o);
                setAlertsOpen(false);
              }}
              aria-label="Operator profile"
              className="w-8 h-8 rounded-full bg-[var(--arch-surface-3)] hover:bg-[var(--arch-surface-hover)] border border-[var(--arch-border-strong)] flex items-center justify-center text-[12px] font-semibold text-[var(--arch-text)]"
            >
              V
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[var(--arch-border-strong)] bg-[var(--arch-surface)] shadow-2xl p-3.5 text-[12px] z-50 space-y-2.5">
                <div className="border-b border-[var(--arch-border)] pb-2">
                  <div className="font-medium text-[var(--arch-text)]">
                    {investigation.investigatorId || "Operator V"}
                  </div>
                  <div className="text-[var(--arch-text-subtle)] text-[11px] mt-0.5">
                    Clearance: Top Secret · {investigation.found.length}/6 clues
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isMuted;
                      setIsMuted(next);
                      audioManager.setMuted(next);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] text-[var(--arch-text)]"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? "Muted" : "Sound"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlacklight((b) => !b)}
                    className={`flex-1 py-1.5 rounded-lg border ${
                      blacklight
                        ? "bg-purple-950/60 border-purple-400/50 text-purple-200"
                        : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text)]"
                    }`}
                  >
                    UV Mode
                  </button>
                </div>
                <Link
                  href="/store"
                  className="block w-full text-center py-2 px-3 rounded-lg bg-[var(--arch-surface-3)] hover:bg-[var(--arch-surface-hover)] border border-[var(--arch-border)] text-[var(--arch-text)] font-medium"
                >
                  Open 3D Desk View (/store)
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* SECTION 1: CINEMATIC COVERPAGE HERO */}
      <section
        id="home"
        className={`relative min-h-[76vh] sm:min-h-[84vh] flex items-end overflow-hidden border-b border-[var(--arch-border)] ${
          isLight ? "bg-[#1c130f]" : "bg-[#0b0b0d]"
        }`}
      >
        <div className="absolute inset-0">
          <Image
            src="/images/cover-crime-scene.jpg"
            alt="Grey Files Crime Scene Detective Cover"
            fill
            priority
            className="object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background: isLight
                ? "linear-gradient(90deg, rgba(42,24,14,0.48) 0%, rgba(42,24,14,0.18) 42%, rgba(42,24,14,0.10) 70%, rgba(42,24,14,0.24) 100%)"
                : "linear-gradient(90deg, rgba(11,11,13,0.88) 0%, rgba(11,11,13,0.58) 38%, rgba(11,11,13,0.12) 64%, rgba(11,11,13,0.35) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isLight
                ? "linear-gradient(180deg, rgba(42,24,14,0.14) 0%, rgba(42,24,14,0.04) 45%, rgba(28,17,12,0.72) 100%)"
                : "linear-gradient(180deg, rgba(11,11,13,0.32) 0%, rgba(11,11,13,0.08) 55%, rgba(17,18,20,0.88) 94%, #111214 100%)",
            }}
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 pt-24 pb-12 sm:pb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div
            className={`max-w-xl space-y-4 rounded-2xl border p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.52)] ${
              isLight
                ? "bg-[#f5ecda]/[0.96] border-[#c8b698] text-[#1f1612]"
                : "bg-[#0e0f12]/[0.86] border-white/10 text-white"
            }`}
          >
            <div
              className={`text-[11px] font-medium tracking-[0.28em] uppercase ${
                isLight ? "text-[#5c483a]" : "text-[#d1d5db]"
              }`}
            >
              DISCOVER &nbsp;•&nbsp; INVESTIGATE &nbsp;•&nbsp; UNLOCK
            </div>

            <h1
              className={`text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.02] ${
                isLight ? "font-serif" : ""
              }`}
            >
              <span className={isLight ? "text-[#1f1612]" : "text-white"}>
                GREY{" "}
              </span>
              <span className={isLight ? "text-[#8a1414]" : "text-[#dc2626]"}>
                FILES
              </span>
            </h1>

            <p
              className={`text-[15px] sm:text-[16px] leading-relaxed ${
                isLight ? "text-[#403127]" : "text-[#d1d5db]"
              }`}
            >
              A secure archive of classified documents, physical mystery boxes,
              and intelligence records. Ditch screens tonight — solve a murder on
              your table.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo("cases")}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-[13px] font-semibold transition-all ${
                  isLight
                    ? "bg-[#6f1111] hover:bg-[#8a1616] shadow-[0_8px_20px_rgba(111,17,17,0.3)]"
                    : "bg-gradient-to-r from-[#991b1b] to-[#dc2626] hover:from-[#b91c1c] hover:to-[#ef4444] shadow-[0_10px_30px_rgba(220,38,38,0.28)]"
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Explore Case Boxes →</span>
              </button>
              <button
                type="button"
                onClick={() => scrollTo("browse")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-[13px] font-medium transition-colors ${
                  isLight
                    ? "bg-[#ede1ca] hover:bg-[#e3d2b2] border-[#b7a382] text-[#241913]"
                    : "bg-[#18191d]/90 hover:bg-[#25272d] border-white/20 text-white"
                }`}
              >
                <Folder className="w-3.5 h-3.5" />
                <span>Inspect Archive Files</span>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => scrollTo("mini-case")}
                className={`inline-flex items-center gap-2 text-[13px] font-medium transition-colors ${
                  isLight
                    ? "text-[#403127] hover:text-[#7a1212]"
                    : "text-[#e5e7eb] hover:text-[#ef4444]"
                }`}
              >
                <PlayCircle className="w-4 h-4" />
                <span className="underline underline-offset-4">
                  Play 3-Min File 000
                </span>
              </button>
            </div>
          </div>

          <div className="self-start lg:self-end flex flex-col items-start lg:items-end gap-2.5">
            <div
              className={`px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-3 ${
                isLight
                  ? "bg-[#f4ebda]/[0.96] border border-[#c5b393] text-[#1f1612]"
                  : "border-l-2 border-[#dc2626] bg-[#0e0f12]/[0.85] text-white"
              }`}
            >
              {isLight && (
                <Fingerprint className="w-7 h-7 text-[#7a1212] shrink-0" />
              )}
              <div>
                <div
                  className={`text-[13px] font-bold tracking-[0.14em] ${
                    isLight ? "text-[#7a1212]" : "text-[#dc2626]"
                  }`}
                >
                  TOP SECRET
                </div>
                <div
                  className={`text-[9.5px] tracking-[0.14em] uppercase mt-0.5 ${
                    isLight ? "text-[#5c483a]" : "text-[#d1d5db]"
                  }`}
                >
                  AUTHORIZED ACCESS ONLY
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollTo("browse")}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[12px] font-medium shadow-md transition-colors ${
                isLight
                  ? "bg-[#f4ebda]/95 hover:bg-[#faf4e8] border-[#c5b393] text-[#1f1612]"
                  : "bg-black/55 hover:bg-black/75 border-white/15 text-white/90"
              }`}
            >
              <span>Scroll to enter archive</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#8a1414]" />
            </button>
          </div>
        </div>
      </section>

      {/* DARK MAHOGANY TRUST STRIP (ANCHORS COVERPAGE INTO PARCHMENT WORKBENCH) */}
      <div
        className={`border-y py-3.5 px-4 ${
          isLight
            ? "bg-[#241510] border-[#3d251d] text-[#ede2cf]"
            : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text-muted)]"
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[11px] tracking-[0.16em] uppercase">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#dc2626]" />
            Zero Screens Required
          </span>
          <span className="opacity-40">|</span>
          <span>Printed on Archival Paper</span>
          <span className="opacity-40">|</span>
          <span>Wax-Sealed Evidence Envelopes</span>
          <span className="opacity-40">|</span>
          <span className={isLight ? "text-white font-semibold" : "text-[var(--arch-text)] font-semibold"}>
            Free India Shipping ₹1,999+
          </span>
          <span className="opacity-40">|</span>
          <span>Razorpay UPI, Cards &amp; Netbanking</span>
        </div>
      </div>

      {/* SECTION 2: 3-COLUMN INTELLIGENCE ARCHIVE WORKBENCH */}
      <section
        id="browse"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_330px] gap-4 sm:gap-5 items-stretch">
          {/* LEFT SIDEBAR */}
          <aside className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-3.5 flex flex-col justify-between gap-5 shadow-sm">
            <div className="space-y-1">
              {filteredFiles.map((file) => {
                const Icon = SIDEBAR_ICONS[file.id];
                const active = activeFile.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      setSelectedFileId(file.id);
                      if (
                        file.id === "case-002" ||
                        file.id === "case-0714" ||
                        file.id === "bundle-all"
                      ) {
                        setCheckoutProductId(file.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left ${
                      active
                        ? isLight
                          ? "border-l-2 border-l-[#7a1212] bg-gradient-to-r from-[#e5cfba] via-[#eee1cd] to-[#f5ede0] text-[#1f1612] border border-[#c5ae8d]"
                          : "border-l-2 border-l-[#dc2626] bg-gradient-to-r from-[#5c1919]/45 via-[#2c1f22] to-[#23252a] text-white border border-white/[0.08]"
                        : "text-[var(--arch-text-muted)] hover:text-[var(--arch-text)] hover:bg-[var(--arch-surface-2)] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? isLight
                              ? "text-[#b91c1c]"
                              : "text-white"
                            : "text-[var(--arch-text-subtle)]"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium truncate">
                          {file.sidebarLabel}
                        </div>
                        <div className="text-[10.5px] text-[var(--arch-text-subtle)] truncate">
                          {file.sidebarSub}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                        active
                          ? isLight
                            ? "bg-[#7a1212] text-[#f7f0e4]"
                            : "bg-[#dc2626]/20 text-[#f3a6a6]"
                          : "bg-[var(--arch-surface-2)] text-[var(--arch-text-subtle)]"
                      }`}
                    >
                      {file.countBadge}
                    </span>
                  </button>
                );
              })}

              {filteredFiles.length === 0 && (
                <div className="px-3 py-6 text-center text-[12px] text-[var(--arch-text-subtle)]">
                  No files match &ldquo;{searchQuery}&rdquo;.
                </div>
              )}
            </div>

            <SecureGlobeWidget isLight={isLight} />
          </aside>

          {/* CENTER DOCUMENT VIEWER */}
          <div
            ref={viewerRef}
            className={`rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] flex flex-col overflow-hidden min-h-[540px] shadow-sm ${
              isFullscreen ? "fixed inset-0 z-50 rounded-none border-0" : ""
            }`}
          >
            {/* Viewer Header Strip */}
            <div className="h-11 shrink-0 bg-[var(--arch-surface)] border-b border-[var(--arch-border)] px-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--arch-text)] truncate">
                <FileText className="w-3.5 h-3.5 text-[var(--arch-text-muted)] shrink-0" />
                <span className="truncate">{activeFile.filename}</span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${badgeStyles}`}
                >
                  <Lock className="w-3 h-3" />
                  {activeFile.badge}
                </span>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label="Expand viewer"
                  className="p-1 text-[var(--arch-text-muted)] hover:text-[var(--arch-text)] transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Studio Vignette Stage */}
            <div
              className="relative flex-1 flex items-center justify-center overflow-auto p-6 sm:p-8"
              style={{ background: "var(--arch-stage)" }}
            >
              <div
                className="relative transition-transform duration-150 ease-out origin-center"
                style={{ transform: `scale(${zoom / 100})` }}
              >
                <article
                  className="relative w-[300px] sm:w-[375px] md:w-[405px] min-h-[430px] sm:min-h-[495px] bg-gradient-to-br from-[#e2e2df] via-[#d5d5d0] to-[#c4c4bf] text-[#1c1c1a] px-6 sm:px-9 py-6 sm:py-8 shadow-[0_28px_64px_rgba(0,0,0,0.45),0_2px_8px_rgba(0,0,0,0.28)] font-mono"
                  style={{ transform: "rotate(-0.5deg)" }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.07]"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(0,0,0,0.35) 0.5px, transparent 0.5px)",
                      backgroundSize: "5px 5px",
                    }}
                  />

                  <div className="relative flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className="relative -mt-8 -ml-2 bg-[#efeee9] border border-[#b4b4ae] px-2 py-1 shadow-sm -rotate-[5deg]">
                        <svg
                          viewBox="0 0 28 56"
                          className="w-4 h-8 text-[#63666c] -mt-5 mx-auto mb-0.5 drop-shadow"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M19 14V41C19 46.5228 14.5228 51 9 51C3.47715 51 1 46.5228 1 41V12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12V37C23 40.3137 20.3137 43 17 43C13.6863 43 11 40.3137 11 37V15"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="text-[8.5px] font-medium tracking-wider text-[#262624]">
                          {activeFile.referenceBlock[0]}
                        </div>
                      </div>

                      <div className="text-[8px] leading-[1.35] text-[#3a3a36] pt-0.5">
                        {activeFile.referenceBlock.slice(1).map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </div>
                    </div>

                    <div className="text-[8.5px] tracking-[0.06em] font-medium text-[#22221f] pt-0.5">
                      {activeFile.reportId}
                    </div>
                  </div>

                  <div className="border-t border-b border-[#3a3a36]/75 py-1.5 my-3 text-center">
                    <h2 className="text-[12px] sm:text-[14px] font-medium tracking-[0.36em] text-[#1c1c1a]">
                      {activeFile.classificationTitle}
                    </h2>
                  </div>

                  <div className="text-[8.5px] sm:text-[9.5px] leading-[1.55] text-[#22221f] mb-3.5">
                    <div>
                      <span className="font-medium">Mission:</span>{" "}
                      {activeFile.mission}
                    </div>
                    <div>
                      <span className="font-medium">Object:</span>{" "}
                      {activeFile.objectLine}
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[8px] sm:text-[8.8px] leading-[1.45] text-[#262623] select-text">
                    {activeFile.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  <div className="mt-5 pt-2 text-[8.5px] text-[#2c2c28]">
                    {activeFile.authorized}
                  </div>

                  <TopSecretStamp
                    mainText={activeFile.stampMain}
                    ringText={activeFile.stampRing}
                  />
                </article>
              </div>
            </div>

            {/* Bottom Zoom Toolbar */}
            <div className="h-11 shrink-0 bg-[var(--arch-surface)] border-t border-[var(--arch-border)] flex items-center justify-center gap-4 px-4 text-[var(--arch-text-muted)]">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(60, z - 10))}
                aria-label="Zoom out"
                className="p-1.5 rounded hover:bg-[var(--arch-surface-2)] hover:text-[var(--arch-text)] transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(100)}
                className="text-[12px] font-medium text-[var(--arch-text)] tabular-nums min-w-[42px] text-center"
              >
                {zoom}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(180, z + 10))}
                aria-label="Zoom in"
                className="p-1.5 rounded hover:bg-[var(--arch-surface-2)] hover:text-[var(--arch-text)] transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="h-4 w-px bg-[var(--arch-border)]" />
              <button
                type="button"
                onClick={handleDownload}
                aria-label="Download file"
                className="p-1.5 rounded hover:bg-[var(--arch-surface-2)] hover:text-[var(--arch-text)] transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="p-1.5 rounded hover:bg-[var(--arch-surface-2)] hover:text-[var(--arch-text)] transition-colors"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* RIGHT METADATA INSPECTOR CARD */}
          <aside className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-6 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-start gap-3.5">
                <DocumentGlyphIcon className="w-11 h-13 shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-[19px] font-semibold text-[var(--arch-text)] tracking-tight truncate">
                    {activeFile.filename}
                  </h2>
                  <div className="text-[12px] text-[var(--arch-text-subtle)] mt-0.5">
                    {activeFile.subtitle}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${badgeStyles}`}
                  >
                    <Lock className="w-3 h-3" />
                    {activeFile.badge}
                  </span>
                </div>
              </div>

              <div className="border-t border-[var(--arch-border)] my-5" />

              <dl className="space-y-2.5 text-[13px]">
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-[var(--arch-text-subtle)]">Case Code</dt>
                  <dd className="text-[var(--arch-text)]">{activeFile.caseCode}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-[var(--arch-text-subtle)]">File Type</dt>
                  <dd className="text-[var(--arch-text)]">{activeFile.fileType}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-[var(--arch-text-subtle)]">Size</dt>
                  <dd className="text-[var(--arch-text)]">{activeFile.size}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-[var(--arch-text-subtle)]">Created</dt>
                  <dd className="text-[var(--arch-text)]">{activeFile.created}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-[var(--arch-text-subtle)]">Modified</dt>
                  <dd className="text-[var(--arch-text)]">{activeFile.modified}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-[var(--arch-text-subtle)]">Access Level</dt>
                  <dd className="text-[#dc2626] font-medium">
                    {activeFile.accessLevel}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-[var(--arch-border)] my-5" />

              <div>
                <h3 className="text-[13px] font-semibold text-[var(--arch-text)] mb-2">
                  Description
                </h3>
                <p className="text-[13px] leading-relaxed text-[var(--arch-text-muted)]">
                  {activeFile.description}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#8e1b18] to-[#c42621] hover:from-[#a5201c] hover:to-[#dc2626] text-[13px] font-semibold text-white flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(185,28,28,0.28)] transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    activeFile.productId
                      ? openOrderFor(activeFile.productId)
                      : scrollTo("cases")
                  }
                  className="flex-1 py-2.5 px-3 rounded-lg bg-[var(--arch-surface-2)] hover:bg-[var(--arch-surface-3)] border border-[var(--arch-border)] text-[12.5px] font-medium text-[var(--arch-text)] flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#dc2626]" />
                  <span>
                    {activeFile.productId
                      ? `Order Box · ${formatINR(getProduct(activeFile.productId).price)}`
                      : "Browse Cases"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("cases")}
                  aria-label="More case options"
                  className="w-10 rounded-lg bg-[var(--arch-surface-2)] hover:bg-[var(--arch-surface-3)] border border-[var(--arch-border)] flex items-center justify-center text-[var(--arch-text-muted)] hover:text-[var(--arch-text)] transition-colors"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* SECTION 3: SHOP PHYSICAL CASE FILES */}
      <section
        id="cases"
        className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-22"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#dc2626]">
              Physical Evidence Boxes · Ready to Ship
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--arch-text)] tracking-tight mt-2">
              Pick a case for your table.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => scrollTo("matcher")}
            className="text-[13px] font-medium text-[#dc2626] hover:text-[var(--arch-text)] underline underline-offset-4 text-left"
          >
            Not sure? Take the 30-sec Case Matcher →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {PRODUCTS.map((product) => {
            const meta = CASE_META[product.id];
            const isBundle = product.id === "bundle-all";
            return (
              <div
                key={product.id}
                className={`rounded-xl border overflow-hidden flex flex-col justify-between bg-[var(--arch-surface)] shadow-sm ${
                  isBundle
                    ? "border-[#dc2626]/70 shadow-[0_0_40px_rgba(220,38,38,0.12)]"
                    : "border-[var(--arch-border)] hover:border-[var(--arch-border-strong)]"
                }`}
              >
                <div>
                  <div className="relative overflow-hidden border-b border-[var(--arch-border)]">
                    <Image
                      src={product.image}
                      alt={product.title}
                      width={800}
                      height={540}
                      className="w-full h-48 object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium border ${
                        isBundle
                          ? "bg-[#991b1b] border-[#ef4444]/60 text-white"
                          : "bg-[#141518]/90 border-white/15 text-[#f3f4f6]"
                      }`}
                    >
                      {meta.tag}
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-[var(--arch-text-subtle)]">
                      <span className="font-mono">{product.code}</span>
                      <span>{meta.players}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-[var(--arch-text)]">
                      {product.title}
                    </h3>
                    <p className="text-[13px] text-[var(--arch-text-muted)] leading-snug">
                      {product.hook}
                    </p>
                    <ul className="pt-1 space-y-1 text-[11.5px] text-[var(--arch-text-subtle)]">
                      {product.contents.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                    <div className="pt-2 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-[var(--arch-text)]">
                        {formatINR(product.price)}
                      </span>
                      <span className="text-[11.5px] text-[var(--arch-text-subtle)]">
                        {product.shipping === 0
                          ? "· Free India courier"
                          : `+ ${formatINR(product.shipping)} courier`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => openOrderFor(product.id)}
                    className={`w-full py-2.5 px-4 rounded-lg text-[12.5px] font-semibold transition-all ${
                      isBundle
                        ? "bg-gradient-to-r from-[#991b1b] to-[#dc2626] hover:from-[#b91c1c] hover:to-[#ef4444] text-white"
                        : "bg-[var(--arch-text)] text-[var(--arch-bg)] hover:opacity-90"
                    }`}
                  >
                    Order Box · {formatINR(product.price)} →
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addToBag(product.id)}
                      className="flex-1 py-2 rounded-lg bg-[var(--arch-surface-2)] hover:bg-[var(--arch-surface-3)] border border-[var(--arch-border)] text-[12px] font-medium text-[var(--arch-text)]"
                    >
                      + Add to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => inspectFileInWorkbench(product.id)}
                      className="flex-1 py-2 rounded-lg border border-[var(--arch-border)] hover:border-[var(--arch-border-strong)] text-[12px] text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                    >
                      Inspect File
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* CASE 003 UPCOMING WAITLIST CARD */}
          <div className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] overflow-hidden flex flex-col justify-between shadow-sm">
            <div>
              <div className="relative overflow-hidden border-b border-[var(--arch-border)]">
                <Image
                  src={CASE_003.image}
                  alt={CASE_003.title}
                  width={800}
                  height={540}
                  className="w-full h-48 object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#7f1d1d] border border-[#b91c1c] px-2.5 py-0.5 text-[10.5px] font-medium text-white">
                  Upcoming · {CASE_003.code}
                </span>
              </div>
              <div className="p-5 space-y-2.5">
                <div className="text-[11px] font-mono text-[var(--arch-text-subtle)]">
                  {CASE_003.location}
                </div>
                <h3 className="text-xl font-semibold text-[var(--arch-text)]">
                  {CASE_003.title}
                </h3>
                <p className="text-[13px] text-[var(--arch-text-muted)] leading-relaxed">
                  {CASE_003.tagline}
                </p>
              </div>
            </div>

            <form onSubmit={handleWaitlistSubmit} className="p-5 pt-2 space-y-2">
              <label className="block text-[11px] uppercase tracking-wider text-[var(--arch-text-subtle)]">
                Join Case 003 Waitlist
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] px-3 py-2 text-[12px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)] focus:outline-none focus:border-[#dc2626]/60"
                />
                <button
                  type="submit"
                  disabled={waitlistState === "loading"}
                  className="px-3.5 py-2 rounded-lg bg-[var(--arch-surface-3)] hover:bg-[var(--arch-surface-hover)] border border-[var(--arch-border)] text-[12px] font-medium text-[var(--arch-text)]"
                >
                  {waitlistState === "loading" ? "..." : "Notify"}
                </button>
              </div>
              {waitlistMsg && (
                <p
                  className={`text-[11px] ${
                    waitlistState === "error"
                      ? "text-[#dc2626]"
                      : isLight
                      ? "text-[#166534]"
                      : "text-[#84d9a6]"
                  }`}
                >
                  {waitlistMsg}
                </p>
              )}
              <button
                type="button"
                onClick={() => inspectFileInWorkbench("case-003")}
                className="w-full py-2 rounded-lg border border-[var(--arch-border)] hover:border-[var(--arch-border-strong)] text-[12px] text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
              >
                Inspect Sealed File
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* SECTION 4: 30-SECOND CASE MATCHER */}
      <section
        id="matcher"
        className="border-t border-[var(--arch-border)] bg-[var(--arch-surface-2)] py-16 sm:py-20 px-5 sm:px-10"
      >
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#dc2626]">
              Case Matcher · 30 Seconds
            </div>
            <h2 className="text-3xl font-bold text-[var(--arch-text)] tracking-tight mt-2">
              Not sure which box to open tonight?
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5 rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-6 shadow-sm">
              <div>
                <div className="text-[12px] font-medium text-[var(--arch-text-muted)] mb-2">
                  1. Who is at the table?
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(["solo", "couple", "group"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setParty(v)}
                      className={`py-2.5 px-3 rounded-lg border text-[13px] capitalize transition-colors ${
                        party === v
                          ? isLight
                            ? "bg-[#fee2e2] border-[#dc2626] text-[#991b1b] font-semibold"
                            : "bg-[#5c1919]/40 border-[#dc2626] text-white font-medium"
                          : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[12px] font-medium text-[var(--arch-text-muted)] mb-2">
                  2. What is your vibe?
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "horror", label: "Horror" },
                      { id: "thriller", label: "Thriller" },
                      { id: "noir", label: "Noir (003)" },
                      { id: "all", label: "Both Cases" },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGenre(g.id)}
                      className={`py-2.5 px-3 rounded-lg border text-[13px] transition-colors ${
                        genre === g.id
                          ? isLight
                            ? "bg-[#fee2e2] border-[#dc2626] text-[#991b1b] font-semibold"
                            : "bg-[#5c1919]/40 border-[#dc2626] text-white font-medium"
                          : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[12px] font-medium text-[var(--arch-text-muted)] mb-2">
                  3. How late are you staying up?
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSessionLength("sprint")}
                    className={`py-2.5 px-3 rounded-lg border text-[13px] transition-colors ${
                      sessionLength === "sprint"
                        ? isLight
                          ? "bg-[#fee2e2] border-[#dc2626] text-[#991b1b] font-semibold"
                          : "bg-[#5c1919]/40 border-[#dc2626] text-white font-medium"
                        : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                    }`}
                  >
                    1.5–2.5 hrs (Sharp)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionLength("deep")}
                    className={`py-2.5 px-3 rounded-lg border text-[13px] transition-colors ${
                      sessionLength === "deep"
                        ? isLight
                          ? "bg-[#fee2e2] border-[#dc2626] text-[#991b1b] font-semibold"
                          : "bg-[#5c1919]/40 border-[#dc2626] text-white font-medium"
                        : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                    }`}
                  >
                    3+ hrs (Deep Dive)
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[#dc2626]/50 bg-[var(--arch-surface)] p-6 space-y-4 shadow-sm">
              <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#dc2626] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Best Match for Your Group
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-2xl font-bold text-[var(--arch-text)]">
                  {genre === "noir" ? CASE_003.title : matchedProduct.title}
                </h3>
                <span className="text-base font-bold text-[#dc2626]">
                  {genre === "noir" ? "Soon" : formatINR(matchedProduct.price)}
                </span>
              </div>
              <p className="text-[13px] text-[var(--arch-text-muted)] leading-relaxed">
                {genre === "noir" ? CASE_003.tagline : matchedProduct.hook}
              </p>
              <div className="pt-2 flex flex-wrap gap-2.5">
                {genre === "noir" ? (
                  <button
                    type="button"
                    onClick={() => scrollTo("cases")}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#8e1b18] hover:bg-[#a5221e] text-white text-[13px] font-semibold"
                  >
                    Join Case 003 Waitlist →
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openOrderFor(matchedProduct.id)}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#8e1b18] to-[#c42621] text-white text-[13px] font-semibold"
                    >
                      Order Now →
                    </button>
                    <button
                      type="button"
                      onClick={() => addToBag(matchedProduct.id)}
                      className="py-2.5 px-4 rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] text-[var(--arch-text)] text-[13px]"
                    >
                      + Bag
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: 3-MINUTE MINI CASE (FILE 000) */}
      <section
        id="mini-case"
        className="border-t border-[var(--arch-border)] bg-[var(--arch-bg)] py-16 sm:py-20 px-5 sm:px-10"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--arch-border)] pb-5">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#dc2626]">
                File 000 · Free Interactive Challenge
              </div>
              <h2 className="text-3xl font-bold text-[var(--arch-text)] tracking-tight mt-1.5">
                Solve a 3-minute case right now.
              </h2>
            </div>
            <div className="self-start sm:self-auto px-4 py-2 rounded-lg bg-[var(--arch-surface)] border border-[var(--arch-border)] font-mono text-base font-semibold text-[#dc2626] tabular-nums">
              {fmtTimer(secondsLeft)}
            </div>
          </div>

          {!miniStarted && !miniResult ? (
            <div className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
              <p className="text-[14px] text-[var(--arch-text-muted)] max-w-xl leading-relaxed">
                Three short exhibits from the Bellary yard incident. Start the
                3-minute timer, spot who broke the alibi, and earn your analyst
                clearance card.
              </p>
              <button
                type="button"
                onClick={() => {
                  audioManager.playTactile("paper");
                  setMiniStarted(true);
                }}
                className="shrink-0 py-3 px-6 rounded-lg bg-gradient-to-r from-[#8e1b18] to-[#c42621] hover:from-[#a5221e] hover:to-[#dc2626] text-white text-[13px] font-semibold"
              >
                Unseal File 000 →
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {MINI_CLUES.map((clue) => (
                  <div
                    key={clue.title}
                    className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-5 shadow-sm"
                  >
                    <div className="text-[11.5px] font-semibold text-[#dc2626]">
                      {clue.title}
                    </div>
                    <p className="text-[13px] text-[var(--arch-text)] mt-2 leading-relaxed">
                      {clue.body}
                    </p>
                  </div>
                ))}
              </div>

              {miniResult ? (
                <div className="rounded-xl border border-[var(--arch-border-strong)] bg-[var(--arch-surface)] p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#dc2626]">
                      Clearance Rank: {miniResult.rank}
                    </span>
                    <span className="text-xs font-mono text-[var(--arch-text-subtle)]">
                      {miniResult.timeUsed}s used
                    </span>
                  </div>
                  <p className="text-[14px] text-[var(--arch-text)] leading-relaxed">
                    {miniResult.debrief}
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadCard({
                          heading: "FILE 000 · TRAINING VERDICT",
                          title: miniResult.rank,
                          lines: [
                            `TIME: ${miniResult.timeUsed}s`,
                            `STATUS: ${miniResult.accurate ? "CORROBORATED" : "OPEN"}`,
                          ],
                          filename: "greyfiles-file-000.png",
                        })
                      }
                      className="py-2 px-4 rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] text-xs font-medium text-[var(--arch-text)]"
                    >
                      Download Verdict Card
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMiniResult(null);
                        setMiniSelected("");
                        setSecondsLeft(180);
                        setMiniStarted(true);
                      }}
                      className="py-2 px-4 rounded-lg border border-[var(--arch-border)] text-xs text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                    >
                      Retry Challenge
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleMiniSubmit}
                  className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-6 space-y-3 shadow-sm"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {MINI_OPTIONS.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer text-[13px] ${
                          miniSelected === opt.id
                            ? isLight
                              ? "bg-[#fee2e2] border-[#dc2626] text-[#991b1b] font-medium"
                              : "bg-[#5c1919]/40 border-[#dc2626] text-white"
                            : "bg-[var(--arch-surface-2)] border-[var(--arch-border)] text-[var(--arch-text-muted)]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="mini-verdict"
                          value={opt.id}
                          checked={miniSelected === opt.id}
                          onChange={() => setMiniSelected(opt.id)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={!miniSelected || miniSubmitting}
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#8e1b18] to-[#c42621] disabled:opacity-50 text-white text-[13px] font-semibold"
                  >
                    {miniSubmitting ? "Verifying..." : "Submit Official Verdict →"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6: FORM GF-19 ORDER CHECKOUT */}
      <section
        id="order"
        className="border-t border-[var(--arch-border)] bg-[var(--arch-surface-2)] py-16 sm:py-22 px-5 sm:px-10"
      >
        <div className="max-w-5xl mx-auto">
          <div className="mb-10">
            <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#dc2626]">
              Form GF-19 · Razorpay Test Mode
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--arch-text)] tracking-tight mt-2">
              Order your case box.
            </h2>
            <p className="text-[14px] text-[var(--arch-text-muted)] mt-1.5">
              Ships tracked across India. UPI, cards, and netbanking supported.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: CASE SELECTION & BOX CONTENTS */}
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-2.5">
                {PRODUCTS.map((p) => {
                  const active = p.id === selectedProduct.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        audioManager.playTactile("click");
                        setCheckoutProductId(p.id);
                        setReceipt(null);
                        setOrderError("");
                      }}
                      className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 ${
                        active
                          ? isLight
                            ? "bg-[#fef2f2] border-[#dc2626] text-[#141518]"
                            : "bg-[#22191b] border-[#dc2626] text-white"
                          : "bg-[var(--arch-surface)] border-[var(--arch-border)] text-[var(--arch-text-muted)] hover:border-[var(--arch-border-strong)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Image
                          src={p.image}
                          alt={p.title}
                          width={120}
                          height={90}
                          className="w-14 h-11 rounded-md object-cover border border-[var(--arch-border)] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] text-[#dc2626]">
                            {p.code}
                          </div>
                          <div className="text-[14px] font-semibold text-[var(--arch-text)] truncate">
                            {p.title}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[14px] font-bold text-[var(--arch-text)]">
                          {formatINR(p.price)}
                        </div>
                        <div className="text-[10.5px] text-[var(--arch-text-subtle)]">
                          {p.shipping === 0
                            ? "Free courier"
                            : `+ ${formatINR(p.shipping)}`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-4 space-y-2 shadow-sm">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--arch-text-subtle)]">
                  Inside {selectedProduct.code}
                </div>
                <ul className="space-y-1.5 text-[12.5px] text-[var(--arch-text)]">
                  {selectedProduct.contents.map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626]" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* RIGHT: FORM GF-19 */}
            <div className="lg:col-span-7">
              {receipt ? (
                <div
                  className={`rounded-xl border p-7 space-y-4 ${
                    isLight
                      ? "border-[#86efac] bg-[#f0fdf4]"
                      : "border-[#266341] bg-[#13221a]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs uppercase tracking-wider font-semibold ${
                        isLight ? "text-[#166534]" : "text-[#84d9a6]"
                      }`}
                    >
                      Form GF-19 · Custody Slip Confirmed
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs ${
                        isLight ? "text-[#166534]" : "text-[#84d9a6]"
                      }`}
                    >
                      <Check className="w-4 h-4" /> Booked
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-[var(--arch-text)]">
                    Box booked! Get your table ready.
                  </h3>
                  <div className="border-t border-b border-[var(--arch-border)] py-3 font-mono text-xs space-y-1.5 text-[var(--arch-text)]">
                    <div>FILE: {receipt.productTitle}</div>
                    <div>ORDER: {receipt.orderId}</div>
                    <div>PAYMENT: {receipt.paymentId}</div>
                    <div>TOTAL: {formatINR(receipt.total)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="text-xs text-[#dc2626] hover:underline underline-offset-4"
                  >
                    Sign out another case box
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleOrderSubmit}
                  className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-6 sm:p-7 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-[var(--arch-border)] pb-3">
                    <span className="text-[12px] font-semibold text-[var(--arch-text)]">
                      FORM GF-19 · RECIPIENT DETAILS
                    </span>
                    <span className="text-[10.5px] font-mono text-[#dc2626]">
                      RAZORPAY TEST MODE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[var(--arch-text-muted)] mb-1.5">
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Nair"
                        className="w-full rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] px-3.5 py-2.5 text-[13px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)] focus:outline-none focus:border-[#dc2626]/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[var(--arch-text-muted)] mb-1.5">
                        Email (Confirmations &amp; Clues)
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aarav@example.com"
                        className="w-full rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] px-3.5 py-2.5 text-[13px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)] focus:outline-none focus:border-[#dc2626]/60"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[var(--arch-text-muted)] mb-1.5">
                        Phone (India)
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] px-3.5 py-2.5 text-[13px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)] focus:outline-none focus:border-[#dc2626]/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[var(--arch-text-muted)] mb-1.5">
                        PIN Code
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="560001"
                        className="w-full rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] px-3.5 py-2.5 text-[13px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)] focus:outline-none focus:border-[#dc2626]/60"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[var(--arch-text-muted)] mb-1.5">
                      Delivery Address
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / House No., Street, City, State"
                      className="w-full rounded-lg bg-[var(--arch-surface-2)] border border-[var(--arch-border)] px-3.5 py-2.5 text-[13px] text-[var(--arch-text)] placeholder:text-[var(--arch-text-subtle)] focus:outline-none focus:border-[#dc2626]/60 resize-none"
                    />
                  </div>

                  <div className="rounded-lg border border-[var(--arch-border)] bg-[var(--arch-surface-2)] p-4 space-y-2 text-[13px]">
                    <div className="flex justify-between text-[var(--arch-text-muted)]">
                      <span>{selectedProduct.title}</span>
                      <span>{formatINR(selectedProduct.price)}</span>
                    </div>
                    <div className="flex justify-between text-[var(--arch-text-muted)]">
                      <span>Tracked India courier</span>
                      <span>
                        {selectedProduct.shipping === 0
                          ? "FREE"
                          : formatINR(selectedProduct.shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--arch-text)] font-bold pt-2 border-t border-[var(--arch-border)]">
                      <span>Total Payable</span>
                      <span>{formatINR(checkoutTotal)}</span>
                    </div>
                  </div>

                  {orderError && (
                    <p className="text-[12px] text-[#dc2626]">{orderError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={orderLoading}
                    className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#8e1b18] to-[#c42621] hover:from-[#a5201c] hover:to-[#dc2626] disabled:opacity-50 text-white text-[13px] font-semibold shadow-[0_8px_24px_rgba(185,28,28,0.28)] transition-all"
                  >
                    {orderLoading
                      ? "Preparing custody slip..."
                      : `Sign Out & Pay ${formatINR(checkoutTotal)} →`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: HOW TO PLAY & FAQ */}
      <section
        id="about"
        className="border-t border-[var(--arch-border)] bg-[var(--arch-bg)] py-16 sm:py-20 px-5 sm:px-10"
      >
        <div className="max-w-5xl mx-auto space-y-12">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#dc2626]">
              Field Briefing · How It Works
            </div>
            <h2 className="text-3xl font-bold text-[var(--arch-text)] tracking-tight mt-2 mb-6">
              Three steps. Zero screens.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {HOW_TO_PLAY_STEPS.map((s) => (
                <div
                  key={s.num}
                  className="rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] p-6 space-y-2.5 shadow-sm"
                >
                  <div className="font-mono text-xs font-semibold text-[#dc2626]">
                    STEP {s.num}
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--arch-text)]">
                    {s.title}
                  </h3>
                  <p className="text-[13px] text-[var(--arch-text-muted)] leading-relaxed">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-lg font-semibold text-[var(--arch-text)]">
              <HelpCircle className="w-5 h-5 text-[#dc2626]" />
              Frequently Asked Questions
            </div>
            <div className="divide-y divide-[var(--arch-border)] rounded-xl border border-[var(--arch-border)] bg-[var(--arch-surface)] shadow-sm">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="p-4 sm:p-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="w-full flex items-center justify-between text-left text-[13.5px] font-medium text-[var(--arch-text)]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--arch-text-muted)] transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {open && (
                      <p className="mt-2.5 text-[13px] text-[var(--arch-text-muted)] leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PROFESSIONAL FOOTER BAR */}
      <footer className="border-t border-[var(--arch-border)] bg-[var(--arch-surface)] py-6 px-5 sm:px-10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[var(--arch-text-muted)]">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[var(--arch-text)]">
              Grey Files v1.0.0
            </span>
            <span>•</span>
            <span>Made in India</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => scrollTo("browse")}
              className="hover:text-[var(--arch-text)] transition-colors"
            >
              Browse Archives
            </button>
            <button
              type="button"
              onClick={() => scrollTo("cases")}
              className="hover:text-[var(--arch-text)] transition-colors"
            >
              Shop Case Boxes
            </button>
            <button
              type="button"
              onClick={() => scrollTo("order")}
              className="hover:text-[var(--arch-text)] transition-colors"
            >
              Order Checkout
            </button>
            <Link
              href="/store"
              className="hover:text-[var(--arch-text)] transition-colors"
            >
              Classic 3D Desk
            </Link>
            <a
              href="mailto:support@greyfiles.in"
              className="hover:text-[var(--arch-text)] transition-colors"
            >
              support@greyfiles.in
            </a>
          </div>
        </div>
      </footer>

      {/* FLOATING "CHAT WITH US" PILL */}
      <div className="fixed bottom-4 right-4 z-40">
        {chatOpen && (
          <div className="mb-3 w-72 rounded-xl border border-[var(--arch-border-strong)] bg-[var(--arch-surface)] shadow-2xl p-4 space-y-3 text-[12.5px]">
            <div className="flex items-center justify-between border-b border-[var(--arch-border)] pb-2">
              <span className="font-semibold text-[var(--arch-text)]">
                Archive Desk Support
              </span>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[var(--arch-text-muted)] leading-relaxed">
              Need help choosing a case box, bulk gifting, or checking an India
              order?
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  scrollTo("matcher");
                }}
                className="w-full py-2 px-3 rounded-lg bg-[var(--arch-surface-2)] hover:bg-[var(--arch-surface-3)] border border-[var(--arch-border)] text-[var(--arch-text)] text-left"
              >
                Run 30-sec Case Matcher →
              </button>
              <a
                href="mailto:support@greyfiles.in"
                className="w-full py-2 px-3 rounded-lg bg-[#8e1b18] hover:bg-[#a5221e] text-white font-medium text-center"
              >
                Email support@greyfiles.in
              </a>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setChatOpen((o) => !o)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--arch-surface)] hover:bg-[var(--arch-surface-2)] border border-[var(--arch-border-strong)] px-4 py-2.5 text-[12.5px] font-medium text-[var(--arch-text)] shadow-2xl transition-colors"
        >
          <MessageSquare className="w-4 h-4 text-[#dc2626]" />
          <span>Chat with us</span>
        </button>
      </div>

      {/* SLIDE-OVER EVIDENCE BAG DRAWER */}
      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Evidence Bag"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="w-full max-w-md h-full bg-[var(--arch-surface)] border-l border-[var(--arch-border-strong)] p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--arch-border)] pb-4 mb-4">
                <div>
                  <div className="text-[10.5px] uppercase tracking-[0.18em] text-[#dc2626] font-semibold">
                    Evidence Bag · Custody List
                  </div>
                  <h2 className="text-xl font-bold text-[var(--arch-text)] mt-0.5">
                    Your Bag
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close bag"
                  className="p-1.5 text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cartItems.length === 0 ? (
                <div className="py-16 text-center text-[13px] text-[var(--arch-text-subtle)]">
                  Your evidence bag is empty.
                </div>
              ) : (
                <ul className="divide-y divide-[var(--arch-border)]">
                  {cartItems.map((item) => {
                    const p = getProduct(item.productId);
                    return (
                      <li key={item.productId} className="py-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[10.5px] text-[#dc2626] font-mono">
                              {p.code}
                            </div>
                            <div className="text-[15px] font-semibold text-[var(--arch-text)]">
                              {p.title}
                            </div>
                          </div>
                          <div className="text-[13px] font-semibold text-[var(--arch-text)]">
                            {formatINR(p.price * item.qty)}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="inline-flex items-center border border-[var(--arch-border)] rounded-md">
                            <button
                              type="button"
                              onClick={() =>
                                setCartItems((prev) =>
                                  prev
                                    .map((i) =>
                                      i.productId === item.productId
                                        ? { ...i, qty: i.qty - 1 }
                                        : i
                                    )
                                    .filter((i) => i.qty > 0)
                                )
                              }
                              className="p-1.5 text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs text-[var(--arch-text)]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setCartItems((prev) =>
                                  prev.map((i) =>
                                    i.productId === item.productId
                                      ? { ...i, qty: i.qty + 1 }
                                      : i
                                  )
                                )
                              }
                              className="p-1.5 text-[var(--arch-text-muted)] hover:text-[var(--arch-text)]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCartItems((prev) =>
                                prev.filter((i) => i.productId !== item.productId)
                              )
                            }
                            className="inline-flex items-center gap-1 text-[11.5px] text-[var(--arch-text-muted)] hover:text-[#dc2626]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="border-t border-[var(--arch-border)] pt-4 space-y-3">
                <div className="space-y-1.5 text-[13px]">
                  <div className="flex justify-between text-[var(--arch-text-muted)]">
                    <span>Subtotal</span>
                    <span>{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--arch-text-muted)]">
                    <span>Tracked India courier</span>
                    <span>{cartShipping === 0 ? "FREE" : formatINR(cartShipping)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--arch-text)] font-bold pt-2 border-t border-[var(--arch-border)]">
                    <span>Total</span>
                    <span>{formatINR(cartTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    openOrderFor(cartItems[0]?.productId ?? "case-002");
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#8e1b18] to-[#c42621] hover:from-[#a5201c] hover:to-[#dc2626] text-white text-[13px] font-semibold transition-all"
                >
                  Proceed to Order Checkout →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADDED TO BAG TOAST */}
      {bagToast && (
        <div className="fixed bottom-16 right-4 z-50 rounded-xl border border-[var(--arch-border-strong)] bg-[var(--arch-surface)] p-4 shadow-2xl max-w-xs space-y-2">
          <div className="text-[10.5px] uppercase tracking-wider text-[#dc2626] font-semibold">
            Added to Evidence Bag
          </div>
          <div className="text-sm font-medium text-[var(--arch-text)]">
            {bagToast}
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setBagToast(null);
                setCartOpen(true);
              }}
              className="flex-1 py-1.5 rounded-lg border border-[var(--arch-border)] text-xs text-[var(--arch-text)]"
            >
              View Bag
            </button>
            <button
              type="button"
              onClick={() => {
                setBagToast(null);
                openOrderFor(checkoutProductId);
              }}
              className="flex-1 py-1.5 rounded-lg bg-[#c42621] text-white text-xs font-semibold"
            >
              Order →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
