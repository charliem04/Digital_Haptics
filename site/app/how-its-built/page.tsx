import Link from "next/link";
import { pageMetadata } from "@/lib/meta";
import { checks } from "@/data/toolchain";
import { pad2 } from "@/lib/cn";
import { PageHero } from "@/components/page/PageHero";
import { PageLiquid } from "@/components/page/PageLiquid";
import { PagePane, PaneStack } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { CtaBand } from "@/components/page/CtaBand";
import { BUILT_INTRO, Pipeline, ToolCards } from "@/components/home/BuiltSection";

/**
 * ════════════════════════════════════════════════════════════════════
 *  HOW IT'S BUILT (spec 2026-12-03 §5.4): the full version of Home's
 *  section. Data facts come from worker/ and app/privacy/page.tsx only;
 *  the checks from data/toolchain.ts, which mirrors CI.
 * ════════════════════════════════════════════════════════════════════
 */
export const metadata = pageMetadata({
  title: "How it's built",
  description:
    "Every site is written with Claude Code, an AI coding agent, then checked automatically and reviewed by hand before it goes live on Cloudflare.",
  path: "/how-its-built/",
});

export default function HowItsBuiltPage() {
  return (
    <>
      <PageHero
        path="/how-its-built/"
        label="How it's built"
        title="Built with AI, checked like engineering"
        lead={BUILT_INTRO}
      />

      <PageLiquid />
      <PaneStack>
        <PagePane labelledBy="path">
          <SectionHead
            id="path"
            label="The path"
            title="How a change goes live"
            lede="Every change, from a new page to one corrected phone number, takes the same six steps."
          />
          <Pipeline />
        </PagePane>

        <PagePane labelledBy="checks">
          <SectionHead
            id="checks"
            label="The checks"
            title="What each check catches"
            lede="The first six run automatically on every change. A change that fails any of the first five isn't merged; the design check flags issues for review. The last one runs on the live site."
          />
          <ol className="flex flex-col border-t border-line">
            {checks.map((c, i) => (
              <li
                key={c.name}
                className="grid gap-2 border-b border-line py-5 lg:grid-cols-[3rem_minmax(0,1fr)_minmax(0,2fr)] lg:gap-8"
              >
                <span className="font-body text-room-small font-medium text-amber">
                  {pad2(i + 1)}
                </span>
                <h3 className="font-body text-room-step font-medium">{c.name}</h3>
                <p className="text-room-body text-muted">{c.catches}</p>
              </li>
            ))}
          </ol>
        </PagePane>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <PagePane labelledBy="rollback" className="lg:col-span-5">
            <SectionHead
              id="rollback"
              label="If something goes wrong"
              title="Rollback and history"
            />
            <div className="flex flex-col gap-4 text-room-body text-muted">
              <p>
                Every change is a commit in GitHub: what changed, when, and why. Nothing is edited
                directly on the live site.
              </p>
              <p>
                Cloudflare keeps the versions it has served, so if a change causes trouble the site
                can go back to the previous version in one step while it&rsquo;s fixed.
              </p>
            </div>
          </PagePane>

          <PagePane labelledBy="data" className="lg:col-span-7">
            <SectionHead
              id="data"
              label="Your customers' data"
              title="What happens to a form submission"
              lede="Here is how the form on this site handles what people send."
            />
            <ul className="flex flex-col gap-3 text-room-body text-muted">
              <li>
                The form is checked by Cloudflare Turnstile, which tells people from bots.
                Submissions that fail are refused and nothing is stored.
              </li>
              <li>
                A real submission is saved to a Cloudflare database first, then emailed to the owner
                through Resend. If email is down, the lead waits and is sent once it&rsquo;s back.
              </li>
              <li>
                Submissions are kept for 12 months after the last contact, then deleted. Nothing is
                sold or used for advertising.
              </li>
              <li>
                Site visits are counted only as anonymous actions: no names, no IP addresses, no
                cookies.
              </li>
            </ul>
            <p className="text-room-small text-muted">
              The full details are in the{" "}
              <Link href="/privacy/" className="text-text underline underline-offset-[5px]">
                privacy policy
              </Link>
              .
            </p>
          </PagePane>
        </div>

        <PagePane labelledBy="tools">
          <SectionHead id="tools" label="The tools" title="Named, not hidden" />
          <ToolCards />
        </PagePane>

        <CtaBand
          glass
          copy={{
            heading: "Want a site built this way?",
            body: "Tell us about the business. We'll reply with what it would take.",
          }}
        />
      </PaneStack>
    </>
  );
}
