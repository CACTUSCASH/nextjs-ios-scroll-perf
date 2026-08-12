"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * FIXED, FULL-VIEWPORT WEBGL BACKGROUND — scroll-pause pattern.
 *
 * Problem observed on a production site (Next.js 15 + R3F, live at
 * saoodwilliams.com):
 *
 *   The Canvas was position:fixed so it stayed visible during scroll.
 *   With four useFrame loops + Bloom + DoF + a transmission pass all
 *   running at 60 Hz, iOS Safari would drop swipe frames because it
 *   was compositing scrolling DOM AND re-rendering the fixed WebGL
 *   layer on the same GPU budget.
 *
 * Fix in this component:
 *
 *   A passive scroll listener flips <Canvas frameloop={...}> from
 *   "always" to "never" the instant scroll begins, and restores
 *   "always" 180 ms after the last scroll event settles. The last
 *   rendered frame stays visible because the canvas is fixed, so
 *   the background never blinks — it just stops burning GPU during
 *   the user's swipe.
 *
 * The scene still animates when idle. It just yields to scroll.
 * That's the whole trick.
 */
export default function CineScene() {
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");

  useEffect(() => {
    if (typeof window === "undefined") return;
    let settleTimer: number | undefined;

    const onScroll = () => {
      setFrameloop((cur) => (cur === "never" ? cur : "never"));
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => setFrameloop("always"), 180);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
    };
  }, []);

  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6], fov: 40 }}
      style={{ position: "fixed", inset: 0 }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 6, 4]} intensity={2.1} color="#ffffff" />
      <SpinningTorus />
    </Canvas>
  );
}

function SpinningTorus() {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * 0.4;
    mesh.current.rotation.y += delta * 0.6;
  });
  return (
    <mesh ref={mesh}>
      <torusKnotGeometry args={[1, 0.35, 200, 32]} />
      <meshStandardMaterial color="#22C55E" metalness={0.5} roughness={0.2} />
    </mesh>
  );
}
