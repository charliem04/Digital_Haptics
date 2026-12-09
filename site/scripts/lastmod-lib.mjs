/**
 * The pure half of scripts/lastmod.mjs: no file system, no clock.
 * See that file for what the rule is and why.
 */
import { createHash } from "node:crypto";

/**
 * The text a visitor reads in the page's <main>, with tags, scripts and
 * styles removed and whitespace collapsed. Header, footer and anything
 * the build varies (chunk names, ids) are outside it or are attributes,
 * so a rebuild of unchanged content gives the same text.
 */
export function mainText(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
  const body = m ? m[1] : html;
  return body
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function fingerprint(html) {
  return createHash("sha256").update(mainText(html)).digest("hex").slice(0, 16);
}

/** The <loc> and <lastmod> of every <url> in a sitemap. */
export function sitemapEntries(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    loc: block.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1] ?? "",
    lastmod: block.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/)?.[1] ?? null,
  }));
}

/**
 * Compare what the build produced ({ path: hash }) with the committed
 * manifest ({ path: { lastmod, hash } }).
 */
export function compare(built, manifest) {
  const added = [];
  const changed = [];
  const removed = [];
  for (const [path, hash] of Object.entries(built)) {
    const entry = manifest[path];
    if (!entry) added.push(path);
    else if (entry.hash !== hash) changed.push(path);
  }
  for (const path of Object.keys(manifest)) if (!(path in built)) removed.push(path);
  return { added, changed, removed, clean: !added.length && !changed.length && !removed.length };
}

/**
 * The manifest after stamping `today` on every added or changed page and
 * dropping removed ones. `seed` gives a starting date per path for the
 * first run, so existing pages aren't all claimed as changed today.
 */
export function stamp(built, manifest, today, seed = {}) {
  const firstRun = Object.keys(manifest).length === 0;
  const next = {};
  for (const path of Object.keys(built).sort()) {
    const entry = manifest[path];
    if (entry && entry.hash === built[path]) next[path] = entry;
    else next[path] = { lastmod: (firstRun && seed[path]) || today, hash: built[path] };
  }
  return next;
}
