// Where everyone and the camera is at any moment. Pure maths with no drawing, so tools/qa-check.mjs can use it too.
//
// A "run" is one or more scenes in the same room, played as one continuous take ("continue": true joins a scene to the
// one before it). Every value is a function of run time in seconds, so any scene can be rendered on its own.
import { layouts } from "./sets/layouts.js";
import { resolveAt } from "../lib/timeline.js";

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const ease = (t, a, b) => smooth((t - a) / (b - a || 1e-6));

export const FOV = { wide: 34, tall: 44 }; // vertical field of view in degrees
const ASPECT = { wide: 16 / 9, tall: 9 / 16 };
const WALK_SPEED = 1.05; // metres per second
export const HEAD = { stand: 1.49, sit: 1.19 }; // height of the face centre in metres
const SIZES = { close: 1.0, mid: 1.5, full: 2.5 }; // metres of height in frame

// arm = [shoulder angle, elbow bend, hand]. "right" is the arm on screen right. Angles in degrees, 0 = straight down.
export const POSES = {
  rest: { left: [8, 14, "open"], right: [8, 14, "open"] },
  relax: { left: [42, 40, "open"], right: [42, 40, "open"] },
  phone: { left: [10, 16, "open"], right: [28, -100, "phone"] },
  "point-left": { left: [78, 8, "point"], right: [10, 16, "open"] },
  "point-right": { left: [10, 16, "open"], right: [78, 8, "point"] },
  explain: { left: [22, 62, "open"], right: [22, 62, "open"] },
  "explain-left": { left: [24, 70, "open"], right: [10, 16, "open"] },
  shrug: { left: [34, 84, "open"], right: [34, 84, "open"] },
  counter: { left: [16, -34, "open"], right: [16, -34, "open"] },
  lap: { left: [13, -20, "open"], right: [13, -20, "open"] },
  hold: { left: [10, 14, "open"], right: [26, -78, "fist"] },
  show: { left: [10, 14, "open"], right: [30, 78, "open"] },
  "show-left": { left: [30, 78, "open"], right: [10, 14, "open"] },
  wave: { left: [10, 14, "open"], right: [58, 96, "open"] },
  namaste: { left: [12, -134, "flat"], right: [12, -134, "flat"] },
  // cricket: the umpire's no-ball (one arm out) and free hit, the batsman, the bowler's arm
  "no-ball": { left: [90, 0, "open"], right: [10, 14, "open"] },
  "free-hit": { left: [10, 14, "open"], right: [168, 10, "point"] },
  bat: { left: [19, -104, "fist"], right: [19, -104, "fist"] },
  "bat-up": { left: [120, 40, "fist"], right: [128, 34, "fist"] },
  bowl: { left: [30, 20, "open"], right: [160, 12, "fist"] },
  call: { left: [10, 14, "open"], right: [104, 115, "phone"] }, // the phone at the ear
  stop: { left: [10, 14, "open"], right: [46, 118, "open"] },
  cheer: { left: [140, 22, "open"], right: [140, 22, "open"] },
  dance: { left: [104, 62, "open"], right: [104, 62, "open"] }, // the arms swing by turns
  balance: { left: [34, 66, "open"], right: [34, 66, "open"] },
};
export const LOOKS = { camera: [0, 0], phone: [0.2, 1], left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

/** Groups scenes into runs. Returns Map(sceneId -> { run, start, end }) for scenes that have a room. */
export const buildRuns = (timeline, fps) => {
  const out = new Map();
  let run = null;
  for (const e of timeline) {
    const room = e.scene.room;
    if (!room) { run = null; continue; }
    if (!layouts[room.set]) throw new Error(`${e.scene.id}: unknown room "${room.set}". Known: ${Object.keys(layouts).join(", ")}`);
    if (!run || !room.continue || run.set !== room.set) run = { set: room.set, time: room.time, cast: {}, camera: [], mood: [], props: {}, board: [], blocks: [], dur: 0 };
    const start = run.dur, len = e.durationInFrames / fps;
    const at = (k) => start + clamp((resolveAt(k.at ?? 0, e, fps) ?? 0) / fps, 0, len);
    for (const [who, keys] of Object.entries(room.cast ?? {})) (run.cast[who] ??= []).push(...keys.map((k) => ({ ...k, t: at(k) })));
    run.camera.push(...(room.camera ?? []).map((k) => ({ ...k, t: at(k) })));
    for (const [name, keys] of Object.entries(room.props ?? {})) (run.props[name] ??= []).push(...keys.map((k) => ({ ...k, t: at(k) })));
    run.board.push(...(room.board ?? []).map((k) => ({ ...k, t: at(k) })));
    run.mood.push(...(room.mood ?? []).map((k) => ({ ...k, t: at(k) })));
    run.blocks.push({ start, end: start + len, env: e.audio?.env ?? "", speaker: [room.speaker ?? "nikhil"].flat().map((s) => (typeof s === "string" ? { who: s, t: start } : { who: s.who, t: at(s) })) });
    run.dur += len;
    out.set(e.scene.id, { run, start, end: run.dur });
  }
  for (const { run: r } of out.values()) if (!r.ready) prepare(r);
  return out;
};

function prepare(run) {
  const L = layouts[run.set];
  for (const [who, keys] of Object.entries(run.cast)) {
    keys.sort((a, b) => a.t - b.t);
    let mark = null, hidden = false, pose = "rest", expr = "neutral", look = "camera", hold = "", holdLeft = "", wear = "", shade = false, size = 1, free = 0;
    for (const k of keys) {
      if (k.mark && !L.marks[k.mark]) throw new Error(`${run.set}: no mark "${k.mark}" for ${who}. Known: ${Object.keys(L.marks).join(", ")}`);
      if (k.pose && !POSES[k.pose]) throw new Error(`Unknown pose "${k.pose}" for ${who}. Known: ${Object.keys(POSES).join(", ")}`);
      if (typeof k.look === "string" && !LOOKS[k.look] && !run.cast[k.look]) throw new Error(`Unknown look "${k.look}" for ${who}`);
      k.from = mark ?? k.mark ?? Object.keys(L.marks)[0];
      mark = k.mark ?? k.from;
      const A = L.marks[k.from], B = L.marks[mark];
      const wasHidden = hidden;
      hidden = k.hide ?? false;
      const moves = k.from !== mark && !wasHidden;
      if (moves && (A.sit || B.sit)) throw new Error(`${who} can't walk between "${k.from}" and "${mark}": sitting down and standing up aren't animated. Cut to a new scene instead (no "continue").`);
      k.go = Math.max(k.t, free); // finish one walk before starting the next
      k.walk = moves ? Math.max(0.8, Math.hypot(B.x - A.x, B.z - A.z) / WALK_SPEED) : 0;
      if (k.walk) free = k.go + k.walk;
      k.mark = mark;
      k.hide = hidden;
      pose = k.pose = k.pose ?? pose;
      expr = k.expr = k.expr ?? expr;
      look = k.look = k.look ?? look;
      hold = k.hold = k.hold ?? hold;
      holdLeft = k.holdLeft = k.holdLeft ?? holdLeft;
      wear = k.wear = k.wear ?? wear;
      shade = k.shade = k.shade ?? shade;
      size = k.size = k.size ?? size;
    }
  }
  run.camera.sort((a, b) => a.t - b.t);
  if (!run.camera.length) run.camera.push({ t: 0, shot: "wide" });
  run.mood.sort((a, b) => a.t - b.t);
  run.board.sort((a, b) => a.t - b.t);
  for (const keys of Object.values(run.props)) keys.sort((a, b) => a.t - b.t);
  run.ready = true;
}

const keyAt = (keys, t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++; return i; };

/** One character at run time t: position, pose, face. */
export const actorAt = (run, who, t) => {
  const L = layouts[run.set], keys = run.cast[who];
  if (!keys?.length || keys[0].t > t + 1e-6) return null;
  const i = keyAt(keys, t), k = keys[i], p = keys[i - 1];
  if (k.hide) return null;
  const seed = who.length * 1.7;
  let w = k; // the walk in progress may belong to an earlier key
  for (let j = i; j >= 0; j--) if (keys[j].walk) { w = keys[j]; break; }
  const A = L.marks[w.walk ? w.from : k.mark], B = L.marks[w.walk ? w.mark : k.mark];
  const u = w.walk ? ease(t, w.go, w.go + w.walk) : 1;
  const x = lerp(A.x, B.x, u), z = lerp(A.z, B.z, u), dist = Math.hypot(B.x - A.x, B.z - A.z);
  const walking = w.walk > 0 && u > 0 && u < 1;
  const strides = Math.max(1, Math.round(dist / 1.3)); // whole strides, so the feet land together
  // seated and doing nothing = hands on the thighs
  const poseOf = (q) => POSES[q.pose === "rest" && L.marks[q.mark].sit ? "lap" : q.pose];
  const m = ease(t, k.t, k.t + 0.6), from = poseOf(p ?? k), to = poseOf(k);
  const still = { rest: 1, lap: 0.6, counter: 0.4, namaste: 0.4, wave: 0.8, phone: 0.8, call: 0.6, "no-ball": 0.5, bat: 0.5, bowl: 0.8, hold: 0.8 }[k.pose] ?? 2.6; // arms are never frozen; open hands move most
  const armOf = (s) => {
    const n = seed + (s === "left" ? 0 : 1.9), q = m > 0.5 ? k : p ?? k, held = s === "left" ? q.holdLeft : q.hold;
    return [lerp(from[s][0], to[s][0], m) + still * Math.sin(t * 1.1 + n), lerp(from[s][1], to[s][1], m) + still * 2 * Math.sin(t * 1.6 + n) + (k.pose === "wave" && s === "right" ? 11 * m * Math.sin(t * 4.6) : 0) + (k.pose === "dance" ? 26 * m * Math.sin(t * 4.2 + (s === "left" ? 0 : Math.PI)) : 0), held || (m > 0.5 ? to[s][2] : from[s][2])];
  };
  const lookVec = (l) => {
    if (Array.isArray(l)) return l;
    if (LOOKS[l]) return LOOKS[l];
    const o = run.cast[l][keyAt(run.cast[l], t)];
    return [L.marks[o.mark].x < x ? -0.95 : 0.95, B.sit && !L.marks[o.mark].sit ? -0.25 : 0];
  };
  const la = lookVec((p ?? k).look), lb = lookVec(k.look), lm = ease(t, k.t, k.t + 0.35);
  const changed = p && p.expr !== k.expr; // a blink hides the switch of expression
  const phase = (t + seed) % 3.9;
  const blink = Math.max(phase < 0.14 ? Math.sin((phase / 0.14) * Math.PI) : 0, changed ? 1 - clamp(Math.abs(t - k.t - 0.09) / 0.09) : 0);
  const block = run.blocks.find((b) => t < b.end) ?? run.blocks[run.blocks.length - 1];
  let talk = 0;
  if (block.speaker[keyAt(block.speaker, t)].who === who) for (let n = -2; n <= 2; n++) talk += Number(block.env[Math.round((t - block.start) * 30) + n] ?? 0) / 45;
  const back = k.expr === "shock" ? m : p?.expr === "shock" ? 1 - m : 0;
  return {
    who, x, z, y: B.y ?? 0, sit: !!B.sit, walk: walking ? u * strides * 2 * Math.PI : null, size: k.size, headY: (B.y ?? 0) + (B.sit ? HEAD.sit : HEAD.stand) * k.size,
    left: armOf("left"), right: armOf("right"), expr: changed && t < k.t + 0.09 ? p.expr : k.expr,
    look: [lerp(la[0], lb[0], lm), lerp(la[1], lb[1], lm)], blink: clamp(blink), talk: clamp(talk * 1.25),
    breath: 0.01 * Math.sin(t * 2.2 + seed), tilt: Math.sin(t * 0.9 + seed) * 1.3 - 4 * back + (talk > 0.1 ? Math.sin(t * 3.1) * 0.8 : 0),
    lean: B.sit ? 1.2 * Math.sin(t * 0.7 + seed) + 2 * lerp(la[0], lb[0], lm) : 0.5 * Math.sin(t * 0.8 + seed) + (k.pose === "dance" ? 5 * m * Math.sin(t * 4.2) : 0),
    wear: k.wear,
    shade: lerp(Number(p?.shade ?? k.shade), Number(k.shade), m),
    glow: k.pose === "phone" ? m : p?.pose === "phone" ? 1 - m : 0,
  };
};

// "mid:rahul@left" = a mid shot of Rahul with him on the left third (room for a graphic on the right).
// "two" = everyone on set. "wide" or any other name = a shot from the set's own list.
// `tall` on a camera key names a different shot for the 9:16 version. In 9:16 faces sit just below the middle: the card goes
// above them and the captions below.
function shotFrame(run, key, kind) {
  if (kind === "tall" && (key.tall || key.pos)) key = { t: key.t, shot: key.tall ?? "two" };
  const L = layouts[run.set], fov = FOV[kind], tan = Math.tan((fov * Math.PI) / 360);
  if (key.pos) return { pos: key.pos, look: key.look };
  const m = /^(close|mid|full):([a-z0-9]+)(?:@(left|right))?$/.exec(key.shot);
  const place = (who, _i, _all, t = key.t) => { const ks = run.cast[who]; if (!ks) throw new Error(`Shot "${key.shot}": ${who} is not in this room`); const M = L.marks[ks[keyAt(ks, t)].mark]; return { x: M.x, z: M.z, y: (M.y ?? 0) + (M.sit ? HEAD.sit : HEAD.stand) }; };
  if (m) {
    const s = place(m[2]), tall = SIZES[m[1]] * (kind === "tall" ? 1.35 : 1), d = tall / 2 / tan;
    const side = kind === "tall" ? 0 : { left: 1, right: -1 }[m[3]] ?? 0;
    const off = side * tall * ASPECT[kind] * 0.2, ly = s.y + tall * (kind === "tall" ? 0.1 : { close: -0.12, mid: -0.2, full: -0.24 }[m[1]]);
    // the camera stands a little to one side, so the room has depth behind the character
    return { pos: [s.x + off * 1.0 + (side || 0.5) * d * 0.14, ly + 0.12, s.z + d], look: [s.x + off, ly, s.z] };
  }
  // a wide named shot would cut people off in 9:16, so without its own tall version it becomes "two"
  if (key.shot === "two" || (kind === "tall" && L.shots[key.shot] && !L.shots[key.shot].tall && Object.keys(run.cast).length)) {
    const ps = Object.keys(run.cast).filter((w) => !run.cast[w][keyAt(run.cast[w], key.t)].hide && run.cast[w][0].t <= key.t + 3).map((w) => place(w, 0, 0, kind === "tall" ? key.t + 1.5 : key.t));
    if (!ps.length) return shotFrame(run, { ...key, shot: "wide" }, kind);
    const xs = ps.map((p) => p.x), cx = (Math.min(...xs) + Math.max(...xs)) / 2, z = Math.max(...ps.map((p) => p.z));
    const width = Math.max(...xs) - Math.min(...xs) + (kind === "tall" ? 1.15 : 1.5), d = Math.max(width / 2 / tan / ASPECT[kind], 1.95 / 2 / tan);
    const top = Math.max(...ps.map((p) => p.y)); // look higher when someone is standing, to leave room above the head
    const cz = Math.min(1.2, z + d);
    if (kind === "tall") { // narrow frame: centre on where people appear, as whoever stands nearer sits further from the middle
      const L = ps.reduce((a, b) => (b.x < a.x ? b : a)), R = ps.reduce((a, b) => (b.x > a.x ? b : a)), dl = cz - L.z, dr = cz - R.z;
      const mid = (R.x * dl + L.x * dr) / (dl + dr);
      const h = (cz - z) * 2 * tan;
      return { pos: [mid, top + h * 0.08 + 0.1, cz], look: [mid, top + h * 0.08, z] };
    }
    return { pos: [cx + 0.25, top - 0.1, cz], look: [cx, top - 0.44, z] };
  }
  const s = L.shots[key.shot];
  if (!s) throw new Error(`${run.set}: unknown shot "${key.shot}". Known: ${Object.keys(L.shots).join(", ")}, two, close:/mid:/full:<who>[@left|@right]`);
  return kind === "tall" && s.tall ? s.tall : s;
}

const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);

/** Camera at run time t: one slow continuous path through the keys, with no cuts inside a run. */
export const cameraAt = (run, t, kind = "wide") => {
  const cacheKey = `path-${kind}`;
  const K = (run[cacheKey] ??= (() => {
    const ks = run.camera.map((k) => ({ t: k.t, ...shotFrame(run, k, kind) }));
    ks[0].t = 0;
    const last = ks[ks.length - 1], tail = run.dur - last.t;
    if (tail > 1) { // never freeze: keep a very slow push towards the subject
      const k = Math.min(0.12, tail * 0.012);
      ks.push({ t: run.dur, pos: last.pos.map((v, i) => lerp(v, last.look[i], k)), look: last.look });
    }
    return ks;
  })());
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) i++;
  const P = (j) => K[clamp(j, 0, K.length - 1)];
  const u = K.length > 1 ? clamp((t - P(i).t) / Math.max(0.01, P(i + 1).t - P(i).t)) : 0;
  const e = K.length === 2 ? smooth(u) * 0.5 + u * 0.5 : u;
  const at = (f) => [0, 1, 2].map((c) => cr(P(i - 1)[f][c], P(i)[f][c], P(i + 1)[f][c], P(i + 2)[f][c], e));
  return { pos: at("pos"), look: at("look"), fov: FOV[kind] };
};

/** A moving part of the set (a door, a chalk line, the ball): its value at run time t, eased from one key to the next. */
export const propAt = (run, name, t, rest = 0) => {
  const keys = run.props[name];
  if (!keys?.length || t < keys[0].t) return rest;
  let v = keys[0].to;
  keys.forEach((k, i) => { if (i) v = lerp(v, k.to, ease(t, k.t, k.t + (k.over ?? 1.2))); else if (k.over) v = lerp(rest, k.to, ease(t, k.t, k.t + k.over)); });
  return v;
};
/** What the painted board shows: the page now, the page before, and how far its tiles have turned (0 to 1). */
export const boardAt = (run, t) => {
  if (!run.board.length) return null;
  const i = keyAt(run.board, t);
  return { now: run.board[i], was: run.board[i - 1] ?? null, turn: i ? clamp((t - run.board[i].t) / 1.4) : 1 };
};

/** 0 = the room's normal light, 1 = cold and dim (bad news). */
export const coldAt = (run, t) => {
  let v = 0;
  for (const k of run.mood) v = lerp(v, k.cold, ease(t, k.t, k.t + 1.4));
  return v;
};

/** Where a character's face lands on screen: { x, y, r } as fractions of the frame (y and r of its height), or null. */
export const faceOnScreen = (run, who, t, kind = "wide") => {
  const a = actorAt(run, who, t);
  if (!a) return null;
  const c = cameraAt(run, t, kind), sub = (p, q) => p.map((v, i) => v - q[i]);
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], len = (p) => Math.sqrt(dot(p, p));
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const unit = (p) => p.map((v) => v / len(p));
  const f = unit(sub(c.look, c.pos)), r = unit(cross(f, [0, 1, 0])), up = cross(r, f), d = sub([a.x, a.headY, a.z], c.pos);
  const depth = dot(d, f);
  if (depth < 0.2) return null;
  const k = 0.5 / Math.tan((c.fov * Math.PI) / 360) / depth;
  return { x: 0.5 + (dot(d, r) * k) / ASPECT[kind], y: 0.5 - dot(d, up) * k, r: 0.24 * k * a.size };
};

/** Changes whenever anything that affects this scene's picture changes. Room clips are stored under it. */
export const planKey = ({ run, start, end }) => {
  const { set, time, cast, camera, mood, props, board, blocks, dur } = run;
  const s = JSON.stringify([set, time, cast, camera, mood, props, board, blocks, dur, start, end]);
  let a = 0x811c9dc5, b = 0x1000193;
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = Math.imul(b ^ s.charCodeAt(i), 0x85ebca6b) + i; }
  return ((a >>> 0).toString(16) + (b >>> 0).toString(16)).padStart(16, "0");
};
