import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS } from "@/content/catalog";
import { Container } from "@/components/site/Layout";
import { CaseCard } from "@/components/site/CaseCard";
import { UnboxSection } from "@/components/home/UnboxSection";
import { ClassifiedArchiveSection } from "@/components/home/ClassifiedArchiveSection";

export const metadata: Metadata = {
  title: "The Archive",
  description:
    "Browse open Greyfiles physical detective cases. Hover or select any file to read a spoiler-free introduction.",
};

export default function CasesArchivePage() {
  return (
    <>
      <section className="pb-24 pt-[calc(var(--header-h)+3.5rem)] sm:pb-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">The Archive</p>
              <h1 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">
                Open case files.
              </h1>
              <p className="body-lg mt-5 max-w-xl text-[15px]">
                Every case is a self-contained physical investigation. Hover or tap preview on
                any file for a spoiler-free glimpse, or open the dossier for full details.
              </p>
            </div>
            <Link href="/find-my-case" className="btn btn-ghost shrink-0 self-start lg:self-end">
              Not sure? Find My Case
            </Link>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((product) => (
              <CaseCard key={product.id} product={product} from="archive" />
            ))}
          </div>
        </Container>
      </section>

      <ClassifiedArchiveSection />
      <UnboxSection />
    </>
  );
}
