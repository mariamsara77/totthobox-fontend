"use client";

import { useState } from "react";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

/**
 * Keep `false` until `app/fonts/hind-siliguri-bengali-700.ttf` is added and
 * Bangla shaping (যুক্তাক্ষর, ি, ে) in `/api/og` is visually verified.
 * While `false`, fallback renders `/og-image.png` directly without 302 hops.
 */
const ENABLE_DYNAMIC_OG_THUMB = false;
const STATIC_FALLBACK_SRC = "/og-image.png";

interface CardThumbProps {
  html?: string | null;
  imageUrl?: string | null;
  firstMediaUrl?: string | null;
  title: string;
  section?: string;
  priority?: boolean;
  objectFit?: "cover" | "contain";
  objectPosition?: "center" | "top";
  className?: string;
}

export default function CardThumb({
  html,
  imageUrl,
  firstMediaUrl,
  title,
  section,
  priority = false,
  objectFit = "cover",
  objectPosition = "center",
  className = "",
}: CardThumbProps) {
  const resolved = resolvePrimaryImage({
    html,
    imageUrl,
    firstMediaUrl,
    title,
    section,
  });

  const initialSrc =
    resolved.isFallbackOg && !ENABLE_DYNAMIC_OG_THUMB
      ? STATIC_FALLBACK_SRC
      : resolved.url;

  const [src, setSrc] = useState(initialSrc);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={resolved.alt || title}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={() => {
        if (src !== STATIC_FALLBACK_SRC) {
          setSrc(STATIC_FALLBACK_SRC);
        }
      }}
      className={`h-full w-full ${
        objectFit === "contain"
          ? "object-contain p-2"
          : `object-cover ${objectPosition === "top" ? "object-top" : "object-center"}`
      } ${className}`}
    />
  );
}
