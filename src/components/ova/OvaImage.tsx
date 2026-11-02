"use client";
import React from "react";
import { responsiveMedia } from "@/lib/ova/responsiveMedia";

/** A failed illustration never hides its description or blocks a decision. */
export const OvaImage = React.memo(function OvaImage({ src, alt, className = "", eager = false, width, height, srcSet, sizes }: { src: string; alt: string; className?: string; eager?: boolean; width?: number; height?: number; srcSet?: string; sizes?: string }) {
  const [failed, setFailed] = React.useState(false);
  const [originalOnly, setOriginalOnly] = React.useState(false);
  const image = React.useRef<HTMLImageElement>(null);
  const variant = responsiveMedia[src];
  const candidates = srcSet ?? variant?.srcSet;
  React.useEffect(() => {
    setFailed(false); setOriginalOnly(false);
    // An SSR image may fail before React attaches onError during hydration.
    if (image.current?.complete && image.current.currentSrc && image.current.naturalWidth === 0) {
      if (candidates) setOriginalOnly(true); else setFailed(true);
    }
  }, [src, candidates]);
  if (failed) return alt ? <p className={`ova-image-fallback ${className}`}>{alt}</p> : null;
  // Supplied WebP files are already optimized and served locally.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} src={src} srcSet={originalOnly ? undefined : candidates} sizes={sizes ?? variant?.sizes} width={width ?? variant?.width} height={height ?? variant?.height} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => { if (candidates && !originalOnly) setOriginalOnly(true); else setFailed(true); }} />;
});
