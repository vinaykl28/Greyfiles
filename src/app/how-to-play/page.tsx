import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/site/Layout";
import { HowItWorksSection } from "@/components/home/Sections";
import { EvidenceHotlineSection } from "@/components/home/EvidenceHotlineSection";
import { FaqList, generalFaqs } from "@/components/product/Faq";

export const metadata: Metadata = {
  title: "How to Play",
  description:
    "Open the case, examine the evidence, and uncover the truth. Everything you need to know before your first Greyfiles evening.",
};

export default function HowToPlayPage() {
  return (
    <>
      <section className="pb-16 pt-[calc(var(--header-h)+3.5rem)]">
        <Container>
          <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">The Experience</p>
              <h1 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">
                How it works.
              </h1>
              <p className="body-lg mt-5 max-w-xl text-[15px]">
                No boards to assemble, no app required, and no rules manual to memorise.
                Just physical evidence and an evening to spare.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/daily-file" className="btn btn-ghost">
                Try 60-sec Daily File
              </Link>
              <Link href="/cases" className="btn btn-primary">
                Browse Archive
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <HowItWorksSection />
      <EvidenceHotlineSection />

      <section aria-labelledby="htp-faq-title" className="border-t border-hairline bg-obsidian-2 py-24 sm:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
            <div className="lg:col-span-4">
              <p className="eyebrow">Questions</p>
              <h2 id="htp-faq-title" className="display mt-5 text-4xl sm:text-5xl">
                Before you unseal.
              </h2>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={generalFaqs()} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
