import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./device";

gsap.registerPlugin(ScrollTrigger);

/** Whole-page scroll position from 0 to 1. The scene reads it every frame, so React never re-renders on scroll. */
export const scroll = { progress: 0 };

const listeners = new Set<() => void>();
export function onScroll(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Smooth scrolling and the page-progress tracker. Call once from the App and return the cleanup from useEffect. */
export function startScroll() {
  const lenis = prefersReducedMotion() ? null : new Lenis();
  const raf = (seconds: number) => lenis?.raf(seconds * 1000);
  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  }
  const page = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      scroll.progress = self.progress;
      listeners.forEach((fn) => fn());
    },
  });
  scroll.progress = page.progress;
  void document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return () => {
    page.kill();
    if (lenis) {
      gsap.ticker.remove(raf);
      lenis.destroy();
    }
  };
}
