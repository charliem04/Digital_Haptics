import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { validatePosterUpload } from "@/lab/liquid-poster/validate.mjs";
import { posterHash } from "@/scripts/liquid-poster-hash.mjs";

/**
 * DEV ONLY: writes the baked liquid posters to public/liquid/ and their
 * manifest next to tuning.json. `.lab.tsx` is not a route in `next build`.
 * The checks stop another site open in the same browser from posting to
 * the local dev server, and nothing is written unless every poster passes.
 */
const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "liquid");
const MANIFEST = path.join(ROOT, "components", "home", "liquid", "poster.json");

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "Wrong origin" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected JSON" }, { status: 415 });
  }
  let posters;
  try {
    posters = validatePosterUpload(await request.json());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid posters";
    return Response.json({ error: message }, { status: 400 });
  }
  await mkdir(OUT, { recursive: true });
  const buckets: Record<string, { width: number; height: number; bytes: number }> = {};
  for (const [name, { width, height, bytes }] of Array.from(posters)) {
    await writeFile(path.join(OUT, `poster-${name}.webp`), bytes);
    buckets[name] = { width, height, bytes: bytes.length };
  }
  const hash = posterHash(ROOT);
  await writeFile(MANIFEST, `${JSON.stringify({ hash, buckets }, null, 2)}\n`, "utf8");
  return Response.json({ hash });
}
