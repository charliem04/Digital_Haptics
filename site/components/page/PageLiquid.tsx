import { LiquidBackdrop } from "@/components/home/liquid/LiquidBackdrop";

/** How much of the page colour lies over the liquid. */
export const PAGE_LIQUID_DIM = 0.75;

/**
 * ════════════════════════════════════════════════════════════════════
 *  PAGE LIQUID: Home's live liquid behind the main inner pages, dimmed
 *  (owner's pick, 2026-11-25), so the whole site shares one background.
 *
 *  The same renderer, colours and motion as Home (LiquidBackdrop): it
 *  loads after the page is idle, never holds up the headline, and falls
 *  back to the still poster with reduced motion or no WebGL2.
 *
 *  Dimmed with the page colour at 75%: with the light Bone palette the
 *  worst case is the liquid's darkest oxblood, and 75% is where muted
 *  text still reads 5.06:1 over it (70% gave 4.43, under AA), so the
 *  inner pages' headings and leads stay readable.
 *
 *  The veil is mixed in by the liquid's own final pass (and laid over
 *  the poster in CSS), not a layer of its own: one full-screen layer
 *  fewer to composite on every frame. Behind it the liquid draws at 1x
 *  with a quarter of Home's scene, since the veil hides fine detail
 *  (perf Phase 3, docs/perf/PHASE3.md).
 *
 *  Fixed behind everything (z-index -10). It marks itself as a liquid
 *  opening, so the liquid runs for as long as the page is open.
 * ════════════════════════════════════════════════════════════════════
 */
export function PageLiquid() {
  return (
    <div aria-hidden data-liquid-opening className="pointer-events-none fixed inset-0 -z-10">
      <LiquidBackdrop veil={PAGE_LIQUID_DIM} />
    </div>
  );
}
