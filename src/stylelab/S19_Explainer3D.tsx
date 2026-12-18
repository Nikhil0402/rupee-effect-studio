// 19 · 3D Explainer: low-poly 3D worlds with drone-style camera moves and bold word-by-word captions.
// Three scenes: the shop counter (EMIs stack up as coins), the bank vault (three locked costs), the card
// skyscraper (the story). Everything is built from primitives in code: no models, no photos.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useT, p, popIn, Soundtrack, shake, Cue } from "./shared";
import { B, C, F, baseCues, EndSlate, WORDS, meter796 } from "./lib";

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
type V3 = [number, number, number];
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// drone camera: [time, position, target]
const CAM: [number, V3, V3][] = [
  [0, [9, 6, 12], [0, 2, 0]], [B.six, [5, 4.5, 8], [0, 2.2, 0]], [B.why, [-4, 3.5, 7], [1, 2.4, 0]],
  [B.rupees - 0.3, [-1.5, 3.2, 4.2], [2.6, 2.6, 0]], [B.end - 0.1, [-2, 4, 6], [1, 2, 0]],
  // vault
  [B.end + 0.6, [0, 3, 22], [0, 3, 10]], [B.three, [0, 3, 18], [0, 3, 8]], [B.hardest, [5, 3.5, 15], [2, 3, 8]], [B.question, [-3, 2.5, 14], [0, 2.5, 9]], [B.story - 0.1, [0, 3, 12], [0, 3, 8]],
  // city
  [B.story + 0.5, [30, 4, 30], [20, 6, 20]], [B.app, [26, 10, 34], [20, 10, 20]], [B.tag, [24, 16, 28], [20, 14, 20]], [B.store, [16, 6, 28], [20, 6, 20]],
  [B.bigzero, [27, 35, 38], [20, 33, 20]], [B.addup, [12, 8, 32], [20, 4, 22]], [B.catchQ, [34, 30, 44], [20, 10, 18]], [60, [36, 34, 48], [20, 10, 18]],
];
const camAt3 = (t: number) => {
  let i = 0;
  while (i < CAM.length - 1 && t >= CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const cut = [B.end + 0.6, B.story + 0.5].includes(b[0]) ? 0.15 : 1; // fast fly-in between worlds
  const span = Math.max(0.01, b[0] - a[0]);
  const k = ease(Math.min(1, Math.max(0, (t - a[0]) / span)) ** cut);
  return { pos: mix(a[1], b[1], k), look: mix(a[2], b[2], k) };
};
const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  const { pos, look } = camAt3(t);
  const s = shake(t, B.rupees, 0.25, 0.4);
  camera.position.set(pos[0] + s.x, pos[1] + s.y, pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};

const M: React.FC<{ c: string; e?: string; ei?: number }> = ({ c, e, ei = 0 }) => <meshStandardMaterial color={c} flatShading roughness={0.75} emissive={e ?? "#000"} emissiveIntensity={ei} />;
const Coin: React.FC<{ pos: V3; s?: number; c?: string }> = ({ pos, s = 1, c = "#F2B630" }) => (
  <mesh position={pos} scale={[s, s, s]}><cylinderGeometry args={[0.55, 0.55, 0.18, 10]} /><M c={c} e={c} ei={0.15} /></mesh>
);

// ---- scene 1: the shop counter ----
const Shop: React.FC<{ t: number }> = ({ t }) => {
  const drop = p(t, B.rupees - 0.5, 0.5, (x: number) => x * x);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><M c="#C98F5A" /></mesh>
      <mesh position={[0, 4, -6]}><boxGeometry args={[30, 8, 0.4]} /><M c="#E8C99A" /></mesh>
      {/* counter */}
      <mesh position={[0, 0.9, 0]}><boxGeometry args={[8, 1.8, 2.4]} /><M c="#8A5534" /></mesh>
      <mesh position={[0, 1.85, 0]}><boxGeometry args={[8.4, 0.12, 2.8]} /><M c="#5C3820" /></mesh>
      {/* shelves with boxes */}
      {[-9, -6.5, 6.5, 9].map((x, i) => <mesh key={x} position={[x, 2.5 + (i % 2), -5.2]}><boxGeometry args={[1.8, 1.4, 1]} /><M c={["#3B6EA8", "#E6794A", "#3BA99C", "#7A5BB0"][i]} /></mesh>)}
      {/* the giant phone on the counter */}
      <group position={[-2, 1.9 + 1.6, 0]} rotation={[0, 0.35 + Math.sin(t * 0.8) * 0.05, 0]}>
        <mesh><boxGeometry args={[1.7, 3.2, 0.18]} /><M c="#15151A" /></mesh>
        <mesh position={[0, 0, 0.1]}><planeGeometry args={[1.5, 2.9]} /><M c={t > B.zero ? "#FFE14D" : "#F4F1E8"} e={t > B.zero ? "#FFE14D" : "#000"} ei={0.35} /></mesh>
      </group>
      {/* six EMI stacks */}
      {B.emiAt.map((a, i) => {
        const k = popIn(t, a, 0.35);
        return <group key={i} position={[0.4 + (i % 3) * 1.25, 1.95, -0.5 + Math.floor(i / 3) * 1.2]} scale={[k, k, k]}>{[0, 1, 2, 3].map((j) => <Coin key={j} pos={[0, 0.1 + j * 0.19, 0]} />)}</group>;
      })}
      {/* the extra red coin falls */}
      {t > B.rupees - 0.5 && <Coin pos={[2.6, lerp(9, 2.05, drop) + (t > B.rupees ? Math.abs(Math.sin((t - B.rupees) * 9)) * 0.3 * Math.max(0, 1 - (t - B.rupees) * 1.5) : 0), 1]} s={1.3} c="#FF5A4E" />}
    </group>
  );
};

// ---- scene 2: the vault ----
const Vault: React.FC<{ t: number }> = ({ t }) => {
  const open = p(t, B.end + 0.8, 1.6);
  return (
    <group position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]}><planeGeometry args={[30, 30]} /><M c="#2A2E38" /></mesh>
      <mesh position={[0, 6, 3]}><boxGeometry args={[30, 12, 0.6]} /><M c="#3A404D" /></mesh>
      {/* the round door, swinging open */}
      <group position={[-3.2, 3.2, 3.5]} rotation={[0, -open * 1.1, 0]}>
        <group position={[3.2, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[3, 3, 0.7, 16]} /><M c="#8C93A3" /></mesh>
          <group position={[0, 0, 0.4]} rotation={[0, 0, t * 0.8]}>
            {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]}><boxGeometry args={[4, 0.25, 0.25]} /><M c="#596173" /></mesh>)}
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.6, 0.6, 0.4, 10]} /><M c="#FFE14D" /></mesh>
          </group>
        </group>
      </group>
      {/* three locked doors inside, easiest to hardest */}
      {[0, 1, 2].map((i) => {
        const lit = t > B.costAt[i];
        const sz = 1 + i * 0.35;
        return (
          <group key={i} position={[-4 + i * 4, 0, 8]} scale={[1, popIn(t, B.costAt[i], 0.4) || 0.001, 1]}>
            <mesh position={[0, 1.6 * sz, 0]}><boxGeometry args={[2, 3.2 * sz, 0.4]} /><M c="#4A4F5E" /></mesh>
            <mesh position={[0, 1.8 * sz, 0.3]}><boxGeometry args={[0.7, 0.8, 0.3]} /><M c="#FFE14D" e="#FFE14D" ei={lit ? 0.6 : 0} /></mesh>
            <mesh position={[0, 2.35 * sz, 0.3]}><torusGeometry args={[0.28, 0.08, 6, 10, Math.PI]} /><M c="#FFE14D" /></mesh>
          </group>
        );
      })}
      {/* the green key: the one question */}
      {t > B.question && (
        <group position={[0, 2.6 + Math.sin(t * 3) * 0.2, 11]} rotation={[0, t * 2, 0]} scale={popIn(t, B.question, 0.4)}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.14, 6, 12]} /><M c="#2BD47D" e="#2BD47D" ei={0.5} /></mesh>
          <mesh position={[0, -0.9, 0]}><boxGeometry args={[0.16, 1.2, 0.16]} /><M c="#2BD47D" e="#2BD47D" ei={0.5} /></mesh>
          <mesh position={[0.2, -1.3, 0]}><boxGeometry args={[0.3, 0.16, 0.16]} /><M c="#2BD47D" e="#2BD47D" ei={0.5} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- scene 3: the card skyscraper in a low-poly city ----
const City: React.FC<{ t: number }> = ({ t }) => {
  const blocks = useMemo(() => Array.from({ length: 64 }, (_, i) => {
    const gx = i % 8, gz = Math.floor(i / 8);
    const x = -6 + gx * 7.5 + ((i * 13) % 3), z = -14 + gz * 4 + ((i * 7) % 2);
    return { x, z, h: 3 + ((i * 37) % 13), w: 2 + (i % 3) * 0.8, c: ["#4A5D85", "#5F6F94", "#7A6B94", "#3E4D70"][i % 4] };
  }).filter((b) => Math.abs(b.x - 20) > 6.5 || b.z < 12), []);
  const rise = p(t, B.story + 0.2, 1.4);
  const zero = popIn(t, B.bigzero + 0.8, 0.5);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 20]}><planeGeometry args={[120, 120]} /><M c="#1E2433" /></mesh>
      {blocks.map((b, i) => <mesh key={i} position={[b.x, b.h / 2, b.z]}><boxGeometry args={[b.w, b.h, b.w]} /><M c={b.c} e="#FFE14D" ei={i % 5 === 0 ? 0.08 : 0} /></mesh>)}
      {/* the credit card building */}
      <group position={[20, 0, 20]} scale={[1, Math.max(0.001, rise), 1]}>
        <mesh position={[0, 14, 0]}><boxGeometry args={[9, 28, 1.2]} /><M c="#2B2B3A" /></mesh>
        <mesh position={[0, 22, 0.62]}><boxGeometry args={[9.02, 2.4, 0.05]} /><M c="#111114" /></mesh>
        <mesh position={[-2.4, 17, 0.65]}><boxGeometry args={[2, 1.5, 0.1]} /><M c="#FFE14D" e="#FFE14D" ei={0.3} /></mesh>
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0, 2 + i * 1.3, 0.62]}><boxGeometry args={[8, 0.35, 0.05]} /><M c="#FFE97A" e="#FFE97A" ei={0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i))} /></mesh>)}
      </group>
      {/* the green tag billboard */}
      {t > B.tag + 1.2 && (
        <group position={[25.5, 14, 20.8]} rotation={[0, -0.25, Math.sin(t * 2) * 0.04]} scale={popIn(t, B.tag + 1.2, 0.5)}>
          <mesh><boxGeometry args={[4.2, 2, 0.2]} /><M c="#2BD47D" e="#2BD47D" ei={0.35} /></mesh>
          <mesh position={[-1.6, 0, 0.12]}><cylinderGeometry args={[0.25, 0.25, 0.1, 10]} /><M c="#F4F1E8" /></mesh>
        </group>
      )}
      {/* six month-pillars along the street */}
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[12 + i * 1.6, 0.9 * p(t, B.sixm + i * 0.08, 0.3), 26]} scale={[1, Math.max(0.001, p(t, B.sixm + i * 0.08, 0.3)), 1]}><boxGeometry args={[0.8, 1.8, 0.8]} /><M c="#F4F1E8" /></mesh>)}
      {/* the big zero on the roof */}
      {t > B.bigzero + 0.8 && <mesh position={[20, 33, 20]} rotation={[0, t * 0.8, 0]} scale={[zero, zero, zero]}><torusGeometry args={[3.2, 0.9, 8, 18]} /><M c="#FFE14D" e="#FFE14D" ei={0.4} /></mesh>}
      {/* six coin stacks add up */}
      {[0, 1, 2, 3, 4, 5].map((i) => { const k = popIn(t, B.addup + 0.4 + i * 0.4, 0.3); return <group key={i} position={[14 + i * 1.5, 0, 23]} scale={[k, k, k]}>{[0, 1, 2, 3, 4].map((j) => <Coin key={j} pos={[0, 0.1 + j * 0.19, 0]} />)}</group>; })}
      {/* behind the building: the hidden red glow */}
      {t > B.catchQ && <mesh position={[29, 7, 19]} scale={p(t, B.catchQ, 0.8) * 1.2}><icosahedronGeometry args={[3, 0]} /><M c="#FF5A4E" e="#FF5A4E" ei={0.8} /></mesh>}
    </group>
  );
};

// ---- bold captions: two words at a time, key words in yellow ----
const KEY = /^(zero|interest|six|emis|price|seven|ninety-six|rupees|never|three|costs|hardest|question|counter|lakh|green|tag|no|cost|emi|store|instalments|big|catch)$/i;
const CH = (() => {
  const out: { a: number; w: [string, number, number][] }[] = [];
  let cur: [string, number, number][] = [];
  WORDS.forEach((w, i) => {
    const gap = i ? w[1] - WORDS[i - 1][2] : 0;
    if (cur.length && (cur.length >= 2 || gap > 0.3)) { out.push({ a: cur[0][1], w: cur }); cur = []; }
    cur.push(w);
  });
  if (cur.length) out.push({ a: cur[0][1], w: cur });
  return out;
})();
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = CH.findIndex((c, j) => t >= c.a && (j === CH.length - 1 || t < CH[j + 1].a));
  if (i < 0 || t > 55.1) return null;
  const c = CH[i];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", transform: `scale(${0.8 + 0.2 * popIn(t, c.a, 0.18)})` }}>
      {c.w.map(([w, a], j) => (
        <span key={j} style={{ fontFamily: F.headline, fontSize: 118, textTransform: "uppercase", margin: "0 18px", color: KEY.test(w.replace(/[^a-z-]/gi, "")) ? C.highlighter : "#FFFFFF", WebkitTextStroke: "12px #000", paintOrder: "stroke fill", opacity: t >= a ? 1 : 0.0, textShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{w}</span>
      ))}
    </div>
  );
};

export const Explainer3D: React.FC = () => {
  const t = useT();
  const scene = t < B.end + 0.3 ? 0 : t < B.story + 0.2 ? 1 : 2;
  const sky = ["#F3D9B1", "#11141C", "#0E1426"][scene];
  return (
    <AbsoluteFill style={{ background: sky }}>
      <ThreeCanvas width={1920} height={1080} camera={{ fov: 50, near: 0.1, far: 300 }} gl={{ antialias: true }}>
        <color attach="background" args={[sky]} />
        <fog attach="fog" args={[sky, scene === 2 ? 30 : 14, scene === 2 ? 110 : 40]} />
        <hemisphereLight args={[scene === 0 ? "#FFF3DA" : "#AFC4FF", scene === 0 ? "#7A4A2A" : "#1A1A22", scene === 0 ? 1.1 : 1.15]} />
        <directionalLight position={[8, 14, 10]} intensity={scene === 0 ? 1.6 : 1.1} color={scene === 1 ? "#CFE0FF" : "#FFFFFF"} />
        {scene === 1 && <pointLight position={[0, 5, 12]} intensity={60} distance={26} color="#FFE9A8" />}
        {scene === 2 && <pointLight position={[20, 10, 30]} intensity={80} distance={40} color="#FFD9A0" />}
        <CamRig t={t} />
        {scene === 0 && <Shop t={t} />}
        {scene === 1 && <Vault t={t} />}
        {scene === 2 && <City t={t} />}
      </ThreeCanvas>
      {/* beat labels */}
      {t > B.price && t < B.why && <Label t={t} at={B.price} text="6 × ₹16,667 = ₹1,00,000" />}
      {t > B.seven && t < B.end && <Label t={t} at={B.seven} text={`+₹${Math.round(meter796(t))}`} color={C.red} big />}
      {t > B.three && t < B.story && <Label t={t} at={B.three} text={t > B.question ? "+ 1 QUESTION" : "3 HIDDEN COSTS"} color={t > B.question ? C.green : C.highlighter} />}
      {t > B.lakh && t < B.store && <Label t={t} at={B.lakh} text={t > B.tag + 1.5 ? "NO COST EMI · 6 MONTHS" : "₹1,00,000 PHONE"} color={t > B.tag + 1.5 ? C.green : C.paper} />}
      {t > 52.7 && t < B.catchQ && <Label t={t} at={52.7} text="≈ ₹1,00,000" />}
      <Captions t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.45) 100%)" }} />
      <Soundtrack cues={baseCues([[B.end + 0.5, "whoosh", 0.6], [B.story + 0.4, "whoosh", 0.6], [B.end + 0.8, "slam", 0.4]] as Cue[])} />
      <EndSlate t={t} id="19" name="3D explainer" line="Low-poly 3D worlds, drone camera moves, bold captions." />
    </AbsoluteFill>
  );
};
const Label: React.FC<{ t: number; at: number; text: string; color?: string; big?: boolean }> = ({ t, at, text, color = C.paper, big }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 90, textAlign: "center", transform: `scale(${popIn(t, at, 0.3)})` }}>
    <span style={{ fontFamily: F.headline, fontSize: big ? 130 : 72, color, background: "rgba(17,17,20,.82)", padding: "8px 34px", borderRadius: 18 }}>{text}</span>
  </div>
);
