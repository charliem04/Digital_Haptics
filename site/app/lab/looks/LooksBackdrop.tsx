"use client";

import { useEffect, useRef, useState } from "react";
import { LiquidEngine } from "@/components/home/liquid/engine";
import { DESKTOP, PHONE, type LiquidLook, type RampStop } from "@/components/home/liquid/params";
import { posterBackground } from "@/components/home/liquid/poster";
import tuning from "@/components/home/liquid/tuning.json";

const MAX_DT = 1 / 20;
const FRAME_MS = 1000 / 30;

/**
 * The production liquid engine on a fixed, full-screen layer, recoloured
 * live when the palette changes. Lab only: no governor, no worker, no
 * reduced-motion handling beyond the poster.
 */
export function LooksBackdrop({
  ramp,
  look,
}: {
  ramp: readonly RampStop[];
  look?: Partial<LiquidLook>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<LiquidEngine>();
  const rampRef = useRef(ramp);
  const lookRef = useRef(look);
  const [live, setLive] = useState(false);

  rampRef.current = ramp;
  lookRef.current = look;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let dead = false;
    let raf = 0;
    let last = 0;
    const settings = window.matchMedia("(max-width: 640px)").matches ? PHONE : DESKTOP;

    const layout = () => {
      const engine = engineRef.current;
      if (!engine) return;
      const box = root.getBoundingClientRect();
      engine.resize(Math.round(box.width), Math.round(box.height));
      engine.frame(0);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (last && now - last < FRAME_MS - 2) return;
      const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 0;
      last = now;
      engineRef.current?.frame(dt);
    };

    const resizer = new ResizeObserver(layout);

    LiquidEngine.create(canvas, settings)
      .then((engine) => {
        if (dead) return engine.dispose();
        engineRef.current = engine;
        engine.retune({
          look: { ...tuning.look, ...lookRef.current },
          settings,
          ramp: rampRef.current,
        });
        layout();
        resizer.observe(root);
        raf = requestAnimationFrame(tick);
        setLive(true);
      })
      .catch(() => setLive(false));

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      resizer.disconnect();
      engineRef.current?.dispose();
      engineRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const settings = window.matchMedia("(max-width: 640px)").matches ? PHONE : DESKTOP;
    engine.retune({ look: { ...tuning.look, ...look }, settings, ramp });
    engine.frame(0);
  }, [ramp, look]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[100lvh] overflow-hidden [--lh:22%] [--lw:38%] [--lx:44%] [--ly:27%] lg:[--lh:36%] lg:[--lw:14%] lg:[--lx:81%] lg:[--ly:85%]"
      style={{ backgroundColor: ramp[0].color, backgroundImage: posterBackground(ramp) }}
    >
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 size-full transition-opacity duration-700 ${live ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
