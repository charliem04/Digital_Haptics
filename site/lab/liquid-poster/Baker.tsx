"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiquidEngine } from "@/components/home/liquid/engine";
import { pickSettings } from "@/components/home/liquid/params";
import { POSTER_BUCKETS, POSTER_MAX_BYTES } from "@/scripts/liquid-poster-buckets.mjs";

/**
 * DEV ONLY: draws the liquid's first frame with the real engine, once per
 * screen shape, and saves each as the poster LiquidBackdrop shows before
 * the canvas fades in. The first frame is fixed (a set seed at time zero),
 * so for a given shape it is the frame every visitor sees first.
 */

type Bucket = (typeof POSTER_BUCKETS)[number];

/** Render size and device tier per shape; globals.css picks between them. */
const SHAPES: Record<Bucket, { width: number; height: number; phone: boolean }> = {
  portrait: { width: 390, height: 844, phone: true },
  square: { width: 1024, height: 900, phone: false },
  wide: { width: 1536, height: 864, phone: false },
};

/** Long side of the saved image; the browser scales it up to cover. */
const LONG_SIDE = 480;
const BLUR_PX = 1.5;
const QUALITY_START = 0.72;
const QUALITY_STEP = 0.08;
const QUALITY_FLOOR = 0.3;

type Baked = { width: number; height: number; blob: Blob; url: string };

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("WebP encode failed"))),
      "image/webp",
      quality
    )
  );

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

async function bakeShape(bucket: Bucket): Promise<Baked> {
  const shape = SHAPES[bucket];
  const source = document.createElement("canvas");
  const engine = await LiquidEngine.create(source, pickSettings(shape.phone));
  try {
    engine.resize(shape.width, shape.height, 1);
    const scale = LONG_SIDE / Math.max(shape.width, shape.height);
    const out = document.createElement("canvas");
    out.width = Math.round(shape.width * scale);
    out.height = Math.round(shape.height * scale);
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("No 2D canvas");
    // Same task as the draw, so the WebGL buffer is still there to copy.
    engine.frame(0);
    ctx.filter = `blur(${BLUR_PX}px)`;
    // Drawn a little oversize so the blur has no soft border.
    const bleed = BLUR_PX * 3;
    ctx.drawImage(source, -bleed, -bleed, out.width + bleed * 2, out.height + bleed * 2);
    for (let q = QUALITY_START; q >= QUALITY_FLOOR - 1e-6; q -= QUALITY_STEP) {
      const blob = await toBlob(out, q);
      if (blob.size <= POSTER_MAX_BYTES) {
        return { width: out.width, height: out.height, blob, url: URL.createObjectURL(blob) };
      }
    }
    throw new Error(`${bucket} stays over ${POSTER_MAX_BYTES} bytes at the lowest quality`);
  } finally {
    engine.dispose();
  }
}

/** Tell the tuner's hidden frame how the bake went. */
const report = (ok: boolean, error?: string) => {
  if (window.parent !== window) {
    window.parent.postMessage({ type: "liquid-poster", ok, error }, window.location.origin);
  }
};

export function PosterBaker() {
  const [baked, setBaked] = useState<Partial<Record<Bucket, Baked>>>({});
  const [status, setStatus] = useState("Not baked yet.");
  const busy = useRef(false);

  const bake = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus("Baking…");
    try {
      const next: Partial<Record<Bucket, Baked>> = {};
      const buckets: Record<string, { width: number; height: number; webp: string }> = {};
      for (const bucket of POSTER_BUCKETS as Bucket[]) {
        const image = await bakeShape(bucket);
        next[bucket] = image;
        buckets[bucket] = {
          width: image.width,
          height: image.height,
          webp: await toBase64(image.blob),
        };
      }
      setBaked(next);
      const response = await fetch("/lab/liquid/poster/save/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ buckets }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? `HTTP ${response.status}`);
      setStatus(`Saved. Hash ${String(body.hash).slice(0, 12)}…`);
      report(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      setStatus(`Not saved: ${message}`);
      report(false, message);
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("auto")) void bake();
  }, [bake]);

  return (
    <main style={{ padding: 24, fontFamily: "system-ui", color: "#222", background: "#eee" }}>
      <h1 style={{ fontSize: 20 }}>Liquid poster</h1>
      <p>
        Bakes the liquid&apos;s first frame for each screen shape into <code>public/liquid/</code>.
        Bake again after changing the liquid; <code>npm test</code> fails until you do.
      </p>
      <button type="button" onClick={() => void bake()} disabled={busy.current}>
        Bake
      </button>{" "}
      <span role="status">{status}</span>
      <div style={{ display: "flex", gap: 16, marginTop: 16, alignItems: "flex-start" }}>
        {POSTER_BUCKETS.map((bucket) => {
          const image = baked[bucket as Bucket];
          return (
            <figure key={bucket} style={{ margin: 0 }}>
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image.url} width={image.width} height={image.height} alt="" />
              ) : null}
              <figcaption>
                {bucket}
                {image ? ` · ${image.width}×${image.height} · ${image.blob.size} bytes` : ""}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </main>
  );
}
