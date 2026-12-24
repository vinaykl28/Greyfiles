"use client";

import React, { useState } from "react";
import Image from "next/image";
import { audioManager } from "@/lib/audio";
import { track } from "@/lib/track";
import { CASE_003, formatINR, getProduct, type ProductId } from "@/content/catalog";
import { SectionHead } from "./ui";

type PartySize = "solo" | "couple" | "group";
type GenreMood = "horror" | "thriller" | "noir" | "all";
type SessionLength = "sprint" | "deep";

interface CaseMatchmakerProps {
  onSelectForBag: (productId: ProductId) => void;
  onInspectCase: (sectionId: string) => void;
}

export function CaseMatchmaker({
  onSelectForBag,
  onInspectCase,
}: CaseMatchmakerProps) {
  const [party, setParty] = useState<PartySize>("couple");
  const [genre, setGenre] = useState<GenreMood>("horror");
  const [length, setLength] = useState<SessionLength>("deep");

  const isCase003Match = genre === "noir";

  const recommendedId: ProductId =
    genre === "all" || (party === "group" && genre !== "thriller" && genre !== "noir")
      ? "bundle-all"
      : genre === "thriller" || (length === "sprint" && genre !== "horror")
      ? "case-0714"
      : "case-002";

  const product = getProduct(recommendedId);

  const metaByProduct: Record<
    ProductId,
    { players: string; duration: string; difficulty: string; pitch: string }
  > = {
    "case-002": {
      players: "1–6 Players",
      duration: "2.5–3.5 Hours",
      difficulty: "4 / 5 · Deep",
      pitch:
        "13 oil lamps, 5 suspects, and a locked prayer room in Kallur. Best for a slow, tense night with friends or a sharp solo run.",
    },
    "case-0714": {
      players: "1–4 Players",
      duration: "1.5–2.5 Hours",
      difficulty: "3 / 5 · Sharp",
      pitch:
        "Hotel Harbour Room 412. A missing blue folder, a 07m 14s CCTV blackout, and UV-redacted accounts. Fast, cold, and addictive.",
    },
    "bundle-all": {
      players: "2–6+ Players",
      duration: "4–6 Hours Total",
      difficulty: "Full Archive",
      pitch:
        "Both open physical cases in one courier (free shipping). Ideal for a weekend house party or two separate date nights.",
    },
  };

  const inspectTarget = isCase003Match
    ? "case-003"
    : recommendedId === "case-0714"
    ? "blue-folder"
    : "thirteenth-thread";

  return (
    <section
      id="matcher"
      className="relative bg-ink-2 border-t border-line py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-5xl mx-auto">
        <SectionHead
          fileRef="CASE MATCHER · 30 SECONDS"
          page="INTAKE"
          title="Not sure which box to open?"
          lede="Tell us who's at the table, your vibe, and how late you're staying up. We'll match your exact file."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: 3-Step Selector */}
          <div className="lg:col-span-6 space-y-6">
            {/* 1. Who */}
            <div>
              <div className="label mb-2.5">1 · Who&apos;s playing tonight?</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "solo", label: "Just Me", sub: "1 player" },
                    { id: "couple", label: "Date Night", sub: "2 players" },
                    { id: "group", label: "Gang", sub: "3–6 players" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      setParty(opt.id);
                      track("matchmaker_pick", { party: opt.id, genre, length });
                    }}
                    className={`p-3 text-left border transition-colors ${
                      party === opt.id
                        ? "border-lamp bg-lamp/15 text-bone"
                        : "border-line bg-ink text-bone/75 hover:border-bone/40"
                    }`}
                  >
                    <div className="font-mono text-xs font-medium">{opt.label}</div>
                    <div className="font-mono text-[10px] text-muted mt-0.5">
                      {opt.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Vibe / Genre */}
            <div>
              <div className="label mb-2.5">2 · Pick your vibe</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    { id: "horror", label: "Creepy Horror & Ritual" },
                    { id: "thriller", label: "Thriller & Mind Games" },
                    { id: "noir", label: "Secrets, Affair & Noir" },
                    { id: "all", label: "Give Us Everything" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      setGenre(opt.id);
                      track("matchmaker_pick", { party, genre: opt.id, length });
                    }}
                    className={`px-3.5 py-3 text-left font-mono text-xs border transition-colors ${
                      genre === opt.id
                        ? "border-lamp bg-lamp/15 text-bone"
                        : "border-line bg-ink text-bone/75 hover:border-bone/40"
                    }`}
                  >
                    {genre === opt.id ? "● " : "○ "}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Length */}
            <div>
              <div className="label mb-2.5">3 · How long do you want?</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "sprint", label: "Sharp Night (1.5–2 hrs)" },
                    { id: "deep", label: "All-Nighter (3+ hrs)" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      setLength(opt.id);
                      track("matchmaker_pick", { party, genre, length: opt.id });
                    }}
                    className={`px-3.5 py-3 text-left font-mono text-xs border transition-colors ${
                      length === opt.id
                        ? "border-lamp bg-lamp/15 text-bone"
                        : "border-line bg-ink text-bone/75 hover:border-bone/40"
                    }`}
                  >
                    {length === opt.id ? "● " : "○ "}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Matched Paper Dossier Result */}
          <div className="lg:col-span-6">
            {isCase003Match ? (
              <div className="paper border border-pen/25 p-5 sm:p-7 space-y-5">
                <div className="overflow-hidden border border-pen/20">
                  <Image
                    src={CASE_003.image}
                    alt={CASE_003.title}
                    width={800}
                    height={600}
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="flex items-center justify-between border-b border-pen/15 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-ox uppercase">
                    Your Match · {CASE_003.code}
                  </span>
                  <span className="stamp text-ox text-[9px]">UPCOMING</span>
                </div>

                <div>
                  <h3 className="font-serif text-3xl sm:text-4xl text-pen">
                    {CASE_003.title}
                  </h3>
                  <p className="mt-2 text-[15px] text-pen/80 leading-relaxed">
                    {CASE_003.tagline} Set in New Delhi (Jan 2014). Launching
                    soon—join the waitlist for first dibs, or grab both open
                    boxes tonight.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("chime");
                      onInspectCase("case-003");
                    }}
                    className="flex-1 bg-ox hover:bg-pen text-paper font-mono text-xs font-medium tracking-[0.14em] uppercase px-5 py-3.5 transition-colors"
                  >
                    Inspect &amp; Join Waitlist →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      onSelectForBag("bundle-all");
                    }}
                    className="border border-pen/35 text-pen hover:border-pen font-mono text-xs px-4 py-3.5 transition-colors"
                  >
                    Grab Open Boxes ({formatINR(getProduct("bundle-all").price)})
                  </button>
                </div>
              </div>
            ) : (
              <div className="paper border border-pen/25 p-5 sm:p-7 space-y-5">
                <div className="overflow-hidden border border-pen/20">
                  <Image
                    src={product.image}
                    alt={product.title}
                    width={800}
                    height={600}
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="flex items-center justify-between border-b border-pen/15 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-ox uppercase">
                    Your Match · {product.code}
                  </span>
                  <span className="stamp text-ox text-[9px]">BEST FIT</span>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-3xl sm:text-4xl text-pen">
                    {product.title}
                  </h3>
                  <span className="font-mono text-xl font-medium text-pen shrink-0">
                    {formatINR(product.price)}
                  </span>
                </div>

                <p className="text-[15px] text-pen/80 leading-relaxed">
                  {metaByProduct[recommendedId].pitch}
                </p>

                <div className="grid grid-cols-3 gap-2 border-t border-b border-pen/15 py-3 font-mono text-[11px] text-pen/75">
                  <div>{metaByProduct[recommendedId].players}</div>
                  <div>{metaByProduct[recommendedId].duration}</div>
                  <div>{metaByProduct[recommendedId].difficulty}</div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("chime");
                      track("matchmaker_add_to_bag", { product: product.id });
                      onSelectForBag(product.id);
                    }}
                    className="flex-1 bg-ox hover:bg-pen text-paper font-mono text-xs font-medium tracking-[0.14em] uppercase px-5 py-3.5 transition-colors"
                  >
                    Grab This Box · {formatINR(product.price)} →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      onInspectCase(inspectTarget);
                    }}
                    className="border border-pen/35 text-pen hover:border-pen font-mono text-xs px-4 py-3.5 transition-colors"
                  >
                    Inspect Clues ↓
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Visual Case Showcase Strip */}
        <div className="mt-16 pt-10 border-t border-line">
          <div className="flex items-center justify-between mb-6">
            <span className="label">All Case Files · Tap to inspect or order</span>
            <span className="font-mono text-[11px] text-lamp">Free India shipping ₹1,999+</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                code: "CASE 002/2025",
                title: "The Thirteenth Thread",
                tag: "Creepy Horror · 1–6 Players",
                price: formatINR(getProduct("case-002").price),
                image: getProduct("case-002").image,
                onAction: () => onSelectForBag("case-002"),
                onInspect: () => onInspectCase("thirteenth-thread"),
                cta: "Grab Box",
              },
              {
                code: "CASE 07/14",
                title: "The Blue Folder",
                tag: "Thriller & Noir · 1–4 Players",
                price: formatINR(getProduct("case-0714").price),
                image: getProduct("case-0714").image,
                onAction: () => onSelectForBag("case-0714"),
                onInspect: () => onInspectCase("blue-folder"),
                cta: "Grab Box",
              },
              {
                code: CASE_003.code,
                title: CASE_003.title,
                tag: "Domestic Noir · New Delhi",
                price: "Upcoming",
                image: CASE_003.image,
                onAction: () => onInspectCase("case-003"),
                onInspect: () => onInspectCase("case-003"),
                cta: "Join Waitlist",
              },
            ].map((card) => (
              <div
                key={card.code}
                className="group border border-line bg-ink flex flex-col justify-between overflow-hidden hover:border-lamp/50 transition-colors"
              >
                <div>
                  <div className="overflow-hidden border-b border-line">
                    <Image
                      src={card.image}
                      alt={card.title}
                      width={800}
                      height={600}
                      className="w-full aspect-[4/3] object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-lamp">{card.code}</span>
                      <span className="text-bone">{card.price}</span>
                    </div>
                    <h3 className="font-serif text-2xl text-bone">{card.title}</h3>
                    <p className="font-mono text-[11px] text-muted">{card.tag}</p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("chime");
                      card.onAction();
                    }}
                    className="flex-1 bg-bone text-ink hover:bg-lamp font-mono text-[11px] font-medium uppercase tracking-wider py-2.5 transition-colors"
                  >
                    {card.cta} →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      card.onInspect();
                    }}
                    className="border border-line text-muted hover:text-bone hover:border-bone/40 font-mono text-[11px] px-3 py-2.5 transition-colors"
                  >
                    Clues
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
