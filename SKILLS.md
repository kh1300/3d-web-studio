# Installed skills

Installed 2026-11-06 in `C:\Users\User\.claude\skills` (0.47 MB in total). Before installing, I searched each skill for hidden instructions, secret-stealing and network calls, and read the main instructions and scripts of the most important ones. That search found only ordinary code comments. This is a review, not a security audit.

| Skill | Source | Commit | License |
|---|---|---|---|
| frontend-design | anthropics/skills (official) | ca45fc4 | Apache 2.0 |
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-react, gsap-performance, gsap-plugins | greensock/gsap-skills (official) | aed9cfd | MIT |
| r3f-best-practices, three-best-practices | emalorenzo/three-agent-skills | f950f95 | MIT, stated in each skill |
| threejs-asset-pipeline, threejs-postprocessing | CloudAI-X/threejs-skills | 0e18186 | MIT |
| threejs-scene, scroll-film, exploded-view, site-check, frame-capture | Moh4696/open-3d-skills | 7b04ab4 | MIT |
| scroll-scrubbed-visual-sequence, scroll-world-storytelling, cinematic-scroll-storytelling, 3d-high-poly-models, 3d-high-resolution-textures, 3d-metal-material (added 2026-11-11, SKILL.md + REFERENCES only; demos stay in `vendor/MengTo_Skills`) | MengTo/Skills | d6324a0 | MIT |
| spline-interactive (instructions only, scripts left out) | freshtechbro/claudedesignskills | 1da73fe | MIT |

To update a community skill, review the new version first. Skills influence the code Claude writes.

## Tools in `package.json`
three, @react-three/fiber, @react-three/drei, gsap, @gsap/react, lenis, react, vite, typescript, @gltf-transform/cli, gltfjsx, wrangler. They were installed with versions at least two weeks old. `npm audit` found 0 known vulnerabilities in the packages that ship with the site.

## Left out on purpose
| Skill or tool | Why |
|---|---|
| oso95/scroll-world | Needs paid AI video credits: about $27 for a 6-scene chain, according to its listing |
| zubair-trabzada/scroll-cinematic-claude | Depends on Higgsfield to generate clips |
| Other claudedesignskills (Babylon, PlayCanvas, A-Frame, Barba…) | Older (November 2025) and off-target. Too many skills also waste context |
| open-3d-skills alpha-cutout, motion-assets, cursor-rig | Depend on AI image or video generators |
| threejs-skills, the other 11 | Overlap with the skills above |
| Blender, Blender MCP | Heavy for 7.7 GB RAM, and not needed for the first sites. Install it when a client needs a custom model |

## Added 2026-11-11
- `ffmpeg-static` in package.json, used by `npm run frames`.
- `vendor/` holds cloned repos for reference: MengTo_Skills (MIT), oso95_scroll-world (MIT, needs a paid CLI), zubair-trabzada_scroll-cinematic-claude (no licence, so not installed; read for ideas only).
