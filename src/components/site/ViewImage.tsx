import React from "react";
import Image from "next/image";
import type { ImageView } from "@/content/catalog";

/**
 * Renders a framing of a product photograph inside a positioned parent.
 * The parent must be `relative` with a defined size or aspect ratio.
 */
export function ViewImage({
  view,
  sizes,
  eager = false,
  className = "",
}: {
  view: ImageView;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const position = view.position ?? "50% 50%";
  const zoom = view.zoom ?? 1;
  return (
    <Image
      src={view.src}
      alt={view.alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className={`img-view object-cover ${className}`}
      style={{
        objectPosition: position,
        transformOrigin: position,
        transform: zoom !== 1 ? `scale(${zoom})` : undefined,
      }}
    />
  );
}
