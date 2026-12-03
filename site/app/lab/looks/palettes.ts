import type { LiquidLook, RampStop } from "@/components/home/liquid/params";
import tuning from "@/components/home/liquid/tuning.json";

/**
 * /lab/looks palettes. Each one sets the ten UI tokens (globals.css, same
 * names, so every Tailwind utility follows) and the liquid's 11-stop ramp.
 * Stop positions match tuning.json; only the colours change.
 *
 * `look` nudges the liquid's shape settings (tuning.json "look").
 * `alt` is an inverse token set for one contrasting band per page.
 *
 * Contrast is not yet measured for the new schemes: this is a demo.
 */

export type Tokens = {
  room: string;
  surface: string;
  raised: string;
  line: string;
  text: string;
  muted: string;
  amber: string;
  "amber-hover": string;
  "on-amber": string;
  error: string;
};

export type Palette = {
  id: string;
  name: string;
  note: string;
  scheme: "dark" | "light";
  tokens: Tokens;
  ramp: readonly RampStop[];
  look?: Partial<LiquidLook>;
  alt?: Tokens;
};

const AT = [0, 0.1, 0.2, 0.27, 0.32, 0.37, 0.43, 0.54, 0.66, 0.82, 1];
const ramp = (colors: string[]): RampStop[] => colors.map((color, i) => ({ at: AT[i], color }));

const MOLTEN: Tokens = {
  room: "#12161A",
  surface: "#1A2025",
  raised: "#232C30",
  line: "#3B4847",
  text: "#EEF1EE",
  muted: "#A9B5B2",
  amber: "#F5A254",
  "amber-hover": "#F9B878",
  "on-amber": "#171310",
  error: "#FF9D8A",
};

const INK: Tokens = {
  room: "#0E1320",
  surface: "#151C2C",
  raised: "#1D263A",
  line: "#33405A",
  text: "#EEF1F7",
  muted: "#A7B1C6",
  amber: "#F2B25C",
  "amber-hover": "#F6C57F",
  "on-amber": "#1A1308",
  error: "#FF9D8A",
};

export const PALETTES: readonly Palette[] = [
  {
    id: "molten",
    name: "Molten Room",
    note: "Today's palette, as the baseline.",
    scheme: "dark",
    tokens: MOLTEN,
    ramp: tuning.ramp,
  },
  {
    id: "amber",
    name: "Molten · one colour",
    note: "Same room, but the liquid is amber only: no teal, no red. Amber becomes the brand colour.",
    scheme: "dark",
    tokens: MOLTEN,
    ramp: ramp([
      "#12161A",
      "#191D20",
      "#24272A",
      "#3A3631",
      "#7A5836",
      "#FFC27A",
      "#F5A254",
      "#E68838",
      "#C0631F",
      "#6E3512",
      "#22140B",
    ]),
    look: { rimWidth: 0.7, fogAmount: 0.7 },
  },
  {
    id: "ink",
    name: "Ink & cobalt",
    note: "Cool navy room, blue liquid, a warm accent for action.",
    scheme: "dark",
    tokens: INK,
    ramp: ramp([
      "#0E1320",
      "#122038",
      "#182C50",
      "#22407A",
      "#3E6FD0",
      "#8FB8FF",
      "#4F86F5",
      "#2F5AD6",
      "#2337A0",
      "#161C5E",
      "#0C0E2A",
    ]),
  },
  {
    id: "ink-gradient",
    name: "Ink · gradient",
    note: "Softer, wider blends: cobalt through periwinkle into violet, with more blur and less grain.",
    scheme: "dark",
    tokens: INK,
    ramp: ramp([
      "#0E1320",
      "#111D3D",
      "#192B66",
      "#263F95",
      "#3A57C8",
      "#7F9BFF",
      "#8C86F2",
      "#9A6EE0",
      "#6C45C0",
      "#34227A",
      "#120E30",
    ]),
    look: {
      rimWidth: 1,
      depthOfField: 1.25,
      fogAmount: 0.95,
      warpAmount: 1.3,
      stretch: 1.5,
      viscosity: 0.85,
      grainAmount: 0.15,
    },
  },
  {
    id: "bone",
    name: "Bone & oxblood",
    note: "Light paper room with deep red liquid.",
    scheme: "light",
    tokens: {
      room: "#EFE9DF",
      surface: "#E4DCCE",
      raised: "#D9CFBE",
      line: "#C2B6A3",
      text: "#1E1A16",
      muted: "#5E554B",
      amber: "#7A1E24",
      "amber-hover": "#93282F",
      "on-amber": "#F7F1E8",
      error: "#A3261B",
    },
    ramp: ramp([
      "#EFE9DF",
      "#E5D8C6",
      "#D8BFA3",
      "#C4987B",
      "#A65A4A",
      "#C23A2E",
      "#9A2329",
      "#7A1E24",
      "#561520",
      "#300C13",
      "#1A080B",
    ]),
  },
  {
    id: "bone-contrast",
    name: "Bone · contrast",
    note: "Firmer steps between creams, darker text, an oxblood band, and dark liquid windows that stand off the page.",
    scheme: "light",
    tokens: {
      room: "#F2ECE2",
      surface: "#E2D5C0",
      raised: "#D3C2A6",
      line: "#A6957B",
      text: "#15100C",
      muted: "#483E35",
      amber: "#6E1A20",
      "amber-hover": "#872329",
      "on-amber": "#FAF4EA",
      error: "#9A2318",
    },
    alt: {
      room: "#2A1215",
      surface: "#35171B",
      raised: "#432027",
      line: "#633840",
      text: "#F6EEE4",
      muted: "#D2BFB4",
      amber: "#F1D9B8",
      "amber-hover": "#FBE8CF",
      "on-amber": "#2A1215",
      error: "#FFB4A3",
    },
    ramp: ramp([
      "#2A1215",
      "#3A161B",
      "#521C22",
      "#6E2228",
      "#9A3A32",
      "#F0D2AC",
      "#D06A48",
      "#A8352D",
      "#7A1E24",
      "#4A1016",
      "#1E0709",
    ]),
  },
];

/** "#12161A" → "18 22 26", the channel form globals.css uses. */
export function channels(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Inline CSS variables that re-theme everything inside an element. */
export function tokenStyle(tokens: Tokens): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tokens).map(([name, hex]) => [`--${name}`, channels(hex)])
  );
}
