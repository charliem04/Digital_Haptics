import type { ToolLogoName } from "@/components/ui/ToolLogo";

/**
 * ════════════════════════════════════════════════════════════════════
 *  HOW IT'S BUILT (spec 2026-12-03 §5.4): the path a change takes, the
 *  tools, and the checks. Read by Home's BuiltSection and /how-its-built/.
 *
 *  `checks` must match .github/workflows/ci.yml step for step (format,
 *  lint, typecheck, test, build, check), plus `npm run proof` after
 *  launch. If CI changes, change this list with it.
 * ════════════════════════════════════════════════════════════════════
 */
export const pipeline: { who: string; step: string; body: string }[] = [
  { who: "You", step: "Request", body: "A change or a new page." },
  { who: "Claude Code", step: "Draft", body: "Writes the change on a tracked branch." },
  {
    who: "GitHub Actions",
    step: "Automatic checks",
    body: "A change with a failing check isn't merged.",
  },
  { who: "Charles", step: "Review", body: "Reads the change and tests it on a real phone." },
  { who: "Cloudflare", step: "Preview", body: "You see it before it's live." },
  { who: "Cloudflare", step: "Live", body: "With one-step rollback." },
];

export const tools: { name: string; logo: ToolLogoName; body: string }[] = [
  {
    name: "Claude Code",
    logo: "claude",
    body: "An AI coding agent that writes and edits the code.",
  },
  { name: "Next.js", logo: "nextjs", body: "Pages built ahead of time, so they load fast." },
  { name: "GitHub", logo: "github", body: "Every change recorded, reviewed and reversible." },
  {
    name: "Cloudflare",
    logo: "cloudflare",
    body: "Hosting on a global network, plus spam protection on forms.",
  },
];

export const checks: { name: string; catches: string }[] = [
  {
    name: "Formatting",
    catches: "Lays the code out one consistent way, so every change is easy to read and review.",
  },
  {
    name: "Lint rules",
    catches:
      "Flags common coding mistakes and breaks of the project's own rules, such as a page reaching for a private setting it should never see.",
  },
  {
    name: "Type safety",
    catches:
      "Catches information passed around in the wrong shape before the site is built, not after a customer finds it.",
  },
  {
    name: "Automated tests",
    catches:
      "Runs the lead form's handling against known cases: bad input refused, spam blocked, every real lead stored and emailed, even after an email outage.",
  },
  {
    name: "Full production build",
    catches:
      "Builds every page, follows every internal link, checks page titles and descriptions, and stops if a placeholder or a private key would reach the public site.",
  },
  {
    name: "Design and accessibility check",
    catches:
      "Flags design slips that hurt real visitors for review: missing keyboard focus outlines, low-contrast text, buttons with no pressed state.",
  },
  {
    name: "PageSpeed after launch",
    catches:
      "Measures each live client site with Google PageSpeed Insights on mobile, so speed is tracked after launch, not just promised.",
  },
];
