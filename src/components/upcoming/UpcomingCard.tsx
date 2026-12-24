"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Info, X } from "lucide-react";
import { CASE_003 } from "@/content/catalog";
import { EmailSignup } from "@/components/site/EmailSignup";

export function UpcomingCard() {
  const [revealed, setRevealed] = useState(false);

  return (
    <article className="grid items-center gap-12 border border-hairline bg-obsidian-2 p-6 sm:p-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-6">
        <div
          tabIndex={0}
          onClick={() => setRevealed((r) => !r)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setRevealed((r) => !r);
            }
          }}
          role="button"
          aria-expanded={revealed}
          aria-label={`${CASE_003.title} — ${revealed ? "hide" : "reveal"} spoiler-free premiere note`}
          className="group relative aspect-[4/3] overflow-hidden bg-obsidian cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-ivory"
        >
          <Image
            src={CASE_003.image}
            alt={`${CASE_003.title} — upcoming physical case preview`}
            fill
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover grayscale-[20%] transition-transform duration-700 ease-out group-hover:scale-[1.035] group-focus-within:scale-[1.035] motion-reduce:transition-none"
          />

          {/* Subtle Coming Soon status */}
          <span className="absolute left-4 top-4 border border-[#e9e4da]/30 bg-[#141414]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#e9e4da] backdrop-blur-sm">
            Coming Soon
          </span>

          {/* Mobile / touch preview button */}
          <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#e9e4da]/40 bg-[#141414]/80 text-[#e9e4da] backdrop-blur-sm lg:hidden">
            {revealed ? <X className="h-4 w-4" /> : <Info className="h-4 w-4" />}
          </span>

          {/* Hover / focus / tap spoiler-free description */}
          <div
            className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#141414]/94 via-[#141414]/70 to-transparent p-6 sm:p-8 transition-opacity duration-300 motion-reduce:transition-none ${
              revealed
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100 group-focus:opacity-100"
            }`}
          >
            <p className="eyebrow text-[#d68a98]">{CASE_003.location}</p>
            <p className="mt-2 font-display text-xl italic leading-snug text-[#e9e4da] sm:text-2xl">
              {CASE_003.tagline}
            </p>
          </div>
        </div>
        <p className="meta mt-3">
          Hover, focus, or tap the artwork to preview the premiere brief.
        </p>
      </div>

      <div className="space-y-6 lg:col-span-6">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">{CASE_003.code}</p>
          <span className="meta">Release date to be announced</span>
        </div>

        <h2 className="display text-4xl sm:text-5xl lg:text-6xl">{CASE_003.title}</h2>
        <p className="meta">{CASE_003.location}</p>
        <p className="body-lg text-[15px]">{CASE_003.tagline}</p>

        <div className="border-t border-hairline pt-6">
          <p className="eyebrow text-accent-text">Secret Dispatch</p>
          <p className="mt-2 text-sm text-silver">
            Leave your email to be notified first when {CASE_003.title} unseals. No spoilers, ever.
          </p>
          <div className="mt-4 max-w-md">
            <EmailSignup
              source="case-003"
              cta="Notify me"
              requireConsent
              successMessage={`You are on the list. When ${CASE_003.title} opens, you will hear first.`}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
