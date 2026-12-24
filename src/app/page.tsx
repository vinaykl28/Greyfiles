import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/content/catalog";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedInvestigationSection } from "@/components/home/FeaturedInvestigationSection";
import { InteractiveLabSection } from "@/components/home/InteractiveLabSection";
import { UnboxSection } from "@/components/home/UnboxSection";
import { ClassifiedArchiveSection } from "@/components/home/ClassifiedArchiveSection";
import { TonightsInvestigationSection } from "@/components/home/TonightsInvestigationSection";
import { MiniInvestigationSection, TrustSection } from "@/components/home/Sections";
import { Container, SectionIntro } from "@/components/site/Layout";
import { CaseCard } from "@/components/site/CaseCard";

export default function Home() {
  return (
    <>
      <HeroSection />

      {/* Concise Archive Preview — minimal cards (image + title; hover/tap for hook) */}
      <section aria-labelledby="home-archive-title" className="py-24 sm:py-32">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionIntro
              eyebrow="The Archive"
              title={<span id="home-archive-title">Your next obsession.</span>}
              lede="Physical detective cases crafted in India. Hover or preview any file, or enter the full archive."
            />
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/cases" className="btn btn-ghost">
                View all cases
              </Link>
              <Link href="/upcoming" className="btn btn-ghost">
                Upcoming premieres
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((product) => (
              <CaseCard key={product.id} product={product} from="home" />
            ))}
          </div>
        </Container>
      </section>

      {/* Interactive Evidence Desk: UV Blacklight, CCTV Scrubber, 13 Brass Lamps */}
      <InteractiveLabSection />

      {/* Interactive Box Hotspots */}
      <UnboxSection />

      {/* Key-Unlocked Classified Archive */}
      <ClassifiedArchiveSection />

      {/* Featured Investigation */}
      <FeaturedInvestigationSection />

      {/* Occasion-Based Interactive Discovery */}
      <TonightsInvestigationSection />

      {/* 60-Second Daily File */}
      <MiniInvestigationSection />

      {/* Find My Case Invitation */}
      <section aria-label="Find My Case" className="border-t border-hairline py-24 sm:py-28">
        <Container>
          <div className="flex flex-col items-start justify-between gap-8 border border-hairline bg-obsidian-2 p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="eyebrow">Personalized Case Discovery</p>
              <h2 className="display mt-4 text-4xl sm:text-5xl">Not sure where to begin?</h2>
              <p className="body-lg mt-4 text-[15px]">
                Answer five short questions on company, atmosphere, and instinct. We will
                match your table with the right investigation.
              </p>
            </div>
            <Link href="/find-my-case" className="btn btn-buy shrink-0">
              Take Find My Case
            </Link>
          </div>
        </Container>
      </section>

      <TrustSection />
    </>
  );
}
