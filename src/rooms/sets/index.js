// Every set: name in scenes.json -> builder(engine, time) => { scene, exposure, update(t) }.
// A new set needs three things: a builder here, its marks and shots in layouts.js, and a line in src/rooms/README.md.
import { flat } from "./flat.js";
import { phoneShop } from "./phone-shop.js";
import { drawingRoom } from "./drawing-room.js";
import { appLane } from "./app-lane.js";

export const sets = { flat, "phone-shop": phoneShop, "drawing-room": drawingRoom, "app-lane": appLane };
