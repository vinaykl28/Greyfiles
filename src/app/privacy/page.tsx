import React from "react";
import type { Metadata } from "next";
import { STORE } from "@/content/catalog";
import { Container } from "@/components/site/Layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Greyfiles handles your personal and order information.",
};

export default function PrivacyPage() {
  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3rem)]">
      <Container>
        <div className="max-w-2xl space-y-8">
          <div>
            <p className="eyebrow">Legal</p>
            <h1 className="display mt-5 text-5xl sm:text-6xl">Privacy policy.</h1>
          </div>

          <p className="body-lg text-[15px]">
            Greyfiles collects only the information needed to pack and deliver your order
            (your name, email address, phone number, and delivery address) or to notify you
            when you join a release list.
          </p>
          <p className="body-lg text-[15px]">
            Payments are processed by Razorpay. Card and UPI credentials are entered
            directly with Razorpay and are never stored on Greyfiles servers.
          </p>
          <p className="body-lg text-[15px]">
            Your shopping bag is stored locally in your browser so your selection remains
            available while you browse. To request deletion or correction of any order
            details, write to{" "}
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
