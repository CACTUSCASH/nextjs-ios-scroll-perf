# Next.js iOS Scroll-Perf Case Study

Three scroll-jank bugs I diagnosed and fixed on a production Next.js 15 site
running a fixed WebGL background on iOS Safari.

**Live demo:** _(link once deployed)_
**Author:** Sa'ood Williams — [github.com/cactuscash](https://github.com/cactuscash)

---

## The setup

The production site is a full-viewport marketing landing page built in Next.js
15 (App Router) with a fixed `position: fixed` WebGL background rendered via
React Three Fiber. Above the WebGL scene, DOM content scrolls normally — hero
copy, a horizontal cert-plaque carousel, a testimonials carousel, and a
long-form founder section.

On desktop it ran at a solid 60 fps. On iPhone (tested on iPhone 13 Pro and
15 Pro, both on iOS 17 and 18) swiping through the page felt visibly janky —
consistent frame drops during flick scrolls, and a stuttery hitch as the
scroll settled.

The GPU wasn't underpowered. The problem was that three separate systems were
fighting for the same compositor budget on every scroll frame.

---

## The three bugs

### 1. A JS smooth-scroll library was fighting native iOS inertia

The site had a global `Lenis` wrapper mounted at the root. Lenis is great on
desktop with wheel input, but on iOS Safari it programmatically writes scroll
positions every RAF frame, which:

- Fights the native touch rubber-band momentum system
- Defeats `scroll-snap-type` on the main container (Lenis rewrites scroll
  position under the browser's snap logic)

**Fix:** removed Lenis. Native iOS inertia is already best-in-class smooth;
adding a JS layer on top makes it worse, not better. The site's progress
rail is now a passive `scroll` listener that writes `transform: scaleX(p)`
to a single element.

### 2. A full-viewport `<Canvas>` was rendering at 60 Hz during scroll

The R3F Canvas ran 4 `useFrame` loops plus a `<Bloom>` postprocess plus a
transmission pass (for the glass materials) on every frame. This is fine
when the user is idle. During a scroll it was fighting the compositor for
the same GPU cycles that Safari needed to composite the scrolling DOM.

**Fix:** a passive scroll listener flips `<Canvas frameloop={...}>` from
`"always"` to `"never"` the instant scroll begins, and restores `"always"`
180 ms after the last scroll event settles.

The Canvas is `position: fixed` so the last rendered frame stays visible —
the background never blinks. The scene just stops burning GPU during the
user's swipe.

See `components/CineScene.tsx`.

### 3. A horizontal carousel called `getBoundingClientRect` on every scroll event

The testimonial rail used `onScroll` to compute the currently-centered card.
Each fire called `getBoundingClientRect` on every card (5+ forced layout
syncs per event). `onScroll` during a fast swipe can fire many times per
frame, so we were doing 30-50 forced layouts per frame during a rail swipe.

Each forced layout is a synchronous layout recalculation on the main thread —
they are among the most expensive operations you can do inside a scroll
handler.

**Fix:** rAF-throttle. The whole computation is gated behind
`requestAnimationFrame` so it runs at most once per frame regardless of how
many `onScroll` fires. Same functional behavior, roughly 5-10x fewer layout
syncs during a swipe.

See `components/HorizontalCarousel.tsx`.

---

## Bonus fixes shipped in the same pass

- **Isolated a 1 Hz clock into its own component.** A live clock at the top
  of the page was calling `setState` every second, forcing the whole
  1000-line root component to re-render. Moving the clock into a leaf
  component means only that `<span>` re-renders now.
- **Compositor hint on the fixed stage.** Added `will-change: opacity` to
  the fixed background wrapper so the browser promotes it to its own
  compositor layer upfront and doesn't re-evaluate the composition region
  on every scroll frame. Deliberately did NOT add `isolation: isolate` or
  `contain: paint`, because both create a new stacking context that breaks
  `backdrop-filter` for glass elements on top.
- **iOS polish.** `-webkit-tap-highlight-color: transparent` globally on
  interactive elements; `env(safe-area-inset-top)` on the fixed header;
  `overscroll-behavior-x: contain` on horizontal rails to stop end-of-rail
  bounces from chaining into a page scroll; 44 pt tap targets on dot
  indicators (iOS HIG minimum).

---

## Reproducing the fix in this repo

```bash
npm install
npm run dev
```

Open on an iPhone (or Safari + Responsive Design Mode → iPhone). Scroll the
page and swipe the carousel. Notice the WebGL torus stops animating the
instant you scroll and resumes when you settle. Nothing blinks; the last
rendered frame persists.

The two files that fix this are:

- `components/CineScene.tsx` — 60-line scroll-pause pattern for fixed WebGL
  backgrounds.
- `components/HorizontalCarousel.tsx` — the rAF-throttled scroll handler.

Both are dependency-free (beyond React and R3F) and drop-in.

---

## Why this matters

Most Next.js developers can build features. Fewer can diagnose iOS Safari
scroll jank and ship the fix without dropping any visual quality. This repo
is that skill, packaged.

If you're hiring for full-stack or performance-critical frontend work and
this reads as the level you need, my availability and rate are on
[saoodwilliams.com](https://saoodwilliams.com) — or DM on GitHub.

---

## Licence

MIT. Copy the patterns freely.
