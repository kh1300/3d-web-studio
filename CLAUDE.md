# 3D Web Studio (newwebai)

Build 3D business sites and 3D portfolios here. The full method is in `3D-Website-Playbook.pdf`. **For a real (not cartoon) look, read `3D-Real-Sites-Guide.pdf` first:** realism comes from video, frames and photos (R1/R2) or real models (R3); code-built 3D is only for abstract objects.

## Commands (run from this folder, never by opening index.html directly)
- `npm run new -- <name> <business|portfolio>` creates `projects/<name>`
- `npm run dev -- <name>` live preview. For the app's browser pane use `node scripts/site.mjs serve <name> <port>`, because a dev server started from C: cannot serve the fonts.
- `npm run check -- <name>` builds, then tests in Chromium and WebKit. Exit 1 means a real problem. Always open `.check/sheet.jpg` and look at it too.
- `npm run model -- in.glb out.glb` compresses a model
- `npm run frames -- <name> <film> clip1.mp4 [clip2.mp4] [--fps 18]` turns clips into a scroll film (WebP lg/sm, seek-ready MP4, manifest) in `public/film/<film>`
- `npm run record -- <name> [seconds]` vertical scroll video for reels
- `npm run deploy -- <name>` publishes to Cloudflare Pages. Karim runs `npx wrangler login` himself. Never sign in for him, and never deploy without his OK.
- `npm run netlify -- <name> [--prod] [--team kklifi5]` publishes to Netlify: a draft preview link by default, `--prod` for the live URL. Karim logged in once with `netlify login` (12 Nov 2026). Run it from his Terminal panel, not Claude's Bash (Bash does not see his login). The CLI lives in `D:\claude code free\tools\netlify`, because inside the studio it loads TypeScript 7 and crashes.
etlify`, because inside the studio it loads TypeScript 7 and crashes.
etlify`, because inside the studio it loads TypeScript 7 and crashes.

## How a project is structured
- `src/content.ts` holds all the words. `src/Scene.tsx` holds the 3D. `src/engine/` is shared and rarely changes.
- All packages live in this folder's `node_modules`, shared by every project. Do not run `npm install` inside a project.
- Install new packages from this folder with `--before=<date two weeks ago>`.
- C: has under 1 GB free. Keep everything on D:.

## Which skill when
| Stage | Skills |
|---|---|
| Design plan | frontend-design |
| 3D from code | threejs-scene, three-best-practices, r3f-best-practices |
| Real models | threejs-asset-pipeline |
| Scroll motion | gsap-scrolltrigger, gsap-react, gsap-timeline, gsap-performance |
| Text effects, Flip | gsap-core, gsap-plugins |
| Glow, depth of field | threejs-postprocessing (only if the phone budget allows) |
| Machine or product explainer | exploded-view |
| Pre-rendered scroll video | scroll-film, scroll-scrubbed-visual-sequence, scroll-world-storytelling, cinematic-scroll-storytelling |
| Realistic models and materials | 3d-high-poly-models, 3d-high-resolution-textures, 3d-metal-material |
| No-code scene | spline-interactive |
| Testing | site-check (through `npm run check`) |
| Reel of the site | frame-capture (through `npm run record`) |

The skills say `python3`. On this PC use the npm commands above: they already use the right Python and browsers.

## Rules
- Write React state only for real UI. Move 3D objects through refs in `useFrame`, never with `setState`.
- Keep the page readable with no WebGL: real HTML text first, 3D behind it.
- Support reduced motion and phones in every project. Portrait is not an afterthought.
- `?stress=1` draws every frame, so speed numbers are real. Without it, frames render only when something moves.
- Never change the canvas resolution while the page runs (`setDpr`, drei `AdaptiveDpr`, `PerformanceMonitor` steps). In WebKit on this PC, the canvas stopped showing after a resize although it was still drawing. Speed up slow devices with lighter scenes, not resolution changes.

## Honesty and values
- Other people's sites are style references only: credited, never copied, never shown as newwebai's work.
- Only claims the business can prove. No invented numbers, testimonials, clients or urgency.
- Sample projects must say "Sample" until replaced with real work.
- No music on sites. No AI images of real people. No real business names in demos. No haram businesses.
