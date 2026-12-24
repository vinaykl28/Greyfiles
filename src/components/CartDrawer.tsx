"use client";

import React from "react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { formatINR, getProduct, type ProductId } from "@/content/catalog";
import { audioManager } from "@/lib/audio";

export interface CartItem {
  productId: ProductId;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: ProductId, delta: number) => void;
  onRemove: (productId: ProductId) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const p = getProduct(item.productId);
    return sum + p.price * item.qty;
  }, 0);

  const hasBundle = items.some((i) => i.productId === "bundle-all");
  const shipping = items.length === 0 || hasBundle || subtotal >= 1999 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Evidence Bag Cart"
      className="fixed inset-0 z-[70] flex justify-end bg-ink/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="paper w-full max-w-md h-full flex flex-col justify-between border-l border-pen/25 p-6 sm:p-8 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between border-b border-pen/15 pb-4 mb-5">
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-ox uppercase">
                Evidence Bag · Custody List
              </div>
              <h2 className="font-serif text-3xl text-pen mt-0.5">Your Bag</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                audioManager.playTactile("click");
                onClose();
              }}
              aria-label="Close bag"
              className="p-1.5 text-pen/60 hover:text-pen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-serif text-xl text-pen/70">
                Your evidence bag is empty.
              </p>
              <p className="font-mono text-xs text-pen/55">
                Pick a case file or use the 30-second Case Matcher to get started.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-pen/15 border-b border-pen/15">
              {items.map((item) => {
                const p = getProduct(item.productId);
                return (
                  <li key={item.productId} className="py-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] text-ox">
                          {p.code}
                        </div>
                        <div className="font-serif text-xl text-pen">
                          {p.title}
                        </div>
                      </div>
                      <div className="font-mono text-sm font-medium text-pen">
                        {formatINR(p.price * item.qty)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-pen/25">
                        <button
                          type="button"
                          onClick={() => {
                            audioManager.playTactile("click");
                            onUpdateQty(item.productId, -1);
                          }}
                          aria-label={`Decrease ${p.title}`}
                          className="p-1.5 text-pen/75 hover:text-pen"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-mono text-xs text-pen">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            audioManager.playTactile("click");
                            onUpdateQty(item.productId, 1);
                          }}
                          aria-label={`Increase ${p.title}`}
                          className="p-1.5 text-pen/75 hover:text-pen"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          audioManager.playTactile("click");
                          onRemove(item.productId);
                        }}
                        aria-label={`Remove ${p.title}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-pen/60 hover:text-ox"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="pt-6 space-y-4">
            <div className="space-y-1.5 font-mono text-xs border-t border-pen/15 pt-4">
              <div className="flex justify-between text-pen/70">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-pen/70">
                <span>India Courier</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              {shipping > 0 && (
                <div className="text-[10px] text-ox">
                  Add {formatINR(1999 - subtotal)} more for free shipping
                </div>
              )}
              <div className="flex justify-between text-pen font-medium text-base pt-2 border-t border-pen/15">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                audioManager.playTactile("chime");
                onCheckout();
              }}
              className="w-full bg-ox hover:bg-pen text-paper font-mono text-xs font-medium tracking-[0.14em] uppercase py-4 transition-colors"
            >
              Proceed to Checkout · {formatINR(total)} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
