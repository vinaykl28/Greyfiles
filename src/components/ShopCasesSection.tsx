"use client";

import React from "react";
import Image from "next/image";
import { CASE_003, PRODUCTS, formatINR, type ProductId } from "@/content/catalog";
import { audioManager } from "@/lib/audio";

interface ShopCasesSectionProps {
  onAddToBag: (productId: ProductId) => void;
  onInspectCase: (sectionId: string) => void;
}

const META_BY_ID: Record<ProductId, { badge: string; players: string; section: string }> = {
  "case-002": {
    badge: "Creepy Horror · 1–6 Players",
    players: "2.5–3.5 hrs",
    section: "thirteenth-thread",
  },
  "case-0714": {
    badge: "Thriller & Noir · 1–4 Players",
    players: "1.5–2.5 hrs",
    section: "blue-folder",
  },
  "bundle-all": {
    badge: "Save ₹299 + Free Shipping",
    players: "2 Boxes · 4–6 hrs",
    section: "matcher",
  },
};

export function ShopCasesSection({
  onAddToBag,
  onInspectCase,
}: ShopCasesSectionProps) {
  return (
    <section
      id="shop"
      className="relative bg-ink border-t border-line py-16 sm:py-24 px-5 sm:px-10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono text-[11px] tracking-[0.2em] text-lamp uppercase mb-2">
              Shop Physical Case Files
            </div>
            <h2 className="font-serif font-light text-3xl sm:text-5xl text-bone tracking-[-0.02em]">
              Pick a case for your table.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onInspectCase("matcher")}
            className="font-mono text-xs text-lamp hover:text-bone underline underline-offset-4 text-left sm:text-right"
          >
            Not sure? Take the 30-sec Case Matcher →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.map((product) => {
            const meta = META_BY_ID[product.id];
            const isBundle = product.id === "bundle-all";
            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between border transition-colors bg-ink-2 ${
                  isBundle
                    ? "border-lamp/60 hover:border-lamp"
                    : "border-line hover:border-bone/40"
                }`}
              >
                <div>
                  <div className="relative overflow-hidden border-b border-line">
                    <Image
                      src={product.image}
                      alt={product.title}
                      width={800}
                      height={600}
                      className="w-full aspect-[4/3] object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-ink/90 border border-line px-2 py-0.5 font-mono text-[10px] text-lamp">
                      {meta.badge}
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                      <span>{product.code}</span>
                      <span>{meta.players}</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-2xl text-bone leading-tight">
                        {product.title}
                      </h3>
                    </div>

                    <p className="text-sm text-bone/70 leading-snug">
                      {product.hook}
                    </p>

                    <div className="pt-1 flex items-baseline gap-2 font-mono">
                      <span className="text-lg font-medium text-bone">
                        {formatINR(product.price)}
                      </span>
                      <span className="text-[11px] text-muted">
                        {product.shipping === 0
                          ? "· Free shipping"
                          : `+ ${formatINR(product.shipping)} shipping`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("chime");
                      onAddToBag(product.id);
                    }}
                    className={`w-full font-mono text-xs font-medium tracking-[0.12em] uppercase py-3 transition-colors ${
                      isBundle
                        ? "bg-lamp text-ink hover:bg-bone"
                        : "bg-bone text-ink hover:bg-lamp"
                    }`}
                  >
                    Add to Bag · {formatINR(product.price)} →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      onInspectCase(meta.section);
                    }}
                    className="w-full border border-line text-muted hover:text-bone hover:border-bone/40 font-mono text-[11px] py-2 transition-colors"
                  >
                    Preview Clues
                  </button>
                </div>
              </div>
            );
          })}

          {/* Case 003 Upcoming Card */}
          <div className="flex flex-col justify-between border border-line bg-ink-2 hover:border-ox/60 transition-colors">
            <div>
              <div className="relative overflow-hidden border-b border-line">
                <Image
                  src={CASE_003.image}
                  alt={CASE_003.title}
                  width={800}
                  height={600}
                  className="w-full aspect-[4/3] object-cover hover:scale-[1.03] transition-transform duration-500"
                />
                <span className="absolute top-2.5 left-2.5 bg-ox text-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                  Upcoming · Case 003
                </span>
              </div>

              <div className="p-5 space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                  <span>{CASE_003.code}</span>
                  <span>New Delhi</span>
                </div>
                <h3 className="font-serif text-2xl text-bone leading-tight">
                  {CASE_003.title}
                </h3>
                <p className="text-sm text-bone/70 leading-snug">
                  {CASE_003.tagline}
                </p>
                <div className="pt-1 font-mono text-sm text-lamp">
                  Pre-release · Waitlist open
                </div>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2">
              <button
                type="button"
                onClick={() => {
                  audioManager.playTactile("click");
                  onInspectCase("case-003");
                }}
                className="w-full border border-ox/70 text-bone hover:bg-ox font-mono text-xs tracking-[0.12em] uppercase py-3 transition-colors"
              >
                Inspect &amp; Join Waitlist →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
