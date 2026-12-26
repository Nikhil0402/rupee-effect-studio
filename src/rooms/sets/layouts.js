// Marks (where people can stand or sit) and named camera shots for every set. No drawing code here.
// Metres. x: left to right, z: 0 at the front, negative towards the back wall. `sit` marks are seats.
export const layouts = {
  flat: {
    about: "Rahul's flat: sofa under a big window, floor lamp, side table with chai. Times: night, day.",
    marks: {
      sofa: { x: -0.75, z: -4.72, sit: true },
      "sofa-right": { x: 0.35, z: -4.72, sit: true },
      beside: { x: 0.85, z: -4.15 },
      rug: { x: -0.2, z: -3.7 },
      "rug-left": { x: -1.7, z: -3.9 },
      window: { x: 1.9, z: -4.6 },
      "off-right": { x: 3.3, z: -4.15 },
      "off-left": { x: -3.3, z: -3.9 },
    },
    shots: {
      wide: { pos: [1.5, 1.5, -0.4], look: [-0.05, 1.05, -5], tall: { pos: [0.5, 1.5, -0.3], look: [-0.35, 1.1, -5] } },
      sofa: { pos: [0.7, 1.32, -2.0], look: [-0.35, 1.02, -4.8] },
      lamp: { pos: [0.3, 1.45, -1.6], look: [-1.5, 1.2, -5.2] },
      window: { pos: [-0.6, 1.5, -1.8], look: [0.7, 1.55, -6] },
    },
  },
  "phone-shop": {
    about: "A mobile shop: glass counter with phones, lit shelves of boxes, offer posters, card machine. Times: day, evening.",
    marks: {
      "behind-counter": { x: 0.9, z: -5.05 },
      "behind-counter-left": { x: -0.1, z: -5.05 },
      customer: { x: -1.05, z: -3.95 },
      front: { x: -1.75, z: -3.5 },
      right: { x: 1.9, z: -3.35 },
      door: { x: -2.9, z: -3.2 },
      "off-left": { x: -4.4, z: -3.3 },
      "off-right": { x: 4.4, z: -3.2 },
    },
    shots: {
      wide: { pos: [-0.9, 1.6, 0.6], look: [0.1, 1.28, -5], tall: { pos: [-0.2, 1.55, 1.2], look: [-0.1, 1.3, -5] } },
      counter: { pos: [0.1, 1.5, -2.2], look: [0.6, 1.02, -4.5] },
      shelves: { pos: [-0.4, 1.7, -2.6], look: [0.9, 1.75, -6] },
      posters: { pos: [-0.8, 1.7, -2.4], look: [-2.3, 1.85, -6] },
    },
  },
};
