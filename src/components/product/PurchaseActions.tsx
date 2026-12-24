"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatINR, type Product } from "@/content/catalog";

/** Primary Add to Bag + a mobile sticky bar shown once the main button scrolls away. */
export function PurchaseActions({ product }: { product: Product }) {
  const { add } = useCart();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <button ref={buttonRef} type="button" onClick={() => add(product.id)} className="btn btn-buy w-full">
        Add to bag · {formatINR(product.price)}
      </button>

      <div
        aria-hidden={!showSticky}
        inert={!showSticky}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-obsidian/95 px-5 py-3 backdrop-blur-md transition-transform duration-500 lg:hidden ${
          showSticky ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight">{product.title}</p>
            <p className="price text-[13px] text-silver">{formatINR(product.price)}</p>
          </div>
          <button type="button" onClick={() => add(product.id)} className="btn btn-buy min-h-[46px] shrink-0 px-5">
            Add to bag
          </button>
        </div>
      </div>
    </>
  );
}
