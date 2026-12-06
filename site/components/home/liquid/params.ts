import tuning from "./tuning.json";

/**
 * Liquid hero settings (docs/VISUAL_GUIDE.md §6). Plain data, safe to
 * import from the page's first chunk: no WebGL code lives here.
 *
 * The tunable values live in tuning.json. Edit them with the tuner:
 * `npm run dev`, then open /lab/liquid/.
 */

/** Shader array size. */
export const MAX_BLOBS = 16;

export type RampStop = { at: number; color: string };

/**
 * A page colour laid over the liquid in its final pass (PageLiquid): the
 * inner pages show the liquid through cream at `amount`. Mixing it in the
 * shader saves a full-screen layer, and since the veil hides fine detail,
 * a veiled liquid draws far fewer pixels (VEILED_*).
 */
export type LiquidVeil = { rgb: readonly [number, number, number]; amount: number };

/** The colour ramp, from empty space to the core of a mass. */
export const RAMP: readonly RampStop[] = tuning.ramp;

export type LiquidSettings = {
  blobCount: number;
  renderScale: number;
  maxDpr: number;
  /**
   * Most device pixels the canvas may have. The final pass (upscale and
   * grain) runs on every one of them, every frame, so on a large or
   * high-density screen this is what decides the cost (docs/perf/PHASE0.md).
   * Past it, the canvas drops its pixel ratio, though never below 1.
   */
  maxCanvasPixels: number;
  /** Frames drawn per second. The liquid is slow; 30 reads the same as 60. */
  fps: number;
  /**
   * Most pixels the ray-march may draw (the scene, before the upscale).
   * Per pixel this is the expensive pass, so it decides the cost on an
   * integrated GPU once the canvas is capped (docs/perf/PHASE3.md).
   */
  maxScenePixels: number;
  /** Mixed over the final pass; null on Home, where the liquid is bare. */
  veil: LiquidVeil | null;
};

export const DESKTOP_MAX_DPR = 2;
export const PHONE_MAX_DPR = 1.5;
/** About a 1536 x 864 laptop at 1.5x, or 1080p at 1.25x. */
export const DESKTOP_MAX_CANVAS_PIXELS = 3_000_000;
export const PHONE_MAX_CANVAS_PIXELS = 1_000_000;
export const LIQUID_FPS = 30;
export const SCENE_PIXELS = 520_000;
/**
 * Behind a 75% veil a quarter of the liquid shows, softened, so the inner
 * pages draw it at 1x and with a quarter of the scene (perf Phase 3).
 */
export const VEILED_MAX_DPR = 1;
export const VEILED_SCENE_PIXELS = 130_000;

export const DESKTOP: LiquidSettings = {
  ...tuning.desktop,
  maxDpr: DESKTOP_MAX_DPR,
  maxCanvasPixels: DESKTOP_MAX_CANVAS_PIXELS,
  fps: LIQUID_FPS,
  maxScenePixels: SCENE_PIXELS,
  veil: null,
};
export const PHONE: LiquidSettings = {
  ...tuning.phone,
  maxDpr: PHONE_MAX_DPR,
  maxCanvasPixels: PHONE_MAX_CANVAS_PIXELS,
  fps: LIQUID_FPS,
  maxScenePixels: SCENE_PIXELS,
  veil: null,
};

/**
 * The settings for this device and page: phone or desktop, veiled or
 * bare, then any perf-probe URL overrides (lib/perf.ts).
 */
export function pickSettings(
  phone: boolean,
  overrides: Partial<
    Pick<
      LiquidSettings,
      "renderScale" | "blobCount" | "maxDpr" | "maxCanvasPixels" | "fps" | "maxScenePixels"
    >
  > & {
    tier?: "phone" | "desktop";
  } = {},
  veil: LiquidVeil | null = null
): LiquidSettings {
  const base = (overrides.tier ? overrides.tier === "phone" : phone) ? PHONE : DESKTOP;
  return {
    blobCount: Math.round(overrides.blobCount ?? base.blobCount),
    renderScale: overrides.renderScale ?? base.renderScale,
    maxDpr: overrides.maxDpr ?? (veil ? Math.min(base.maxDpr, VEILED_MAX_DPR) : base.maxDpr),
    // An explicit ?perf&dpr= is a test of that ratio: lift the budget.
    maxCanvasPixels:
      overrides.maxCanvasPixels ?? (overrides.maxDpr ? Infinity : base.maxCanvasPixels),
    fps: overrides.fps ?? base.fps,
    maxScenePixels: overrides.maxScenePixels ?? (veil ? VEILED_SCENE_PIXELS : base.maxScenePixels),
    veil,
  };
}

/**
 * The runtime step-down when a device is struggling (VISUAL_GUIDE §10.3):
 * a smaller scene, the canvas at 1x and half the pixel budget. The pixel
 * ratio is the lever that matters; the scene is capped already.
 */
export const STEP_DOWN_SCALE = 0.2;
export const STEP_DOWN_DPR = 1;

export type LiquidLook = typeof tuning.look;

export const LOOK: Readonly<LiquidLook> = tuning.look;

/** DEV ONLY palette preview (lib/palettePreview.ts): a different ramp and look. */
export type LiquidRecolor = { ramp: readonly RampStop[]; look?: Partial<LiquidLook> };
