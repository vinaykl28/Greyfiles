import React from "react";
import Image from "next/image";
import { formatINR, type Product } from "@/content/catalog";

/** Case-file page header: reference on the left, page number on the right, hairline above. */
export function SectionHead({
  fileRef,
  page,
  title,
  lede,
}: {
  fileRef: string;
  page: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
}) {
  return (
    <div className="mb-12 sm:mb-16">
      <div className="flex items-center justify-between border-t border-line pt-3 label">
        <span>{fileRef}</span>
        <span>{page}</span>
      </div>
      <h2 className="mt-10 font-serif font-light text-[44px] leading-[1.02] sm:text-7xl tracking-[-0.02em] text-bone">
        {title}
      </h2>
      {lede && (
        <p className="mt-5 max-w-xl font-serif text-lg leading-relaxed text-bone/70">{lede}</p>
      )}
    </div>
  );
}

/** What's in the box, plainly, with its physical box photograph. */
export function CaseLedger({
  product,
  onSignOut,
}: {
  product: Product;
  onSignOut: () => void;
}) {
  return (
    <div className="border-t border-line pt-4 space-y-4">
      <div className="overflow-hidden border border-line bg-ink-2">
        <Image
          src={product.image}
          alt={`${product.title} physical case box`}
          width={800}
          height={600}
          className="w-full aspect-[4/3] object-cover hover:scale-[1.02] transition-transform duration-500"
        />
      </div>
      <div className="flex items-baseline justify-between">
        <span className="label">In the box</span>
        <span className="font-mono text-sm text-bone">{formatINR(product.price)}</span>
      </div>
      <ul className="divide-y divide-line border-b border-line">
        {product.contents.map((c) => (
          <li key={c} className="py-2.5 text-[15px] text-bone/80">
            {c}
          </li>
        ))}
      </ul>
      <p className="label">{product.delivery}</p>
      <button
        type="button"
        onClick={onSignOut}
        className="w-full sm:w-auto bg-lamp text-ink hover:bg-bone font-mono text-xs font-medium tracking-[0.12em] uppercase px-6 py-3.5 transition-colors"
      >
        Grab this box · {formatINR(product.price)} →
      </button>
    </div>
  );
}
