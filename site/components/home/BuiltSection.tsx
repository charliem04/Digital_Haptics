import { checks, pipeline, tools } from "@/data/toolchain";
import { pad2 } from "@/lib/cn";
import { PagePane } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { MoreLink } from "@/components/MoreLink";
import { ToolLogo } from "@/components/ui/ToolLogo";

/**
 * "Built with AI, checked like engineering" (spec 2026-12-03 §5.4).
 * Pipeline and ToolCards are shared with /how-its-built/.
 */
export const BUILT_INTRO =
  "I build with Claude Code, an AI coding agent. Every change it writes goes through the same automatic checks on every client's site, and I review and approve each one before anything goes live.";

export function Pipeline() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-3">
      {pipeline.map((p, i) => (
        <li key={p.step} className="flex flex-col gap-2 border-t border-line pt-4">
          <span className="font-body text-room-small font-medium text-amber">{pad2(i + 1)}</span>
          <span className="text-room-small text-muted">{p.who}</span>
          <h3 className="font-body text-room-step font-medium">{p.step}</h3>
          <p className="text-room-small text-muted">{p.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function ToolCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tools.map((t) => (
        <li
          key={t.name}
          className="flex flex-col gap-2 rounded-panel border border-line bg-card p-5"
        >
          <h3 className="flex items-center gap-2.5 font-body text-room-step font-medium">
            <ToolLogo name={t.logo} className="size-5 shrink-0" />
            {t.name}
          </h3>
          <p className="text-room-small text-muted">{t.body}</p>
        </li>
      ))}
    </ul>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0 text-amber" aria-hidden>
      <path
        d="M2 6.5 4.8 9 10 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BuiltSection() {
  return (
    <PagePane labelledBy="built">
      <SectionHead
        id="built"
        label="How it's built"
        title="Built with AI, checked like engineering"
        lede={BUILT_INTRO}
      />
      <Pipeline />
      <ToolCards />
      <div className="flex flex-col gap-3">
        <h3 className="text-room-small text-muted">The checks</h3>
        <ul className="flex flex-wrap gap-2">
          {checks.map((c) => (
            <li
              key={c.name}
              className="inline-flex min-h-touch items-center gap-2 rounded-control border border-line bg-card px-4 font-body text-room-small text-text"
            >
              <Tick />
              {c.name}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <MoreLink href="/how-its-built/">How every site is built and checked</MoreLink>
      </div>
    </PagePane>
  );
}
