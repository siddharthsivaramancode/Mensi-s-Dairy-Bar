// Interactive 3D treats (React Three Fiber). One stage component renders a model (cone | shake | sundae) with an
// optional orbit of scoops and toppings. Interaction: drag sideways to spin (with inertia), drag up/down to tilt,
// tap for a squish + sprinkle burst + orbit kick, and on desktop the model leans toward the cursor.
// Vertical swipes still scroll the page on phones (touch-action: pan-y). Pauses off-screen.
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows, RoundedBox } from "@react-three/drei";

const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPRINKLE_COLORS = ["#D21F2E", "#E9B23A", "#4FB3A0", "#7FB3E8", "#FFFFFF", "#F1AFA8", "#8C5BD6"];

/* ---------- textures (generated once, shared) ---------- */
let _waffle, _straw;
function waffleTexture() {
  if (_waffle) return _waffle;
  const s = 256, c = document.createElement("canvas"); c.width = c.height = s;
  const g = c.getContext("2d");
  const grd = g.createLinearGradient(0, 0, s, s); grd.addColorStop(0, "#E2AE68"); grd.addColorStop(1, "#D29550");
  g.fillStyle = grd; g.fillRect(0, 0, s, s);
  const step = s / 4; g.lineCap = "round";
  for (const dir of [1, -1]) for (let i = -4; i <= 8; i++) {
    const x0 = i * step;
    g.strokeStyle = "rgba(140,76,28,.85)"; g.lineWidth = 14;
    g.beginPath(); g.moveTo(x0, dir > 0 ? 0 : s); g.lineTo(x0 + s, dir > 0 ? s : 0); g.stroke();
    g.strokeStyle = "rgba(255,226,170,.35)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x0 + 9, dir > 0 ? 0 : s); g.lineTo(x0 + 9 + s, dir > 0 ? s : 0); g.stroke();
  }
  _waffle = new THREE.CanvasTexture(c);
  _waffle.wrapS = _waffle.wrapT = THREE.RepeatWrapping; _waffle.colorSpace = THREE.SRGBColorSpace; _waffle.anisotropy = 4;
  return _waffle;
}
function strawTexture() {
  if (_straw) return _straw;
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d"); g.fillStyle = "#FFFCF5"; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#D21F2E"; g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 0); g.lineTo(64, 32); g.lineTo(64, 64); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 64); g.lineTo(0, 64); g.fill();
  _straw = new THREE.CanvasTexture(c); _straw.wrapS = _straw.wrapT = THREE.RepeatWrapping; _straw.repeat.set(2, 10); _straw.colorSpace = THREE.SRGBColorSpace;
  return _straw;
}

/* ---------- shared geometry/material helpers ---------- */
function scoopGeometry(r, seed = 0, skirt = true) {
  const geo = new THREE.SphereGeometry(r, 80, 56);
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize(), th = Math.atan2(n.z, n.x);
    let k = 1 + 0.035 * Math.sin(5 * n.x + seed) * Math.sin(6 * n.y + seed * 0.7) * Math.sin(5 * n.z + 1.3)
      + 0.018 * Math.sin(13 * n.x + 2 * seed) * Math.sin(11 * n.z + seed);
    let y = n.y * 0.92;
    if (skirt) {
      const band = Math.max(0, 1 - Math.abs(n.y + 0.42) / 0.26);
      k += band * (0.12 + 0.07 * Math.sin(9 * th + seed));
      if (n.y < -0.55) { y = -0.55 * 0.92 - (n.y + 0.55) * 0.25; k *= 0.92; }
    }
    p.setXYZ(i, n.x * r * k, y * r * (skirt ? 1 : k), n.z * r * k);
  }
  geo.computeVertexNormals();
  return geo;
}
const cream = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.8, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.5 });
const glass = () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.06, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y)), seg);

function Sprinkles({ r, count = 80, seed = 1, minY = 0.15, squashY = 0.92 }) {
  const ref = useRef();
  useEffect(() => {
    const m = ref.current, o = new THREE.Object3D(), col = new THREE.Color();
    let s = seed * 9301;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < count; i++) {
      let n;
      do { n = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(); } while (n.y < minY);
      o.position.copy(n).multiplyScalar(r * 0.97).setY(n.y * r * squashY);
      o.lookAt(o.position.clone().add(n)); o.rotateX(Math.PI / 2); o.rotateY(rnd() * Math.PI); o.rotateZ(Math.PI / 2);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(SPRINKLE_COLORS[i % SPRINKLE_COLORS.length]));
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [r, count, seed, minY, squashY]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <capsuleGeometry args={[r * 0.035, r * 0.13, 4, 8]} />
      <meshStandardMaterial roughness={0.35} />
    </instancedMesh>
  );
}

function Cherry({ scale = 1, ...props }) {
  const stem = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(0.03, 0.3, 0), new THREE.Vector3(0.12, 0.44, 0.02)]), 20, 0.014, 8), []);
  return (
    <group scale={scale} {...props}>
      <mesh><sphereGeometry args={[0.16, 40, 32]} /><meshPhysicalMaterial color="#C8102E" roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} /></mesh>
      <mesh geometry={stem}><meshStandardMaterial color="#5B3A1E" roughness={0.7} /></mesh>
    </group>
  );
}

// soft-serve style whipped swirl: stacked, shrinking tori + a tip
function Swirl({ r = 0.6, color = "#FFF6E8", y = 0 }) {
  const mat = useMemo(() => cream(color), [color]);
  const rings = [[1, 0], [0.78, 0.2], [0.56, 0.37], [0.34, 0.5]];
  return (
    <group position={[0, y, 0]}>
      {rings.map(([k, dy], i) => (
        <mesh key={i} material={mat} position={[0, dy * r * 1.6, 0]} rotation={[Math.PI / 2, 0, i * 0.7]}>
          <torusGeometry args={[r * k * 0.72, r * k * 0.34, 20, 48]} />
        </mesh>
      ))}
      <mesh material={mat} position={[0, r * 1.02, 0]}><coneGeometry args={[r * 0.2, r * 0.42, 24]} /></mesh>
    </group>
  );
}

/* ---------- models (each ~4 units tall, centered near y=0) ---------- */
export const MODEL_INFO = { cone: { burstY: 1.9 }, shake: { burstY: 1.8 }, sundae: { burstY: 1.4 }, softcone: { burstY: 1.4 }, cup: { burstY: 1.4 },
  tub: { burstY: 0.9 }, snowcone: { burstY: 1.2 }, slushie: { burstY: 1.3 }, split: { burstY: 1.0 }, cake: { burstY: 1.0 } };

function ConeModel({ colors = ["#F6A3B6", "#FFF0D2"] }) {
  const tex = waffleTexture();
  const geo = useMemo(() => ({
    cone: lathe(Array.from({ length: 25 }, (_, i) => [0.6 * (i / 24), -1.75 + 1.9 * (i / 24)]), 72),
    s1: scoopGeometry(0.66, 1.7), s2: scoopGeometry(0.56, 4.2),
  }), []);
  const mats = useMemo(() => {
    const t = tex.clone(); t.repeat.set(7, 3.2); t.needsUpdate = true;
    return { cone: new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.5, roughness: 0.78 }), rim: new THREE.MeshStandardMaterial({ color: "#E6B26C", roughness: 0.7 }), m1: cream(colors[0]), m2: cream(colors[1]) };
  }, [tex, colors[0], colors[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <mesh geometry={geo.cone} material={mats.cone} />
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.rim}><torusGeometry args={[0.61, 0.055, 16, 72]} /></mesh>
      <mesh geometry={geo.s1} material={mats.m1} position={[0, 0.6, 0]} />
      {[0.3, 1.6, 2.7, 4.1, 5.3].map((a, i) => (
        <mesh key={i} material={mats.m1} position={[Math.cos(a) * 0.6, 0.18 - (i % 2) * 0.08, Math.sin(a) * 0.6]} rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}>
          <capsuleGeometry args={[0.06, 0.16 + (i % 3) * 0.08, 6, 12]} />
        </mesh>
      ))}
      <mesh geometry={geo.s2} material={mats.m2} position={[0, 1.3, 0]} />
      <group position={[0, 1.3, 0]}><Sprinkles r={0.56} count={90} seed={3} minY={-0.05} /></group>
      <Cherry position={[0.04, 1.78, 0.02]} rotation={[0, 0, -0.15]} scale={1.15} />
    </group>
  );
}

function ShakeModel({ colors = ["#A9D6BE", "#FFF6E8"], opts = {} }) {
  const float = !!opts.float;
  const geo = useMemo(() => {
    const prof = (off, top) => Array.from({ length: 21 }, (_, i) => { const t = i / 20, y = -1.45 + (top + 1.45) * t; return [0.48 + 0.3 * t + off, y]; });
    return {
      cup: lathe([[0, -1.45], ...prof(0, 0.75)], 64),
      liquid: lathe([[0, -1.4], ...prof(-0.04, 0.6), [0, 0.6]], 64),
      foot: new THREE.CylinderGeometry(0.42, 0.5, 0.12, 48),
      rim: new THREE.TorusGeometry(0.785, 0.02, 10, 64),
      scoop: scoopGeometry(0.5, 2.7, false),
    };
  }, []);
  const mats = useMemo(() => ({
    glass: glass(),
    liquid: float ? new THREE.MeshPhysicalMaterial({ color: colors[0], roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.92 }) : cream(colors[0]),
    straw: new THREE.MeshStandardMaterial({ map: strawTexture(), roughness: 0.4 }),
    scoop: cream("#FFF3DC"), foam: cream("#EAD3B0"),
  }), [colors[0], float]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={[0, -0.1, 0]}>
      <mesh geometry={geo.liquid} material={mats.liquid} />
      <mesh geometry={geo.cup} material={mats.glass} renderOrder={2} />
      <mesh geometry={geo.foot} material={mats.glass} position={[0, -1.5, 0]} renderOrder={2} />
      <mesh geometry={geo.rim} material={mats.glass} position={[0, 0.75, 0]} rotation={[Math.PI / 2, 0, 0]} />
      {float ? (
        <group>
          <mesh material={mats.foam} position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.56, 0.14, 16, 48]} /></mesh>
          <mesh material={mats.foam} position={[0, 0.6, 0]} scale={[0.7, 0.12, 0.7]}><sphereGeometry args={[1, 32, 16]} /></mesh>
          <mesh geometry={geo.scoop} material={mats.scoop} position={[0.05, 0.98, 0]} />
        </group>
      ) : (
        <group>
          <Swirl r={0.66} color={colors[1] || "#FFF6E8"} y={0.62} />
          {opts.sprinkles !== false && <group position={[0, 0.62, 0]}><Sprinkles r={0.62} count={50} seed={5} minY={0.25} squashY={1.5} /></group>}
          <Cherry position={[-0.02, 1.88, 0]} scale={1.1} />
        </group>
      )}
      <mesh material={mats.straw} position={[0.32, 1.1, 0.05]} rotation={[0, 0, -0.32]}><cylinderGeometry args={[0.06, 0.06, 2.4, 20, 1, true]} /></mesh>
    </group>
  );
}

function Nuts({ r = 0.45, y = 0, count = 28, seed = 4 }) {
  const ref = useRef();
  useEffect(() => {
    const m = ref.current, o = new THREE.Object3D(), col = new THREE.Color();
    let s = seed * 7919;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
      o.position.set(Math.cos(a) * d, y + (1 - d / r) * r * 0.55 + 0.04, Math.sin(a) * d);
      o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); o.scale.setScalar(0.7 + rnd() * 0.6); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(i % 3 ? "#C99A62" : "#E2BE8A"));
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [r, y, count, seed]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <dodecahedronGeometry args={[0.06, 0]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

function SundaeModel({ colors = ["#FFE3A6", "#F6A3B6", "#6B3B22"], opts = {} }) {
  const whip = opts.whip !== false, sauceC = opts.sauce || "#5A2A12";
  const geo = useMemo(() => {
    const bowl = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; bowl.push([0.1 + 0.9 * Math.sin(t * Math.PI / 2), -1.0 + 0.95 * Math.pow(t, 1.4)]); }
    return {
      dish: lathe([[0, -1.82], [0.6, -1.82], [0.6, -1.76], [0.1, -1.68], [0.07, -1.6], [0.07, -1.05], ...bowl], 72),
      fill: lathe([[0, -0.95], ...bowl.slice(0, 18).map(([r, y]) => [r - 0.05, y]), [0, bowl[17][1]]], 64),
      s: [scoopGeometry(0.46, 1.1, false), scoopGeometry(0.46, 3.3, false), scoopGeometry(0.44, 5.9, false)],
    };
  }, []);
  const mats = useMemo(() => ({ glass: glass(), a: cream(colors[0]), b: cream(colors[1] || colors[0]), c: cream(colors[2] || colors[0]),
    sauce: new THREE.MeshPhysicalMaterial({ color: sauceC, roughness: 0.2, clearcoat: 1 }) }), [colors[0], colors[1], colors[2], sauceC]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={[0, 0.05, 0]}>
      <mesh geometry={geo.fill} material={mats.a} />
      <mesh geometry={geo.dish} material={mats.glass} renderOrder={2} />
      <mesh geometry={geo.s[0]} material={mats.a} position={[-0.36, 0.12, 0.12]} />
      <mesh geometry={geo.s[1]} material={mats.b} position={[0.38, 0.1, -0.08]} />
      <mesh geometry={geo.s[2]} material={mats.c} position={[0, 0.62, 0.02]} />
      {[0.2, 1.4, 2.5, 3.6, 4.8].map((a, i) => (
        <mesh key={i} material={mats.sauce} position={[Math.cos(a) * 0.36, 0.42 - (i % 2) * 0.1, 0.02 + Math.sin(a) * 0.36]}>
          <capsuleGeometry args={[0.05, 0.22 + (i % 3) * 0.06, 6, 10]} />
        </mesh>
      ))}
      <mesh material={mats.sauce} position={[0, 0.98, 0.02]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.06, 12, 40]} /></mesh>
      {opts.lab && <mesh material={mats.sauce} position={[0, 0.62, 0.02]}><sphereGeometry args={[0.475, 40, 20, 0, Math.PI * 2, 0, 1.05]} /></mesh>}
      {opts.lab && [0.6, 1.9, 3.1, 4.4, 5.6].map((a, i) => (
        <mesh key={"d" + i} material={mats.sauce} position={[Math.cos(a) * 0.41, 0.36 - (i % 2) * 0.08, 0.02 + Math.sin(a) * 0.41]}><capsuleGeometry args={[0.05, 0.2 + (i % 3) * 0.07, 6, 10]} /></mesh>
      ))}
      {whip && <Swirl r={0.3} y={0.98} />}
      {opts.nuts && <group position={[0, 0.62, 0.02]} scale={1.15}><Nuts r={0.4} y={0.1} count={34} /></group>}
      {!opts.lab && <group position={[0, 0.62, 0.02]}><Sprinkles r={0.44} count={40} seed={9} minY={0.3} squashY={1} /></group>}
      <Cherry position={[0, whip ? 1.42 : 1.12, 0.02]} scale={1} />
    </group>
  );
}

/* ---------- soft serve: a helix tube in half-turn segments (alternating colors = swirl) ---------- */
function SoftServe({ colors, R = 0.6, H = 1.05, turns = 3.4, y = 0 }) {
  const a = colors[0], b = colors[1] || colors[0];
  const geos = useMemo(() => {
    const N = Math.ceil(turns * 2), out = [];
    const at = (t) => { const ang = t * turns * Math.PI * 2, r = R * Math.pow(1 - t, 0.9) * 0.8 + 0.03; return new THREE.Vector3(Math.cos(ang) * r, t * H, Math.sin(ang) * r); };
    for (let i = 0; i < N; i++) {
      const t0 = Math.max(0, i / N - 0.012), t1 = Math.min(0.95, (i + 1) / N + 0.012);
      if (t0 >= t1) continue;
      const pts = [];
      for (let k = 0; k <= 12; k++) pts.push(at(t0 + (t1 - t0) * k / 12));
      out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, (0.25 - 0.17 * ((t0 + t1) / 2)) * R / 0.6, 16, false));
    }
    return out;
  }, [R, H, turns]);
  const ma = useMemo(() => cream(a), [a]);
  const mb = useMemo(() => cream(b), [b]);
  return (
    <group position={[0, y, 0]}>
      <mesh material={ma} position={[0, H * 0.26, 0]} scale={[R * 0.8, H * 0.32, R * 0.8]}><sphereGeometry args={[1, 32, 24]} /></mesh>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={i % 2 ? mb : ma} />)}
      <mesh material={geos.length % 2 ? mb : ma} position={[0.02, H * 0.97, 0]} rotation={[0, 0, -0.4]}><coneGeometry args={[0.07 * R / 0.6, 0.22, 16]} /></mesh>
    </group>
  );
}

function SoftConeModel({ colors = ["#FFF3DC"], opts = {} }) {
  const waffle = !!opts.waffle;
  const tex = waffleTexture();
  const rim = waffle ? 0.72 : 0.6, top = waffle ? 0.25 : 0.15;
  const geo = useMemo(() => lathe(Array.from({ length: 25 }, (_, i) => [rim * (i / 24), -1.75 + (top + 1.75) * (i / 24)]), 72), [rim, top]);
  const mats = useMemo(() => {
    const t = tex.clone(); t.repeat.set(waffle ? 9 : 7, waffle ? 3.8 : 3.2); t.needsUpdate = true;
    return {
      cone: new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: waffle ? 4 : 2.5, roughness: 0.78, color: waffle ? "#E9C08A" : "#ffffff" }),
      rim: new THREE.MeshStandardMaterial({ color: waffle ? "#C98B4F" : "#E6B26C", roughness: 0.7 }),
    };
  }, [tex, waffle]);
  return (
    <group>
      <mesh geometry={geo} material={mats.cone} />
      <mesh position={[0, top, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.rim}><torusGeometry args={[rim + 0.01, waffle ? 0.075 : 0.055, 16, 72]} /></mesh>
      <SoftServe colors={colors} R={rim} H={waffle ? 1.3 : 1.2} y={top - 0.04} />
    </group>
  );
}

function CupModel({ colors = ["#FFF3DC"] }) {
  const geo = useMemo(() => lathe([[0, -1.2], [0.42, -1.2], [0.62, 0.1], [0.6, 0.1], [0.4, -1.16], [0, -1.16]], 64), []);
  const mats = useMemo(() => ({ cup: new THREE.MeshStandardMaterial({ color: "#FFFCF5", roughness: 0.6, side: THREE.DoubleSide }), red: new THREE.MeshStandardMaterial({ color: "#D21F2E", roughness: 0.5 }) }), []);
  return (
    <group position={[0, 0.2, 0]}>
      <mesh geometry={geo} material={mats.cup} />
      <mesh material={mats.red} position={[0, -0.55, 0]}><cylinderGeometry args={[0.535, 0.505, 0.2, 48, 1, true]} /></mesh>
      <mesh material={mats.red} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.61, 0.03, 10, 64]} /></mesh>
      <SoftServe colors={colors} R={0.56} H={1.05} y={0.06} />
      <mesh material={mats.red} position={[0.3, 0.75, 0.15]} rotation={[0.2, 0, -0.5]}><boxGeometry args={[0.07, 0.9, 0.02]} /></mesh>
    </group>
  );
}

function TubModel({ colors = ["#FFF3DC"] }) {
  const geo = useMemo(() => ({
    tub: lathe([[0, -1.1], [0.6, -1.1], [0.74, 0.35], [0.7, 0.35], [0.57, -1.05], [0, -1.05]], 64),
    mound: scoopGeometry(0.7, 6.1, false),
  }), []);
  const mats = useMemo(() => ({ tub: new THREE.MeshStandardMaterial({ color: "#FFFCF5", roughness: 0.55, side: THREE.DoubleSide }), red: new THREE.MeshStandardMaterial({ color: "#D21F2E", roughness: 0.5 }),
    a: cream(colors[0]), b: cream(colors[1] || colors[0]) }), [colors[0], colors[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={[0, 0.15, 0]}>
      <mesh geometry={geo.tub} material={mats.tub} />
      <mesh material={mats.red} position={[0, -0.4, 0]}><cylinderGeometry args={[0.67, 0.635, 0.42, 48, 1, true]} /></mesh>
      <mesh geometry={geo.mound} material={mats.a} position={[0, 0.32, 0]} scale={[1, 0.5, 1]} />
      {colors[1] && <mesh geometry={geo.mound} material={mats.b} position={[0.18, 0.4, 0.1]} scale={[0.55, 0.35, 0.55]} />}
      <mesh material={mats.tub} position={[0.95, -0.35, -0.2]} rotation={[0, 0.4, 1.35]}><cylinderGeometry args={[0.76, 0.76, 0.07, 48]} /></mesh>
    </group>
  );
}

function SnowConeModel() {
  const geo = useMemo(() => ({ holder: lathe([[0.02, -1.6], [0.58, 0], [0.555, 0], [0.01, -1.55]], 48), ice: scoopGeometry(0.72, 8.3, false) }), []);
  const mats = useMemo(() => ({ paper: new THREE.MeshStandardMaterial({ color: "#FFFCF5", roughness: 0.7, side: THREE.DoubleSide }),
    ice: new THREE.MeshPhysicalMaterial({ color: "#F2F7FB", roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#ffffff"), clearcoat: 0.2 }) }), []);
  return (
    <group position={[0, 0.1, 0]}>
      <mesh geometry={geo.holder} material={mats.paper} />
      <mesh geometry={geo.ice} material={mats.ice} position={[0, 0.42, 0]} scale={[1, 0.95, 1]} />
    </group>
  );
}

function SlushModel({ colors = ["#D7263D"], opts = {} }) {
  const geo = useMemo(() => {
    const prof = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [0.45 + 0.25 * t, -1.4 + 2.1 * t]; });
    return {
      cup: lathe([[0, -1.4], ...prof], 48),
      fill: lathe([[0, -1.36], ...prof.map(([r, y]) => [r - 0.03, Math.min(y, 0.62)]), [0, 0.62]], 48),
      dome: new THREE.SphereGeometry(0.72, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      ice: scoopGeometry(0.66, 3.9, false),
    };
  }, []);
  const mats = useMemo(() => ({
    glass: glass(),
    fill: new THREE.MeshPhysicalMaterial({ color: colors[0], roughness: 0.55, clearcoat: 0.6, sheen: 0.6, sheenColor: new THREE.Color(opts.frosty ? "#F3E6D8" : "#ffffff") }),
    straw: new THREE.MeshStandardMaterial({ map: strawTexture(), roughness: 0.4 }),
  }), [colors[0], opts.frosty]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <mesh geometry={geo.fill} material={mats.fill} />
      <mesh geometry={geo.ice} material={mats.fill} position={[0, 0.66, 0]} scale={[1, 0.5, 1]} />
      <mesh geometry={geo.cup} material={mats.glass} renderOrder={2} />
      <mesh geometry={geo.dome} material={mats.glass} position={[0, 0.72, 0]} renderOrder={3} />
      <mesh material={mats.glass} position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.72, 0.035, 10, 48]} /></mesh>
      <mesh material={mats.straw} position={[0.12, 1.25, 0]} rotation={[0, 0, -0.12]}><cylinderGeometry args={[0.06, 0.06, 2.4, 20, 1, true]} /></mesh>
    </group>
  );
}

function SplitModel() {
  const geo = useMemo(() => {
    const bowl = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; bowl.push([0.15 + 0.85 * Math.sin(t * Math.PI / 2), -0.9 + 0.6 * t]); }
    return { boat: lathe([[0, -0.9], ...bowl], 64), s: [scoopGeometry(0.4, 1.3, false), scoopGeometry(0.42, 2.9, false), scoopGeometry(0.4, 4.4, false)] };
  }, []);
  const mats = useMemo(() => ({ glass: glass(), banana: new THREE.MeshStandardMaterial({ color: "#F4DA7A", roughness: 0.55 }),
    v: cream("#FFF3DC"), c: cream("#6B3B22"), st: cream("#F6A3B6"), sauce: new THREE.MeshPhysicalMaterial({ color: "#4A1F0E", roughness: 0.2, clearcoat: 1 }) }), []);
  const trio = [[-0.75, mats.st], [0, mats.v], [0.75, mats.c]];
  return (
    <group position={[0, -0.1, 0]} scale={1.1}>
      <mesh geometry={geo.boat} material={mats.glass} scale={[1.9, 1, 0.75]} renderOrder={2} />
      {[-0.42, 0.42].map((z) => <mesh key={z} material={mats.banana} position={[0, -0.35, z]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]}><capsuleGeometry args={[0.15, 2.3, 8, 16]} /></mesh>)}
      {trio.map(([x, m], i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh geometry={geo.s[i]} material={m} position={[0, 0.05, 0]} />
          <mesh material={mats.sauce} position={[0.1, -0.12, 0.3]}><capsuleGeometry args={[0.045, 0.18, 6, 10]} /></mesh>
          <Swirl r={0.2} y={0.4} />
          <Cherry position={[0, 0.78, 0]} scale={0.7} />
        </group>
      ))}
    </group>
  );
}

function CakeModel() {
  const mats = useMemo(() => ({ cake: new THREE.MeshStandardMaterial({ color: "#4A2617", roughness: 0.9 }), cream: cream("#FFF3DC"),
    fudge: new THREE.MeshPhysicalMaterial({ color: "#2E1208", roughness: 0.15, clearcoat: 1 }), plate: new THREE.MeshStandardMaterial({ color: "#FFFCF5", roughness: 0.4 }) }), []);
  const drips = [[-0.5, 0.55], [0.1, 0.55], [0.55, 0.55], [-0.2, -0.55], [0.45, -0.55]];
  return (
    <group position={[0, -0.2, 0]}>
      <mesh material={mats.plate} position={[0, -0.82, 0]}><cylinderGeometry args={[1.25, 1.1, 0.08, 64]} /></mesh>
      <RoundedBox args={[1.4, 0.4, 1.05]} radius={0.05} position={[0, -0.56, 0]} material={mats.cake} />
      <RoundedBox args={[1.36, 0.36, 1.02]} radius={0.12} position={[0, -0.18, 0]} material={mats.cream} />
      <RoundedBox args={[1.4, 0.4, 1.05]} radius={0.05} position={[0, 0.2, 0]} material={mats.cake} />
      <RoundedBox args={[1.44, 0.1, 1.09]} radius={0.04} position={[0, 0.44, 0]} material={mats.fudge} />
      {drips.map(([x, z], i) => (
        <mesh key={i} material={mats.fudge} position={[x, 0.28 - (i % 2) * 0.06, z]}><capsuleGeometry args={[0.045, 0.22 + (i % 3) * 0.05, 6, 10]} /></mesh>
      ))}
      <Swirl r={0.32} y={0.5} />
      <Cherry position={[0, 1.0, 0]} />
    </group>
  );
}

const MODELS = { cone: ConeModel, shake: ShakeModel, sundae: SundaeModel, softcone: SoftConeModel, cup: CupModel, tub: TubModel,
  snowcone: SnowConeModel, slushie: SlushModel, split: SplitModel, cake: CakeModel };

/* ---------- sprinkle burst on tap ---------- */
const BURST_N = 70;
function Burst({ ctl, y }) {
  const ref = useRef();
  const st = useMemo(() => ({ p: new Float32Array(BURST_N * 3), v: new Float32Array(BURST_N * 3), r: new Float32Array(BURST_N * 3), life: new Float32Array(BURST_N), seen: 0 }), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    const col = new THREE.Color();
    for (let i = 0; i < BURST_N; i++) ref.current.setColorAt(i, col.set(SPRINKLE_COLORS[i % SPRINKLE_COLORS.length]));
    ref.current.instanceColor.needsUpdate = true;
  }, []);
  useFrame((_, dt) => {
    const c = ctl.current, m = ref.current;
    dt = Math.min(dt, 0.05);
    if (c.poke !== st.seen) {
      st.seen = c.poke;
      for (let i = 0; i < BURST_N; i++) {
        const a = Math.random() * Math.PI * 2, sp = 1.6 + Math.random() * 2.6;
        st.p.set([0, y, 0], i * 3);
        st.v.set([Math.cos(a) * sp, 2.5 + Math.random() * 3.2, Math.sin(a) * sp], i * 3);
        st.r.set([Math.random() * 6, Math.random() * 6, Math.random() * 6], i * 3);
        st.life[i] = 1.3 + Math.random() * 0.6;
      }
    }
    let any = false;
    for (let i = 0; i < BURST_N; i++) {
      const L = st.life[i];
      if (L <= 0) { o.scale.setScalar(0); o.position.set(0, -99, 0); }
      else {
        any = true; st.life[i] = L - dt;
        st.v[i * 3 + 1] -= 9 * dt;
        for (let k = 0; k < 3; k++) { st.p[i * 3 + k] += st.v[i * 3 + k] * dt; st.r[i * 3 + k] += dt * 8; }
        o.position.set(st.p[i * 3], st.p[i * 3 + 1], st.p[i * 3 + 2]);
        o.rotation.set(st.r[i * 3], st.r[i * 3 + 1], st.r[i * 3 + 2]);
        o.scale.setScalar(Math.min(1, L * 2));
      }
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.visible = any;
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[null, null, BURST_N]} visible={false} frustumCulled={false}>
      <capsuleGeometry args={[0.025, 0.09, 4, 8]} />
      <meshStandardMaterial roughness={0.35} />
    </instancedMesh>
  );
}

/* ---------- orbit of scoops and toppings ---------- */
function Orbiter({ i, n, radius, children }) {
  const ref = useRef();
  const a0 = (i / n) * Math.PI * 2;
  useFrame((state) => {
    const t = state.clock.elapsedTime, R = radius.current;
    ref.current.position.set(Math.cos(a0) * R, Math.sin(t * 1.1 + i) * 0.12, Math.sin(a0) * R);
    if (!reduce) { ref.current.rotation.y = t * 0.6 + i; ref.current.rotation.x = Math.sin(t * 0.7 + i) * 0.4; }
  });
  return <group ref={ref}>{children}</group>;
}

function Orbit({ ctl, base = 1.95, palette }) {
  const ring = useRef(), radius = useRef(base), rv = useRef(0), seen = useRef(0);
  const tex = waffleTexture();
  const mini = useMemo(() => scoopGeometry(0.24, 2.2, false), []);
  const mats = useMemo(() => ({ a: cream(palette[0]), b: cream(palette[1]), c: cream("#6B3B22"), d: cream("#FFF0D2") }), [palette[0], palette[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const waferMat = useMemo(() => { const t = tex.clone(); t.repeat.set(3, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 }); }, [tex]);
  const items = [
    <mesh geometry={mini} material={mats.b} />,
    <Cherry scale={0.9} />,
    <mesh rotation={[0.3, 0, 1]}><capsuleGeometry args={[0.045, 0.26, 6, 12]} /><meshStandardMaterial color="#7FB3E8" roughness={0.35} /></mesh>,
    <group><mesh geometry={mini} material={mats.c} /><group scale={0.42}><Sprinkles r={0.57} count={24} seed={7} minY={0.1} /></group></group>,
    <mesh rotation={[0.2, 0, Math.PI / 2.4]} material={waferMat}><cylinderGeometry args={[0.07, 0.07, 0.62, 24]} /></mesh>,
    <mesh geometry={mini} material={mats.a} />,
    <RoundedBox args={[0.3, 0.3, 0.12]} radius={0.04} smoothness={4}><meshStandardMaterial color="#4A2617" roughness={0.45} /></RoundedBox>,
    <Cherry scale={0.75} />,
    <mesh rotation={[1, 0.2, 0.4]}><capsuleGeometry args={[0.045, 0.26, 6, 12]} /><meshStandardMaterial color="#E9B23A" roughness={0.35} /></mesh>,
    <mesh geometry={mini} material={mats.d} />,
  ];
  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const c = ctl.current;
    if (c.poke !== seen.current) { seen.current = c.poke; rv.current += 3.2; }      // tap: fling outward
    rv.current += (base - radius.current) * 40 * dt; rv.current *= Math.pow(0.02, dt); // spring back
    radius.current += rv.current * dt;
    ring.current.rotation.y -= dt * ((reduce ? 0 : 0.28) + Math.min(3, Math.abs(c.vel) * 0.35));
  });
  return (
    <group rotation={[0.42, 0, -0.16]} position={[0, 0.25, 0]}>
      <group ref={ring}>{items.map((it, i) => <Orbiter key={i} i={i} n={items.length} radius={radius}>{it}</Orbiter>)}</group>
    </group>
  );
}

/* ---------- the spinning, squishable holder ---------- */
function Spinner({ ctl, model, colors, opts, bump = 0, autoSpin }) {
  const sc = useRef(opts?.scale ?? 1), bumpSeen = useRef(bump);
  const g = useRef(), squish = useRef(), pop = useRef(0), seen = useRef(0), pokeAt = useRef(-10), rot = useRef(0.5), tilt = useRef(0), lean = useRef(0);
  const shown = useRef(model);
  if (shown.current !== model) { shown.current = model; pop.current = 0; }
  const M = MODELS[model] || ConeModel;
  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05);
    const c = ctl.current, t = state.clock.elapsedTime;
    if (c.poke !== seen.current) { seen.current = c.poke; pokeAt.current = t; }
    if (bump !== bumpSeen.current) { bumpSeen.current = bump; pokeAt.current = t; }
    sc.current += ((opts?.scale ?? 1) - sc.current) * Math.min(1, dt * (reduce ? 60 : 7));
    rot.current += c.spinDelta; c.spinDelta = 0;
    if (!c.down) { rot.current += c.vel * dt; c.vel *= Math.pow(0.08, dt); }
    if (autoSpin && !reduce && !c.down) rot.current += dt * 0.32;
    // pop-in when the model changes (springy overshoot)
    pop.current = Math.min(1, pop.current + dt * 1.6);
    const p = pop.current, ease = reduce ? 1 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
    g.current.rotation.y = rot.current + (reduce ? 0 : (1 - p) * 2.4);
    // tilt: follows vertical drag while held, leans toward the cursor otherwise
    const tt = c.down ? c.tilt : c.hy * 0.18;
    tilt.current += (tt - tilt.current) * Math.min(1, dt * 6);
    lean.current += ((c.down ? 0 : -c.hx * 0.14) - lean.current) * Math.min(1, dt * 6);
    g.current.parent.rotation.set(tilt.current, 0, lean.current);
    // squash and stretch after a tap
    const k = t - pokeAt.current, sq = k < 1.4 ? Math.sin(k * 16) * Math.exp(-k * 4) * 0.16 : 0;
    const e2 = ease * sc.current;
    squish.current.scale.set(e2 * (1 + sq * 0.6), e2 * (1 - sq), e2 * (1 + sq * 0.6));
    g.current.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.05;
  });
  return (
    <group>
      <group ref={g}>
        <group ref={squish} position={[0, -1.7, 0]}><group position={[0, 1.7, 0]}><M colors={colors} opts={opts || {}} /></group></group>
      </group>
    </group>
  );
}

function Rig({ zoom = 1 }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const z = 9.6 / zoom;
    camera.position.set(0, 0.6, aspect < 1 ? z / Math.max(0.62, aspect) : z);
    camera.lookAt(0, 0.15, 0); camera.updateProjectionMatrix();
  }, [camera, size, zoom]);
  return null;
}

function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
}

// pointer controls live on the wrapper div; the scene reads ctl.current every frame
function useControls(wrap, onInteract) {
  const ctl = useRef({ vel: 0, spinDelta: 0, down: false, tilt: 0, hx: 0, hy: 0, poke: 0 });
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    let st = null;
    const down = (e) => {
      if (e.button > 0) return;
      st = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), t0: performance.now(), moved: false, id: e.pointerId };
      ctl.current.down = true; ctl.current.vel = 0;
    };
    const move = (e) => {
      const r = el.getBoundingClientRect(), c = ctl.current;
      if (e.pointerType === "mouse" && !st) {
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        const cl = (v) => Math.max(-1, Math.min(1, v));
        c.hx = inside ? cl(((e.clientX - r.left) / r.width - 0.5) * 2) : 0; c.hy = inside ? cl(((e.clientY - r.top) / r.height - 0.5) * 2) : 0;
      }
      if (!st || e.pointerId !== st.id) return;
      const now = performance.now(), dx = e.clientX - st.lx, dy = e.clientY - st.ly;
      if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 6) { st.moved = true; el.classList.add("is-grabbing"); try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } onInteract?.(); }
      if (st.moved) {
        c.spinDelta += dx * 0.012;
        c.vel = (dx * 0.012) / Math.max(0.008, (now - st.lt) / 1000) * 0.9;
        if (e.pointerType === "mouse") c.tilt = Math.max(-0.5, Math.min(0.5, c.tilt + dy * 0.004));
      }
      st.lx = e.clientX; st.ly = e.clientY; st.lt = now;
    };
    const up = (e) => {
      if (!st || (e.pointerId !== undefined && e.pointerId !== st.id)) return;
      const c = ctl.current;
      if (!st.moved && performance.now() - st.t0 < 400 && e.type === "pointerup") { c.poke++; onInteract?.(); }
      if (performance.now() - st.lt > 90) c.vel = 0; // released while still: no fling
      c.down = false; c.tilt = 0; st = null; el.classList.remove("is-grabbing");
    };
    const leave = () => { ctl.current.hx = 0; ctl.current.hy = 0; };
    const key = (e) => {
      const c = ctl.current;
      if (e.key === "ArrowLeft") { c.vel -= 3; e.preventDefault(); }
      else if (e.key === "ArrowRight") { c.vel += 3; e.preventDefault(); }
      else if (e.key === "Enter" || e.key === " ") { c.poke++; e.preventDefault(); onInteract?.(); }
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave); el.removeEventListener("keydown", key);
    };
  }, [wrap, onInteract]);
  return ctl;
}

/**
 * <TreatStage model="cone|shake|sundae" colors={[...]} orbit palette={[a,b]} zoom={1} label="..." onInteract={fn} />
 */
export default function TreatStage({ model = "cone", colors, opts, bump = 0, orbit = true, palette = ["#F6A3B6", "#A8E3CB"], zoom = 1, label = "3D ice cream", onInteract, className = "" }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  const [ok] = useState(hasWebGL);
  const ctl = useControls(wrap, onInteract);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden));
    io.observe(el);
    const vis = () => { const r = el.getBoundingClientRect(); setVisible(!document.hidden && r.bottom > 0 && r.top < window.innerHeight); };
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);
  if (!ok) return null;
  return (
    <div ref={wrap} className={"treat-stage h-full w-full " + className} style={{ touchAction: "pan-y" }}
      role="img" tabIndex={0} aria-label={`${label}. Drag or use arrow keys to spin; tap or press Enter for sprinkles.`}>
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.6, 9.6], fov: 30 }} style={{ background: "transparent" }}>
        <Rig zoom={zoom} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#FFF6EC" />
        <pointLight position={[-3, 1.5, -2.5]} intensity={12} color="#D21F2E" distance={10} />
        <pointLight position={[3, 0.5, -2]} intensity={9} color="#FFD3A0" distance={10} />
        <group scale={0.92}>
          <Spinner ctl={ctl} model={model} colors={colors} opts={opts} bump={bump} autoSpin />
          <Burst ctl={ctl} y={((MODEL_INFO[model]?.burstY ?? 1.6) + 1.7) * (opts?.scale ?? 1) - 1.7} />
          {orbit && <Orbit ctl={ctl} palette={palette} />}
        </group>
        <ContactShadows position={[0, -2.05, 0]} opacity={0.35} scale={5} blur={3} far={2.5} resolution={256} color="#3A1E12" />
        <Environment resolution={256} frames={1}>
          <mesh scale={30}><sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial color="#EADCCB" side={THREE.BackSide} /></mesh>
          <Lightformer form="rect" intensity={4} position={[-2.6, 1.2, 3]} rotation-y={0.6} scale={[2.2, 5, 1]} />
          <Lightformer form="rect" intensity={2} position={[3, 1.5, 2.4]} rotation-y={-0.8} scale={[0.6, 5, 1]} />
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#FFC46B" position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
          <Lightformer form="rect" intensity={2.4} color="#FF8A9A" position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}
