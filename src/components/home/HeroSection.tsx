import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getProduct } from "@/content/catalog";
import { Container } from "@/components/site/Layout";

const HERO_PRODUCT = getProduct("case-002");

/**
 * ART DIRECTION — replace /images/case-002-box.jpg with the final hero photograph:
 * 3:2 or wider, 3000px+ on the long edge. Opened case box on dark walnut or slate,
 * single warm key light from upper left, deep falloff into black on the left third
 * (copy sits there). Wax seal and top dossier in sharp focus, f/4–f/5.6.
 */
export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-end overflow-hidden lg:items-center"
    >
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
        {/* Scrims keep copy legible; image remains the subject. */}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/10 lg:hidden" />
        <div className="absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-obsidian to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-obsidian to-transparent lg:block" />
      </div>

      <Container className="relative z-10 pb-16 pt-[calc(var(--header-h)+40vh)] sm:pb-20 lg:py-[calc(var(--header-h)+4rem)]">
        <div className="max-w-xl">
          <p className="eyebrow">An immersive crime experience</p>
          <h1 id="hero-title" className="display mt-7 text-[54px] sm:text-7xl lg:text-[104px]">
            Every secret
            <br />
            leaves a <em className="font-light italic">trace.</em>
          </h1>
          <p className="body-lg mt-8 max-w-md">
            Real evidence. Hidden motives. One truth waiting to be uncovered. Step
            inside an immersive investigation and discover what others have missed.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/cases" className="btn btn-primary">
              Explore the Cases
            </Link>
            <Link href="/how-to-play" className="btn btn-ghost">
              Discover the Experience
            </Link>
          </div>
        </div>
      </Container>

      <p className="absolute bottom-6 right-5 z-10 hidden text-[11px] tracking-[0.08em] text-silver sm:right-8 lg:right-12 lg:block">
        Shown: {HERO_PRODUCT.code} · {HERO_PRODUCT.title}
      </p>
    </section>
  );
}
