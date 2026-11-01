"use client";
import React from "react";

/** A failed illustration never hides its description or blocks a decision. */
export function OvaImage({ src, alt, className = "", eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);
  if (failed) return alt ? <p className={`ova-image-fallback ${className}`}>{alt}</p> : null;
  // Supplied WebP files are already optimized and served locally.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />;
}
