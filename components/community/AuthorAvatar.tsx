"use client";

import { useState } from "react";

interface AuthorAvatarProps {
  name: string;
  avatarUrl?: string | null;
  sizeClass?: string;
  textClass?: string;
}

export default function AuthorAvatar({
  name,
  avatarUrl,
  sizeClass = "size-8",
  textClass = "text-xs font-semibold",
}: AuthorAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(avatarUrl && failedSrc !== avatarUrl);

  if (showImage && avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={name}
        width={40}
        height={40}
        loading="lazy"
        decoding="async"
        onError={() => setFailedSrc(avatarUrl)}
        className={`${sizeClass} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] ${textClass} text-[var(--accent-ink)]`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
