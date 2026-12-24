import React from "react";
import { STORE, STANDARD_SHIPPING, FREE_SHIPPING_THRESHOLD, formatINR } from "@/content/catalog";

export interface FaqItem {
  q: string;
  a: string;
}

export function generalFaqs(players?: string): FaqItem[] {
  return [
    {
      q: "How many people can play?",
      a: players
        ? `${players}. It works as a solo evening, a date night or a gathering of friends.`
        : "Our cases are designed for one to six players, depending on the case.",
    },
    {
      q: "Do we need an app, Wi-Fi or a screen?",
      a: "No. Everything you need to solve the case is printed inside the box.",
    },
    {
      q: "What if we get stuck?",
      a: "Each box includes a link to tiered hints, starting with a gentle nudge and going all the way to the full explanation, so you choose how much help you want.",
    },
    {
      q: "Can we pass the case on after solving it?",
      a: "Yes. As long as nobody writes on the printed documents in permanent pen, you can pack everything back and hand the case to another group.",
    },
    {
      q: "How do delivery and payment work?",
      a: `We ship across India by tracked courier. Delivery is ${formatINR(STANDARD_SHIPPING)}, free on orders of ${formatINR(FREE_SHIPPING_THRESHOLD)} or more and on the collection. Payment is by ${STORE.paymentMethods}.`,
    },
    {
      q: "Can you help with an order, a return or a corporate gift?",
      a: `Of course. Write to ${STORE.supportEmail} with your order ID or your requirements and we will reply personally.`,
    },
  ];
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-hairline border-y border-hairline">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex items-center justify-between gap-6 py-6 text-left">
            <span className="headline text-2xl text-ivory/90 group-hover:text-ivory">{f.q}</span>
            <span className="disclosure-icon text-2xl font-light text-silver" aria-hidden="true">
              +
            </span>
          </summary>
          <p className="body-lg max-w-2xl pb-6 text-[15px]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
