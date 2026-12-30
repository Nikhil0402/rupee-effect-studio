// Builds a run's set and cast once, then draws any moment of it: stage.draw(t).
import * as THREE from "three";
import { makeEngine } from "./engine.js";
import { sets } from "./sets/index.js";
import { Card } from "./cast.js";
import { actorAt, boardAt, cameraAt, coldAt, propAt } from "./plan.js";

export function makeStage(canvas, run, { width, height, kind }) {
  const E = makeEngine(canvas, { w: width, h: height });
  const set = sets[run.set](E, run.time);
  const cards = Object.keys(run.cast).map((who) => { const c = new Card(who); set.scene.add(c.group); return c; });
  const cam = new THREE.PerspectiveCamera(34, width / height, 0.05, 100);
  return {
    draw(t) {
      const c = cameraAt(run, t, kind), cold = coldAt(run, t), look = new THREE.Vector3(...c.look);
      cam.fov = c.fov; cam.position.set(...c.pos); cam.lookAt(look); cam.updateProjectionMatrix();
      set.update(t, (name, rest) => propAt(run, name, t, rest), boardAt(run, t));
      for (const card of cards) card.update(actorAt(run, card.who, t), cam, cold);
      E.render(set.scene, cam, { focus: cam.position.distanceTo(look), exposure: set.exposure - 0.2 * cold, warm: 0.03 - 0.09 * cold, t });
    },
    dispose: () => E.dispose(),
  };
}
