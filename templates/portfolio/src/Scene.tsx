// A gallery you fly through: one hanging frame per project, pillars fading into fog. Built from code, no model files.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Stage } from "./engine/Stage";
import { scroll } from "./engine/scroll";
import { isPortrait, prefersReducedMotion } from "./engine/device";
import { projects, type Project } from "./content";

const FOG = "#c9d4dc";
const GAP = 7; // metres between two frames along the corridor
const frameZ = (i: number) => -i * GAP;
// Frames alternate sides so the camera can walk past them. The last one is the empty frame in the contact room.
const frameSide = (i: number) => (i >= projects.length || i % 2 === 0 ? 1 : -1);
const frameX = (i: number, portrait: boolean) => frameSide(i) * (portrait ? 1.7 : 2.35);
const BLANK: Project = { title: "", kind: "", did: "", paper: "#f5f7f8", ink: "#10213a" };

const POSTER_FONT = '800 124px "Schibsted Grotesk", sans-serif';
const posterFontReady = document.fonts.load(POSTER_FONT).catch(() => []); // if the font fails, keep the fallback poster

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > width && line) {
      g.fillText(line, x, y);
      y += lineHeight;
      line = word;
    } else line = next;
  }
  g.fillText(line, x, y);
}

/** Placeholder artwork: the project title set as a poster. Replaced by the real screenshot when `image` is set. */
function poster(p: Project, i: number) {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 800;
  const g = c.getContext("2d")!;
  g.fillStyle = p.paper;
  g.fillRect(0, 0, 1200, 800);
  g.fillStyle = p.ink;
  g.globalAlpha = 0.16;
  if (p.title) for (let k = 0; k < 5; k++) g.fillRect(((i * 3 + k * 2) % 6) * 200, k * 160, 200 + (k % 3) * 200, 160);
  g.globalAlpha = 1;
  g.font = POSTER_FONT;
  if (p.title) wrap(g, p.title, 70, 510, 1060, 130);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function Frame({ project, index }: { project: Project; index: number }) {
  const invalidate = useThree((s) => s.invalidate);
  const portrait = useThree((s) => s.size.height > s.size.width);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ map: poster(project, index), roughness: 0.6 }), [project, index]);
  useEffect(() => {
    // A canvas cannot wait for a web font by itself, so redraw the poster once the font has arrived.
    if (!project.image) void posterFontReady.then(() => {
      material.map?.dispose();
      material.map = poster(project, index);
      material.needsUpdate = true;
      invalidate();
    });
    if (!project.image) return;
    new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${project.image}`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      material.map = tex;
      material.needsUpdate = true;
      invalidate();
    });
  }, [project.image, material, invalidate]);
  const x = frameX(index, portrait);
  const w = portrait ? 2.5 : 3.3;
  const h = w / 1.5;
  return (
    <group position={[x, 0.2, frameZ(index)]} rotation={[0, portrait ? 0 : -frameSide(index) * 0.16, 0]}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.06]} />
        <meshStandardMaterial color="#10213a" roughness={0.5} />
      </mesh>
      <mesh material={material}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {[-0.42, 0.42].map((k) => (
        <mesh key={k} position={[w * k, 3.2 + h / 4, -0.04]}>
          <boxGeometry args={[0.012, 6, 0.012]} />
          <meshBasicMaterial color="#10213a" />
        </mesh>
      ))}
    </group>
  );
}

/** Two rows of pillars drawn in one call, so they cost almost nothing. */
function Pillars() {
  const count = (projects.length + 3) * 2;
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.setPosition(i % 2 ? -5.4 : 5.4, 2.5, 5 - Math.floor(i / 2) * GAP - GAP / 2);
      ref.current!.setMatrixAt(i, m);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.7, 11, 0.7]} />
      <meshStandardMaterial color="#e7edf1" roughness={0.9} />
    </instancedMesh>
  );
}

function Rig() {
  const { camera, invalidate, size } = useThree();
  const reduced = useMemo(prefersReducedMotion, []);
  const current = useRef(-1);
  const pointer = useRef({ x: 0, y: 0, cx: 0, cy: 0 });

  useEffect(() => {
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
      invalidate();
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduced, invalidate]);

  useFrame((_, dt) => {
    // Stop 0 is the hero, stops 1..n are the frames, the last stop is the contact room.
    const stops = projects.length + 1;
    const raw = scroll.progress * stops;
    const target = reduced ? Math.round(raw) : raw;
    const step = Math.min(dt, 0.05);
    current.current = current.current < 0 || reduced ? target : THREE.MathUtils.damp(current.current, target, 4.5, step);
    const p = pointer.current;
    p.cx = THREE.MathUtils.damp(p.cx, p.x, 4, step);
    p.cy = THREE.MathUtils.damp(p.cy, p.y, 4, step);
    if (Math.abs(current.current - target) > 0.0005 || Math.abs(p.cx - p.x) + Math.abs(p.cy - p.y) > 0.001) invalidate();

    const portrait = size.height > size.width;
    const t = current.current;
    const stop = Math.round(t);
    const k = 1 - Math.min(Math.abs(t - stop) * 2, 1);
    const focus = k * k * (3 - 2 * k); // 1 when standing in front of a frame, 0 when walking between two
    // In the contact room the camera stays further left, so the empty frame sits beside the text.
    const pull = portrait ? 1 : stop > projects.length ? 0.15 : 0.82;
    const lookX = stop >= 1 ? frameX(stop - 1, portrait) * pull * focus : 0;
    const lift = Math.max(1 - t, 0) * (portrait ? 0.5 : 1.15); // keeps the far frames below the hero title
    const y = (portrait ? -0.75 : -0.15) + lift;
    camera.position.set(lookX + p.cx * 0.5, y - p.cy * 0.3, frameZ(t - 1) + 5.6);
    camera.lookAt(lookX, y, frameZ(t - 1) - 4);
  });
  return null;
}

export default function Scene() {
  return (
    <Stage fov={isPortrait() ? 58 : 42} z={10}>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 8, 27]} />
      <hemisphereLight args={["#ffffff", "#9fb0bc", 2.1]} />
      <directionalLight position={[3, 6, 5]} intensity={1.3} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, -20]}>
        <planeGeometry args={[60, 110]} />
        <meshStandardMaterial color="#dbe3e8" roughness={1} />
      </mesh>
      <Pillars />
      {projects.map((p, i) => (
        <Frame key={p.title} project={p} index={i} />
      ))}
      <Frame project={BLANK} index={projects.length} />
      <Rig />
    </Stage>
  );
}
