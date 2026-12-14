// One command for the whole life of a 3D site. Run from the 3d-web-studio folder:
//   npm run new -- <name> <business|portfolio>   copy a template to projects/<name>
//   npm run dev -- <name>                        live preview while building
//   node scripts/site.mjs serve <name> <port>    same preview without opening a browser, for the app's browser pane
//   npm run build -- <name>                      production build in projects/<name>/dist
//   npm run preview -- <name>                    serve that build on http://127.0.0.1:4173
//   npm run check -- <name>                      build, then test it in Chromium + WebKit at 3 widths
//   npm run record -- <name> [seconds]           smooth 60 fps scroll-through MP4 for reels
//   npm run model -- <in.glb> <out.glb>          compress a 3D model for the web
//   npm run frames -- <name> <film> <clip.mp4...> [--fps 24]  clips -> scroll film in projects/<name>/public/film/<film> (WebP lg+sm, scrub MP4, manifest)
//   npm run deploy -- <name>                     build and publish to Cloudflare Pages (run `npx wrangler login` once first)
//   npm run netlify -- <name> [--prod] [--team <slug>]  build and publish to Netlify (run `npx netlify login` once first).
//                                                Without --prod it is a draft deploy on a private-looking preview URL; --prod makes it the live site.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = path.join(os.homedir(), ".claude", "skills");
const TOOLS = path.join(ROOT, ".tools");
const PYTHON = path.join(TOOLS, "venv", "Scripts", "python.exe");
const FFMPEG_DIR = path.join(ROOT, "..", "karim-studio", "node_modules", "ffmpeg-static");
const PORT = 4173;
const URL_LOCAL = `http://127.0.0.1:${PORT}/`;
const bin = {
  vite: path.join(ROOT, "node_modules", "vite", "bin", "vite.js"),
  wrangler: path.join(ROOT, "node_modules", "wrangler", "bin", "wrangler.js"),
  // Netlify CLI lives in its own folder: inside the studio it loads the studio's TypeScript 7 and crashes.
  netlify: path.join(ROOT, "..", "tools", "netlify", "node_modules", "netlify-cli", "bin", "run.js"),
  gltf: path.join(ROOT, "node_modules", "@gltf-transform", "cli", "bin", "cli.js"),
};
const toolEnv = {
  ...process.env,
  PLAYWRIGHT_BROWSERS_PATH: path.join(TOOLS, "ms-playwright"), // C: is nearly full, so the browsers stay on D:
  PATH: `${FFMPEG_DIR}${path.delimiter}${process.env.PATH}`,
};

const die = (msg) => { console.error(msg); process.exit(1); };
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  if (r.error) die(r.error.message);
  return r.status ?? 1;
};
const must = (status) => { if (status) process.exit(status); };
const projectDir = (name) => {
  if (!name) die("Give the project name, for example: npm run dev -- my-site");
  const dir = path.join(ROOT, "projects", name);
  if (!fs.existsSync(dir)) die(`No project at ${dir}. Create it with: npm run new -- ${name} business`);
  return dir;
};
const vite = (dir, ...args) => run(process.execPath, [bin.vite, ...args], { cwd: dir });
const skillScript = (skill, file) => {
  const p = path.join(SKILLS, skill, "scripts", file);
  if (!fs.existsSync(p)) die(`Missing ${p}`);
  return p;
};
const needBrowsers = () => { if (!fs.existsSync(PYTHON)) die(`Test browsers are not set up (${PYTHON} is missing).`); };

async function withPreview(dir, work) {
  const server = spawn(process.execPath, [bin.vite, "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { cwd: dir, stdio: "ignore" });
  try {
    for (let i = 0; ; i++) {
      try { if ((await fetch(URL_LOCAL)).ok) break; } catch { /* still starting */ }
      if (i > 60) die("The preview server did not start.");
      await new Promise((r) => setTimeout(r, 250));
    }
    return work();
  } finally {
    server.kill();
  }
}

const [cmd, ...args] = process.argv.slice(2);
switch (cmd) {
  case "new": {
    const [name, type = "business"] = args;
    if (!name || !/^[a-z0-9][a-z0-9-]*$/.test(name)) die("Name must be lowercase letters, numbers and dashes: npm run new -- my-site business");
    const tpl = path.join(ROOT, "templates", type);
    if (!fs.existsSync(tpl)) die(`Unknown template "${type}". Use business or portfolio.`);
    const dir = path.join(ROOT, "projects", name);
    if (fs.existsSync(dir)) die(`${dir} already exists.`);
    fs.cpSync(tpl, dir, { recursive: true });
    fs.cpSync(path.join(ROOT, "templates", "engine"), path.join(dir, "src", "engine"), { recursive: true });
    fs.cpSync(path.join(ROOT, "templates", "public"), path.join(dir, "public"), { recursive: true });
    fs.copyFileSync(path.join(ROOT, "templates", "vite.config.ts"), path.join(dir, "vite.config.ts"));
    console.log(`Created ${dir}\nEdit src/content.ts first, then run: npm run dev -- ${name}`);
    break;
  }
  case "dev": must(vite(projectDir(args[0]), "--host", "127.0.0.1", "--open")); break;
  // For the app's browser pane. Always runs from the project folder: on Windows, a dev server started from another drive cannot serve the fonts.
  case "serve": must(vite(projectDir(args[0]), "--host", "127.0.0.1", "--port", args[1] ?? "5181", "--strictPort")); break;
  case "build": must(vite(projectDir(args[0]), "build")); break;
  case "preview": must(vite(projectDir(args[0]), "preview", "--host", "127.0.0.1", "--port", String(PORT))); break;
  case "check": {
    const dir = projectDir(args[0]);
    needBrowsers();
    must(vite(dir, "build"));
    const out = path.join(dir, ".check");
    const status = await withPreview(dir, () => run(PYTHON, ["-I", skillScript("site-check", "check.py"), URL_LOCAL, "--out", out, "--widths", "1440,768,390", "--browser", "both", "--scroll-steps", "6", "--ready", "window.__ready === true", "--query", "stress=1", "--wait", "2", ...args.slice(1)], { env: toolEnv }));
    console.log(`Contact sheet: ${path.join(out, "sheet.jpg")}\nReport: ${path.join(out, "report.json")}`);
    must(status);
    break;
  }
  case "record": {
    const dir = projectDir(args[0]);
    needBrowsers();
    must(vite(dir, "build"));
    const mp4 = path.join(dir, `${args[0]}-scroll.mp4`);
    const seconds = Number(args[1] ?? 15);
    // Vertical reel by default: a 1 s hold, one slow scroll to the end, a 1 s hold. Add --size 1920x1080 for a landscape video.
    must(await withPreview(dir, () => run(PYTHON, ["-I", skillScript("frame-capture", "record.py"), `${URL_LOCAL}?stress=1`, mp4, "--seconds", String(seconds), "--size", "1080x1920", "--scroll", `0:0 1:0 ${seconds - 1}:100%`, "--kill-lenis", "--ready", "window.__ready === true", ...args.slice(2)], { env: toolEnv })));
    console.log(`Video: ${mp4}`);
    break;
  }
  case "model": {
    const [input, output] = args;
    if (!input || !output) die("Usage: npm run model -- in.glb out.glb");
    must(run(process.execPath, [bin.gltf, "inspect", input]));
    must(run(process.execPath, [bin.gltf, "optimize", input, output, "--compress", "meshopt", "--texture-compress", "webp", "--texture-size", "1024"]));
    console.log(`${(fs.statSync(input).size / 1e6).toFixed(1)} MB -> ${(fs.statSync(output).size / 1e6).toFixed(1)} MB`);
    break;
  }
  case "frames": {
    // Joins one or more clips (each leg's start frame = previous leg's end frame) into a scroll film:
    // lg/ 1440 px WebP frames, sm/ 828 px WebP frames for phones, film.mp4 with a 4-frame GOP for instant seeking, manifest.json.
    const fpsAt = args.indexOf("--fps");
    const fps = fpsAt > -1 ? Number(args.splice(fpsAt, 2)[1]) : 24;
    const [name, film, ...clips] = args;
    const dir = projectDir(name);
    if (!film || !/^[a-z0-9-]+$/.test(film) || !clips.length) die("Usage: npm run frames -- <project> <film-name> clip1.mp4 [clip2.mp4 ...] [--fps 24]");
    for (const c of clips) if (!fs.existsSync(c)) die(`Missing clip ${c}`);
    const ffmpeg = path.join(ROOT, "node_modules", "ffmpeg-static", "ffmpeg.exe");
    const out = path.join(dir, "public", "film", film);
    fs.rmSync(out, { recursive: true, force: true });
    for (const d of ["lg", "sm"]) fs.mkdirSync(path.join(out, d), { recursive: true });
    const inputs = clips.flatMap((c) => ["-i", c]);
    const legs = clips.map((_, i) => `[${i}:v]fps=${fps},scale=1920:-2:flags=lanczos,setsar=1,format=yuv420p[v${i}]`).join(";");
    const join = `${legs};${clips.map((_, i) => `[v${i}]`).join("")}concat=n=${clips.length}:v=1:a=0[j]`;
    const enc = (filter, args2) => must(run(ffmpeg, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", `${join};[j]${filter}[o]`, "-map", "[o]", "-an", ...args2]));
    enc("scale=1440:-2", ["-c:v", "libwebp", "-quality", "68", path.join(out, "lg", "%04d.webp")]);
    enc("scale=828:-2", ["-c:v", "libwebp", "-quality", "60", path.join(out, "sm", "%04d.webp")]);
    enc("scale=1280:-2", ["-c:v", "libx264", "-crf", "27", "-g", "4", "-bf", "0", "-movflags", "+faststart", path.join(out, "film.mp4")]);
    const count = fs.readdirSync(path.join(out, "lg")).length;
    const mb = (d) => (fs.readdirSync(d).reduce((a, f) => a + fs.statSync(path.join(d, f)).size, 0) / 1e6).toFixed(1);
    fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify({ frames: count, fps, lg: `film/${film}/lg/{0000}.webp`, sm: `film/${film}/sm/{0000}.webp`, video: `film/${film}/film.mp4`, first: 1 }, null, 2));
    if (Number(mb(path.join(out, "lg"))) > 12) console.warn("Over budget (12 MB): use fewer frames (--fps 12 to 18) or a shorter clip.");
    console.log(`${count} frames. lg ${mb(path.join(out, "lg"))} MB, sm ${mb(path.join(out, "sm"))} MB, video ${(fs.statSync(path.join(out, "film.mp4")).size / 1e6).toFixed(1)} MB -> ${out}`);
    break;
  }
  case "deploy": {
    const dir = projectDir(args[0]);
    must(vite(dir, "build"));
    must(run(process.execPath, [bin.wrangler, "pages", "deploy", "dist", "--project-name", args[0], "--branch", "main", "--commit-dirty=true"], { cwd: dir }));
    break;
  }
  case "netlify": {
    const dir = projectDir(args[0]);
    must(vite(dir, "build"));
    // The first run creates the Netlify site (named after the project) and links this folder to it in .netlify/state.json.
    if (!fs.existsSync(path.join(dir, ".netlify", "state.json"))) {
      const team = args.indexOf("--team"); // --team <slug> skips the team question when the account has one team
      must(run(process.execPath, [bin.netlify, "sites:create", "--name", `newwebai-${args[0]}`, ...(team > 0 ? ["--account-slug", args[team + 1]] : [])], { cwd: dir }));
    }
    must(run(process.execPath, [bin.netlify, "deploy", "--dir", "dist", "--no-build", ...(args.includes("--prod") ? ["--prod"] : [])], { cwd: dir }));
    break;
  }
  default:
    die("Commands: new, dev, build, preview, check, record, model, frames, deploy, netlify. See the top of scripts/site.mjs.");
}
