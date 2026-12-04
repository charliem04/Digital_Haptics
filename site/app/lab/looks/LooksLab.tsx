"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { cn, pad2 } from "@/lib/cn";
import { LooksBackdrop } from "./LooksBackdrop";
import { PALETTES, channels, tokenStyle, type Palette } from "./palettes";

/**
 * /lab/looks: the same cut-down Home in six layouts and six palettes,
 * with no glass anywhere. Every surface is solid; text never sits on
 * the liquid.
 *
 * Throwaway demo. URL: ?layout=a…f&palette=<id>
 */

type LayoutId = "a" | "b" | "c" | "d" | "e" | "f";

const LAYOUTS: { id: LayoutId; name: string; note: string }[] = [
  { id: "a", name: "A · Behind", note: "Solid panels float on the liquid; gaps show it." },
  { id: "b", name: "B · Windows", note: "A solid page with two framed openings onto the liquid." },
  {
    id: "c",
    name: "C · Split",
    note: "The liquid holds a pinned column on the left while the page scrolls past it.",
  },
  {
    id: "d",
    name: "D · Bands",
    note: "Full-width solid sections, cut by full-bleed strips of liquid between them.",
  },
  {
    id: "e",
    name: "E · Framed",
    note: "The page is one solid sheet; the liquid shows as a frame around the edge.",
  },
  {
    id: "f",
    name: "F · Hero only",
    note: "A full-bleed liquid hero with a solid caption bar; the rest is calm and solid.",
  },
];

export type LookService = { slug: string; name: string; short: string; price: string };
export type LookStep = { name: string; body: string };

type Content = {
  reel: ReactNode;
  services: LookService[];
  steps: LookStep[];
  cities: string[];
};

const PaletteContext = createContext<Palette>(PALETTES[0]);

/* ── Shared pieces ─────────────────────────────────────────────────── */

const HERO = {
  label: "Web design · Local SEO · Automations — Acadiana, LA",
  title: (
    <>
      Websites that <br />
      book the job.
    </>
  ),
  subline:
    "Design, local SEO and lead automations for trades businesses. Built to load fast, rank locally and follow up with every lead automatically.",
};

function Label({ children }: { children: ReactNode }) {
  return <p className="text-room-small font-medium text-muted">{children}</p>;
}

function Primary({ children }: { children: ReactNode }) {
  return (
    <a
      href="#"
      className="inline-flex min-h-touch items-center gap-2 rounded-control bg-amber px-6 font-medium text-on-amber no-underline transition-colors duration-150 hover:bg-amber-hover hover:text-on-amber"
    >
      {children}
    </a>
  );
}

function Secondary({ children }: { children: ReactNode }) {
  return (
    <a
      href="#"
      className="inline-flex min-h-touch items-center rounded-control border border-muted px-6 font-medium text-text no-underline transition-colors duration-150 hover:bg-raised hover:text-text"
    >
      {children}
    </a>
  );
}

function HeroCopy() {
  return (
    <div className="flex flex-col gap-[22px]">
      <Label>{HERO.label}</Label>
      <h1 className="text-room-display">{HERO.title}</h1>
      <p className="max-w-[34rem] text-room-lede text-muted">{HERO.subline}</p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Primary>Start a project</Primary>
        <Secondary>See the work</Secondary>
      </div>
    </div>
  );
}

function SectionTitle({ label, title, lede }: { label: string; title: string; lede?: string }) {
  return (
    <div className="flex max-w-[44rem] flex-col gap-3">
      <Label>{label}</Label>
      <h2 className="text-room-section">{title}</h2>
      {lede && <p className="text-room-lede text-muted">{lede}</p>}
    </div>
  );
}

function ServiceRows({ services }: { services: LookService[] }) {
  return (
    <ul className="flex flex-col border-t border-line">
      {services.map((s) => (
        <li key={s.slug} className="border-b border-line">
          <a
            href="#"
            className="group flex items-center justify-between gap-6 py-5 text-text no-underline hover:text-text"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="text-room-step font-medium">{s.name}</h3>
              <span className="text-room-small text-muted">{s.short}</span>
              <span className="pt-1 text-room-small font-medium text-amber">{s.price}</span>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-line transition-colors duration-150 group-hover:border-text">
              →
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Steps({ steps }: { steps: LookStep[] }) {
  return (
    <ol className="flex flex-col gap-6">
      {steps.map((step, i) => (
        <li key={step.name} className="flex gap-5">
          <span className="w-8 shrink-0 text-room-step font-medium text-amber">{pad2(i + 1)}</span>
          <div className="flex flex-col gap-1">
            <h3 className="text-room-step font-medium">{step.name}</h3>
            <span className="text-room-small text-muted">{step.body}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Cities({ cities }: { cities: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {cities.map((c) => (
        <li
          key={c}
          className="inline-flex min-h-touch items-center rounded-control border border-line px-4 text-room-small"
        >
          {c}
        </li>
      ))}
    </ul>
  );
}

function CtaCopy() {
  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-room-cta">Ready for a site that books the job?</h2>
      <p className="max-w-[30rem] text-room-lede text-muted">
        Tell us about the business. You&apos;ll hear back within one working day with a plan and a
        price.
      </p>
      <div>
        <Primary>Start a project</Primary>
      </div>
    </div>
  );
}

function LabHeader({ solid }: { solid: boolean }) {
  return (
    <header
      className={cn("sticky top-0 z-30", solid ? "border-b border-line bg-room" : "bg-room/95")}
    >
      <div className="page-x flex h-20 items-center justify-between gap-6">
        <span className="flex items-center gap-2 font-logo text-room-logo">
          <span className="size-3 rounded-control bg-amber" />
          Digital Haptics
        </span>
        <nav className="hidden gap-8 text-room-small lg:flex">
          {["Work", "Services", "Pricing", "About"].map((l) => (
            <a key={l} href="#" className="text-muted no-underline hover:text-text">
              {l}
            </a>
          ))}
        </nav>
        <Primary>Start a project</Primary>
      </div>
    </header>
  );
}

/**
 * The page's one contrasting band. Palettes with an `alt` token set
 * re-theme everything inside it (Bone · contrast: an oxblood band);
 * the rest use their surface grey.
 */
function Band({ className, children }: { className?: string; children: ReactNode }) {
  const { alt } = useContext(PaletteContext);
  return (
    <section
      className={cn("relative z-10 text-text", alt ? "bg-room" : "bg-surface", className)}
      style={alt ? tokenStyle(alt) : undefined}
    >
      {children}
    </section>
  );
}

/** A rounded hole onto the fixed liquid (.liquid-cutout in motion.css). */
function Window({ className, bg = "room" }: { className?: string; bg?: "room" | "surface" }) {
  return (
    <div
      aria-hidden
      className={cn("liquid-cutout", className)}
      style={{ ["--section-bg" as string]: `var(--${bg})` }}
    />
  );
}

/** A full-bleed strip of liquid: just a transparent gap. */
function Strip({ className }: { className?: string }) {
  return <div aria-hidden className={cn("h-[34svh] min-h-[200px]", className)} />;
}

const SECTION_Y = "py-room-section-sm lg:py-room-section";

function WorkBlock({ reel }: { reel: ReactNode }) {
  return (
    <div className="page-x flex flex-col gap-10">
      <SectionTitle label="Work" title="Recent work" />
      {reel}
    </div>
  );
}

function ServicesProcess({ services, steps }: Pick<Content, "services" | "steps">) {
  return (
    <div className="page-x grid gap-14 lg:grid-cols-12 lg:gap-8">
      <div className="flex flex-col gap-8 lg:col-span-7 lg:pr-10">
        <SectionTitle label="Services" title="What we do" />
        <ServiceRows services={services} />
      </div>
      <div className="flex flex-col gap-8 lg:col-span-5 lg:border-l lg:border-line lg:pl-10">
        <SectionTitle label="Process" title="How a project runs" />
        <Steps steps={steps} />
      </div>
    </div>
  );
}

function AreaBlock({ cities }: { cities: string[] }) {
  return (
    <div className="page-x flex flex-col gap-8">
      <SectionTitle
        label="Local · Acadiana"
        title="Based in Acadiana, working statewide"
        lede="Based in Lafayette and raised in Acadiana. The work is remote, so we take on projects across Louisiana and beyond."
      />
      <Cities cities={cities} />
    </div>
  );
}

/* ── A · Behind: solid panels floating on the liquid ───────────────── */

const PANEL = "rounded-panel bg-surface p-6 lg:p-10";

function LayoutA({ reel, services, steps, cities }: Content) {
  return (
    <>
      <LabHeader solid={false} />
      <section className="page-x relative z-10 flex min-h-[calc(100svh-80px)] items-center py-16">
        <div className={cn(PANEL, "max-w-[640px] lg:p-14")}>
          <HeroCopy />
        </div>
      </section>

      <div className="page-x relative z-10 flex flex-col gap-6 pb-6 lg:gap-8 lg:pb-8">
        <section className={cn(PANEL, "flex flex-col gap-8")}>
          <SectionTitle label="Work" title="Recent work" />
          {reel}
        </section>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <section className={cn(PANEL, "flex flex-col gap-8 lg:col-span-7")}>
            <SectionTitle label="Services" title="What we do" />
            <ServiceRows services={services} />
          </section>
          <section className={cn(PANEL, "flex flex-col gap-8 lg:col-span-5")}>
            <SectionTitle label="Process" title="How a project runs" />
            <Steps steps={steps} />
          </section>
        </div>
      </div>

      <Strip />

      <div className="page-x relative z-10 grid gap-6 pb-32 lg:grid-cols-12 lg:gap-8">
        <section className={cn(PANEL, "flex flex-col gap-8 lg:col-span-5")}>
          <SectionTitle label="Local · Acadiana" title="Based in Acadiana, working statewide" />
          <Cities cities={cities} />
        </section>
        <section className={cn(PANEL, "flex flex-col justify-center lg:col-span-7 lg:p-14")}>
          <CtaCopy />
        </section>
      </div>
    </>
  );
}

/* ── B · Windows: a solid page with openings onto the liquid ───────── */

function LayoutB({ reel, services, steps, cities }: Content) {
  return (
    <>
      <LabHeader solid />
      {/* Transparent and clipped: the window's shadow is the fill. */}
      <section className="relative z-10 overflow-hidden">
        <div className="page-x grid min-h-[calc(100svh-80px)] items-center gap-10 py-10 lg:grid-cols-12 lg:gap-8 lg:py-14">
          <div className="relative z-10 lg:col-span-6">
            <HeroCopy />
          </div>
          <Window className="h-[46svh] lg:col-span-6 lg:h-full lg:min-h-[560px]" />
        </div>
      </section>

      <Band className={SECTION_Y}>
        <WorkBlock reel={reel} />
      </Band>

      <section className={cn("relative z-10 bg-room", SECTION_Y)}>
        <ServicesProcess services={services} steps={steps} />
      </section>

      <section className={cn("relative z-10 bg-surface", SECTION_Y)}>
        <AreaBlock cities={cities} />
      </section>

      <section className="relative z-10 overflow-hidden">
        <div className="page-x grid items-stretch gap-10 py-room-section-sm lg:grid-cols-12 lg:gap-8 lg:py-room-section">
          <div className="relative z-10 flex items-center lg:col-span-5">
            <CtaCopy />
          </div>
          <Window className="min-h-[300px] lg:col-span-7 lg:min-h-[440px]" />
        </div>
      </section>
    </>
  );
}

/* ── C · Split: a pinned liquid column beside the scrolling page ───── */

function LayoutC({ reel, services, steps, cities }: Content) {
  return (
    <>
      <LabHeader solid />
      {/* overflow: clip, not hidden, so the column can stay sticky. */}
      <div className="relative z-10 [overflow:clip] lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="p-5 lg:sticky lg:top-20 lg:h-[calc(100svh-80px)] lg:py-8 lg:pl-8">
          <Window className="h-[38svh] lg:h-full" />
        </div>
        <div className="relative z-10 flex min-w-0 flex-col">
          <section className="flex min-h-[calc(100svh-80px)] items-center bg-room px-5 py-14 lg:px-16">
            <HeroCopy />
          </section>
          <Band className="py-room-section-sm lg:py-room-section">
            <div className="flex flex-col gap-10 px-5 lg:px-16">
              <SectionTitle label="Work" title="Recent work" />
              {reel}
            </div>
          </Band>
          <section className="flex flex-col gap-8 bg-room px-5 py-room-section-sm lg:px-16 lg:py-room-section">
            <SectionTitle label="Services" title="What we do" />
            <ServiceRows services={services} />
          </section>
          <section className="flex flex-col gap-8 bg-surface px-5 py-room-section-sm lg:px-16 lg:py-room-section">
            <SectionTitle label="Process" title="How a project runs" />
            <Steps steps={steps} />
          </section>
          <section className="flex flex-col gap-8 bg-room px-5 py-room-section-sm lg:px-16 lg:py-room-section">
            <SectionTitle label="Local · Acadiana" title="Based in Acadiana, working statewide" />
            <Cities cities={cities} />
          </section>
          <section className="bg-surface px-5 py-room-section-sm lg:px-16 lg:py-room-section">
            <CtaCopy />
          </section>
        </div>
      </div>
    </>
  );
}

/* ── D · Bands: solid sections cut by full-bleed liquid strips ─────── */

function LayoutD({ reel, services, steps, cities }: Content) {
  return (
    <>
      <LabHeader solid />
      <section className="relative z-10 bg-room">
        <div className="page-x flex min-h-[62svh] items-end pb-14 pt-16 lg:pb-20">
          <div className="lg:max-w-[760px]">
            <HeroCopy />
          </div>
        </div>
      </section>
      <Strip className="h-[38svh]" />
      <Band className={SECTION_Y}>
        <WorkBlock reel={reel} />
      </Band>
      <section className={cn("relative z-10 bg-room", SECTION_Y)}>
        <ServicesProcess services={services} steps={steps} />
      </section>
      <Strip className="h-[22svh] min-h-[140px]" />
      <section className={cn("relative z-10 bg-surface", SECTION_Y)}>
        <AreaBlock cities={cities} />
      </section>
      <section className={cn("relative z-10 border-t border-line bg-room", SECTION_Y)}>
        <div className="page-x">
          <CtaCopy />
        </div>
      </section>
      <Strip className="h-[16svh] min-h-[100px]" />
    </>
  );
}

/* ── E · Framed: one solid sheet with the liquid as its frame ──────── */

function LayoutE({ reel, services, steps, cities }: Content) {
  return (
    <div className="relative z-10 p-3 lg:p-10">
      <div className="overflow-hidden rounded-panel bg-room">
        <LabHeader solid />
        <section className="relative overflow-hidden">
          <div className="page-x grid min-h-[calc(100svh-128px)] items-center gap-10 py-12 lg:grid-cols-12 lg:gap-8">
            <div className="relative z-10 lg:col-span-7">
              <HeroCopy />
            </div>
            {/* A small porthole echoing the frame. */}
            <Window className="aspect-square w-full max-w-[480px] self-end justify-self-end rounded-control lg:col-span-5" />
          </div>
        </section>
        <Band className={SECTION_Y}>
          <WorkBlock reel={reel} />
        </Band>
        <section className={cn("bg-room", SECTION_Y)}>
          <ServicesProcess services={services} steps={steps} />
        </section>
        <section className={cn("bg-surface", SECTION_Y)}>
          <AreaBlock cities={cities} />
        </section>
        <section className={cn("border-t border-line bg-room", SECTION_Y)}>
          <div className="page-x">
            <CtaCopy />
          </div>
        </section>
      </div>
    </div>
  );
}

/* ── F · Hero only: full-bleed liquid hero, calm solid page after ──── */

function LayoutF({ reel, services, steps, cities }: Content) {
  return (
    <>
      <LabHeader solid />
      <section className="relative z-10 flex min-h-[calc(100svh-80px)] flex-col justify-end">
        {/* The caption bar: the hero copy on solid ground, liquid above. */}
        <div className="border-t border-line bg-room">
          <div className="page-x grid gap-8 py-10 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-14">
            <div className="lg:col-span-7">
              <p className="pb-4 text-room-small font-medium text-muted">
                Web design · Local SEO · Automations — Acadiana, LA
              </p>
              <h1 className="text-room-display">
                Websites that <br />
                book the job.
              </h1>
            </div>
            <div className="flex flex-col gap-6 lg:col-span-5">
              <p className="text-room-lede text-muted">
                Design, local SEO and lead automations for trades businesses. Built to load fast,
                rank locally and follow up with every lead automatically.
              </p>
              <div className="flex flex-wrap gap-3">
                <Primary>Start a project</Primary>
                <Secondary>See the work</Secondary>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Band className={SECTION_Y}>
        <WorkBlock reel={reel} />
      </Band>
      <section className={cn("relative z-10 bg-room", SECTION_Y)}>
        <ServicesProcess services={services} steps={steps} />
      </section>
      <section className={cn("relative z-10 bg-surface", SECTION_Y)}>
        <AreaBlock cities={cities} />
      </section>
      <section className={cn("relative z-10 border-t border-line bg-room", SECTION_Y)}>
        <div className="page-x">
          <CtaCopy />
        </div>
      </section>
    </>
  );
}

const VIEWS: Record<LayoutId, (c: Content) => ReactNode> = {
  a: LayoutA,
  b: LayoutB,
  c: LayoutC,
  d: LayoutD,
  e: LayoutE,
  f: LayoutF,
};

/* ── Switcher dock ─────────────────────────────────────────────────── */

function Dock({
  layout,
  palette,
  onLayout,
  onPalette,
}: {
  layout: LayoutId;
  palette: Palette;
  onLayout: (id: LayoutId) => void;
  onPalette: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 items-center gap-2 rounded-control border px-3 text-room-caption",
      active ? "border-text bg-text text-room" : "border-line text-text hover:border-muted"
    );

  return (
    // Always the palette's main tokens, even over the alt band.
    <div
      className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
      style={tokenStyle(palette.tokens)}
    >
      <div className="flex max-w-[1100px] flex-col gap-3 rounded-panel border border-line bg-surface p-4 text-text">
        <div className="flex items-center justify-between gap-6">
          <span className="text-room-caption font-medium text-muted">Lab · looks</span>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="text-room-caption text-muted underline"
          >
            {open ? "Hide" : "Show"}
          </button>
        </div>
        {open && (
          <>
            <div className="flex flex-wrap gap-2">
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={chip(l.id === layout)}
                  onClick={() => onLayout(l.id)}
                >
                  {l.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={chip(p.id === palette.id)}
                  onClick={() => onPalette(p.id)}
                >
                  <span className="flex">
                    {[p.tokens.room, p.tokens.surface, p.tokens.amber, p.ramp[6].color].map(
                      (c, i) => (
                        <span
                          key={i}
                          className="-ml-1 size-3.5 rounded-control border border-line first:ml-0"
                          style={{ background: c }}
                        />
                      )
                    )}
                  </span>
                  {p.name}
                </button>
              ))}
            </div>
            <p className="max-w-[70ch] text-room-caption text-muted">
              {LAYOUTS.find((l) => l.id === layout)?.note} {palette.note}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* ── The lab ───────────────────────────────────────────────────────── */

const isLayout = (v: string | null): v is LayoutId => !!v && LAYOUTS.some((l) => l.id === v);

export function LooksLab(content: Content) {
  const [layout, setLayout] = useState<LayoutId>("a");
  const [paletteId, setPaletteId] = useState(PALETTES[0].id);
  const [loaded, setLoaded] = useState(false);
  const palette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const l = q.get("layout");
    if (isLayout(l)) setLayout(l);
    const p = q.get("palette");
    if (p && PALETTES.some((x) => x.id === p)) setPaletteId(p);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.history.replaceState(null, "", `?layout=${layout}&palette=${paletteId}`);
  }, [loaded, layout, paletteId]);

  // Write the palette into the same variables globals.css defines, so
  // the footer and every Tailwind utility follow it.
  useEffect(() => {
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

  const View = VIEWS[layout];

  return (
    <PaletteContext.Provider value={palette}>
      <div className="relative">
        {/* The site's glass header and sticky CTA are hidden here; the lab
            draws its own solid header. Lab only. */}
        <style>{`.site-header,.sticky-cta{display:none!important}`}</style>
        <LooksBackdrop ramp={palette.ramp} look={palette.look} />
        <View {...content} />
        <Dock layout={layout} palette={palette} onLayout={setLayout} onPalette={setPaletteId} />
      </div>
    </PaletteContext.Provider>
  );
}
