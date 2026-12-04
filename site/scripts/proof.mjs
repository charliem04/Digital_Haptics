#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════
 *  npm run proof: refresh the PageSpeed scores in data/proof.json.
 *
 *  For each published case with a live link (content/work/*.mdx), asks
 *  Google PageSpeed Insights (mobile, all four categories) and writes
 *  the rounded scores with today's date. Hand-entered fields (launched,
 *  shareNumbers, leads, search) are never touched. A site that fails
 *  keeps its previous scores; the run exits 1 only if every site failed.
 *
 *  Set PAGESPEED_API_KEY in .env.local for reliable runs. Not part of
 *  the build or CI. See docs/SETUP.md, "Refreshing client numbers".
 * ════════════════════════════════════════════════════════════════════
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { loadEnvFile } from "./env-file.mjs";
import { merge, scoresFrom, targets } from "./proof-lib.mjs";

loadEnvFile();

const WORK_DIR = join(process.cwd(), "content", "work");
const PROOF = join(process.cwd(), "data", "proof.json");
const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

const cases = readdirSync(WORK_DIR)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => ({
    slug: f.replace(/\.mdx$/, ""),
    ...matter(readFileSync(join(WORK_DIR, f), "utf8")).data,
  }));

const today = new Date().toISOString().slice(0, 10);
const key = process.env.PAGESPEED_API_KEY;
let file = JSON.parse(readFileSync(PROOF, "utf8"));
let ok = 0;
const list = targets(cases);

for (const { slug, url } of list) {
  const query = new URLSearchParams({ url, strategy: "mobile" });
  for (const c of ["PERFORMANCE", "ACCESSIBILITY", "BEST_PRACTICES", "SEO"])
    query.append("category", c);
  if (key) query.set("key", key);
  try {
    const res = await fetch(`${API}?${query}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const scores = scoresFrom(await res.json(), today);
    if (!scores) throw new Error("a category score was missing");
    file = merge(file, slug, scores);
    ok++;
    console.log(
      `[proof] ${slug}: ${scores.performance}/${scores.accessibility}/${scores.bestPractices}/${scores.seo}`
    );
  } catch (error) {
    console.error(`[proof] ${slug}: kept previous scores (${error.message})`);
  }
}

writeFileSync(PROOF, `${JSON.stringify(file, null, 2)}\n`);
console.log(`[proof] ${ok} of ${list.length} sites measured, ${today}`);
if (list.length > 0 && ok === 0) process.exit(1);
