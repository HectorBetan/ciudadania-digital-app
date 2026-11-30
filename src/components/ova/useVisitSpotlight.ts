"use client";
import React from "react";

/** Measure only rendered targets. A missing target leaves the navigation usable. */
export function useVisitSpotlight(selector: string, enabled: boolean, revision: string) {
  const [rect, setRect] = React.useState<{ top: number; left: number; width: number; height: number } | null>(null);
  React.useEffect(() => {
    setRect(null);
    if (!enabled) return;
    let frame = 0, target: HTMLElement | null = null, scrolled = false;
    const resize = new ResizeObserver(() => schedule());
    function measure() {
      frame = 0;
      const next = document.querySelector<HTMLElement>(selector);
      if (!next || !next.getClientRects().length || next.hidden || getComputedStyle(next).visibility === "hidden") { setRect(null); return; }
      if (next !== target) { resize.disconnect(); target = next; resize.observe(next); }
      const box = next.getBoundingClientRect();
      const dockBox = document.querySelector<HTMLElement>(".mauricio-tour-card")?.getBoundingClientRect();
      const overlaps = dockBox && box.right > dockBox.left && box.left < dockBox.right && box.bottom > dockBox.top && box.top < dockBox.bottom;
      if (!scrolled && (box.top < 85 || box.bottom > innerHeight - 20 || overlaps)) {
        scrolled = true;
        next.scrollIntoView({ block: "start", behavior: "instant" });
      }
      const visible = next.getBoundingClientRect();
      const top = Math.max(5, visible.top - 5), left = Math.max(5, visible.left - 5);
      const bottom = Math.min(innerHeight - 5, visible.bottom + 5), right = Math.min(innerWidth - 5, visible.right + 5);
      const measured = bottom > top && right > left ? { top, left, width: right - left, height: bottom - top } : null;
      setRect(previous => JSON.stringify(previous) === JSON.stringify(measured) ? previous : measured);
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(measure); }
    const observer = new MutationObserver(schedule);
    const root = document.querySelector(".ova-game-inner");
    if (root) observer.observe(root, { childList: true, subtree: true });
    root?.addEventListener("load", schedule, true);
    window.addEventListener("resize", schedule); window.addEventListener("scroll", schedule, true);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); root?.removeEventListener("load", schedule, true); window.removeEventListener("resize", schedule); window.removeEventListener("scroll", schedule, true); };
  }, [selector, enabled, revision]);
  return rect;
}
