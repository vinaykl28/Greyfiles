"use client";

import React, { useEffect, useRef } from "react";

/**
 * Fades its children in once when they enter the viewport.
 * Uses a class toggle (no re-render) and is disabled by reduced-motion CSS.
 */
export function Reveal({
  as: Tag = "div",
  id,
  delay = 0,
  className = "",
  children,
}: {
  as?: "div" | "section" | "li" | "article" | "header";
  id?: string;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return React.createElement(
    Tag,
    {
      ref,
      id,
      className: `reveal ${className}`,
      style: delay ? { transitionDelay: `${delay}ms` } : undefined,
    },
    children
  );
}
