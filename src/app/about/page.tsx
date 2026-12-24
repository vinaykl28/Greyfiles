import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/site/Layout";
import { AboutSection, TrustSection } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "About Greyfiles",
  description:
    "Why we put crime on paper. Original physical detective mysteries written and made in India.",
};

export default function AboutPage() {
  return (
    <>
      <section className="pt-[calc(var(--header-h)+2rem)]">
        <Container>
          <div className="border-b border-hairline pb-8">
            <p className="eyebrow">Our Story</p>
          </div>
        </Container>
      </section>
      <AboutSection />
      <TrustSection />
    </>
  );
}
