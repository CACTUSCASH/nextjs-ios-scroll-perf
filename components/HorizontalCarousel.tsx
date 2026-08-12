"use client";

import { useRef } from "react";

/**
 * rAF-THROTTLED SCROLL HANDLER — carousel index tracker.
 *
 * Problem observed:
 *
 *   A horizontal snap-scroll carousel used onScroll to compute the
 *   currently-centered card. Each fire called getBoundingClientRect
 *   on every card (5+ forced layout syncs). onScroll during a fast
 *   swipe fires many times per frame, so we were doing 30-50 forced
 *   layouts per frame — real jank source, even though the app "did
 *   nothing" on scroll.
 *
 * Fix in this component:
 *
 *   Gate the computation behind requestAnimationFrame. Coalesce
 *   multiple onScroll events into one rAF-batched read per frame.
 *   Same functional behavior, roughly 5-10x fewer layout syncs
 *   during a swipe.
 */
export default function HorizontalCarousel() {
  const railRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const activeRef = useRef(0);

  const onScroll = () => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const rail = railRef.current;
      if (!rail) return;
      const railRect = rail.getBoundingClientRect();
      const centre = railRect.left + railRect.width / 2;
      let closest = 0;
      let closestDist = Infinity;
      Array.from(rail.children).forEach((child, i) => {
        const r = (child as HTMLElement).getBoundingClientRect();
        const c = r.left + r.width / 2;
        const d = Math.abs(c - centre);
        if (d < closestDist) {
          closest = i;
          closestDist = d;
        }
      });
      if (closest !== activeRef.current) {
        activeRef.current = closest;
        // Emit / setState here. Kept side-effect-free in the demo.
      }
    });
  };

  return (
    <div
      ref={railRef}
      onScroll={onScroll}
      className="relative z-10 snap-x snap-mandatory overflow-x-auto flex gap-6 p-8 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10"
      style={{ overscrollBehaviorX: "contain" }}
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="snap-center shrink-0 w-64 h-40 rounded-xl bg-gradient-to-br from-emerald-500/70 to-blue-500/70 flex items-center justify-center text-2xl font-bold"
        >
          Card {i + 1}
        </div>
      ))}
    </div>
  );
}
