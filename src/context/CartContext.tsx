"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  MAX_QTY_PER_ITEM,
  computeTotals,
  findProduct,
  type OrderLine,
  type OrderTotals,
  type ProductId,
} from "@/content/catalog";
import { track } from "@/lib/track";

export type CartItem = OrderLine;

/* ---------- Persistent store (localStorage) ---------- */

const STORAGE_KEY = "greyfiles.bag.v1";
const EMPTY: CartItem[] = [];
let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return EMPTY;
  const out: CartItem[] = [];
  for (const entry of raw) {
    const id = (entry as { productId?: string })?.productId;
    const qty = Math.floor(Number((entry as { qty?: number })?.qty));
    if (findProduct(id) && qty > 0) {
      out.push({ productId: id as ProductId, qty: Math.min(qty, MAX_QTY_PER_ITEM) });
    }
  }
  return out;
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    items = sanitize(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    items = EMPTY;
  }
}

function write(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — bag still works for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      loaded = false;
      load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return items;
}

function getServerSnapshot() {
  return EMPTY;
}

/* ---------- Context ---------- */

interface CartContextValue {
  items: CartItem[];
  count: number;
  totals: OrderTotals;
  isOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  /** The product most recently added, for the bag's confirmation line. */
  lastAdded: ProductId | null;
  add: (productId: ProductId, qty?: number) => void;
  setQty: (productId: ProductId, qty: number) => void;
  remove: (productId: ProductId) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<ProductId | null>(null);

  const add = useCallback((productId: ProductId, qty = 1) => {
    const existing = items.find((i) => i.productId === productId);
    const next = existing
      ? items.map((i) =>
          i.productId === productId
            ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY_PER_ITEM) }
            : i
        )
      : [...items, { productId, qty: Math.min(qty, MAX_QTY_PER_ITEM) }];
    write(next);
    setLastAdded(productId);
    setIsOpen(true);
    track("add_to_bag", { product: productId, qty });
  }, []);

  const setQty = useCallback((productId: ProductId, qty: number) => {
    const clamped = Math.max(0, Math.min(Math.floor(qty), MAX_QTY_PER_ITEM));
    write(
      clamped === 0
        ? items.filter((i) => i.productId !== productId)
        : items.map((i) => (i.productId === productId ? { ...i, qty: clamped } : i))
    );
  }, []);

  const remove = useCallback((productId: ProductId) => {
    write(items.filter((i) => i.productId !== productId));
  }, []);

  const clear = useCallback(() => write(EMPTY), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items: current,
      count: current.reduce((n, i) => n + i.qty, 0),
      totals: computeTotals(current),
      isOpen,
      openBag: () => setIsOpen(true),
      closeBag: () => {
        setIsOpen(false);
        setLastAdded(null);
      },
      lastAdded,
      add,
      setQty,
      remove,
      clear,
    }),
    [current, isOpen, lastAdded, add, setQty, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>.");
  return ctx;
}
