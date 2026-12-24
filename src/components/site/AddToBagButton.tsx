"use client";

import React from "react";
import { useCart } from "@/context/CartContext";
import type { ProductId } from "@/content/catalog";

/** Client island so server-rendered pages can offer an Add to Bag action. */
export function AddToBagButton({
  productId,
  label = "Add to bag",
  className = "btn btn-buy",
}: {
  productId: ProductId;
  label?: string;
  className?: string;
}) {
  const { add } = useCart();
  return (
    <button type="button" onClick={() => add(productId)} className={className}>
      {label}
    </button>
  );
}
