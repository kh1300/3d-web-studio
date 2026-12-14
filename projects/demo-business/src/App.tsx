import { lazy, Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand, chapters } from "./content";
import { prefersReducedMotion, webglSupported } from "./engine/device";
import { startScroll } from "./engine/scroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// The 3D code loads after the text, so the words are readable before the scene arrives.
const Scene = lazy(() => import("./Scene"));

export default function App() {
  const root = useRef<HTMLElement>(null);
  const has3d = webglSupported();

  useEffect(() => startScroll(), []);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".chapter").forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) document.body.dataset.tone = section.dataset.tone;
          },
        });
      });
      if (prefersReducedMotion()) return;
      gsap.from(".chapter:first-child h1", { y: 36, autoAlpha: 0, duration: 1, ease: "power3.out" });
      gsap.from(".chapter:first-child p", { y: 18, autoAlpha: 0, duration: 0.9, delay: 0.25, ease: "power3.out" });
    },
    { scope: root },
  );

  return (
    <>
      {has3d ? (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      ) : (
        <svg className="poster" viewBox="0 0 100 160" aria-hidden="true">
          <path d="M38 8h24l-3 22c14 14 22 34 18 62-2 22-12 44-20 56H43c-8-12-18-34-20-56-4-28 4-48 18-62z" fill="currentColor" />
        </svg>
      )}
      <header className="bar">
        <strong>{brand.name}</strong>
        <a href={brand.contactHref}>{brand.nav}</a>
      </header>
      <main ref={root}>
        {chapters.map((c, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <section key={c.id} className={`chapter ${c.side}`} data-tone={c.tone}>
              <div className="copy">
                <Heading>{c.title}</Heading>
                <p>{c.body}</p>
                {c.cta ? <a className="cta" href={brand.contactHref}>{c.cta}</a> : null}
              </div>
            </section>
          );
        })}
      </main>
      <footer className="foot">
        <span>{brand.contactLabel}</span>
        <span>{brand.note}</span>
      </footer>
    </>
  );
}
