"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Info, X } from "lucide-react";
import type { Product } from "@/content/catalog";

interface CaseCardProps {
  product: Product;
  from?: "archive" | "home";
}

/**
 * Minimalist case card:
 * - Default state: cover image + story title only.
 * - Hover / focus-within: refined overlay with short spoiler-free description.
 * - Mobile / touch: tap Info button to toggle description without blocking navigation.
 */
export function CaseCard({ product, from = "archive" }: CaseCardProps) {
  const [revealed, setRevealed] = useState(false);
  const href = `/cases/${product.slug}?from=${from}`;
  const displayTitle = product.includes ? "The Complete Collection" : product.title;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-obsidian-2">
        <Link
          href={href}
          aria-label={`${displayTitle} — ${product.hook}`}
          className="block h-full w-full"
        >
          <Image
            src={product.image}
            alt={product.gallery[0].alt}
            fill
            sizes="(min-width: 1024px) 45vw, (min-width: 640px) 48vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] group-focus-within:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />

          {/* Spoiler-free overlay revealed on hover, keyboard focus, or mobile tap */}
          <div
            className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#141414]/92 via-[#141414]/65 to-[#141414]/20 p-6 transition-opacity duration-300 motion-reduce:transition-none ${
              revealed
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
            }`}
          >
            <p className="font-display text-xl italic leading-snug text-[#e9e4da] sm:text-2xl">
              {product.hook}
            </p>
            <span className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#d68a98]">
              Open case →
            </span>
          </div>
        </Link>

        {/* Mobile / touch toggle so description is accessible without hover */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setRevealed((r) => !r);
          }}
          aria-label={revealed ? `Hide preview for ${displayTitle}` : `Preview ${displayTitle}`}
          aria-expanded={revealed}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#e9e4da]/40 bg-[#141414]/80 text-[#e9e4da] backdrop-blur-sm lg:hidden"
        >
          {revealed ? <X className="h-4 w-4" /> : <Info className="h-4 w-4" />}
        </button>
      </div>

      <h3 className="headline mt-4 text-2xl sm:text-3xl">
        <Link href={href} className="transition-colors hover:text-accent-text">
          {displayTitle}
        </Link>
      </h3>
    </article>
  );
}
