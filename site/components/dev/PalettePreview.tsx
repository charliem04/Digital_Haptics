"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { channels, type Palette } from "@/app/lab/looks/palettes";
import { previewPalette } from "@/lib/palettePreview";

/**
 * DEV ONLY (mounted through lib/dev.ts): applies a `?palette=` preview to
 * the real site's tokens and shows a small badge to turn it off. The
 * liquid reads the same pick (LiquidBackdrop).
 */
export function PalettePreview() {
  const pathname = usePathname();
  const [palette, setPalette] = useState<Palette | null>(null);

  useEffect(() => {
    // /lab/looks runs its own switcher.
    setPalette(pathname?.startsWith("/lab/looks") ? null : previewPalette());
  }, [pathname]);

  useEffect(() => {
    if (!palette) return;
    const root = document.documentElement;
    for (const [name, hex] of Object.entries(palette.tokens)) {
      root.style.setProperty(`--${name}`, channels(hex));
    }
    root.style.colorScheme = palette.scheme;
    return () => {
      for (const name of Object.keys(palette.tokens)) root.style.removeProperty(`--${name}`);
      root.style.colorScheme = "";
    };
  }, [palette]);

  if (!palette) return null;

  // The hero's copy sits straight on the liquid. A palette with an `alt`
  // (dark) token set uses it there, so light text reads on dark liquid.
  const hero = palette.alt
    ? `section[data-track-loc="hero"]{${Object.entries(palette.alt)
        .map(([name, hex]) => `--${name}:${channels(hex)};`)
        .join("")}color:rgb(var(--text));}`
    : "";

  return (
    <>
      {hero && <style>{hero}</style>}
      <PreviewBadge palette={palette} />
    </>
  );
}

function PreviewBadge({ palette }: { palette: Palette }) {
  return (
    <a
      href="?palette=off"
      onClick={(e) => {
        e.preventDefault();
        window.location.search = "?palette=off";
      }}
      className="fixed right-3 top-24 z-[60] rounded-control border border-line bg-surface px-3 py-1.5 font-body text-room-caption text-text no-underline"
    >
      Palette preview: {palette.name} · turn off
    </a>
  );
}
