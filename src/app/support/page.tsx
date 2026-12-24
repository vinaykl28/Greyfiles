import React from "react";
import type { Metadata } from "next";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, STORE, formatINR } from "@/content/catalog";
import { Container } from "@/components/site/Layout";
import { FaqList, generalFaqs } from "@/components/product/Faq";

export const metadata: Metadata = {
  title: "Support, Shipping & FAQ",
  description: "Shipping across India, returns, hints, and how to reach Greyfiles.",
};

export default function SupportPage() {
  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3rem)]">
      <Container>
        <div className="max-w-3xl">
          <p className="eyebrow">Support</p>
          <h1 className="display mt-5 text-5xl sm:text-6xl">
            Questions, shipping and help.
          </h1>
          <p className="body-lg mt-6">
            Everything you need to know before opening a file, or after your box arrives.
          </p>
        </div>

        <div id="shipping" className="mt-20 grid gap-12 border-t border-hairline pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Shipping &amp; returns</p>
            <h2 className="headline mt-4 text-3xl sm:text-4xl">Delivered across India.</h2>
          </div>
          <div className="space-y-5 lg:col-span-7 lg:col-start-6">
            <p className="body-lg text-[15px]">
              All orders ship via tracked courier across India. Standard delivery is{" "}
              {formatINR(STANDARD_SHIPPING)}, and orders of {formatINR(FREE_SHIPPING_THRESHOLD)}{" "}
              or more (including the two-case collection) ship free.
            </p>
            <p className="body-lg text-[15px]">
              If a box arrives damaged or with a missing document, write to{" "}
              <a href={`mailto:${STORE.supportEmail}`} className="link-quiet text-ivory">
                {STORE.supportEmail}
              </a>{" "}
              with your order ID and a photograph, and we will replace or resolve it promptly.
              Because each case is a mystery whose contents cannot be un-read once unsealed,
              unopened boxes in original condition are eligible for return.
            </p>
          </div>
        </div>

        <div id="faq" className="mt-20 grid gap-12 border-t border-hairline pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Frequently asked</p>
            <h2 className="headline mt-4 text-3xl sm:text-4xl">Before you unseal.</h2>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={generalFaqs()} />
          </div>
        </div>

        <div id="contact" className="mt-20 grid gap-12 border-t border-hairline pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Contact</p>
            <h2 className="headline mt-4 text-3xl sm:text-4xl">Write to us directly.</h2>
          </div>
          <div className="space-y-4 lg:col-span-7 lg:col-start-6">
            <p className="body-lg text-[15px]">
              For order support, bulk gifting, or press enquiries:
            </p>
            <p>
              <a href={`mailto:${STORE.supportEmail}`} className="headline link-quiet text-3xl text-ivory">
                {STORE.supportEmail}
              </a>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
