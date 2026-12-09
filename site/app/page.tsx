import type { ReactNode } from "react";
import { site } from "@/site.config";
import { flags } from "@/lib/flags";
import { pageMetadata } from "@/lib/meta";
import { contactLinks, ctaLink } from "@/lib/nav";
import { isLive } from "@/lib/routes";
import { cn } from "@/lib/cn";
import { getCases, getPricedServices, getProofCards, getService } from "@/lib/content";
import { ProofSection } from "@/components/home/ProofSection";
import { ValueServices } from "@/components/home/ValueServices";
import { BuiltSection } from "@/components/home/BuiltSection";
import { Reviews } from "@/components/home/Reviews";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { GlassPane } from "@/components/ui/GlassPane";
import { SectionHead } from "@/components/page/SectionHead";
import { MoreLink } from "@/components/MoreLink";
import { Button } from "@/components/ui/Button";
import { CaseReel } from "@/components/page/CaseReel";

/**
 * ════════════════════════════════════════════════════════════════════
 *  HOME (PLAN §5 Home): hero · recent work · live client numbers ·
 *  client reviews (once there are any) · what you pay for (+ Care) · live systems teaser 🚩 · how it's built
 *  · final CTA. Guides and service area live at /blog/ and /areas/.
 *
 *  Below the hero, every block is a frosted glass pane (GlassPane) over
 *  the fixed liquid, laid out as a bento grid. The gaps between panes
 *  are where the liquid shows clearly, so there's no separate band.
 * ════════════════════════════════════════════════════════════════════
 */
export const metadata = pageMetadata({
  title: site.seo.defaultTitle,
  description: site.seo.defaultDescription,
  path: "/",
});

/** One glass block, announced as a region named by its heading. */
function Pane({
  id,
  className,
  innerClassName,
  track,
  children,
}: {
  id: string;
  className?: string;
  innerClassName?: string;
  track?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} data-track-loc={track} className={cn("min-w-0", className)}>
      <GlassPane
        widget
        className="h-full"
        innerClassName={cn("flex h-full flex-col gap-8 p-6 lg:p-10", innerClassName)}
      >
        {children}
      </GlassPane>
    </section>
  );
}

export default function Home() {
  // Every published case (Matt included), drifting in the reel.
  const work = getCases();
  const proof = getProofCards();
  const { oneTime, monthly } = getPricedServices();
  const automations = isLive("/services/automations/");
  const cta = ctaLink();
  const { phone } = contactLinks();

  return (
    <>
      <Intro />
      <Hero />

      <div className="page-x relative z-10 flex flex-col gap-6 pb-40 pt-room-section-sm lg:gap-8 lg:pb-[clamp(200px,28vh,320px)] lg:pt-room-section">
        {work.length > 0 && (
          <Pane id="proof" className="reel-notch-pane">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHead id="proof" label="Work" title="Recent work" />
              <MoreLink href="/work/">All case studies</MoreLink>
            </div>
            <CaseReel cases={work} />
          </Pane>
        )}

        {proof.length > 0 && <ProofSection cards={proof} />}

        {/* Hand-picked reviews (data/reviews.ts); renders nothing while empty. */}
        <Reviews />

        <ValueServices oneTime={oneTime} monthly={monthly} included={getService("local-seo")} />

        {/* 🚩 Live systems teaser (PLAN §5 Home 4). Flag off: not rendered. */}
        {flags.automations && automations && (
          <Pane id="live-systems">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <SectionHead
                id="live-systems"
                label="Live systems"
                title="This site runs the same lead system you'd get"
                lede="Send the form on this site and you'll see it work: the instant reply, the owner alert, the follow-up. It's the system we build for clients."
              />
              <MoreLink href="/services/automations/">How automations work</MoreLink>
            </div>
          </Pane>
        )}

        <BuiltSection />

        {cta && (
          <Pane
            id="cta"
            track="cta-band"
            innerClassName="lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="flex max-w-[720px] flex-col gap-4">
              <p className="text-room-small text-muted">Next step</p>
              <h2 id="cta" data-mt="" className="font-body text-room-cta font-medium">
                Tell us about the job.
              </h2>
              <p className="text-room-lede text-muted">
                One short form. We&rsquo;ll reach out within {site.intake.responseTime}.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Button href={cta.href}>{cta.label}</Button>
              {phone && (
                <a
                  href={phone.href}
                  className="inline-flex min-h-touch items-center no-underline font-body text-room-small text-text hover:text-amber active:text-muted"
                >
                  Or call {phone.display}
                </a>
              )}
            </div>
          </Pane>
        )}
      </div>
    </>
  );
}
