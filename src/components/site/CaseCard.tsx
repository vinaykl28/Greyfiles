"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { formatINR, type Product } from "@/content/catalog";
import { useCart } from "@/context/CartContext";

interface CaseCardProps {
  product: Product;
  from?: "archive" | "home";
}

/**
 * Editorial commercial case card:
 * - Cover photograph with bottom gradient scrim + centered uppercase title & 1-line hook
 * - Compact 3-column verified spec bar (Players · Genre · Duration)
 * - Clean INR price + side-by-side Add to Bag & Read More actions
 */
export function CaseCard({ product, from = "archive" }: CaseCardProps) {
  const { add } = useCart();
  const href = `/cases/${product.slug}?from=${from}`;
  const displayTitle = product.includes ? "The Complete Collection" : product.title;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-[#141414] text-[#e9e4da] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.55)]">
      {/* Top Photograph + Centered Title Overlay */}
      <Link
        href={href}
        aria-label={`${displayTitle} — ${product.hook}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#1b1b1b]"
      >
        <Image
          src={product.image}
          alt={product.gallery[0].alt}
          fill
          sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5 text-center">
          <h3 className="font-display text-2xl sm:text-[26px] font-semibold uppercase tracking-[0.06em] text-[#e9e4da] leading-tight">
            {displayTitle}
          </h3>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#e9e4da]/80 line-clamp-2">
            {product.hook}
          </p>
        </div>
      </Link>

      {/* Middle Verified Spec Strip */}
      <div className="px-4 pt-4">
        <dl className="grid grid-cols-3 gap-2 rounded-lg bg-[#242424] px-3 py-3 text-center">
          <div>
            <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#a5a5a5]">
              Players
            </dt>
            <dd className="mt-1 text-xs font-medium text-[#e9e4da]">
              {product.players.replace(" for both", "")}
            </dd>
          </div>
          <div className="border-x border-white/10 px-1">
            <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#a5a5a5]">
              Genre
            </dt>
            <dd className="mt-1 truncate text-xs font-medium text-[#e9e4da]">
              {product.genre.split("·")[0].trim()}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#a5a5a5]">
              Duration
            </dt>
            <dd className="mt-1 text-xs font-medium text-[#e9e4da]">
              {product.duration.replace(" in total", "")}
            </dd>
          </div>
        </dl>
      </div>

      {/* Bottom Price + Dual Action Buttons */}
      <div className="mt-auto p-4 pt-5 space-y-4">
        <div className="flex items-baseline justify-center gap-2.5">
          <span className="price text-xl font-semibold text-[#e9e4da]">
            {formatINR(product.price)}
          </span>
          <span className="text-[11px] text-[#a5a5a5]">
            {product.shipping === 0
              ? "Free courier"
              : `+ ${formatINR(product.shipping)} courier`}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => add(product.id)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#e9e4da] px-3 text-[12px] font-semibold tracking-[0.04em] text-[#141414] transition-colors hover:bg-white"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Add to bag</span>
          </button>

          <Link
            href={href}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#641e2b] px-3 text-[12px] font-semibold tracking-[0.04em] text-[#e9e4da] transition-colors hover:bg-[#7a2635]"
          >
            Read more
          </Link>
        </div>
      </div>
    </article>
  );
}
