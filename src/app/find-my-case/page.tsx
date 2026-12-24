import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/site/Layout";
import { FindMyCaseFlow } from "@/components/find/FindMyCaseFlow";

export const metadata: Metadata = {
  title: "Find My Case",
  description:
    "Answer five short questions to discover your investigative style and the Greyfiles case suited to your evening.",
};

export default function FindMyCasePage() {
  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3.5rem)]">
      <Container>
        <div className="mb-12 max-w-2xl">
          <p className="eyebrow">Personalized Case Discovery</p>
          <h1 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">
            Find your case.
          </h1>
          <p className="body-lg mt-5 text-[15px]">
            Five questions on company, atmosphere, time, and instinct. We will pair you
            with an open Greyfiles investigation suited to your table.
          </p>
        </div>

        <FindMyCaseFlow />
      </Container>
    </section>
  );
}
