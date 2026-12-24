"use client";

import React, { useState } from "react";
import type { ImageView } from "@/content/catalog";
import { ViewImage } from "@/components/site/ViewImage";

export function ProductGallery({ images, title }: { images: ImageView[]; title: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  return (
    <div>
      <div className="img-frame relative aspect-[4/3]">
        <div key={index} className="fade-in absolute inset-0">
          <ViewImage view={current} eager={index === 0} sizes="(min-width: 1024px) 58vw, 100vw" />
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3" role="group" aria-label={`${title} images`}>
          {images.map((img, i) => (
            <button
              key={`${img.src}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}: ${img.alt}`}
              aria-current={i === index}
              className={`img-frame relative aspect-square transition-opacity ${
                i === index ? "opacity-100 outline outline-1 outline-ivory" : "opacity-55 hover:opacity-90"
              }`}
            >
              <ViewImage view={img} sizes="(min-width: 1024px) 14vw, 25vw" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
