import type { ProofCard } from "@/content/types";
import { PagePane } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { formatDate } from "@/components/page/PostCard";
import { MoreLink } from "@/components/MoreLink";
import { leadsPeriod, monthYear, searchPeriod } from "@/lib/proof";
import { ScoreRing } from "./ScoreRing";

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

function Card({ card }: { card: ProofCard }) {
  const { pagespeed: ps } = card;
  return (
    <li className="flex flex-col gap-6 rounded-panel border border-line bg-card p-5 lg:p-6">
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
        <ScoreRing label="Speed" value={ps.performance} />
        <ScoreRing label="Accessibility" value={ps.accessibility} />
        <ScoreRing label="Best practices" value={ps.bestPractices} />
        <ScoreRing label="SEO" value={ps.seo} />
      </div>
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

/** The score promise beside the header (spec 2026-12-04 body polish §2). */
function Guarantee() {
  return (
    <aside
      aria-labelledby="proof-guarantee"
      className="flex flex-col gap-2 rounded-panel border border-line bg-card p-5 lg:p-6"
    >
      <span className="text-room-small text-muted">Guarantee</span>
      <h3 id="proof-guarantee" className="font-body text-room-step font-medium">
        90+ on every score. 100 on SEO.
      </h3>
      <p className="text-room-body text-muted">
        Every site I build scores 90 or above in each PageSpeed Insights category on mobile, and 100
        for SEO. If a score slips below that, I fix it free.
      </p>
    </aside>
  );
}

export function ProofSection({ cards }: { cards: ProofCard[] }) {
  if (cards.length === 0) return null;
  return (
    <PagePane labelledBy="proof-numbers">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end">
        <SectionHead
          id="proof-numbers"
          label="Measured, not claimed"
          title="Live client sites, real numbers"
          lede="Speed scores from Google PageSpeed Insights, mobile. Leads counted from each site's own form since launch. Search figures from Google Search Console, shared with the client's permission."
        />
        <Guarantee />
      </div>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {cards.map((c) => (
          <Card key={c.slug} card={c} />
        ))}
      </ul>
    </PagePane>
  );
}
