import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/site/Layout";
import { MiniInvestigation } from "@/components/home/MiniInvestigation";

export const metadata: Metadata = {
  title: "The Daily File",
  description:
    "A 60-second interactive mystery challenge. Examine three exhibits and name who is responsible—no registration required.",
};

export default function DailyFilePage() {
  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3.5rem)]">
      <Container>
        <div className="mb-12 max-w-2xl">
          <p className="eyebrow">The Daily File</p>
          <h1 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">
            Try your instincts.
          </h1>
          <p className="body-lg mt-5 text-[15px]">
            A short, self-contained sixty-second investigation. It has nothing to do with
            the cases in our archive, so nothing is spoiled.
          </p>
        </div>

        <MiniInvestigation />
      </Container>
    </section>
  );
}
