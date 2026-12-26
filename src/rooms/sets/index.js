// Every set: name in scenes.json -> builder(engine, time) => { scene, exposure, update(t) }.
// A new set needs three things: a builder here, its marks and shots in layouts.js, and a line in src/rooms/README.md.
import { flat } from "./flat.js";
import { phoneShop } from "./phone-shop.js";

export const sets = { flat, "phone-shop": phoneShop };
