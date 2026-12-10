/**
 * The CSS poster shown before the canvas, built from the saved colour
 * ramp so a retuned palette cannot flash the old colours.
 */

type Stop = { color: string };

/** How far the poster's deep red sits from crimson towards red, per channel. */
const DEEP_RED_MIX = [0.363, 0.286, 1];

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);

function deepRed(crimson: string, red: string): string {
  const parts = DEEP_RED_MIX.map((mix, i) => {
    const from = channel(crimson, i);
    const value = Math.round(from + (channel(red, i) - from) * mix);
    return value.toString(16).padStart(2, "0");
  });
  return `#${parts.join("")}`;
}

export function posterBackground(ramp: readonly Stop[]): string {
  const [, deepTeal, teal, sage, tan, hotRim, , orange, red, crimson] = ramp.map((s) => s.color);
  return (
    `radial-gradient(var(--lw) var(--lh) at var(--lx) var(--ly), ${crimson} 0%, ` +
    `${deepRed(crimson, red)} 22%, ${red} 42%, ${orange} 58%, ${hotRim} 74%, ${tan} 84%, ` +
    `${sage} 92%, transparent 100%), ` +
    `radial-gradient(calc(var(--lw) * 2.4) calc(var(--lh) * 2) at var(--lx) var(--ly), ` +
    `${teal} 0%, ${deepTeal} 55%, transparent 100%)`
  );
}

/** posterBackground() is this many CSS layers. */
const GRADIENT_LAYERS = 2;

/**
 * The poster's background layers, top to bottom: the inner pages' veil,
 * the baked first frame (globals.css .liquid-poster picks one per screen
 * shape) and the gradient, which still shows if the image fails to load.
 * `baked` is false for the dev palette preview, whose colours the baked
 * frame would contradict.
 */
export function posterLayers(veil: number | undefined, baked: boolean, gradient: string) {
  const layers: { image: string; size: string; position: string }[] = [];
  if (veil) {
    const tint = `rgb(var(--room) / ${veil})`;
    layers.push({ image: `linear-gradient(${tint}, ${tint})`, size: "auto", position: "0 0" });
  }
  if (baked)
    layers.push({
      image: "var(--liquid-poster)",
      size: "var(--liquid-poster-size)",
      position: "center",
    });
  layers.push({
    image: gradient,
    size: Array(GRADIENT_LAYERS).fill("auto").join(", "),
    position: Array(GRADIENT_LAYERS).fill("0 0").join(", "),
  });
  return {
    backgroundImage: layers.map((layer) => layer.image).join(", "),
    backgroundSize: layers.map((layer) => layer.size).join(", "),
    backgroundPosition: layers.map((layer) => layer.position).join(", "),
  };
}
