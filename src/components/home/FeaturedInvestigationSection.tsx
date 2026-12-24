import React from "react";
import Link from "next/link";
import { FEATURED_PRODUCT_ID, formatINR, getProduct, getSpecs } from "@/content/catalog";
import { Container, SpecList } from "@/components/site/Layout";
import { Reveal } from "@/components/site/Reveal";
import { ViewImage } from "@/components/site/ViewImage";
import { AddToBagButton } from "@/components/site/AddToBagButton";

/** Editorial pull-quotes per case, drawn from existing case copy. */
const PULL_QUOTES: Partial<Record<string, string>> = {
  "case-002": "Thirteen lamps were lit, not twelve.",
  "case-0714": "Seven minutes and fourteen seconds of nothing.",
};

export function FeaturedInvestigationSection() {
  const product = getProduct(FEATURED_PRODUCT_ID);
  const quote = PULL_QUOTES[product.id];
  const href = `/cases/${product.slug}`;

  return (
    <section
      id="experience"
      aria-labelledby="featured-title"
      className="relative border-t border-hairline bg-obsidian-2 py-28 sm:py-36"
    >
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-7">
            <Link href={href} className="img-frame img-hover relative block aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]" aria-label={`View ${product.title}`}>
              <ViewImage
                view={{ src: product.image, alt: product.gallery[0].alt, position: "62% 62%", zoom: 1.35 }}
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
            </Link>
            <p className="meta mt-4">{product.code} · Case contents</p>
          </Reveal>

          <Reveal delay={150} className="lg:col-span-5">
            <p className="eyebrow">Featured investigation</p>
            <h2 id="featured-title" className="display mt-6 text-5xl sm:text-6xl lg:text-7xl">
              {product.title}
            </h2>
            <p className="meta mt-4">{product.setting}</p>

            {quote && (
              <blockquote className="mt-10 border-l border-burgundy pl-6">
                <p className="headline text-3xl italic text-ivory/95 sm:text-[34px]">“{quote}”</p>
              </blockquote>
            )}

            <p className="body-lg mt-10">{product.synopsis}</p>
            <p className="mt-5 text-sm text-silver">
              Spoiler-free. The solution stays sealed until you decide to open it.
            </p>

            <SpecList items={getSpecs(product)} className="mt-10 border-t border-hairline pt-6" />

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <AddToBagButton productId={product.id} label={`Add to bag · ${formatINR(product.price)}`} />
              <Link href={href} className="btn btn-ghost">
                Open the file
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
