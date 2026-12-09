/**
 * Makes the phone-sized copy of each case card screenshot.
 *
 * Card images are 720px wide, but on a phone the card shows about 280px
 * across (PageSpeed, 2026-12-06). The site is a static export with image
 * optimisation off, so CaseCard offers this smaller copy through srcset
 * (cardSrcSet in components/CaseCard.tsx) and the phone picks it.
 *
 * Run after adding or replacing a *-card.webp in public/work:
 *   npm run images:cards
 * The copies are committed like the originals.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

/** Keep in step with CARD_SMALL_W in components/CaseCard.tsx. */
const WIDTH = 560;
const DIR = join("public", "work");

const cards = readdirSync(DIR).filter((f) => f.endsWith("-card.webp"));
for (const file of cards) {
  const out = file.replace(/-card\.webp$/, `-card-${WIDTH}.webp`);
  const info = await sharp(join(DIR, file))
    .resize({ width: WIDTH })
    .webp({ quality: 70 })
    .toFile(join(DIR, out));
  console.log(
    `[card-variants] ${out} ${info.width}x${info.height} ${(info.size / 1024).toFixed(1)} KiB`
  );
}
