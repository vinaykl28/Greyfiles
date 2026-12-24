import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PRODUCTS,
  STORE,
  findProductBySlug,
  formatINR,
  getProduct,
  getSpecs,
} from "@/content/catalog";
import { Container, SpecList } from "@/components/site/Layout";
import { Reveal } from "@/components/site/Reveal";
import { ViewImage } from "@/components/site/ViewImage";
import { AddToBagButton } from "@/components/site/AddToBagButton";
import { BackLink } from "@/components/site/BackLink";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PurchaseActions } from "@/components/product/PurchaseActions";
import { FaqList, generalFaqs } from "@/components/product/Faq";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = findProductBySlug(slug);
  if (!product) return { title: "Case not found" };
  const title = product.includes ? "The complete collection" : product.title;
  return {
    title,
    description: `${product.hook} ${product.synopsis}`.slice(0, 160),
    alternates: { canonical: `/cases/${product.slug}` },
    openGraph: {
      title: `${title} — Greyfiles`,
      description: product.hook,
      images: [{ url: product.image, width: 1152, height: 864, alt: product.gallery[0].alt }],
    },
  };
}

export default async function CasePage({ params }: Params) {
  const { slug } = await params;
  const product = findProductBySlug(slug);
  if (!product) notFound();

  const isBundle = Boolean(product.includes);
  const displayTitle = isBundle ? "The complete collection" : product.title;
  const others = PRODUCTS.filter((p) => p.id !== product.id);

  // Structured data uses only confirmed catalogue facts (no ratings or stock claims).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.synopsis,
    sku: product.id,
    image: [product.image],
    brand: { "@type": "Brand", name: "Greyfiles" },
    category: "Detective mystery game",
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "INR",
      url: `/cases/${product.slug}`,
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: product.shipping, currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ---------- Above the fold: understand in five seconds ---------- */}
      <section className="pb-24 pt-[calc(var(--header-h)+2rem)] sm:pt-[calc(var(--header-h)+3rem)]">
        <Container>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Suspense fallback={<span className="eyebrow">← Back to Archive</span>}>
              <BackLink defaultTo="archive" />
            </Suspense>

            <nav aria-label="Breadcrumb" className="text-[12px] text-silver">
              <ol className="flex flex-wrap gap-2">
                <li>
                  <Link href="/" className="hover:text-ivory">Home</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/cases" className="hover:text-ivory">The Archive</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-ivory/80">{displayTitle}</li>
              </ol>
            </nav>
          </div>

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <ProductGallery images={product.gallery} title={product.title} />
            </div>

            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                <div className="flex items-center justify-between gap-4">
                  <p className="eyebrow">{product.code}</p>
                  <p className="meta">{product.setting}</p>
                </div>
                <h1 className="display mt-5 text-5xl sm:text-6xl">{displayTitle}</h1>
                <p className="mt-4 font-display text-xl italic text-ivory/85">{product.hook}</p>

                <div className="mt-8 flex items-baseline gap-3">
                  <p className="price text-3xl">{formatINR(product.price)}</p>
                  <p className="meta">
                    {product.shipping === 0 ? "Free tracked delivery" : `+ ${formatINR(product.shipping)} tracked delivery`} · taxes included
                  </p>
                </div>

                <SpecList items={getSpecs(product)} className="mt-8 border-y border-hairline py-6" />

                <div className="mt-8">
                  <PurchaseActions product={product} />
                  <p className="mt-4 text-center text-[13px] text-silver">
                    {product.delivery}. Secure payment by Razorpay.
                  </p>
                </div>

                <div className="mt-10">
                  <p className="eyebrow">In the box</p>
                  <ul className="mt-4 space-y-2.5">
                    {product.contents.map((c) => (
                      <li key={c} className="flex gap-3 text-[15px] text-ivory/80">
                        <span className="mt-2.5 h-px w-3 shrink-0 bg-silver" aria-hidden="true" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------- The story ---------- */}
      <section aria-labelledby="story-title" className="border-t border-hairline bg-obsidian-2 py-24 sm:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow">The case</p>
              <h2 id="story-title" className="display mt-6 text-5xl">
                {isBundle ? "Two files. Two crimes." : "What we can tell you."}
              </h2>
              <p className="mt-5 text-sm text-silver">Spoiler-free. The rest is in the box.</p>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-7 lg:col-start-6">
              {isBundle ? (
                <div className="space-y-14">
                  {product.includes!.map((id) => {
                    const c = getProduct(id);
                    return (
                      <div key={id}>
                        <p className="eyebrow">{c.code} · {c.setting}</p>
                        <h3 className="headline mt-3 text-4xl">
                          <Link href={`/cases/${c.slug}`} className="hover:text-white">{c.title}</Link>
                        </h3>
                        <p className="body-lg mt-4">{c.synopsis}</p>
                        <p className="meta mt-4">{c.players} · {c.duration} · {c.genre}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="headline text-3xl leading-snug text-ivory/90 sm:text-[38px]">
                  {product.synopsis}
                </p>
              )}
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- The evidence ---------- */}
      {!isBundle && (
        <section aria-labelledby="evidence-title" className="py-24 sm:py-32">
          <Container>
            <Reveal className="max-w-2xl">
              <p className="eyebrow">Inside the box</p>
              <h2 id="evidence-title" className="display mt-6 text-5xl sm:text-6xl">
                The evidence is in your hands.
              </h2>
            </Reveal>
            <ul className="mt-16 grid gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-4">
              {product.evidence.map((item, i) => (
                <Reveal as="li" key={item.label} delay={i * 80} className="bg-obsidian">
                  <div className="img-frame relative aspect-square">
                    <ViewImage
                      view={item.view ?? { ...product.gallery[0], alt: "" }}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className={item.view ? "" : "opacity-40"}
                    />
                  </div>
                  <div className="flex gap-4 p-6">
                    <span className="text-[12px] tabular-nums text-silver">{String(i + 1).padStart(2, "0")}</span>
                    <p className="headline text-2xl leading-tight">{item.label}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* ---------- How it plays + delivery ---------- */}
      <section aria-labelledby="plays-title" className="border-t border-hairline py-24 sm:py-32">
        <Container>
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
            <Reveal>
              <p className="eyebrow">How it plays</p>
              <h2 id="plays-title" className="headline mt-5 text-4xl">Open. Examine. Uncover.</h2>
              <ol className="mt-8 space-y-6">
                {[
                  "Break the seal and lay the documents out on your table.",
                  "Cross-check statements, plans and timelines until something does not fit.",
                  "Agree on who, how and why, then open the final envelope.",
                ].map((s, i) => (
                  <li key={s} className="flex gap-5">
                    <span className="font-display text-2xl text-ivory/35">{["I", "II", "III"][i]}</span>
                    <p className="body-lg pt-1 text-[15px]">{s}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={120} id="delivery">
              <p className="eyebrow">Delivery & payment</p>
              <h2 className="headline mt-5 text-4xl">Sealed and sent to your door.</h2>
              <dl className="mt-8 divide-y divide-hairline border-y border-hairline text-[15px]">
                <div className="flex justify-between gap-6 py-4">
                  <dt className="text-silver">Delivery</dt>
                  <dd className="text-right text-ivory/85">{product.delivery}</dd>
                </div>
                <div className="flex justify-between gap-6 py-4">
                  <dt className="text-silver">Delivery charge</dt>
                  <dd className="text-right text-ivory/85">
                    {product.shipping === 0 ? "Free" : `${formatINR(product.shipping)}, free on orders of ₹1,999+`}
                  </dd>
                </div>
                <div className="flex justify-between gap-6 py-4">
                  <dt className="text-silver">Payment</dt>
                  <dd className="text-right text-ivory/85">{STORE.paymentMethods}</dd>
                </div>
                <div className="flex justify-between gap-6 py-4">
                  <dt className="text-silver">Help</dt>
                  <dd className="text-right">
                    <a href={`mailto:${STORE.supportEmail}`} className="link-quiet text-ivory/85">{STORE.supportEmail}</a>
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- FAQ ---------- */}
      <section aria-labelledby="faq-title" className="border-t border-hairline bg-obsidian-2 py-24 sm:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow">Questions</p>
              <h2 id="faq-title" className="display mt-6 text-5xl">Before you open the file.</h2>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-8">
              <FaqList items={generalFaqs(product.players)} />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- Other cases ---------- */}
      <section aria-labelledby="more-title" className="py-24 sm:py-32">
        <Container>
          <h2 id="more-title" className="display text-4xl sm:text-5xl">Continue the investigation.</h2>
          <ul className="mt-12 grid gap-12 md:grid-cols-2">
            {others.map((p) => (
              <li key={p.id} className="group">
                <Link href={`/cases/${p.slug}`} className="img-frame img-hover relative block aspect-[16/10]">
                  <Image src={p.image} alt={p.gallery[0].alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
                </Link>
                <div className="mt-6 flex items-start justify-between gap-6">
                  <div>
                    <p className="eyebrow">{p.code}</p>
                    <h3 className="headline mt-2 text-3xl">
                      <Link href={`/cases/${p.slug}`} className="hover:text-white">
                        {p.includes ? "The complete collection" : p.title}
                      </Link>
                    </h3>
                    <p className="price meta mt-2">{formatINR(p.price)}</p>
                  </div>
                  <AddToBagButton productId={p.id} label="Add" className="btn btn-ghost min-h-[44px] px-5" />
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
