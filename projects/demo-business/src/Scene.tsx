// Three ceramic pieces built from code: no model files, no downloads. Everything moves from scroll through POSES.
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Stage } from "./engine/Stage";
import { scroll } from "./engine/scroll";
import { isPortrait, prefersReducedMotion } from "./engine/device";

type Profile = [number, number][];
const VASE: Profile = [[0, 0], [0.44, 0], [0.5, 0.05], [0.66, 0.4], [0.82, 0.95], [0.76, 1.45], [0.5, 1.9], [0.31, 2.2], [0.28, 2.42], [0.38, 2.62], [0.33, 2.64], [0.22, 2.42], [0.24, 2.2], [0, 2.1]];
const BOWL: Profile = [[0, 0], [0.38, 0], [0.42, 0.05], [0.72, 0.22], [1.02, 0.56], [1.08, 0.72], [1.02, 0.72], [0.66, 0.34], [0, 0.2]];
const CUP: Profile = [[0, 0], [0.3, 0], [0.36, 0.05], [0.42, 0.36], [0.44, 0.78], [0.47, 0.92], [0.42, 0.92], [0.38, 0.5], [0, 0.14]];

function lathe(profile: Profile) {
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const points = curve.getPoints(90).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y));
  return new THREE.LatheGeometry(points, 72);
}

/** The painted glaze, drawn on a canvas so nothing has to be downloaded. */
function glazeTexture() {
  const c = document.createElement("canvas");
  c.width = 1536;
  c.height = 768;
  const g = c.getContext("2d")!;
  const cobalt = "#1a3bb0";
  const saffron = "#e8a81f";
  g.fillStyle = "#f7f2e6";
  g.fillRect(0, 0, c.width, c.height);
  const rows = [120, 245, 370, 495, 620];
  rows.forEach((y, r) => {
    g.fillStyle = cobalt;
    g.fillRect(0, y - 7, c.width, 14);
    const n = 24;
    for (let i = 0; i < n; i++) {
      const x = ((i + (r % 2) * 0.5) / n) * c.width;
      g.beginPath();
      g.arc(x, y + 24, 26, Math.PI, 0);
      g.lineWidth = 6;
      g.strokeStyle = cobalt;
      g.stroke();
      g.beginPath();
      g.arc(x, y + 22, 7, 0, Math.PI * 2);
      g.fillStyle = r % 2 ? saffron : cobalt;
      g.fill();
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  r.addColorStop(0, "rgba(4,10,30,0.55)");
  r.addColorStop(1, "rgba(4,10,30,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

interface Pose { x: number; y: number; scale: number; spin: number; tilt: number; set: number }
// One pose per chapter in content.ts.
const POSES: Pose[] = [
  { x: 1.75, y: -0.1, scale: 1.05, spin: -0.5, tilt: 0.06, set: 0 },
  { x: -1.7, y: -0.05, scale: 1.2, spin: 1.1, tilt: -0.12, set: 0 },
  { x: 2.3, y: -1.3, scale: 2.1, spin: 2.5, tilt: 0.08, set: 0 },
  { x: 1.05, y: -0.35, scale: 0.86, spin: 3.3, tilt: 0, set: 1 },
  { x: 0, y: 1.3, scale: 0.5, spin: 4.3, tilt: 0, set: 1 },
];

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);
function poseAt(t: number): Pose {
  const i = Math.min(Math.floor(t), POSES.length - 2);
  const k = ease(THREE.MathUtils.clamp(t - i, 0, 1));
  const a = POSES[i], b = POSES[i + 1];
  return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), scale: mix(a.scale, b.scale, k), spin: mix(a.spin, b.spin, k), tilt: mix(a.tilt, b.tilt, k), set: mix(a.set, b.set, k) };
}

function Ceramics() {
  const group = useRef<THREE.Group>(null);
  const vase = useRef<THREE.Mesh>(null);
  const bowl = useRef<THREE.Group>(null);
  const cup = useRef<THREE.Group>(null);
  const current = useRef(-1);
  const invalidate = useThree((s) => s.invalidate);
  const viewport = useThree((s) => s.viewport);
  const reduced = useMemo(prefersReducedMotion, []);

  const { vaseGeo, bowlGeo, cupGeo, material, shadow } = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({ map: glazeTexture(), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
    return { vaseGeo: lathe(VASE), bowlGeo: lathe(BOWL), cupGeo: lathe(CUP), material, shadow: shadowTexture() };
  }, []);

  useFrame((_, dt) => {
    const steps = POSES.length - 1;
    const raw = scroll.progress * steps;
    const target = reduced ? Math.round(raw) : raw;
    current.current = current.current < 0 || reduced ? target : THREE.MathUtils.damp(current.current, target, 5, Math.min(dt, 0.05));
    if (Math.abs(current.current - target) > 0.0005) invalidate();

    const p = poseAt(current.current);
    const portrait = isPortrait();
    const g = group.current!;
    // Landscape: keep the piece beside the text on narrower screens. Portrait: top half, with the text below it.
    const squeeze = Math.min(viewport.aspect / 1.6, 1);
    g.position.set(portrait ? 0 : p.x * squeeze, portrait ? 0.95 + Math.max(p.y * 0.25, 0) : p.y, 0);
    g.scale.setScalar(portrait ? Math.min(p.scale, 1.05) * mix(0.56, 0.44, p.set) : p.scale * squeeze);
    g.rotation.z = p.tilt;
    vase.current!.rotation.y = p.spin;

    // The bowl and cup slide in from behind the vase on the "set" chapter.
    const s = p.set;
    bowl.current!.position.set(mix(0, 1.45, s), 0, mix(-1.8, 0.5, s));
    bowl.current!.scale.setScalar(Math.max(s, 0.001));
    bowl.current!.rotation.y = -p.spin;
    cup.current!.position.set(mix(0, -1.25, s), 0, mix(-1.8, 0.7, s));
    cup.current!.scale.setScalar(Math.max(s, 0.001));
    cup.current!.rotation.y = p.spin * 0.8;
  });

  return (
    <group ref={group}>
      <group position={[0, -1.32, 0]}>
        <mesh ref={vase} geometry={vaseGeo} material={material} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} scale={2.6} renderOrder={-1}>
          <planeGeometry />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} />
        </mesh>
        <group ref={bowl} visible>
          <mesh geometry={bowlGeo} material={material} />
        </group>
        <group ref={cup}>
          <mesh geometry={cupGeo} material={material} />
        </group>
      </group>
    </group>
  );
}

export default function Scene() {
  return (
    <Stage fov={30} z={8.4}>
      <directionalLight position={[3, 5, 4]} intensity={1.5} />
      <ambientLight intensity={0.35} />
      <Environment frames={1} resolution={256}>
        <Lightformer form="rect" intensity={3.2} position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 1, 3]} rotation={[0, Math.PI / 2, 0]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#ffd9a0" position={[6, 0, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[2, 8, 1]} />
      </Environment>
      <Ceramics />
    </Stage>
  );
}
