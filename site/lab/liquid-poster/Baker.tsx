"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiquidEngine } from "@/components/home/liquid/engine";
import { pickSettings } from "@/components/home/liquid/params";
import {
  POSTER_BUCKETS,
  POSTER_MAX_BYTES,
  posterBucketFor,
} from "@/scripts/liquid-poster-buckets.mjs";

/**
 * DEV ONLY: draws the liquid's first frame with the real engine, once per
 * bucket (scripts/liquid-poster-buckets.mjs), and saves each as the poster
 * LiquidBackdrop shows before the canvas fades in. The first frame is
 * fixed (a set seed at time zero, settled in a fixed room), so it is the
 * frame every visitor sees first.
 */

type Bucket = (typeof POSTER_BUCKETS)[number];

/** Long side of the saved image; the browser scales it up. */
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

/** The first frame at width × height, blurred, LONG_SIDE px on its long side. */
async function renderFirstFrame(
  width: number,
  height: number,
  phone: boolean
): Promise<HTMLCanvasElement> {
  const source = document.createElement("canvas");
  const engine = await LiquidEngine.create(source, pickSettings(phone));
  try {
    engine.resize(width, height, 1);
    const scale = LONG_SIDE / Math.max(width, height);
    const out = document.createElement("canvas");
    out.width = Math.round(width * scale);
    out.height = Math.round(height * scale);
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("No 2D canvas");
    // Same task as the draw, so the WebGL buffer is still there to copy.
    engine.frame(0);
    ctx.filter = `blur(${BLUR_PX}px)`;
    // Drawn a little oversize so the blur has no soft border.
    const bleed = BLUR_PX * 3;
    ctx.drawImage(source, -bleed, -bleed, out.width + bleed * 2, out.height + bleed * 2);
    return out;
  } finally {
    engine.dispose();
  }
}

async function bake(bucket: Bucket): Promise<Baked> {
  const out = await renderFirstFrame(bucket.width, bucket.height, bucket.phone);
  for (let q = QUALITY_START; q >= QUALITY_FLOOR - 1e-6; q -= QUALITY_STEP) {
    const blob = await toBlob(out, q);
    if (blob.size <= POSTER_MAX_BYTES) {
      return { width: out.width, height: out.height, blob, url: URL.createObjectURL(blob) };
    }
  }
  throw new Error(`${bucket.name} stays over ${POSTER_MAX_BYTES} bytes at the lowest quality`);
}

/** Draws `image` into a w × h grid the way the poster CSS fits it. */
function place(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  fit: Bucket["fit"],
  w: number,
  h: number
) {
  if (fit === "stretch") return ctx.drawImage(image, 0, 0, w, h);
  const s = h / image.naturalHeight;
  const dw = image.naturalWidth * s;
  ctx.drawImage(image, (w - dw) / 2, 0, dw, h);
}

/**
 * DEV ONLY check: how far the saved poster a screen of this size gets is
 * from its true first frame, as mean absolute difference (0–255) on a
 * small grid. Two renders of the same frame score about 1.5.
 */
async function compareAt(width: number, height: number) {
  const bucket = posterBucketFor(width, height);
  const truth = await renderFirstFrame(width, height, bucket.phone);
  const image = new Image();
  image.src = `/liquid/poster-${bucket.name}.webp?${Date.now()}`;
  await image.decode();
  const gw = 96;
  const gh = Math.max(1, Math.round((gw * height) / width));
  const read = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = gw;
    c.height = gh;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("No 2D canvas");
    draw(ctx);
    return ctx.getImageData(0, 0, gw, gh).data;
  };
  const a = read((ctx) => ctx.drawImage(truth, 0, 0, gw, gh));
  const b = read((ctx) => place(ctx, image, bucket.fit, gw, gh));
  let sum = 0;
  for (let i = 0; i < a.length; i += 4) {
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  }
  return {
    size: `${width}x${height}`,
    bucket: bucket.name,
    diff: Math.round((sum / ((a.length / 4) * 3)) * 10) / 10,
  };
}

declare global {
  interface Window {
    __comparePoster?: typeof compareAt;
  }
}

/** Tell the tuner's hidden frame how the bake went. */
const report = (ok: boolean, error?: string) => {
  if (window.parent !== window) {
    window.parent.postMessage({ type: "liquid-poster", ok, error }, window.location.origin);
  }
};

export function PosterBaker({ hash }: { hash: string }) {
  const [baked, setBaked] = useState<Record<string, Baked>>({});
  const [status, setStatus] = useState("Not baked yet.");
  const busy = useRef(false);

  const run = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus("Baking…");
    try {
      const next: Record<string, Baked> = {};
      const buckets: Record<string, { width: number; height: number; webp: string }> = {};
      for (const bucket of POSTER_BUCKETS) {
        const image = await bake(bucket);
        next[bucket.name] = image;
        buckets[bucket.name] = {
          width: image.width,
          height: image.height,
          webp: await toBase64(image.blob),
        };
      }
      setBaked(next);
      const response = await fetch("/lab/liquid/poster/save/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ hash, buckets }),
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
  }, [hash]);

  useEffect(() => {
    window.__comparePoster = compareAt;
    if (new URLSearchParams(window.location.search).has("auto")) void run();
  }, [run]);

  return (
    <main style={{ padding: 24, fontFamily: "system-ui", color: "#222", background: "#eee" }}>
      <h1 style={{ fontSize: 20 }}>Liquid poster</h1>
      <p>
        Bakes the liquid&apos;s first frame for each screen shape into <code>public/liquid/</code>.
        Bake again after changing the liquid; <code>npm test</code> fails until you do.
      </p>
      <button type="button" onClick={() => void run()}>
        Bake
      </button>{" "}
      <span role="status">{status}</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 16 }}>
        {POSTER_BUCKETS.map((bucket) => {
          const image = baked[bucket.name];
          return (
            <figure key={bucket.name} style={{ margin: 0 }}>
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image.url} width={image.width / 2} height={image.height / 2} alt="" />
              ) : null}
              <figcaption style={{ fontSize: 12 }}>
                {bucket.name}
                {image ? ` · ${image.blob.size} B` : ""}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </main>
  );
}
