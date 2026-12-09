#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════
 *  SITEMAP DATES THAT TELL THE TRUTH.
 *
 *  Search engines use <lastmod> to decide what to recrawl, and the
 *  index-pages skill uses it to decide what to submit. A date that
 *  doesn't move when the page does is worse than none.
 *
 *  content/lastmod.json holds, for every page in the sitemap, a
 *  fingerprint of the text in its <main> and the date that text last
 *  changed. app/sitemap.ts reads its dates from there.
 *
 *  `npm run build` runs this with --check: if any page was added,
 *  changed or removed without the manifest being updated, the build
 *  fails. `npm run lastmod` updates it (today's date on whatever
 *  changed); commit the result with the change.
 *
 *  It reads out/, so run it after a build. Preview builds have an
 *  empty sitemap and are skipped.
 * ════════════════════════════════════════════════════════════════════
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compare, fingerprint, sitemapEntries, stamp } from "./lastmod-lib.mjs";

const OUT = "out";
const MANIFEST = "content/lastmod.json";
const check = process.argv.includes("--check");

const sitemapFile = join(OUT, "sitemap.xml");
if (!existsSync(sitemapFile)) {
  console.error("[lastmod] no out/sitemap.xml. Run `npm run build` first.");
  process.exit(1);
}
const entries = sitemapEntries(readFileSync(sitemapFile, "utf8"));
if (!entries.length) {
  console.log("[lastmod] sitemap is empty (preview build), skipped");
  process.exit(0);
}

const built = {};
const seed = {};
for (const { loc, lastmod } of entries) {
  const path = new URL(loc).pathname;
  const file = join(OUT, path, "index.html");
  const alt = join(OUT, `${path.replace(/\/$/, "")}.html`);
  const html = existsSync(file) ? file : existsSync(alt) ? alt : null;
  if (!html) {
    console.error(`[lastmod] ${path} is in the sitemap but has no HTML file in out/`);
    process.exit(1);
  }
  built[path] = fingerprint(readFileSync(html, "utf8"));
  if (lastmod) seed[path] = lastmod.slice(0, 10);
}

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const diff = compare(built, manifest);
const list = (label, paths) => paths.length && console.log(`  ${label}: ${paths.join(", ")}`);

if (check) {
  if (diff.clean) {
    console.log(`[lastmod] clean — ${entries.length} pages, every date matches its content`);
    process.exit(0);
  }
  console.error("[lastmod] pages changed without their sitemap date being updated:");
  list("new", diff.added);
  list("changed", diff.changed);
  list("removed", diff.removed);
  console.error("  Run `npm run lastmod` and commit content/lastmod.json with the change.");
  process.exit(1);
}

const d = new Date();
const today = [d.getFullYear(), d.getMonth() + 1, d.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");
writeFileSync(MANIFEST, JSON.stringify(stamp(built, manifest, today, seed), null, 2) + "\n");
if (diff.clean) console.log("[lastmod] nothing changed");
else {
  console.log(`[lastmod] updated ${MANIFEST} (${today}):`);
  list("new", diff.added);
  list("changed", diff.changed);
  list("removed", diff.removed);
  const posts = [...diff.added, ...diff.changed].filter((p) => p.startsWith("/blog/"));
  if (posts.length)
    console.log(
      "  Edited a post? Set `updated:` in its frontmatter too, so the page's own date matches."
    );
}
