"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { audioManager } from "@/lib/audio";
import { SectionHead } from "./ui";

const STEPS = [
  {
    num: "01",
    title: "Unseal the box",
    body: "Every GREYFILES box arrives with physical dossiers, floor plans, witness statements, and wax-sealed envelopes. No boards to assemble—just open the file.",
  },
  {
    num: "02",
    title: "Spread the evidence",
    body: "Lay everything out on your dining table, coffee table, or bed. Cross-check timestamps, receipts, call logs, and maps like a real investigation.",
  },
  {
    num: "03",
    title: "Break the alibi",
    body: "Spot who lied, how they pulled it off, and why. When your gang agrees on the killer, open the final sealed envelope to see if you nailed it.",
  },
];

const FAQS = [
  {
    q: "How many people can play one box?",
    a: "1 to 6 players. It works great as a solo late-night puzzle, a couple's date night, or a loud group hangout with friends.",
  },
  {
    q: "Do we need an app, Wi-Fi, or extra screens?",
    a: "No app required. Everything you need to solve the case is printed inside the physical box. (Optional online hint portals are available if you ever get stuck.)",
  },
  {
    q: "What if we get completely stuck on a clue?",
    a: "Every box includes a QR/link to tiered nudges—starting with a gentle push without spoiling the ending, all the way to the full breakdown.",
  },
  {
    q: "Can we pass the box to friends after solving it?",
    a: "Yes! As long as you don't write directly on the printed sheets with permanent pen, you can pack the dossiers back and hand the case to another group.",
  },
  {
    q: "How does shipping & payment work in India?",
    a: "We ship via tracked courier across India. Checkout runs on Razorpay (UPI, cards, netbanking). Orders above ₹1,999 ship free.",
  },
  {
    q: "Need help with an order or bulk/corporate gifting?",
    a: "Write to us anytime at support@greyfiles.in with your order ID or city and we'll sort it out.",
  },
];

export function AboutAndHelpSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* HOW TO PLAY */}
      <section
        id="how-to-play"
        className="relative bg-ink-2 border-t border-line py-20 sm:py-28 px-5 sm:px-10"
      >
        <div className="max-w-5xl mx-auto">
          <SectionHead
            fileRef="BRIEFING · HOW IT WORKS"
            page="GUIDE"
            title="Three steps. Zero screens."
            lede="Designed for dining tables, chai breaks, and midnight debates—no rules manual to memorise."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="paper border border-pen/20 p-6 space-y-3"
              >
                <div className="font-mono text-xs text-ox tracking-widest">
                  STEP {step.num}
                </div>
                <h3 className="font-serif text-2xl text-pen">{step.title}</h3>
                <p className="text-[15px] text-pen/80 leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT US */}
      <section
        id="about"
        className="relative bg-ink border-t border-line py-20 sm:py-28 px-5 sm:px-10"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <div className="label mb-3">ABOUT GREYFILES</div>
            <h2 className="font-serif font-light text-4xl sm:text-5xl text-bone leading-[1.05] tracking-[-0.02em]">
              Why we put murder on paper.
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-5 text-base sm:text-lg text-bone/75 leading-relaxed">
            <p>
              Most weekends in India end the same way: scrolling through three
              streaming apps for forty minutes and settling on something nobody
              actually watches.
            </p>
            <p>
              GREYFILES was built to replace that night with something tactile.
              Real paper dossiers, Indian settings you recognise—from Kallur
              courtyards to New Delhi hotels—and mysteries layered tightly enough
              that every person at the table catches a different detail.
            </p>
            <p className="font-mono text-xs text-lamp pt-2">
              CRAFTED IN INDIA · ORIGINAL FICTIONAL CASES · ZERO SPOILERS ONLINE
            </p>
          </div>
        </div>
      </section>

      {/* HELP & FAQ */}
      <section
        id="faq"
        className="relative bg-ink-2 border-t border-line py-20 sm:py-28 px-5 sm:px-10"
      >
        <div className="max-w-5xl mx-auto">
          <SectionHead
            fileRef="HELP DESK · FAQ"
            page="SUPPORT"
            title="Questions before you unseal."
            lede="Everything you need to know about players, hints, and India delivery."
          />

          <div className="divide-y divide-line border-t border-b border-line">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      audioManager.playTactile("click");
                      setOpenFaq(isOpen ? null : idx);
                    }}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left hover:text-lamp transition-colors"
                  >
                    <span className="font-serif text-xl sm:text-2xl text-bone">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-lamp" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm sm:text-base text-bone/75 leading-relaxed max-w-2xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
