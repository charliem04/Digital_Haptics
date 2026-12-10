/**
 * The baked liquid posters' screen shapes and size budget. No Node
 * imports, so the dev bake page in the browser can use it too
 * (scripts/liquid-poster-hash.mjs holds the Node side).
 */
export const POSTER_BUCKETS = ["portrait", "square", "wide"];

/** 12 KB a poster. */
export const POSTER_MAX_BYTES = 12 * 1024;
