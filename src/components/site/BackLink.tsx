"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const DESTINATIONS: Record<string, { href: string; label: string }> = {
  archive: { href: "/cases", label: "Back to Archive" },
  results: { href: "/find-my-case", label: "Back to Results" },
  upcoming: { href: "/upcoming", label: "Back to Upcoming Cases" },
  cart: { href: "/cart", label: "Back to Shopping Bag" },
  home: { href: "/", label: "Back to Home" },
};

export function BackLink({
  defaultTo = "archive",
  className = "",
}: {
  defaultTo?: keyof typeof DESTINATIONS;
  className?: string;
}) {
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const target = (from && DESTINATIONS[from]) || DESTINATIONS[defaultTo];

  return (
    <Link
      href={target.href}
      className={`inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-silver transition-colors hover:text-ivory ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
      <span>{target.label}</span>
    </Link>
  );
}
