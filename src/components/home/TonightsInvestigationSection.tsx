"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatINR, getProduct, type ProductId } from "@/content/catalog";
import { Container, SectionIntro } from "@/components/site/Layout";
import { ViewImage } from "@/components/site/ViewImage";
import { AddToBagButton } from "@/components/site/AddToBagButton";
import { track } from "@/lib/track";

interface Occasion {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  productId: ProductId;
  rationale: string;
}

const OCCASIONS: Occasion[] = [
  {
    id: "date-night",
    eyebrow: "Date nights",
    title: "The Perfect Alibi",
    description:
      "Two glasses, one hotel room mystery, and a conversation that outlasts dinner. Built for two people trading theories across a quiet table.",
    productId: "case-0714",
    rationale: "1.5–2.5 hours · Tight pacing for two",
  },
  {
    id: "friends",
    eyebrow: "Friends & gatherings",
    title: "Partners in Crime",
    description:
      "Five suspects, thirteen lamps, and a room full of competing theories. Pass the dossiers around and let the table decide who is lying.",
    productId: "case-002",
    rationale: "1–6 players · Deep group debate",
  },
  {
    id: "solo",
    eyebrow: "Solo investigations",
    title: "The Lone Detective",
    description:
      "No rules to explain, no group schedule to coordinate. Spread the audit sheets out at your own pace and follow every thread to the end.",
    productId: "case-0714",
    rationale: "1–4 players · Ideal for a quiet solo evening",
  },
  {
    id: "gifting",
    eyebrow: "Gifting",
    title: "A Gift with Secrets",
    description:
      "A sealed case box is a gift that turns into an evening together—long after the wrapping is gone. Both open cases, delivered free.",
    productId: "bundle-all",
    rationale: "Both boxes · Free tracked courier",
  },
];

export function TonightsInvestigationSection() {
  const [selectedId, setSelectedId] = useState<string>(OCCASIONS[0].id);
  const current = OCCASIONS.find((o) => o.id === selectedId) ?? OCCASIONS[0];
  const product = getProduct(current.productId);

  return (
    <section aria-labelledby="tonight-title" className="border-t border-hairline bg-obsidian-2 py-28 sm:py-36">
      <Container>
        <SectionIntro
          eyebrow="Tonight’s investigation"
          title={<span id="tonight-title">Some nights are worth remembering.</span>}
          lede="Choose the evening you are planning. We will pair it with the case written for that table."
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <ul className="border-t border-hairline lg:col-span-6">
            {OCCASIONS.map((o, i) => {
              const active = o.id === current.id;
              return (
                <li key={o.id} className="border-b border-hairline">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedId(o.id);
                      track("occasion_select", { occasion: o.id });
                    }}
                    className={`grid w-full grid-cols-[2.75rem_1fr] items-start py-7 text-left transition-colors ${
                      active ? "text-ivory" : "text-ivory/60 hover:text-ivory"
                    }`}
                  >
                    <span className="pt-1.5 text-[12px] tabular-nums text-silver">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="eyebrow text-[10px]">{o.eyebrow}</p>
                      <h3 className="headline mt-2 text-3xl sm:text-4xl">{o.title}</h3>
                      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-silver">
                        {o.description}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] border border-hairline bg-obsidian p-6 sm:p-8">
              <div key={current.id} className="fade-in space-y-6">
                <div className="img-frame relative aspect-[4/3]">
                  <ViewImage
                    view={product.gallery[0]}
                    sizes="(min-width: 1024px) 44vw, 100vw"
                  />
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="eyebrow text-accent-text">Suitable for {current.title}</p>
                    <h4 className="headline mt-2 text-3xl sm:text-4xl">{product.title}</h4>
                  </div>
                  <p className="price text-2xl">{formatINR(product.price)}</p>
                </div>

                <p className="meta">{current.rationale} · {product.setting}</p>
                <p className="body-lg text-[15px]">{product.synopsis}</p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <AddToBagButton productId={product.id} className="btn btn-buy flex-1" />
                  <Link href={`/cases/${product.slug}`} className="btn btn-ghost flex-1">
                    Open the file
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
