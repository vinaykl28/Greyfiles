"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Phone, X } from "lucide-react";
import { getProduct } from "@/content/catalog";
import { Container } from "@/components/site/Layout";
import { track } from "@/lib/track";

const HERO_PRODUCT = getProduct("case-002");

const TIPOFF_LINES = [
  { atMs: 100, text: "Receiver clicks. Static hums on a Kallur trunk line." },
  { atMs: 800, text: "“You’re on the line? Good. Don’t write my name down.”" },
  { atMs: 2200, text: "“Devraj Hegde’s prayer room. Thirteen lamps were lit, not twelve.”" },
  { atMs: 3900, text: "“Check the ash before dawn.”" },
  { atMs: 5200, text: "[ Line disconnected ]" },
];

/**
 * ART DIRECTION — replace /images/case-002-box.jpg with the final hero photograph:
 * 3:2 or wider, 3000px+ on the long edge. Opened case box on dark walnut or slate,
 * single warm key light from upper left, deep falloff into black on the left third
 * (copy sits there). Wax seal and top dossier in sharp focus, f/4–f/5.6.
 */
export function HeroSection() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timersRef = useRef<number[]>([]);
  const [tipoffOpen, setTipoffOpen] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const handlePlayTipoff = async () => {
    clearTimers();
    setTipoffOpen(true);
    setVisibleLines(0);
    track("hero_tipoff_play");

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      try {
        await audioRef.current.play();
      } catch {
        /* fallback to transcript only if audio blocked */
      }
    }

    TIPOFF_LINES.forEach((item, idx) => {
      const id = window.setTimeout(() => {
        setVisibleLines(idx + 1);
      }, item.atMs);
      timersRef.current.push(id);
    });
  };

  const handleCloseTipoff = () => {
    clearTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTipoffOpen(false);
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-end overflow-hidden lg:items-center"
    >
      <audio ref={audioRef} src="/audio/tipoff.wav" preload="none" />

      <div className="absolute inset-0 lg:left-[30%]">
        <Image
          src={HERO_PRODUCT.image}
          alt="An opened Greyfiles case box on a dark wooden table: dossiers, wax-sealed envelopes and a brass oil lamp"
          fill
          preload
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="hero-settle object-cover object-[60%_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/10 lg:hidden" />
        <div className="absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-obsidian to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-obsidian to-transparent lg:block" />
      </div>

      <Container className="relative z-10 pb-16 pt-[calc(var(--header-h)+36vh)] sm:pb-20 lg:py-[calc(var(--header-h)+4rem)]">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="max-w-xl lg:col-span-7">
            <p className="eyebrow">An immersive crime experience</p>
            <h1 id="hero-title" className="display mt-7 text-[54px] sm:text-7xl lg:text-[98px]">
              Every secret
              <br />
              leaves a <em className="font-light italic">trace.</em>
            </h1>
            <p className="body-lg mt-8 max-w-md">
              Real evidence. Hidden motives. One truth waiting to be uncovered. Step
              inside an immersive investigation and discover what others have missed.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/cases" className="btn btn-primary">
                Explore the Cases
              </Link>
              <Link href="/find-my-case" className="btn btn-ghost">
                Find My Case
              </Link>
              <button
                type="button"
                onClick={handlePlayTipoff}
                className="inline-flex h-12 items-center gap-2 px-3 text-xs font-medium uppercase tracking-[0.16em] text-accent-text transition-colors hover:text-ivory"
              >
                <Phone className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Hear 02:14 IST Tip-Off</span>
              </button>
            </div>
          </div>

          {tipoffOpen && (
            <div
              role="region"
              aria-label="02:14 IST Tip-Off Recording"
              className="fade-in border border-burgundy bg-obsidian/95 p-6 backdrop-blur-md lg:col-span-5"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
                <span className="eyebrow text-accent-text">● Kallur Exchange · 02:14 IST</span>
                <button
                  type="button"
                  onClick={handleCloseTipoff}
                  aria-label="Close tip-off recording"
                  className="text-silver hover:text-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2.5 min-h-[120px]" aria-live="polite">
                {TIPOFF_LINES.slice(0, visibleLines).map((line, i) => (
                  <p
                    key={i}
                    className={`fade-in ${
                      i === 0 || i === TIPOFF_LINES.length - 1
                        ? "meta"
                        : "font-display text-lg text-ivory"
                    }`}
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>

      <p className="absolute bottom-6 right-5 z-10 hidden text-[11px] tracking-[0.08em] text-silver sm:right-8 lg:right-12 lg:block">
        Shown: {HERO_PRODUCT.code} · {HERO_PRODUCT.title}
      </p>
    </section>
  );
}
