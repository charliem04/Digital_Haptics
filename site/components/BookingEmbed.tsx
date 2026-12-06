/**
 * ════════════════════════════════════════════════════════════════════
 *  THE CAL.COM SCHEDULER, embedded on /start/ (PLAN §5).
 *
 *  Loads as soon as /start/ opens (owner's call, 2026-12-06; this
 *  replaces decision D3's click-to-load button). The scheduler is a
 *  third party that sets its own cookies; /privacy/ says so.
 *
 *  Once the page is running, the connection is opened and the iframe
 *  mounts straight away, not on scroll, so the calendar is usually
 *  ready by the time the visitor reaches it. It sits in a box drawn at
 *  full size, with a calendar-shaped placeholder, so nothing below it
 *  moves when it paints.
 *
 * ════════════════════════════════════════════════════════════════════
 */
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/site.config";
import { bookingOrigins, bookingEmbedSrc, schedulerName } from "@/lib/booking";
import { trackEvent } from "@/lib/tracking";

/**
 * The scheduler URL, widened to string.
 *
 * site.config.ts is `as const`, so with booking switched off the
 * literal type of site.booking.calUrl is "" and TypeScript narrows every
 * guarded use of it to `never` — correct about today's config, useless
 * to a component written to work either way. Reading it through one
 * widened binding keeps the code honest about what it handles without
 * loosening the config's types for everyone else.
 */
const bookingUrl: string = site.booking.calUrl;

/**
 * Open connections to the scheduler without asking it for anything yet.
 *
 * The origins come from lib/booking.ts rather than being written out
 * here, so the preconnects always point at what the iframe is about to
 * fetch — a hardcoded host quietly warms the wrong one the first time
 * the scheduler changes.
 *
 * Idempotent per origin: a remount (say, a client-side visit back to
 * /start/) finds the link already there.
 */
function warmScheduler() {
  if (typeof document === "undefined") return;

  for (const origin of bookingOrigins()) {
    if (document.head.querySelector(`link[data-booking-warm="${origin}"]`)) {
      continue;
    }
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = origin;
    // The iframe document is fetched as a cross-origin navigation, so
    // the connection has to be opened in anonymous mode to be reused.
    link.crossOrigin = "anonymous";
    link.setAttribute("data-booking-warm", origin);
    document.head.appendChild(link);
  }
}

export function BookingEmbed() {
  /** The page is running: mount the iframe. */
  const [mounted, setMounted] = useState(false);
  /** The scheduler has actually painted, so the skeleton can go. */
  const [ready, setReady] = useState(false);

  /* ── Open the connection and mount the iframe on arrival. Client
     side only, so the iframe's load event can't fire before React is
     listening for it (the skeleton would never clear). */
  useEffect(() => {
    if (!bookingUrl) return;
    warmScheduler();
    setMounted(true);
  }, []);

  /* ── booking_complete (PLAN §8) ─────────────────────────────────
     Cal.com's embed posts a message to the parent page when a booking
     goes through. Only messages from the scheduler's own origins count.
     // OPEN: confirm the event name against a real Cal.com booking once
     // the event URL is set (CONTENT_TODO.md). */
  useEffect(() => {
    const origins = bookingOrigins();
    const onMessage = (e: MessageEvent) => {
      if (!origins.includes(e.origin)) return;
      const type = (e.data as { type?: unknown } | null)?.type;
      if (typeof type === "string" && type.includes("bookingSuccessful")) {
        trackEvent("booking_complete");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!bookingUrl) return null;

  // An iframe rather than the scheduler's widget script: same flow,
  // no third-party JavaScript running in the page's own context.
  const src = bookingEmbedSrc();

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[760px] w-full overflow-hidden border md:h-[700px] rounded-panel border-line bg-raised">
        {/* ── The wait ────────────────────────────────────────────────
            The box is drawn at full size before anything arrives in it,
            so the band never changes height and nothing below it moves
            when the calendar paints.

            What fills it is the shape of the thing being fetched, not a
            line of text in the middle of 760px of nothing. The scheduler
            is a third party on someone else's servers and some of that
            wait is not ours to remove; a rectangle that already looks
            like a month of dates reads as nearly-here, where an empty
            bordered box reads as broken and gets a reload — which
            genuinely does make it slower, because the reload throws away
            the connection this component spent the whole page opening.

            Marked aria-hidden and paired with an sr-only line: a screen
            reader should hear that the calendar is loading, not a grid
            of forty empty cells. */}
        {!ready && (
          <div className="absolute inset-0 p-8" aria-busy>
            {/* The pulse is the only signal that a third-party request is
                in flight, and it stops when the calendar lands.
                deliberate-ignore decorative-motion */}
            <div className="animate-pulse" aria-hidden>
              <div className="h-3 w-40 bg-line" />
              <div className="mt-8 grid grid-cols-7 gap-2">
                {Array.from({ length: 7 }, (_, i) => (
                  <div key={`d${i}`} className="h-2 bg-line/60" />
                ))}
                {Array.from({ length: 35 }, (_, i) => (
                  <div key={i} className="aspect-square bg-line/40" />
                ))}
              </div>
            </div>
            <p className="mt-8 text-center font-body text-room-small text-muted">
              Loading the booking calendar…
            </p>
          </div>
        )}

        {mounted && (
          <iframe
            src={src}
            title={`Book a call with ${site.name}`}
            // Not lazy: the point is that it's ready before it's reached.
            loading="eager"
            onLoad={() => setReady(true)}
            className={`absolute inset-0 h-full w-full transition-opacity duration-200 ease-out ${
              ready ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>
      {/* Told where it's used rather than in a site-wide banner (owner,
          2026-12-06): this calendar is the only thing on the site that
          sets third-party cookies. The privacy page says the same; both
          name the scheduler through schedulerName(). */}
      <p className="font-body text-room-small text-muted">
        Calendar by {schedulerName()}, which may set its own cookies. See our{" "}
        <Link href="/privacy/" className="text-text underline">
          privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
