import { IS_PREVIEW } from "@/lib/preview";
import { IS_DEV } from "@/lib/dev";

/**
 * ════════════════════════════════════════════════════════════════════
 *  GOOGLE TAG (GA4), first thing in <head> on every page.
 *
 *  Rendered by the root layout, so no page can ship without it and none
 *  can carry two. Production builds of main only: dev servers and
 *  branch previews would otherwise count as real traffic.
 *
 *  Page views on client-side navigation come from GA4's enhanced
 *  measurement ("page changes based on browser history events", on by
 *  default), not from code here.
 *
 *  Origins it loads from and reports to are declared in
 *  scripts/csp.mjs (INTEGRATIONS). /privacy/ names Google Analytics.
 * ════════════════════════════════════════════════════════════════════
 */
export const GA_MEASUREMENT_ID = "G-7NPD8PMP72";

const enabled = !IS_DEV && !IS_PREVIEW;

export function GoogleTag() {
  if (!enabled) return null;
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
      {/* A literal with only our own constant interpolated (see the
          'unsafe-inline' note in scripts/csp.mjs). */}
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`,
        }}
      />
    </>
  );
}
