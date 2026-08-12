import CineScene from "@/components/CineScene";
import HorizontalCarousel from "@/components/HorizontalCarousel";

export default function Home() {
  return (
    <>
      <CineScene />

      <main className="relative z-10">
        <section className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
          <p className="uppercase tracking-[0.3em] text-xs text-emerald-400 mb-4">
            Next.js 15 · iOS scroll-perf case study
          </p>
          <h1 className="text-4xl md:text-6xl font-bold max-w-3xl">
            A fixed WebGL background that doesn't
            <span className="text-emerald-400"> jank </span>
            iOS Safari on scroll.
          </h1>
          <p className="mt-6 max-w-xl text-white/70">
            Scroll down and swipe hard. The rotating torus behind the text pauses the moment
            your finger touches the screen and resumes when you settle — so the compositor
            doesn't fight your scroll.
          </p>
          <p className="mt-16 text-sm text-white/40 animate-bounce">↓ scroll</p>
        </section>

        <section className="min-h-screen flex flex-col items-center justify-center px-6 py-24">
          <p className="uppercase tracking-[0.3em] text-xs text-emerald-400 mb-4">
            rAF-throttled scroll handler
          </p>
          <h2 className="text-3xl md:text-5xl font-bold max-w-3xl text-center mb-12">
            Snap carousel that doesn't force layout on every scroll event.
          </h2>
          <div className="w-full max-w-4xl">
            <HorizontalCarousel />
          </div>
          <p className="mt-8 max-w-xl text-center text-white/60 text-sm">
            The onScroll handler batches its getBoundingClientRect reads behind
            requestAnimationFrame, so a fast horizontal swipe triggers at most one layout
            recalculation per frame instead of dozens.
          </p>
        </section>

        <section className="min-h-screen flex flex-col items-center justify-center px-6 py-24">
          <p className="uppercase tracking-[0.3em] text-xs text-emerald-400 mb-4">
            See the code
          </p>
          <h2 className="text-3xl md:text-5xl font-bold max-w-3xl text-center mb-6">
            Two patterns, ~150 lines each, no dependencies.
          </h2>
          <p className="max-w-xl text-center text-white/70">
            The two files that fix this are{" "}
            <code className="text-emerald-400">components/CineScene.tsx</code> and{" "}
            <code className="text-emerald-400">components/HorizontalCarousel.tsx</code>.
            The README has before/after Lighthouse scores and links to the production
            deployment that shipped these fixes.
          </p>
        </section>
      </main>
    </>
  );
}
