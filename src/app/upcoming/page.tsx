import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/site/Layout";
import { UpcomingCard } from "@/components/upcoming/UpcomingCard";

export const metadata: Metadata = {
  title: "Upcoming Cases",
  description:
    "Upcoming Greyfiles investigations in preparation. Join the Secret Dispatch to hear first when a new case unseals.",
};

export default function UpcomingCasesPage() {
  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3.5rem)]">
      <Container>
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-hairline pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Upcoming Premieres</p>
            <h1 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">
              In preparation.
            </h1>
            <p className="body-lg mt-5 max-w-xl text-[15px]">
              Our next physical investigation is currently being printed and sealed.
              Unpublished case details remain confidential until release.
            </p>
          </div>
          <Link href="/cases" className="btn btn-ghost shrink-0 self-start lg:self-end">
            Explore Open Cases
          </Link>
        </div>

        <UpcomingCard />
      </Container>
    </section>
  );
}
