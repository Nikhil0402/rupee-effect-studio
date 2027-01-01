// The 2D characters (chars.js) drawn on cards that stand in the 3D room, always facing the camera and casting shadows.
import * as THREE from "three";
import { body } from "./chars.js";

const RIG = { rahul: "rahul", nikhil: "nikhil", shopkeeper: "shop", person1: "cust", person2: "cust2", aunty: "aunty", aunty2: "aunty2", aunty3: "aunty3", aunty4: "aunty4", lender: "lender", delivery: "delivery", agent: "agent", agent2: "agent2", agent3: "agent3", mummy: "mummy", boss: "boss", friend: "friend" };
const CW = 1400, CH = 2048, FEET = 2000, SCALE = 1.6, PX = 912; // card pixels; PX = pixels per metre
const DRAW = 1.1; // the card's drawing size: about 1,000 pixels a metre, so faces stay sharp in a close shot at 1080p

export class Card {
  constructor(who) {
    this.who = who;
    this.c = document.createElement("canvas");
    this.c.width = CW * DRAW; this.c.height = Math.round(CH * DRAW);
    this.g = this.c.getContext("2d");
    this.tex = new THREE.CanvasTexture(this.c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(CW / PX, CH / PX);
    geo.translate(0, CH / PX / 2 - (CH - FEET) / PX, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    const s = document.createElement("canvas"); s.width = s.height = 128;
    const sg = s.getContext("2d"), gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(20,10,30,0.7)"); gr.addColorStop(1, "rgba(20,10,30,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(s), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.012;
    this.group = new THREE.Group();
    this.pivot = new THREE.Group();
    this.pivot.add(this.mesh);
    this.group.add(this.pivot, this.blob);
    this.key = "";
  }
  /** a = actorAt() from plan.js, or null when off set */
  update(a, camera, cold) {
    this.group.visible = !!a;
    if (!a) return;
    this.group.position.set(a.x, a.y, a.z);
    this.group.scale.setScalar(a.size);
    this.pivot.rotation.y = Math.atan2(camera.position.x - a.x, camera.position.z - a.z);
    this.mat.color.setRGB(1 - 0.22 * cold, 1 - 0.15 * cold, 1);
    const o = { sit: a.sit, expr: a.expr, armB: a.left, armF: a.right, look: a.look, blink: a.blink, talk: a.talk, breath: a.breath, tilt: a.tilt, lean: a.lean, walk: a.walk, glow: a.glow, noShadow: 1, shade: a.shade, wear: a.wear };
    const key = JSON.stringify(o, (_, v) => (typeof v === "number" ? Math.round(v * 200) / 200 : v));
    if (key === this.key) return;
    this.key = key;
    this.draw(o);
  }
  draw(o) {
    const g = this.g;
    g.setTransform(DRAW, 0, 0, DRAW, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, CW, CH);
    body(g, RIG[this.who], 700, FEET, SCALE, o);
    // shading on top of the flat colours: warm from the left, cool on the right, darker towards the feet
    g.setTransform(DRAW, 0, 0, DRAW, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-atop";
    const side = g.createLinearGradient(380, 0, 1020, 0);
    side.addColorStop(0, "rgba(255,190,120,0.16)"); side.addColorStop(0.5, "rgba(255,190,120,0)"); side.addColorStop(0.62, "rgba(30,20,70,0)"); side.addColorStop(1, "rgba(30,20,70,0.34)");
    g.fillStyle = side; g.fillRect(0, 0, CW, CH);
    const legs = g.createLinearGradient(0, 1100, 0, CH);
    legs.addColorStop(0, "rgba(20,10,40,0)"); legs.addColorStop(1, "rgba(20,10,40,0.3)");
    g.fillStyle = legs; g.fillRect(0, 0, CW, CH);
    if (o.glow > 0.02) { // light from the phone: on the chest and chin only, so it never greys the face
      const y = FEET - (o.sit ? 440 : 600) * SCALE, p = g.createRadialGradient(740, y, 10, 740, y, 240);
      p.addColorStop(0, `rgba(150,215,255,${0.22 * o.glow})`); p.addColorStop(1, "rgba(150,215,255,0)");
      g.fillStyle = p; g.fillRect(0, 0, CW, CH);
    }
    if (o.shade > 0.01) { g.fillStyle = `rgba(16,14,26,${0.97 * o.shade})`; g.fillRect(0, 0, CW, CH); } // an unknown person: only the outline
    g.globalCompositeOperation = "source-over";
    this.tex.needsUpdate = true;
  }
}
