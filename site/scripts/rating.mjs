#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════
 *  npm run rating: refresh the Google rating in data/google-rating.json.
 *
 *  Asks Places API (New) for two fields of Digital Haptics' own
 *  Business Profile (rating, userRatingCount) and writes them with
 *  today's date. Home's reviews section shows the saved figure, so it
 *  changes only when you run this, commit and deploy.
 *
 *  Needs GOOGLE_PLACES_API_KEY in .env.local (Google Cloud project
 *  digital-haptics, key "Reviews"). On any failure the file is left
 *  as it was and the run exits 1. Not part of the build or CI. See
 *  docs/SETUP.md, "Refreshing client numbers".
 * ════════════════════════════════════════════════════════════════════
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "./env-file.mjs";
import { ratingFrom } from "./rating-lib.mjs";

loadEnvFile();

const OUT = join(process.cwd(), "data", "google-rating.json");
// Same ID as lib/google-rating.ts (a .ts file this script can't import).
const PLACE_ID = "ChIJT5wNXGhxtwcRC-y2GSf4WB4";
const key = process.env.GOOGLE_PLACES_API_KEY;

if (!key) {
  console.error("[rating] GOOGLE_PLACES_API_KEY is not set in .env.local; nothing changed.");
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const previous = JSON.parse(readFileSync(OUT, "utf8"));

try {
  const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}`, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const next = ratingFrom(await res.json(), today);
  if (!next) throw new Error("Google's answer had a review count but no usable rating");
  writeFileSync(OUT, `${JSON.stringify(next, null, 2)}\n`);
  const was = previous.count ? `${previous.rating} from ${previous.count}` : "no reviews";
  const now = next.count ? `${next.rating} from ${next.count}` : "no reviews";
  console.log(`[rating] ${now} (was ${was}), ${today}`);
} catch (error) {
  console.error(`[rating] kept the previous figure (${error.message})`);
  process.exit(1);
}
