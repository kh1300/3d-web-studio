import { lazy, Suspense, useEffect } from "react";
import { owner, projects } from "./content";
import { webglSupported } from "./engine/device";
import { startScroll } from "./engine/scroll";

// The 3D code loads after the text, so the projects stay readable with no WebGL at all.
const Scene = lazy(() => import("./Scene"));

export default function App() {
  const has3d = webglSupported();
  useEffect(() => startScroll(), []);

  return (
    <>
      {has3d ? (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      ) : null}
      <main>
        <section className="room hero">
          <h1>{owner.name}</h1>
          <p className="line">{owner.line}</p>
          <p className="hint">{owner.intro}</p>
        </section>
        <ol className="list">
          {projects.map((p, i) => (
            <li key={p.title} className="room work">
              <article className="label">
                <span className="count">{i + 1} of {projects.length}</span>
                <h2>{p.title}</h2>
                <p className="kind">{p.kind}</p>
                <p>{p.did}</p>
                {p.href ? <a href={p.href} target="_blank" rel="noreferrer">Open the site</a> : null}
              </article>
            </li>
          ))}
        </ol>
        <section className="room end">
          <h2>{owner.aboutTitle}</h2>
          <p>{owner.about}</p>
          <a className="cta" href={owner.contactHref} target="_blank" rel="noreferrer">{owner.contactLabel}</a>
          <small>{owner.note}</small>
        </section>
      </main>
    </>
  );
}
