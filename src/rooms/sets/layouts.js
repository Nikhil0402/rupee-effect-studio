// Marks (where people can stand or sit) and named camera shots for every set. No drawing code here.
// Metres. x: left to right, z: 0 at the front, negative towards the back wall. `sit` marks are seats.
export const layouts = {
  flat: {
    about: "Rahul's flat: sofa under a big window, floor lamp, side table with chai. Times: night, day.",
    marks: {
      // seats sit clear of the cushion edge: people turn towards the camera, and nearer than this the sofa cuts into them
      sofa: { x: -0.75, z: -4.56, sit: true },
      "sofa-right": { x: 0.35, z: -4.56, sit: true },
      beside: { x: 0.85, z: -4.15 },
      rug: { x: -0.2, z: -3.7 },
      "rug-left": { x: -1.7, z: -3.9 },
      window: { x: 1.9, z: -4.6 },
      "by-table": { x: 1.4, z: -3.95 },
      "off-right": { x: 3.3, z: -4.15 },
      "off-left": { x: -3.3, z: -3.9 },
    },
    shots: {
      wide: { pos: [1.5, 1.5, -0.4], look: [-0.05, 1.05, -5], tall: { pos: [0.5, 1.5, -0.3], look: [-0.35, 1.1, -5] } },
      sofa: { pos: [0.7, 1.32, -2.0], look: [-0.35, 1.02, -4.8] },
      lamp: { pos: [0.3, 1.45, -1.6], look: [-1.5, 1.2, -5.2] },
      window: { pos: [-0.6, 1.5, -1.8], look: [0.7, 1.55, -6] },
      // two people on one side, the other half free for a card: rug-left + sofa, sofa-right + by-table, both seats
      "pair-left": { pos: [-0.2, 1.2, -0.85], look: [-0.42, 1.02, -4.3] },
      "pair-right": { pos: [-0.15, 1.2, -0.85], look: [0.08, 1.02, -4.3] },
      "seats-left": { pos: [0.5, 1.25, -1.3], look: [0.62, 0.98, -4.7] },
      "seats-left-far": { pos: [0.62, 1.35, -0.75], look: [0.7, 1.05, -4.7] },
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
      left: { x: -2.05, z: -3.4 },
      asking: { x: 0.3, z: -3.75 },
      "behind-counter-right": { x: 1.65, z: -5.05 },
      "row-1": { x: -1.75, z: -3.4 }, "row-2": { x: -0.45, z: -3.4 }, "row-3": { x: 0.85, z: -3.4 }, "row-4": { x: 2.1, z: -3.4 },
      "off-left": { x: -4.4, z: -3.3 },
      "off-right": { x: 4.4, z: -3.2 },
    },
    shots: {
      wide: { pos: [-0.9, 1.6, 0.6], look: [0.1, 1.28, -5], tall: { pos: [-0.2, 1.55, 1.2], look: [-0.1, 1.3, -5] } },
      counter: { pos: [0.1, 1.55, -1.3], look: [0.6, 1.2, -4.5] },
      shelves: { pos: [-0.4, 1.7, -2.6], look: [0.9, 1.75, -6] },
      posters: { pos: [-0.8, 1.7, -2.4], look: [-2.3, 1.85, -6] },
      // everyone in the lower half, the top half free for a wide card
      stage: { pos: [0.2, 1.55, 1.2], look: [0.05, 1.78, -3.4] },
      "stage-close": { pos: [0.1, 1.55, 0.75], look: [0.0, 1.72, -3.4] },
      "pair-right": { pos: [-0.2, 1.4, -0.3], look: [0.1, 1.2, -4.2] },
      "row-start": { pos: [-0.75, 1.5, 0.9], look: [-0.45, 1.3, -3.4] },
      "row-end": { pos: [0.4, 1.5, 1.2], look: [0.12, 1.3, -3.4] },
    },
  },
  "drawing-room": {
    about: "The rishte wali aunty's drawing room: carved sofa for three, laddoos, show-cabinet, photos of couples. Times: day, evening.",
    marks: {
      "seat-left": { x: -0.95, z: -4.56, sit: true },
      "seat-mid": { x: 0, z: -4.56, sit: true },
      "seat-right": { x: 0.95, z: -4.56, sit: true },
      left: { x: -1.9, z: -3.9 },
      front: { x: 0, z: -3.6 },
      right: { x: 1.7, z: -3.9 },
      "off-left": { x: -4.0, z: -3.7 },
      "off-right": { x: 4.0, z: -3.7 },
    },
    shots: {
      wide: { pos: [0.9, 1.6, 0.3], look: [0, 1.15, -5], tall: { pos: [0.2, 1.5, 0.6], look: [0, 1.15, -5] } },
      trio: { pos: [-0.25, 1.35, -0.85], look: [0, 1.0, -4.6] },
      // the three seats in the lower half, the top half free for a wide card
      stage: { pos: [0.15, 1.5, 0.35], look: [0, 1.62, -4.6] },
      "stage-close": { pos: [0.05, 1.5, -0.1], look: [0, 1.56, -4.6] },
      // two people on one side, the other half free for a card
      "pair-left": { pos: [-0.5, 1.35, -0.5], look: [-0.42, 1.08, -4.4] },
      "pair-right": { pos: [0.4, 1.35, -0.5], look: [0.3, 1.08, -4.4] },
      "seats-left": { pos: [0.45, 1.3, -0.95], look: [0.55, 1.0, -4.6] },
      photos: { pos: [-0.5, 1.75, -2.0], look: [-0.2, 1.95, -6] },
    },
  },
  "app-lane": {
    about: "A market lane of loan-app stalls with string lights. Times: evening, day.",
    marks: {
      "stall-1": { x: -3.0, z: -5.0 }, "stall-2": { x: -1.0, z: -5.0 }, "stall-3": { x: 1.0, z: -5.0 }, "stall-4": { x: 3.0, z: -5.0 },
      "lane-left": { x: -2.0, z: -3.2 }, lane: { x: 0, z: -3.2 }, "lane-right": { x: 2.0, z: -3.2 },
      "off-left": { x: -5.6, z: -3.2 }, "off-right": { x: 5.6, z: -3.2 },
    },
    shots: {
      wide: { pos: [0.4, 1.65, 3.4], look: [0.04, 1.6, -4.1], tall: { pos: [0, 1.6, 2.6], look: [0, 1.5, -4.1] } },
      "row-left": { pos: [-1.9, 1.5, -0.4], look: [-2.1, 1.5, -5] },
      "row-right": { pos: [1.7, 1.5, -0.4], look: [2.0, 1.5, -5] },
      stage: { pos: [0, 1.5, 2.8], look: [0, 2.06, -4.1] },
      signs: { pos: [-0.3, 1.7, -0.6], look: [0.3, 2.35, -5] },
    },
  },
};
