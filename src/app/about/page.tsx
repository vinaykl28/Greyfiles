import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/site/Layout";
import { TrustSection } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "About Greyfiles",
  description:
    "How Greyfiles began—and why we craft physical detective case files with real documents, sealed evidence, and Indian settings.",
};

const ORIGIN_BEATS = [
  {
    num: "01",
    label: "The Habit",
    title: "Watching a mystery is not the same as solving one.",
    body: "Most evenings end the same way: forty minutes of scrolling through streaming apps and settling on something nobody actually watches. We loved thrillers, interrogation scenes, and locked-room puzzles—but passive watching never lets you hold the receipt, check the timestamp, or catch the lie yourself.",
  },
  {
    num: "02",
    label: "The First Table",
    title: "We printed a case for one table—and nobody touched their phone.",
    body: "So we put a fictional crime on paper: witness statements, floor plans, redacted memos, and wax-sealed envelopes. Within twenty minutes, the room was arguing over timelines, defending suspects, and spotting contradictions we thought were buried too deep.",
  },
  {
    num: "03",
    label: "Greyfiles",
    title: "An investigative house built in India.",
    body: "That night became Greyfiles. Every case we write is rooted in places you recognise—from a quiet courtyard in Kallur, Karnataka to a seaside hotel corridor at two in the morning—crafted so every person around the table catches a different detail.",
  },
];

const PILLARS = [
  {
    title: "Tactile paper & seals",
    body: "Real printed dossiers, blueprints, keycards, CCTV stills, and wax-sealed envelopes. No app to download, no screen to pass around.",
  },
  {
    title: "Rooted in India",
    body: "Original fictional crimes set in Indian towns, hotels, and households, written in crisp, natural English.",
  },
  {
    title: "Built for any table",
    body: "Designed for 1 to 6 players—equally sharp for a quiet solo night, a date night, or a weekend gathering.",
  },
  {
    title: "Replayable & shareable",
    body: "Keep your notes on separate paper and you can pack every document back into the box to pass the case on to friends.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Editorial Hero */}
      <section className="pb-20 pt-[calc(var(--header-h)+3.5rem)] sm:pb-28">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6 space-y-6">
              <p className="eyebrow text-accent-text">About Greyfiles</p>
              <h1 className="display text-5xl sm:text-6xl lg:text-7xl">
                Why we put crime on <em className="font-light italic">paper.</em>
              </h1>
              <p className="body-lg max-w-xl">
                Greyfiles is not a conventional board game company. We build physical
                detective experiences—cases you unseal, spread across a table, and solve
                together.
              </p>
              <p className="meta">The truth is never obvious.</p>
            </div>

            <div className="lg:col-span-6">
              <div className="img-frame relative aspect-[4/3] border border-hairline">
                <Image
                  src="/images/case-002-box.jpg"
                  alt="An opened Greyfiles case box with sealed burgundy envelopes and printed dossiers"
                  fill
                  preload
                  loading="eager"
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Origin Story */}
      <section aria-labelledby="origin-title" className="border-t border-hairline bg-obsidian-2 py-24 sm:py-32">
        <Container>
          <div className="max-w-2xl mb-16">
            <p className="eyebrow">Our Origin</p>
            <h2 id="origin-title" className="display mt-5 text-4xl sm:text-5xl lg:text-6xl">
              How the first file opened.
            </h2>
          </div>

          <div className="grid gap-px bg-hairline lg:grid-cols-3">
            {ORIGIN_BEATS.map((beat) => (
              <article key={beat.num} className="bg-obsidian-2 p-8 sm:p-10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="eyebrow text-accent-text">{beat.label}</span>
                  <span className="meta tabular-nums">{beat.num}</span>
                </div>
                <h3 className="headline text-2xl sm:text-3xl">{beat.title}</h3>
                <p className="body-lg text-[15px]">{beat.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* What Goes Inside Every Case */}
      <section aria-labelledby="craft-title" className="border-t border-hairline py-24 sm:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-6">
              <p className="eyebrow">Our Craft</p>
              <h2 id="craft-title" className="display text-4xl sm:text-5xl">
                Designed to be held, debated, and passed on.
              </h2>
              <p className="body-lg text-[15px]">
                Every Greyfiles case is self-contained. If you take notes separately instead
                of marking the sheets, you can pack the box back up and hand the mystery
                to friends when you are done.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/cases" className="btn btn-buy">
                  Explore The Archive
                </Link>
                <Link href="/find-my-case" className="btn btn-ghost">
                  Find My Case
                </Link>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {PILLARS.map((p) => (
                <div key={p.title} className="border border-hairline bg-obsidian-2 p-6 sm:p-7 space-y-3">
                  <h3 className="headline text-2xl">{p.title}</h3>
                  <p className="text-sm leading-relaxed text-silver">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <TrustSection />
    </>
  );
}
