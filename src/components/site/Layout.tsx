import React from "react";
import { Reveal } from "./Reveal";

export function Container({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 ${className}`}>
      {children}
    </div>
  );
}

export function SectionIntro({
  eyebrow,
  title,
  lede,
  align = "left",
  className = "",
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <Reveal as="header" className={`${centered ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display mt-6 text-[44px] sm:text-6xl lg:text-7xl">{title}</h2>
      {lede && (
        <p className={`body-lg mt-6 max-w-xl ${centered ? "mx-auto" : ""}`}>{lede}</p>
      )}
    </Reveal>
  );
}

/** Compact spec row: Players · Duration · Genre (· Difficulty when confirmed). */
export function SpecList({
  items,
  className = "",
}: {
  items: { label: string; value: string }[];
  className?: string;
}) {
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 ${className}`}>
      {items.map((s) => (
        <div key={s.label}>
          <dt className="eyebrow text-[10px]">{s.label}</dt>
          <dd className="mt-1.5 text-sm text-ivory/90">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
