"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PRODUCTS, type ProductId } from "@/content/catalog";
import { ViewImage } from "@/components/site/ViewImage";

const CASES = PRODUCTS.filter((p) => !p.includes);

export function EvidenceExplorer() {
  const [caseId, setCaseId] = useState<ProductId>(CASES[0].id);
  const [active, setActive] = useState<number | null>(null);
  const product = CASES.find((c) => c.id === caseId) ?? CASES[0];
  const activeItem = active !== null ? product.evidence[active] : undefined;
  const view = activeItem?.view ?? product.gallery[0];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
      <div className="lg:col-span-7">
        <div className="img-frame relative aspect-[4/3]">
          {/* key forces a quick cross-fade when switching cases */}
          <div key={product.id} className="fade-in absolute inset-0">
            <ViewImage view={view} sizes="(min-width: 1024px) 55vw, 100vw" />
          </div>
          <p className="absolute bottom-0 left-0 bg-obsidian/85 px-4 py-2 text-[12px] tracking-[0.04em] text-ivory/80 backdrop-blur-sm" aria-live="polite">
            {activeItem ? activeItem.label : `${product.title} · full contents`}
          </p>
        </div>
      </div>

      <div className="lg:col-span-5">
        <div role="tablist" aria-label="Choose a case" className="flex gap-8 border-b border-hairline">
          {CASES.map((c) => {
            const selected = c.id === product.id;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="evidence-panel"
                onClick={() => {
                  setCaseId(c.id);
                  setActive(null);
                }}
                className={`-mb-px border-b pb-4 text-[13px] tracking-[0.04em] transition-colors ${
                  selected ? "border-ivory text-ivory" : "border-transparent text-silver hover:text-ivory"
                }`}
              >
                {c.title}
              </button>
            );
          })}
        </div>

        <div id="evidence-panel" role="tabpanel" className="pt-8">
          <p className="eyebrow">Inside {product.code}</p>
          <ol className="mt-6 divide-y divide-hairline border-y border-hairline">
            {product.evidence.map((item, i) => {
              const isActive = active === i;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(isActive ? null : i)}
                    className={`flex w-full items-baseline gap-5 py-5 text-left transition-colors ${
                      isActive ? "text-ivory" : "text-ivory/70 hover:text-ivory"
                    }`}
                  >
                    <span className="w-6 shrink-0 text-[12px] tabular-nums text-silver">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="headline text-2xl">{item.label}</span>
                    {item.view && (
                      <span className="ml-auto shrink-0 text-[11px] uppercase tracking-[0.16em] text-silver">
                        {isActive ? "Viewing" : "View"}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 text-sm leading-relaxed text-silver">
            Every document is printed on paper and packed in the box. Nothing to download,
            nothing to install. Hints are there if you need them, one gentle step at a time.
          </p>
          <Link href={`/cases/${product.slug}`} className="link-quiet mt-8 inline-block text-sm text-ivory">
            See everything in {product.title}
          </Link>
        </div>
      </div>
    </div>
  );
}
