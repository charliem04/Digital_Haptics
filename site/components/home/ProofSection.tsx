import type { ProofCard } from "@/content/types";
import { PagePane } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { formatDate } from "@/components/page/PostCard";
import { MoreLink } from "@/components/MoreLink";
import { leadsPeriod, monthYear, searchPeriod } from "@/lib/proof";
import { BAND_COLOR } from "@/lib/score";
import { ScoreRing } from "./ScoreRing";
import { ProofCards } from "./ProofCards";

/**
 * Home's "Live client sites" section (spec 2026-12-03 §5.2): one card per
 * measured case, numbers from data/proof.json. Leads and search arrive
 * here only when the client agreed (lib/proof.ts decides that).
 */
const count = (n: number) => n.toLocaleString("en-US");

function Figure({ label, value, period }: { label: string; value: string; period: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-room-small text-muted">{label}</dt>
      <dd className="flex flex-col gap-0.5">
        <span className="font-body text-room-card font-medium tabular-nums text-text">{value}</span>
        <span className="text-room-small text-muted">{period}</span>
      </dd>
    </div>
  );
}

/**
 * `figures`: whether any card in the row has leads or search figures. If
 * one does, every card keeps that row (empty where it has none), so the
 * cards' parts line up across the row (ProofCards).
 */
function Card({ card, figures }: { card: ProofCard; figures: boolean }) {
  const { pagespeed: ps, previous: prev } = card;
  return (
    <li className="proof-card flex flex-col gap-6 rounded-panel border border-line bg-card p-5 lg:p-6">
      <div className="flex flex-col gap-1">
        <h3 className="font-body text-room-step font-medium">{card.client}</h3>
        <p className="text-room-small text-muted">
          {card.trade} · {card.location}
        </p>
        {card.launched && (
          <p className="text-room-small text-muted">Live since {monthYear(card.launched)}</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-5 min-[420px]:grid-cols-4">
        <ScoreRing
          id={`${card.slug}:speed`}
          label="Speed"
          value={ps.performance}
          previous={prev?.performance}
        />
        <ScoreRing
          id={`${card.slug}:a11y`}
          label="Accessibility"
          value={ps.accessibility}
          previous={prev?.accessibility}
        />
        <ScoreRing
          id={`${card.slug}:best`}
          label="Best practices"
          value={ps.bestPractices}
          previous={prev?.bestPractices}
        />
        <ScoreRing id={`${card.slug}:seo`} label="SEO" value={ps.seo} previous={prev?.seo} />
      </div>
      {figures && (
        <div>
          {(card.leads || card.search) && (
            <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4">
              {card.leads && (
                <Figure
                  label="Leads from the site"
                  value={count(card.leads.count)}
                  period={leadsPeriod(card.leads)}
                />
              )}
              {card.search && (
                <Figure
                  label="Google search clicks"
                  value={count(card.search.clicks)}
                  period={searchPeriod(card.search)}
                />
              )}
            </dl>
          )}
        </div>
      )}
      <div className="mt-auto flex flex-col gap-2">
        <p className="text-room-small text-muted">
          Measured {formatDate(ps.measured)} · PageSpeed Insights, mobile
        </p>
        <MoreLink href={`/work/${card.slug}/`} ungated>
          Case study
        </MoreLink>
      </div>
    </li>
  );
}

/** A full green ring with a figure in it, like a PageSpeed badge. */
function Seal({ figure, label }: { figure: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative size-[4.5rem]">
        <svg viewBox="0 0 64 64" className="size-full" aria-hidden>
          <circle cx="32" cy="32" r="27" fill="rgb(var(--amber) / 0.05)" />
          <circle cx="32" cy="32" r="27" fill="none" strokeWidth="5" stroke={BAND_COLOR.green} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-body text-room-step font-medium tabular-nums">
          {figure}
        </span>
      </div>
      <span className="text-room-caption text-muted">{label}</span>
    </div>
  );
}

/**
 * The score promise beside the header (spec 2026-12-04 body polish §2):
 * white with a solid oxblood border (.claim-border), so it
 * reads as the one claim on the page, with two badges that say it
 * before the sentence does.
 */
function Guarantee() {
  return (
    <aside
      aria-labelledby="proof-guarantee"
      className="claim-border flex flex-col gap-5 rounded-panel p-5 text-text sm:flex-row sm:items-center lg:p-6"
    >
      <div className="flex shrink-0 gap-4" aria-hidden>
        <Seal figure="90+" label="Every score" />
        <Seal figure="100" label="SEO" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-room-small font-medium text-amber">Our guarantee</span>
        <h3 id="proof-guarantee" className="font-body text-room-step font-medium">
          90+ on every score. 100 on SEO. Or I fix it free.
        </h3>
        <p className="text-room-small text-muted">
          Every site I build scores 90 or above in each PageSpeed Insights category on mobile, and
          100 for SEO. If a score slips below that, I fix it at no charge.
        </p>
      </div>
    </aside>
  );
}

export function ProofSection({ cards }: { cards: ProofCard[] }) {
  if (cards.length === 0) return null;
  const figures = cards.some((c) => c.leads || c.search);
  return (
    <PagePane labelledBy="proof-numbers" className="reel-notch-pane">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:items-end lg:gap-10">
        <SectionHead
          id="proof-numbers"
          label="Measured, not claimed"
          title="Live client sites, real numbers"
          lede="Speed scores from Google PageSpeed Insights, mobile. Leads counted from each site's own form since launch. Search figures from Google Search Console, shared with the client's permission."
        />
        <Guarantee />
      </div>
      <ProofCards rows={figures ? 4 : 3}>
        {cards.map((c) => (
          <Card key={c.slug} card={c} figures={figures} />
        ))}
      </ProofCards>
    </PagePane>
  );
}
