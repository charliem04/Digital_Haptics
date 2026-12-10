import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { POSTER_NAMES, POSTER_MAX_BYTES, hashSources, posterHash } from "../liquid-poster-hash.mjs";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MANIFEST = join(SITE, "components", "home", "liquid", "poster.json");
const noManifest = !existsSync(MANIFEST) && "no posters baked yet";

test("poster hash: line endings do not change it", () => {
  assert.equal(hashSources(["a\r\nb", "c"]), hashSources(["a\nb", "c"]));
});

test("poster hash: file boundaries count", () => {
  assert.notEqual(hashSources(["ab", "c"]), hashSources(["a", "bc"]));
});

test("poster: baked from the current liquid", { skip: noManifest }, () => {
  const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
  assert.equal(
    manifest.hash,
    posterHash(SITE),
    "Liquid posters are stale: open /lab/liquid/poster/ under npm run dev and bake."
  );
});

test("poster: every bucket is a small WebP", { skip: noManifest }, () => {
  for (const bucket of POSTER_NAMES) {
    const file = join(SITE, "public", "liquid", `poster-${bucket}.webp`);
    assert.ok(existsSync(file), `missing ${file}`);
    const bytes = readFileSync(file);
    assert.ok(bytes.length <= POSTER_MAX_BYTES, `${bucket} is ${bytes.length} bytes`);
    assert.equal(bytes.subarray(0, 4).toString("latin1"), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString("latin1"), "WEBP");
  }
});

test("poster hash: covers every source the first frame depends on", async () => {
  const { POSTER_SOURCES } = await import("../liquid-poster-hash.mjs");
  for (const file of [
    "components/home/liquid/engine.ts",
    "components/home/liquid/params.ts",
    "scripts/liquid-poster-buckets.mjs",
    "lab/liquid-poster/Baker.tsx",
  ]) {
    assert.ok(POSTER_SOURCES.includes(file), `${file} is not hashed`);
  }
});
