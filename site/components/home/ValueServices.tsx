import Link from "next/link";
import type { Service } from "@/content/types";
import { priceLine } from "@/lib/content";
import { PagePane } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { MoreLink } from "@/components/MoreLink";
import { Arrow } from "@/components/ui/Arrow";

/**
 * Home's "What you pay for" (spec 2026-12-03 §5.3, regrouped by spec
 * 2026-12-04 body polish §3): one white card for one-time work, one for
 * monthly, each service as problem → what you get → result with its
 * price. Care leads the monthly card, marked as required, with what it
 * covers. Local SEO is included, so it is a line under the cards.
 */
function Cell({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-room-small text-muted">{label}</span>
      <p className="text-room-body text-text">{children}</p>
    </div>
  );
}

function Row({ s }: { s: Service }) {
  return (
    <li className="border-b border-line last:border-b-0">
      <Link
        href={`/services/${s.slug}/`}
        className="group grid gap-4 py-6 no-underline text-text hover:text-text lg:grid-cols-4 lg:gap-8"
      >
        <div className="flex flex-col gap-1">
          <h4 className="flex items-center gap-2 font-body text-room-step font-medium">
            {s.name}
            <Arrow className="size-3.5 transition-transform duration-[250ms] ease-brand group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-active:translate-y-1" />
          </h4>
          <span className="font-body text-room-small font-medium text-amber">{priceLine(s)}</span>
          {s.requiredNote && <span className="text-room-small text-muted">{s.requiredNote}</span>}
        </div>
        <Cell label="The problem">{s.problem}</Cell>
        <Cell label="What you get">{s.outcome}</Cell>
        <Cell label="Result">{s.result}</Cell>
      </Link>
      {s.careIncludes && (
        <ul className="grid gap-x-8 gap-y-3 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          {s.careIncludes.map((item) => (
            <li key={item} className="flex gap-3 text-room-small">
              <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-amber" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Group({
  id,
  title,
  note,
  list,
}: {
  id: string;
  title: string;
  note: string;
  list: Service[];
}) {
  if (list.length === 0) return null;
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col rounded-panel border border-line bg-card px-6 pt-6 lg:px-8 lg:pt-8"
    >
      <div className="flex flex-col gap-1 border-b border-line pb-4">
        <h3 id={id} className="font-body text-room-card font-medium">
          {title}
        </h3>
        <p className="text-room-small text-muted">{note}</p>
      </div>
      <ul className="flex flex-col">
        {list.map((s) => (
          <Row key={s.slug} s={s} />
        ))}
      </ul>
    </section>
  );
}

export function ValueServices({
  oneTime,
  monthly,
  included,
}: {
  oneTime: Service[];
  monthly: Service[];
  /** Included rather than sold (Local SEO), linked under the cards. */
  included?: Service;
}) {
  return (
    <PagePane labelledBy="services">
      <SectionHead id="services" label="Services" title="What you pay for, and what it does" />
      <Group
        id="services-one-time"
        title="One-time"
        note="Paid once, per project."
        list={oneTime}
      />
      <Group id="services-monthly" title="Monthly" note="Billed each month." list={monthly} />
      {included?.includedWith && (
        <div>
          <MoreLink href={`/services/${included.slug}/`} ungated>
            {`${included.name} is ${included.includedWith.charAt(0).toLowerCase()}${included.includedWith.slice(1)}`}
          </MoreLink>
        </div>
      )}
    </PagePane>
  );
}
