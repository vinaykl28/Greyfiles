import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CASE_003, PRODUCTS, formatINR, getProduct, getSpecs, type Product } from "@/content/catalog";
import { Container, SectionIntro, SpecList } from "@/components/site/Layout";
import { Reveal } from "@/components/site/Reveal";
import { AddToBagButton } from "@/components/site/AddToBagButton";
import { EmailSignup } from "@/components/site/EmailSignup";

function CaseCard({ product, index }: { product: Product; index: number }) {
  const href = `/cases/${product.slug}`;
  return (
    <Reveal as="article" delay={index * 120} className="group flex flex-col">
      <Link href={href} className="img-frame img-hover relative block aspect-[4/3]" aria-label={`View ${product.title}`}>
        <Image
          src={product.image}
          alt={product.gallery[0].alt}
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
      </Link>

      <div className="mt-8 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">{product.code}</p>
          <p className="meta">{product.setting}</p>
        </div>
        <h3 className="headline mt-4 text-4xl sm:text-5xl">
          <Link href={href} className="hover:text-white">
            {product.title}
          </Link>
        </h3>
        <p className="mt-3 text-lg italic text-ivory/85 font-display">{product.hook}</p>
        <p className="body-lg mt-4 max-w-lg text-[15px]">{product.synopsis}</p>

        <SpecList items={getSpecs(product)} className="mt-8 border-t border-hairline pt-6" />

        <div className="mt-auto flex flex-col gap-5 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="price text-2xl">{formatINR(product.price)}</p>
            <p className="meta mt-1">+ {formatINR(product.shipping)} tracked delivery · taxes included</p>
          </div>
          <div className="flex gap-3">
            <Link href={href} className="btn btn-ghost flex-1 sm:flex-none">
              View case
            </Link>
            <AddToBagButton productId={product.id} className="btn btn-buy flex-1 sm:flex-none" />
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function CollectionSection() {
  const cases = PRODUCTS.filter((p) => !p.includes);
  const bundle = PRODUCTS.find((p) => p.includes);
  const separately = bundle
    ? bundle.includes!.reduce((sum, id) => sum + getProduct(id).price, 0)
    : 0;

  return (
    <section id="collection" aria-labelledby="collection-title" className="py-28 sm:py-36">
      <Container>
        <SectionIntro
          eyebrow="The collection"
          title={<span id="collection-title">Your next obsession.</span>}
          lede="Each case is a complete investigation in a single box. No app, no screens. Everything you need to solve it is printed and sealed inside."
        />

        <div className="mt-20 grid gap-x-12 gap-y-24 lg:grid-cols-2">
          {cases.map((p, i) => (
            <CaseCard key={p.id} product={p} index={i} />
          ))}
        </div>

        {bundle && (
          <Reveal as="article" className="mt-28 grid items-center gap-10 border-y border-hairline py-12 lg:grid-cols-12 lg:gap-16">
            <Link
              href={`/cases/${bundle.slug}`}
              className="group grid grid-cols-2 gap-3 lg:col-span-6"
              aria-label={`View ${bundle.title}`}
            >
              {bundle.includes!.map((id) => {
                const p = getProduct(id);
                return (
                  <span key={id} className="img-frame img-hover relative block aspect-[4/5]">
                    <Image src={p.image} alt={p.gallery[0].alt} fill sizes="(min-width: 1024px) 24vw, 50vw" className="object-cover" />
                  </span>
                );
              })}
            </Link>
            <div className="lg:col-span-6">
              <p className="eyebrow">Both cases · One delivery</p>
              <h3 className="headline mt-4 text-4xl sm:text-5xl">The complete collection</h3>
              <p className="body-lg mt-5 max-w-md text-[15px]">
                The Thirteenth Thread and The Blue Folder, packed together. Two crimes, two
                settings, two very different nights at the table.
              </p>
              <div className="mt-8 flex items-baseline gap-4">
                <p className="price text-2xl">{formatINR(bundle.price)}</p>
                <p className="meta">
                  <span className="line-through">{formatINR(separately)}</span> bought separately · free delivery
                </p>
              </div>
              <div className="mt-8 flex gap-3">
                <Link href={`/cases/${bundle.slug}`} className="btn btn-ghost">
                  Details
                </Link>
                <AddToBagButton productId={bundle.id} label="Add both to bag" />
              </div>
            </div>
          </Reveal>
        )}

        <Reveal as="article" className="mt-28 grid items-center gap-10 lg:grid-cols-12 lg:gap-16" >
          <div id="case-003" className="img-frame relative aspect-[16/10] lg:col-span-5">
            <Image
              src={CASE_003.image}
              alt={`${CASE_003.title}: case files, a polaroid and sealed envelopes on slate`}
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover opacity-80 grayscale-[35%]"
            />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="eyebrow">
              {CASE_003.code} · In preparation
            </p>
            <h3 className="headline mt-4 text-4xl sm:text-5xl">{CASE_003.title}</h3>
            <p className="meta mt-3">{CASE_003.location}</p>
            <p className="body-lg mt-5 max-w-md text-[15px]">{CASE_003.tagline}</p>
            <p className="mt-6 text-sm text-silver">
              Release date to be announced. Leave your email and you will hear first.
            </p>
            <div className="mt-6 max-w-sm">
              <EmailSignup
                source="case-003"
                cta="Notify me"
                successMessage={`You are on the list. When ${CASE_003.title} opens, you will hear first.`}
              />
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
