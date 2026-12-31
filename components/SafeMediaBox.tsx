"use client";

import { useState } from "react";
import Image from "next/image";

interface SafeMediaBoxProps {
  src: string;
  alt: string;
  className: string;
  imageClassName?: string;
  sizes: string;
  priority?: boolean;
}

/**
 * Renders an image container ONLY while the image loads cleanly.
 * If the URL fails at runtime (`onError`), the container collapses completely
 * so no broken icon or empty placeholder box ever remains.
 */
export default function SafeMediaBox({
  src,
  alt,
  className,
  imageClassName = "object-cover",
  sizes,
  priority = false,
}: SafeMediaBoxProps) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <div className={className}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        onError={() => setFailed(true)}
        className={imageClassName}
      />
    </div>
  );
}
