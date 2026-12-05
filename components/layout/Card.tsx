import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export default function Card({
  children,
  className = "",
  hoverable = false,
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10 p-4 sm:p-5 ${
        hoverable
          ? "transition-colors duration-150 hover:bg-zinc-400/15"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
