import { test } from "node:test";
import assert from "node:assert/strict";
import { compare, fingerprint, mainText, sitemapEntries, stamp } from "../lastmod-lib.mjs";

const page = (main, extra = "") =>
  `<html><head><script src="/_next/a1.js"></script></head><body><header>Nav ${extra}</header>` +
  `<main id="main"><h1>Roofers</h1><script>self.__next_f.push(${JSON.stringify(extra)})</script><p>Fast sites.</p>${main}</main>` +
  `<footer>© ${extra}</footer></body></html>`;

test("mainText keeps only the visible text inside <main>", () => {
  assert.equal(mainText(page("")), "Roofers Fast sites.");
});

test("fingerprint ignores what changes outside the content", () => {
  assert.equal(fingerprint(page("", "build-1")), fingerprint(page("", "build-2")));
  assert.notEqual(fingerprint(page("")), fingerprint(page("<p>New FAQ</p>")));
});

test("sitemapEntries reads loc and optional lastmod", () => {
  const xml =
    "<urlset><url><loc>https://x.dev/</loc></url>" +
    "<url><loc>https://x.dev/blog/a/</loc><lastmod>2026-12-08</lastmod></url></urlset>";
  assert.deepEqual(sitemapEntries(xml), [
    { loc: "https://x.dev/", lastmod: null },
    { loc: "https://x.dev/blog/a/", lastmod: "2026-12-08" },
  ]);
});

test("compare finds added, changed and removed pages", () => {
  const manifest = {
    "/": { lastmod: "2026-01-01", hash: "a" },
    "/old/": { lastmod: "2026-01-01", hash: "b" },
  };
  assert.deepEqual(compare({ "/": "a2", "/new/": "c" }, manifest), {
    added: ["/new/"],
    changed: ["/"],
    removed: ["/old/"],
    clean: false,
  });
  assert.equal(compare({ "/": "a" }, { "/": { lastmod: "x", hash: "a" } }).clean, true);
});

test("stamp dates only what changed, and seeds the first run", () => {
  const manifest = {
    "/": { lastmod: "2026-01-01", hash: "a" },
    "/x/": { lastmod: "2026-01-01", hash: "b" },
  };
  assert.deepEqual(stamp({ "/": "a", "/x/": "b2" }, manifest, "2026-12-08"), {
    "/": { lastmod: "2026-01-01", hash: "a" },
    "/x/": { lastmod: "2026-12-08", hash: "b2" },
  });
  assert.deepEqual(
    stamp({ "/blog/a/": "h", "/": "i" }, {}, "2026-12-08", { "/blog/a/": "2026-11-02" }),
    {
      "/": { lastmod: "2026-12-08", hash: "i" },
      "/blog/a/": { lastmod: "2026-11-02", hash: "h" },
    }
  );
});
