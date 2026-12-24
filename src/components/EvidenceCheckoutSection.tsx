"use client";

import React, { useState } from "react";
import Image from "next/image";
import Script from "next/script";
import { audioManager } from "@/lib/audio";
import { track } from "@/lib/track";
import { PRODUCTS, getProduct, formatINR, type ProductId } from "@/content/catalog";
import { SectionHead } from "./ui";

export type CheckoutProductId = ProductId;

interface EvidenceCheckoutSectionProps {
  selectedProductId: CheckoutProductId;
  onSelectProductId: (id: CheckoutProductId) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function EvidenceCheckoutSection({
  selectedProductId,
  onSelectProductId,
}: EvidenceCheckoutSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<{
    orderId: string;
    paymentId: string;
    productTitle: string;
    total: number;
  } | null>(null);
  const [error, setError] = useState("");

  const product = getProduct(selectedProductId);
  const totalInr = product.price + product.shipping;

  const handleSignOut = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim() || !address.trim() || pincode.trim().length < 6) {
      setError("Enter recipient name, phone, address and 6-digit PIN code.");
      return;
    }

    setLoading(true);
    track("checkout_started", { product: product.id, value: totalInr });
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
      if (!res.ok) throw new Error("Order creation failed");

      const data = (await res.json()) as {
        mode: "razorpay_test" | "simulated_test";
        keyId: string;
        orderId: string;
        amount: number;
        currency: string;
      };

      if (data.mode === "razorpay_test" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: "GREYFILES",
          description: `Evidence Sign-Out: ${product.title}`,
          order_id: data.orderId,
          prefill: {
            name: name.trim(),
            contact: phone.trim(),
          },
          theme: { color: "#0d0c0a" },
          handler: (response: { razorpay_payment_id: string }) => {
            audioManager.playTactile("chime");
            track("purchase", {
              product: product.id,
              value: totalInr,
              mode: "razorpay_test",
            });
            setReceipt({
              orderId: data.orderId,
              paymentId: response.razorpay_payment_id,
              productTitle: product.title,
              total: totalInr,
            });
          },
        });
        rzp.open();
      } else {
        audioManager.playTactile("chime");
        track("purchase", {
          product: product.id,
          value: totalInr,
          mode: "simulated_test",
        });
        setReceipt({
          orderId: data.orderId,
          paymentId: `pay_test_${data.orderId.slice(-8)}`,
          productTitle: product.title,
          total: totalInr,
        });
      }
    } catch {
      setError("Could not initialize Razorpay test checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="checkout"
      className="relative bg-ink py-20 sm:py-28 px-5 sm:px-10"
    >
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      <div className="max-w-5xl mx-auto">
        <SectionHead
          fileRef="CHECKOUT · ORDER YOUR CASE BOX"
          page="PAGE 06"
          title="Order your case box."
          lede="Ships across India. Razorpay test mode—clear pricing and everything inside the box."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: CASE SELECTION & CONTENTS */}
          <div className="lg:col-span-6 space-y-6">
            <div className="divide-y divide-line border-t border-b border-line">
              {PRODUCTS.map((item) => {
                const active = item.id === product.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      onSelectProductId(item.id);
                      setReceipt(null);
                      setError("");
                    }}
                    className={`w-full text-left py-3.5 px-3 transition-colors flex items-center justify-between gap-4 ${
                      active ? "bg-bone/10" : "hover:bg-bone/5"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Image
                        src={item.image}
                        alt={item.title}
                        width={160}
                        height={120}
                        className="w-16 h-12 object-cover border border-line shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] text-lamp">
                          {active ? "● " : ""}
                          {item.code}
                        </div>
                        <div className="font-serif text-xl sm:text-2xl text-bone mt-0.5 truncate">
                          {item.title}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono shrink-0">
                      <div className="text-base text-bone">
                        {formatINR(item.price)}
                      </div>
                      <div className="text-[10px] text-muted">
                        {item.shipping === 0
                          ? "Free courier"
                          : `+ ${formatINR(item.shipping)} courier`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <div className="label mb-2">Inside {product.code}</div>
              <ul className="divide-y divide-line border-t border-b border-line">
                {product.contents.map((c) => (
                  <li key={c} className="py-2 text-sm text-bone/80">
                    {c}
                  </li>
                ))}
              </ul>
              <p className="label mt-3">{product.delivery}</p>
            </div>
          </div>

          {/* RIGHT: FORM GF-19 ON PAPER */}
          <div className="lg:col-span-6">
            {receipt ? (
              <div className="paper p-7 sm:p-9 border border-pen/20 space-y-5">
                <div className="flex items-center justify-between border-b border-pen/15 pb-3">
                  <span className="font-mono text-[10px] text-pen/60">
                    FORM GF-19 · TEST MODE
                  </span>
                  <span className="stamp text-ox text-[10px]">SIGNED OUT</span>
                </div>
                <h3 className="font-serif text-3xl text-pen">
                  Box booked! Get your table ready.
                </h3>
                <div className="border-t border-b border-pen/15 py-3 font-mono text-xs space-y-1.5 text-pen/85">
                  <div>FILE: {receipt.productTitle}</div>
                  <div>ORDER: {receipt.orderId}</div>
                  <div>PAYMENT: {receipt.paymentId}</div>
                  <div>TOTAL: {formatINR(receipt.total)}</div>
                </div>
                <ol className="space-y-1.5 font-mono text-xs text-pen/75 list-decimal list-inside">
                  <li>Custody slip confirmation sent to your phone.</li>
                  <li>Your file is packed and sealed.</li>
                  <li>Tracking number shared when the courier collects it.</li>
                </ol>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="font-mono text-xs text-ox hover:text-pen underline underline-offset-4"
                >
                  Sign out another file
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSignOut}
                className="paper p-6 sm:p-8 border border-pen/20 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-pen/15 pb-3">
                  <span className="font-mono text-xs text-pen">
                    FORM GF-19 · RECIPIENT
                  </span>
                  <span className="font-mono text-[10px] text-ox">
                    RAZORPAY TEST MODE
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block font-mono text-[10px] text-pen/65 uppercase">
                      Recipient name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Nair"
                      className="field font-serif text-base text-pen"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[10px] text-pen/65 uppercase">
                        Phone (India)
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="field font-mono text-sm text-pen"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] text-pen/65 uppercase">
                        PIN code
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="560001"
                        className="field font-mono text-sm text-pen"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-pen/65 uppercase">
                      Delivery address
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / House No., Street, City, State"
                      className="field font-serif text-base text-pen resize-none"
                    />
                  </div>
                </div>

                <div className="border-t border-b border-pen/15 py-3 font-mono text-xs space-y-1.5">
                  <div className="flex justify-between text-pen/70">
                    <span>{product.title}</span>
                    <span>{formatINR(product.price)}</span>
                  </div>
                  <div className="flex justify-between text-pen/70">
                    <span>Tracked India courier</span>
                    <span>
                      {product.shipping === 0 ? "FREE" : formatINR(product.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-pen font-medium text-sm pt-2 border-t border-pen/15">
                    <span>Total payable</span>
                    <span>{formatINR(totalInr)}</span>
                  </div>
                </div>

                {error && <p className="font-mono text-xs text-ox">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-pen text-paper hover:bg-ox disabled:opacity-50 font-mono text-xs tracking-[0.16em] uppercase px-6 py-4 transition-colors"
                >
                  {loading
                    ? "Preparing custody slip…"
                    : `Sign out & pay ${formatINR(totalInr)} →`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
