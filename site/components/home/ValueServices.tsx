import Link from "next/link";
import type { Service } from "@/content/types";
import { PagePane } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { Arrow } from "@/components/ui/Arrow";
import { ReadOut } from "@/components/motion/ReadOut";

/**
 * Home's "What you pay for" (spec 2026-12-03 §5.3): each core service as
 * problem → what you get → result, with its price, then Care as a solid
 * band of its own when this build offers it.
 */
function Cell({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-room-small text-muted">{label}</span>
      <p data-scrub="read" className="text-room-body text-text">
        <ReadOut text={children} />
      </p>
    </div>
  );
}

function Row({ s }: { s: Service }) {
  return (
    <li className="border-b border-line">
      <Link
        href={`/services/${s.slug}/`}
        className="group grid gap-4 py-6 no-underline text-text hover:text-text lg:grid-cols-4 lg:gap-8"
      >
        <div className="flex flex-col gap-1">
          <h3 className="flex items-center gap-2 font-body text-room-step font-medium">
            {s.name}
            <Arrow className="size-3.5 transition-transform duration-[250ms] ease-brand group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-active:translate-y-1" />
          </h3>
          <span className="font-body text-room-small font-medium text-amber">
            From {s.priceFrom} {s.priceUnit}
          </span>
        </div>
        <Cell label="The problem">{s.problem}</Cell>
        <Cell label="What you get">{s.outcome}</Cell>
        <Cell label="Result">{s.result}</Cell>
      </Link>
    </li>
  );
}

function CareBand({ care }: { care: Service }) {
  return (
    <Link
      href={`/services/${care.slug}/`}
      className="group grid gap-6 rounded-panel border border-line bg-room p-6 no-underline text-text hover:text-text lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-10 lg:p-8"
    >
      <div className="flex flex-col gap-2">
        <span className="text-room-small text-muted">After launch</span>
        <h3 className="flex items-center gap-2 font-body text-room-card font-medium">
          {care.name}
          <Arrow className="size-3.5 transition-transform duration-[250ms] ease-brand group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-active:translate-y-1" />
        </h3>
        <span className="font-body text-room-small font-medium text-amber">
          From {care.priceFrom} {care.priceUnit}
        </span>
        <p className="text-room-body text-muted">{care.short}</p>
      </div>
      {care.careIncludes && (
        <ul className="grid content-start gap-x-8 gap-y-3 sm:grid-cols-2">
          {care.careIncludes.map((item) => (
            <li key={item} className="flex gap-3 text-room-body">
              <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-amber" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}

export function ValueServices({ services, care }: { services: Service[]; care?: Service }) {
  return (
    <PagePane labelledBy="services">
      <SectionHead id="services" label="Services" title="What you pay for, and what it does" />
      <ul className="flex flex-col border-t border-line">
        {services.map((s) => (
          <Row key={s.slug} s={s} />
        ))}
      </ul>
      {care && <CareBand care={care} />}
    </PagePane>
  );
}
