"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useCart } from "@/context/CartContext";
import { STORE, formatINR, getProduct } from "@/content/catalog";
import { Container } from "@/components/site/Layout";
import { BackLink } from "@/components/site/BackLink";
import { track } from "@/lib/track";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface Receipt {
  orderId: string;
  paymentId: string;
  total: number;
  summary: string;
  recipient: string;
}

export default function CheckoutPage() {
  const { items, totals, clear } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const summary = items
    .map((i) => `${getProduct(i.productId).title}${i.qty > 1 ? ` × ${i.qty}` : ""}`)
    .join(", ");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    if (
      !name.trim() ||
      !email.trim() ||
      !email.includes("@") ||
      phone.trim().length < 8 ||
      !address.trim() ||
      pincode.trim().length < 6
    ) {
      setError("Please complete all delivery fields, including a valid email and 6-digit PIN code.");
      return;
    }

    setLoading(true);
    track("checkout_started", { items: items.length, value: totals.total });

    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      if (!res.ok) throw new Error("Order creation failed");

      const data = (await res.json()) as {
        mode: "razorpay_test" | "simulated_test";
        keyId: string;
        orderId: string;
        amount: number;
        currency: string;
      };

      const completeOrder = (paymentId: string, mode: string) => {
        track("purchase", { value: totals.total, mode });
        setReceipt({
          orderId: data.orderId,
          paymentId,
          total: totals.total,
          summary,
          recipient: name.trim(),
        });
        clear();
      };

      if (data.mode === "razorpay_test" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: "Greyfiles",
          description: summary || "Greyfiles Case Order",
          order_id: data.orderId,
          prefill: {
            name: name.trim(),
            email: email.trim(),
            contact: phone.trim(),
          },
          theme: { color: "#141414" },
          handler: (response: { razorpay_payment_id: string }) => {
            completeOrder(response.razorpay_payment_id, "razorpay_test");
          },
        });
        rzp.open();
      } else {
        completeOrder(`pay_test_${data.orderId.slice(-8)}`, "simulated_test");
      }
    } catch {
      setError("We could not initialize payment right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="pb-28 pt-[calc(var(--header-h)+3rem)]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <Container>
        <div className="mb-8">
          <Suspense fallback={<span className="eyebrow">← Back to Shopping Bag</span>}>
            <BackLink defaultTo="cart" />
          </Suspense>
        </div>

        <div className="mb-12">
          <p className="eyebrow">Checkout</p>
          <h1 className="display mt-5 text-5xl sm:text-6xl">
            {receipt ? "Your file is reserved." : "Complete your order."}
          </h1>
        </div>

        {receipt ? (
          <div className="fade-in max-w-2xl border border-hairline bg-obsidian-2 p-8 sm:p-12">
            <p className="eyebrow text-accent-text">Order confirmed · Test mode</p>
            <h2 className="headline mt-4 text-3xl sm:text-4xl">
              Thank you, {receipt.recipient}.
            </h2>
            <p className="body-lg mt-4 text-[15px]">
              Your case file is being prepared. A tracking number will be shared as soon as
              the courier collects your parcel.
            </p>

            <dl className="mt-8 divide-y divide-hairline border-y border-hairline text-sm">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-silver">Items</dt>
                <dd className="text-right text-ivory">{receipt.summary}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-silver">Order ID</dt>
                <dd className="price text-right text-ivory">{receipt.orderId}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-silver">Payment ID</dt>
                <dd className="price text-right text-ivory">{receipt.paymentId}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-silver">Total</dt>
                <dd className="price text-right text-ivory">{formatINR(receipt.total)}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/#collection" className="btn btn-primary">
                Return to collection
              </Link>
              <Link href="/support" className="btn btn-ghost">
                Delivery &amp; support
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-lg border border-hairline p-10">
            <p className="headline text-3xl">Your bag is empty.</p>
            <p className="body-lg mt-4 text-[15px]">
              Choose a case file before proceeding to checkout.
            </p>
            <Link href="/#collection" className="btn btn-primary mt-8">
              Explore the cases
            </Link>
          </div>
        ) : (
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:col-span-7">
              <div>
                <h2 className="headline text-3xl">Delivery details</h2>
                <p className="mt-2 text-sm text-silver">
                  Ships across India by tracked courier.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label htmlFor="checkout-name" className="field-label">
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Nair"
                    className="field"
                  />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="checkout-email" className="field-label">
                      Email address
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aarav@example.com"
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="field-label">
                      Phone number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-address" className="field-label">
                    Street address
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    required
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / House No., Street, Landmark, City, State"
                    className="field resize-none"
                  />
                </div>

                <div className="max-w-[200px]">
                  <label htmlFor="checkout-pincode" className="field-label">
                    PIN code
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoComplete="postal-code"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560001"
                    className="field"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#c9798a]">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="btn btn-buy w-full sm:w-auto">
                {loading ? "Preparing payment…" : `Pay ${formatINR(totals.total)}`}
              </button>

              <p className="text-xs text-silver">
                {STORE.paymentMethods}. Razorpay test mode is active during development.
              </p>
            </form>

            <aside className="lg:col-span-5">
              <div className="border border-hairline bg-obsidian-2 p-6 sm:p-8">
                <h2 className="headline text-3xl">Order summary</h2>
                <ul className="mt-6 divide-y divide-hairline border-b border-hairline">
                  {items.map((item) => {
                    const p = getProduct(item.productId);
                    return (
                      <li key={item.productId} className="flex items-center gap-4 py-4">
                        <div className="img-frame relative h-16 w-16 shrink-0">
                          <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="eyebrow text-[10px]">{p.code}</p>
                          <p className="headline truncate text-xl">{p.title}</p>
                          <p className="meta">Qty {item.qty}</p>
                        </div>
                        <p className="price text-sm">{formatINR(p.price * item.qty)}</p>
                      </li>
                    );
                  })}
                </ul>

                <dl className="mt-6 space-y-2.5 text-sm">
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
                  <div className="flex justify-between border-t border-hairline pt-3 text-base text-ivory">
                    <dt>Total (incl. taxes)</dt>
                    <dd className="price">{formatINR(totals.total)}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </section>
  );
}
