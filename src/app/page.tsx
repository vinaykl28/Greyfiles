import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/content/catalog";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedInvestigationSection } from "@/components/home/FeaturedInvestigationSection";
import { TrustSection } from "@/components/home/Sections";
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

      <FeaturedInvestigationSection />

      {/* Dedicated Experience Gateways */}
      <section aria-label="Interactive experiences" className="border-t border-hairline py-24 sm:py-28">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="flex flex-col justify-between border border-hairline bg-obsidian-2 p-8 sm:p-12">
              <div>
                <p className="eyebrow">Personalized Discovery</p>
                <h2 className="display mt-5 text-4xl sm:text-5xl">Find My Case</h2>
                <p className="body-lg mt-4 max-w-md text-[15px]">
                  Answer five short questions on company, atmosphere, and instinct. We will
                  match your table with the right investigation.
                </p>
              </div>
              <div className="mt-8">
                <Link href="/find-my-case" className="btn btn-buy">
                  Start assessment
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-hairline bg-obsidian-2 p-8 sm:p-12">
              <div>
                <p className="eyebrow">60-Second Challenge</p>
                <h2 className="display mt-5 text-4xl sm:text-5xl">The Daily File</h2>
                <p className="body-lg mt-4 max-w-md text-[15px]">
                  Examine three exhibits from a locked depot gate and test your instincts
                  before opening a full case. No sign-up required.
                </p>
              </div>
              <div className="mt-8">
                <Link href="/daily-file" className="btn btn-ghost">
                  Open File 000
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <TrustSection />
    </>
  );
}
