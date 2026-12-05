import React from "react";

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: "default" | "narrow" | "wide" | "full";
}

const sizeClasses = {
  narrow: "max-w-2xl",
  default: "max-w-6xl",
  wide: "max-w-5xl",
  full: "max-w-full",
};

export default function PageContainer({
  children,
  className = "",
  size = "default",
}: PageContainerProps) {
  return (
    <div
      className={`mx-auto w-full overflow-x-hidden px-3 sm:px-4 py-6 sm:py-8 ${sizeClasses[size]} ${className}`}
    >
      {children}
    </div>
  );
}
