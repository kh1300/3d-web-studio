import { Suspense, useEffect, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import type { Scene, WebGLRenderer } from "three";
import { onScroll } from "./scroll";

declare global {
  interface Window {
    __ready?: boolean;
    __app?: { renderer: WebGLRenderer; scene: Scene }; // read by the site-check skill
  }
}

/** Wakes the render loop on scroll and flags the page as ready once the first real frame is drawn. */
function Wiring() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => onScroll(() => invalidate()), [invalidate]);
  useEffect(() => {
    invalidate();
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        window.__ready = true;
        document.documentElement.classList.add("scene-ready");
      }),
    );
    return () => cancelAnimationFrame(id);
  }, [invalidate]);
  return null;
}

export function Stage({ children, fov, z }: { children: ReactNode; fov: number; z: number }) {
  // Resolution is chosen once. Changing it later made the canvas stop showing in WebKit, so never resize the buffer to save speed.
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const maxDpr = Math.min(window.devicePixelRatio, touch ? 1.5 : 2);
  // ?stress=1 draws every frame, so the speed test measures the real cost and not idle waiting.
  const stress = new URLSearchParams(window.location.search).has("stress");
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        frameloop={stress ? "always" : "demand"}
        dpr={[1, maxDpr]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov, position: [0, 0, z], near: 0.1, far: 100 }}
        onCreated={({ gl, scene }) => {
          window.__app = { renderer: gl, scene };
        }}
      >
        <Suspense fallback={null}>
          {children}
          <Wiring />
        </Suspense>
      </Canvas>
    </div>
  );
}
