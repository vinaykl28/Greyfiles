import React from "react";
import type { Metadata } from "next";
import { STORE } from "@/content/catalog";
import { Container } from "@/components/site/Layout";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of purchase and use for Greyfiles physical case files.",
};

export default function TermsPage() {
  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3rem)]">
      <Container>
        <div className="max-w-2xl space-y-8">
          <div>
            <p className="eyebrow">Legal</p>
            <h1 className="display mt-5 text-5xl sm:text-6xl">Terms &amp; conditions.</h1>
          </div>

          <p className="body-lg text-[15px]">
            All Greyfiles cases, characters, locations, and documents are works of
            fiction. Any resemblance to real persons or events is coincidental.
          </p>
          <p className="body-lg text-[15px]">
            Prices shown on the site are in Indian Rupees (INR) and include applicable
            taxes. Order totals are verified server-side at checkout.
          </p>
          <p className="body-lg text-[15px]">
            Physical case files and printed documents are intended for personal use and
            may not be reproduced, scanned for redistribution, or resold commercially.
            For questions, contact{" "}
            <a href={`mailto:${STORE.supportEmail}`} className="link-quiet text-ivory">
              {STORE.supportEmail}
            </a>
            .
          </p>
        </div>
      </Container>
    </section>
  );
}
