"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PRODUCTS } from "@/content/catalog";
import { Container, SectionIntro } from "@/components/site/Layout";
import { ViewImage } from "@/components/site/ViewImage";
import { track } from "@/lib/track";

interface Hotspot {
  id: string;
  num: string;
  x: number;
  y: number;
  title: string;
  detail: string;
}

const HOTSPOTS: Record<"case-002" | "case-0714", Hotspot[]> = {
  "case-002": [
    {
      id: "dossiers",
      num: "01",
      x: 22,
      y: 72,
      title: "Suspect dossiers & statements",
      detail: "Five separate dossiers detailing who held a key to the prayer room, where they claim to have been, and what they noticed.",
    },
    {
      id: "tray-seals",
      num: "02",
      x: 42,
      y: 42,
      title: "Sealed evidence envelopes",
      detail: "Wax-sealed packets kept closed until your investigation reaches the point they belong to. Nothing is spoiled out of order.",
    },
    {
      id: "ledger",
      num: "03",
      x: 77,
      y: 62,
      title: "Forensic & ledger documents",
      detail: "Printed household accounts, floor plans, and notes from the courtyard in Kallur—designed to be spread across a table.",
    },
    {
      id: "lamp",
      num: "04",
      x: 61,
      y: 82,
      title: "The thirteenth lamp",
      detail: "Thirteen brass oil lamps stood in the locked room. Every detail in the box helps you trace why the last one mattered.",
    },
  ],
  "case-0714": [
    {
      id: "blue-folder",
      num: "01",
      x: 19,
      y: 25,
      title: "Case folder & transcripts",
      detail: "Witness statements and hotel logs from the night Mira Saran vanished from Room 412.",
    },
    {
      id: "keycard",
      num: "02",
      x: 41,
      y: 19,
      title: "Room 412 keycard",
      detail: "A physical keycard artifact tied to the corridor access log and the night manager's round.",
    },
    {
      id: "audit",
      num: "03",
      x: 76,
      y: 26,
      title: "Redacted audit documents",
      detail: "Coastal project billing sheets with redacted lines and marginalia waiting to be cross-checked.",
    },
    {
      id: "cctv",
      num: "04",
      x: 80,
      y: 72,
      title: "Corridor CCTV stills",
      detail: "Timestamped frames from Camera 04, flanking a 7-minute, 14-second gap in the recording.",
    },
  ],
};

const BOX_CASES = PRODUCTS.filter(
  (p): p is (typeof PRODUCTS)[number] & { id: "case-002" | "case-0714" } =>
    p.id === "case-002" || p.id === "case-0714"
);

export function UnboxSection() {
  const [caseId, setCaseId] = useState<"case-002" | "case-0714">("case-002");
  const spots = HOTSPOTS[caseId];
  const [activeId, setActiveId] = useState<string>(spots[0].id);

  const product = BOX_CASES.find((p) => p.id === caseId) ?? BOX_CASES[0];
  const activeSpot = spots.find((s) => s.id === activeId) ?? spots[0];

  const switchCase = (id: "case-002" | "case-0714") => {
    setCaseId(id);
    setActiveId(HOTSPOTS[id][0].id);
    track("unbox_switch", { caseId: id });
  };

  return (
    <section id="inside" aria-labelledby="unbox-title" className="py-28 sm:py-36">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionIntro
            eyebrow="Unbox the unknown"
            title={<span id="unbox-title">The evidence is in your hands.</span>}
            lede="Select any marker on the case box to inspect what arrives inside—every document is printed, tactile, and spoiler-free."
          />

          <div role="tablist" aria-label="Choose a case box to inspect" className="flex shrink-0 gap-6 border-b border-hairline">
            {BOX_CASES.map((c) => {
              const selected = c.id === caseId;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => switchCase(c.id)}
                  className={`-mb-px border-b pb-3 text-[13px] tracking-[0.04em] transition-colors ${
                    selected ? "border-ivory text-ivory" : "border-transparent text-silver hover:text-ivory"
                  }`}
                >
                  {c.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-16 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Interactive photo with hotspots */}
          <div className="lg:col-span-8">
            <div className="img-frame relative aspect-[4/3] border border-hairline">
              <ViewImage
                view={product.gallery[0]}
                sizes="(min-width: 1024px) 62vw, 100vw"
              />
              <div className="pointer-events-none absolute inset-0 bg-obsidian/15" />

              {spots.map((spot) => {
                const isActive = spot.id === activeSpot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-label={`Inspect ${spot.title}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveId(spot.id);
                      track("unbox_hotspot", { caseId, hotspot: spot.id });
                    }}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border text-[11px] font-medium tabular-nums transition-all duration-300 ${
                      isActive
                        ? "scale-110 border-ivory bg-burgundy text-ivory shadow-[0_0_0_4px_rgba(20,20,20,0.65)]"
                        : "border-ivory/70 bg-obsidian/85 text-ivory/90 hover:scale-105 hover:border-ivory"
                    }`}
                  >
                    {spot.num}
                  </button>
                );
              })}
            </div>
            <p className="meta mt-4">
              {product.code} · Real physical box photograph. Click any numbered marker to inspect.
            </p>
          </div>

          {/* Component inspector panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="border border-hairline bg-obsidian-2 p-7 sm:p-8" aria-live="polite">
              <p className="eyebrow text-accent-text">Component {activeSpot.num}</p>
              <h3 className="headline mt-3 text-3xl text-ivory">{activeSpot.title}</h3>
              <p className="body-lg mt-4 text-[15px]">{activeSpot.detail}</p>
            </div>

            <ol className="divide-y divide-hairline border-y border-hairline">
              {spots.map((spot) => {
                const isActive = spot.id === activeSpot.id;
                return (
                  <li key={spot.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(spot.id)}
                      className={`flex w-full items-baseline gap-4 py-3.5 text-left transition-colors ${
                        isActive ? "text-ivory" : "text-silver hover:text-ivory"
                      }`}
                    >
                      <span className="text-[11px] tabular-nums">{spot.num}</span>
                      <span className="text-sm">{spot.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <Link href={`/cases/${product.slug}`} className="btn btn-ghost w-full">
              Explore {product.title}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
