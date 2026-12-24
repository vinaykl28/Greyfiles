"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { MAX_QTY_PER_ITEM, formatINR, getProduct } from "@/content/catalog";
import { Container } from "@/components/site/Layout";

export default function CartPage() {
  const { items, totals, setQty, remove } = useCart();

  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3.5rem)]">
      <Container>
        <div className="mb-12 border-b border-hairline pb-8">
          <p className="eyebrow">Shopping Bag</p>
          <h1 className="display mt-5 text-5xl sm:text-6xl">Your bag.</h1>
        </div>

        {items.length === 0 ? (
          <div className="max-w-lg border border-hairline bg-obsidian-2 p-8 sm:p-10">
            <h2 className="headline text-3xl">Nothing here yet.</h2>
            <p className="body-lg mt-4 text-[15px]">
              Every investigation starts with a single file. Explore the archive or take
              our five-question match to find yours.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cases" className="btn btn-primary">
                Explore the Archive
              </Link>
              <Link href="/find-my-case" className="btn btn-ghost">
                Find My Case
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <ul className="divide-y divide-hairline border-y border-hairline">
                {items.map((item) => {
                  const p = getProduct(item.productId);
                  return (
                    <li key={item.productId} className="flex gap-5 py-6">
                      <Link
                        href={`/cases/${p.slug}?from=cart`}
                        className="img-frame relative h-28 w-28 shrink-0"
                      >
                        <Image
                          src={p.image}
                          alt={p.gallery[0].alt}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="eyebrow text-[10px]">{p.code}</p>
                            <Link
                              href={`/cases/${p.slug}?from=cart`}
                              className="headline mt-1 block text-2xl hover:text-accent-text"
                            >
                              {p.title}
                            </Link>
                            <p className="meta mt-1">{p.setting}</p>
                          </div>
                          <p className="price shrink-0 text-base">
                            {formatINR(p.price * item.qty)}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center border border-hairline-strong">
                            <button
                              type="button"
                              onClick={() => setQty(item.productId, item.qty - 1)}
                              aria-label={`Decrease quantity of ${p.title}`}
                              className="flex h-9 w-9 items-center justify-center text-ivory/75 hover:text-ivory"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(item.productId, item.qty + 1)}
                              disabled={item.qty >= MAX_QTY_PER_ITEM}
                              aria-label={`Increase quantity of ${p.title}`}
                              className="flex h-9 w-9 items-center justify-center text-ivory/75 hover:text-ivory disabled:opacity-30"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => remove(item.productId)}
                            className="text-xs text-silver underline-offset-4 hover:text-ivory hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6">
                <Link href="/cases" className="link-quiet text-sm text-ivory">
                  Continue exploring the archive
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-5">
              <div className="border border-hairline bg-obsidian-2 p-6 sm:p-8">
                <h2 className="headline text-3xl">Order summary</h2>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between text-ivory/75">
                    <dt>Subtotal</dt>
                    <dd className="price">{formatINR(totals.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-ivory/75">
                    <dt>Tracked delivery</dt>
                    <dd className="price">
                      {totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}
                    </dd>
                  </div>
                  {totals.toFreeShipping > 0 && (
                    <p className="text-xs text-silver">
                      Add {formatINR(totals.toFreeShipping)} more for free tracked delivery.
                    </p>
                  )}
                  <div className="flex justify-between border-t border-hairline pt-4 text-base text-ivory">
                    <dt>Total (incl. taxes)</dt>
                    <dd className="price">{formatINR(totals.total)}</dd>
                  </div>
                </dl>

                <Link href="/checkout?from=cart" className="btn btn-buy mt-6 w-full">
                  Proceed to checkout · {formatINR(totals.total)}
                </Link>
                <p className="mt-3 text-center text-xs text-silver">
                  Secure payment by Razorpay.
                </p>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </section>
  );
}
