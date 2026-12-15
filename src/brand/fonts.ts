import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const archivo = loadArchivo("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const inter = loadInter("normal", { weights: ["400", "600", "800"], subsets: ["latin", "latin-ext"] });
const mono = loadMono("normal", { weights: ["400", "700"], subsets: ["latin", "latin-ext"] });

export const fonts = {
  headline: archivo.fontFamily,
  body: inter.fontFamily,
  mono: mono.fontFamily,
} as const;
