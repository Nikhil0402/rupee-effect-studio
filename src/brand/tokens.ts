// Brand kit from bible/channel-bible.md §10. Components use tones, never raw hex.
export const colors = {
  ink: "#111114",
  inkSoft: "#1C1C22",
  inkLine: "#2A2A33",
  highlighter: "#FFE14D",
  green: "#2BD47D",
  red: "#FF5A4E",
  paper: "#F4F1E8",
  paperDim: "#BDB9AE",
} as const;

// yellow = the catch, green = the fix, red = the cost
export type Tone = "catch" | "fix" | "cost" | "neutral";

export const toneColor = (tone: Tone = "neutral"): string =>
  ({ catch: colors.highlighter, fix: colors.green, cost: colors.red, neutral: colors.paper })[tone];

// Text colour that reads on top of a tone fill
export const onTone = (tone: Tone = "neutral"): string => (tone === "neutral" ? colors.ink : colors.ink);

export const radius = { s: 10, m: 18, l: 28 } as const;

export const fps = 30;
export const sizes = {
  long: { width: 1920, height: 1080 },
  short: { width: 1080, height: 1920 },
  thumb: { width: 1280, height: 720 },
} as const;
