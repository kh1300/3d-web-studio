<div align="center">

# 🧊 3D Web Studio

**The toolkit behind newwebai's 3D websites and portfolios.**
Two templates, a shared three.js engine and one command line to create, test, record and deploy a site.

![three.js](https://img.shields.io/badge/three.js-000000?logo=threedotjs&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-20232a?logo=react&logoColor=61dafb)
![GSAP](https://img.shields.io/badge/GSAP-88ce02?logo=greensock&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Playwright](https://img.shields.io/badge/tested_with-Playwright-2ead33?logo=playwright&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/deploy-Cloudflare_Pages-f38020?logo=cloudflare&logoColor=white)

<img src="media/demos-grid.jpg" width="860" alt="Business demo with a 3D vase, and portfolio demo with a 3D hanging gallery">

*Top: business template (scroll-driven 3D product). Bottom: portfolio template (walk-through 3D gallery).*

</div>

---

## What it does

| Command | What happens |
|---|---|
| `npm run new -- my-site business` | New site from the **business** or **portfolio** template |
| `npm run dev -- my-site` | Local dev server with hot reload |
| `npm run check -- my-site` | Builds the site, opens it in **Chromium and WebKit (Safari)** at 1440 / 768 / 390 px, scrolls it, measures frame time and draw calls, catches page errors and blank WebGL canvases, checks reduced motion, and makes one contact sheet |
| `npm run record -- my-site` | Records a perfectly smooth 60 fps vertical scroll video (frame by frame on a virtual clock) for reels |
| `npm run frames -- my-site film clip.mp4` | Turns clips into WebP frame sequences (desktop + phone) for scroll-scrubbed "Apple-style" sections, with a size budget |
| `npm run model -- in.glb out.glb` | Optimises a 3D model (gltf-transform: meshopt + WebP textures) |
| `npm run deploy -- my-site` | Publishes to Cloudflare Pages (`npm run netlify -- my-site` for Netlify) |

## 📸 Demos

| Business: *Sable & Feu* (sample ceramics brand) | Portfolio: *newwebai* (sample projects) |
|---|---|
| <img src="media/demo-business.jpg" alt="Business demo"> | <img src="media/demo-portfolio.jpg" alt="Portfolio demo"> |

Both demos hold about 16.6 ms per frame (60 fps) in the automated check at desktop and phone widths.

## 🧱 Inside

| Path | What it is |
|---|---|
| `templates/engine/` | Shared engine: `Stage.tsx` (renderer + quality tiers), `scroll.ts` (Lenis + GSAP ScrollTrigger), `device.ts` |
| `templates/business/` · `templates/portfolio/` | The two starting points. Text and images live in `src/content.ts` |
| `projects/demo-*` | The two demos above |
| `scripts/site.mjs` | Every command |
| `3D-Website-Playbook.pdf` | The process before, during and after a build |
| `3D-Real-Sites-Guide.pdf` | How real-looking 3D sites are made: video, frame sequences and artist models vs. code-built 3D |
| `CLAUDE.md` | Rules Claude Code follows when it builds here |
| `SKILLS.md` | The open-source Claude skills used, with source, commit and license |

## 🚀 Quick start

```bash
npm install
npm run new -- my-site business
npm run dev -- my-site
```

Edit `projects/my-site/src/content.ts`, or ask Claude Code for changes (it follows `CLAUDE.md`).
On Windows you can also double-click `open-demos.cmd` to see both demos.

`check` and `record` use the MIT-licensed `site-check` and `frame-capture` skills from
[Moh4696/open-3d-skills](https://github.com/Moh4696/open-3d-skills), installed in `~/.claude/skills`.

## 🙏 Credits

The Claude skills listed in `SKILLS.md` belong to their authors (Anthropic, GreenSock, MengTo and others) under their
own licenses. They are not copied into this repo.

---

<div align="center">

Built by **Karim Klifi** · [newwebai](https://newwebai.app): AI-built websites for local businesses, Sousse 🇹🇳

© 2026 Karim Klifi. All rights reserved. Contact me for licensing.

</div>
