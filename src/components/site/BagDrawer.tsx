"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { PRODUCTS, formatINR, getProduct, MAX_QTY_PER_ITEM } from "@/content/catalog";

export function BagDrawer() {
  const { items, totals, isOpen, closeBag, setQty, remove, lastAdded } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
      if (e.key === "Tab" && panel) {
        const focusables = panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      restoreFocusRef.current?.focus?.();
    };
  }, [isOpen, closeBag]);

  const added = lastAdded ? getProduct(lastAdded) : null;
  const suggestion =
    items.length === 1 && items[0].productId !== "bundle-all"
      ? PRODUCTS.find((p) => p.id !== items[0].productId && p.id !== "bundle-all")
      : undefined;

  return (
    <div
      className={`fixed inset-0 z-[70] ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        className={`drawer-scrim absolute inset-0 bg-black/60 ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={closeBag}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        inert={!isOpen}
        className={`drawer-panel absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col border-l border-hairline bg-obsidian ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-hairline px-6 py-5 sm:px-8">
          <h2 className="headline text-3xl">Your bag</h2>
          <button
            type="button"
            onClick={closeBag}
            data-autofocus
            aria-label="Close bag"
            className="flex h-10 w-10 items-center justify-center text-ivory/70 hover:text-ivory"
          >
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>

        {added && (
          <p className="fade-in border-b border-hairline px-6 py-3 text-[13px] text-silver sm:px-8" role="status">
            {added.title} has been added.
          </p>
        )}

        <div className="flex-1 overflow-y-auto px-6 sm:px-8">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center gap-5 py-16">
              <p className="headline text-3xl text-ivory">Nothing here yet.</p>
              <p className="body-lg max-w-xs">
                Every investigation starts with a single file. Choose yours.
              </p>
              <Link href="/#collection" onClick={closeBag} className="btn btn-ghost mt-2">
                Explore the cases
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {items.map((item) => {
                const p = getProduct(item.productId);
                return (
                  <li key={item.productId} className="flex gap-4 py-6">
                    <Link
                      href={`/cases/${p.slug}`}
                      onClick={closeBag}
                      className="img-frame relative h-24 w-24 shrink-0"
                    >
                      <Image src={p.image} alt="" fill sizes="96px" className="object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="eyebrow text-[10px]">{p.code}</p>
                          <Link
                            href={`/cases/${p.slug}`}
                            onClick={closeBag}
                            className="headline mt-1 block text-xl leading-tight hover:text-white"
                          >
                            {p.title}
                          </Link>
                        </div>
                        <p className="price shrink-0 text-sm">{formatINR(p.price * item.qty)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-hairline-strong">
                          <button
                            type="button"
                            onClick={() => setQty(item.productId, item.qty - 1)}
                            aria-label={`Decrease quantity of ${p.title}`}
                            className="flex h-9 w-9 items-center justify-center text-ivory/70 hover:text-ivory"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(item.productId, item.qty + 1)}
                            disabled={item.qty >= MAX_QTY_PER_ITEM}
                            aria-label={`Increase quantity of ${p.title}`}
                            className="flex h-9 w-9 items-center justify-center text-ivory/70 hover:text-ivory disabled:opacity-30"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(item.productId)}
                          className="text-[12px] text-silver underline-offset-4 hover:text-ivory hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {suggestion && (
            <div className="border-t border-hairline py-6">
              <p className="eyebrow mb-3">Pairs well with</p>
              <Link
                href={`/cases/${suggestion.slug}`}
                onClick={closeBag}
                className="group flex items-center justify-between gap-4"
              >
                <span className="headline text-lg group-hover:text-white">{suggestion.title}</span>
                <span className="price text-sm text-silver">{formatINR(suggestion.price)}</span>
              </Link>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-hairline px-6 py-6 sm:px-8">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-ivory/75">
                <dt>Subtotal</dt>
                <dd className="price">{formatINR(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ivory/75">
                <dt>Tracked delivery</dt>
                <dd className="price">{totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}</dd>
              </div>
              {totals.toFreeShipping > 0 && (
                <p className="text-[12px] text-silver">
                  Add {formatINR(totals.toFreeShipping)} more for free delivery.
                </p>
              )}
              <div className="flex justify-between border-t border-hairline pt-3 text-base text-ivory">
                <dt>Total</dt>
                <dd className="price">{formatINR(totals.total)}</dd>
              </div>
            </dl>
            <div className="flex gap-3">
              <Link href="/cart" onClick={closeBag} className="btn btn-ghost mt-5 flex-1">
                View bag
              </Link>
              <Link href="/checkout" onClick={closeBag} className="btn btn-buy mt-5 flex-1">
                Checkout · {formatINR(totals.total)}
              </Link>
            </div>
            <p className="mt-3 text-center text-[12px] text-silver">
              Taxes included. Secure payment by Razorpay.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
