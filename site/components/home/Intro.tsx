import { site } from "@/site.config";
import { IntroHandoff } from "./IntroHandoff";

/**
 * Decides, before the first paint, whether the intro plays. A literal
 * with nothing interpolated (see layout.tsx on dangerouslySetInnerHTML).
 * Mirrors shouldPlayIntro in lib/scrollMotion.ts; change both together.
 * "dh:scrollY" is SCROLL_KEY in components/motion/SmoothScroll.tsx.
 */
const DECIDE = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var h=location.hash;if(h&&h!=="#")return;var e=performance.getEntriesByType("navigation")[0];var n=e&&e.type||"navigate";if(n==="back_forward")return;var y=0;try{y=Number(sessionStorage.getItem("dh:scrollY"))||0}catch(_){}if(n==="reload"&&y>24)return;document.documentElement.dataset.intro="on"}catch(_){}})();`;

/**
 * Home's first-load intro: wordmark and line (spec 2026-12-04 §5.2).
 *
 * The wordmark rises into view, a thin line fills beneath it while a
 * counter runs to 100, then the wordmark flies onto the header logo and
 * the overlay clears. The page is already rendered underneath; nothing
 * waits for this. Timing is CSS (app/motion.css, INTRO), so it clears by
 * itself even if the app's scripts never run; IntroHandoff adds the
 * counter, the flight onto the logo and skip-on-input. The overlay is
 * hidden from assistive tech and holds nothing focusable.
 */
export function Intro() {
  return (
    <>
      {/* Not inert: inert elements let clicks through, and the click that
          skips the intro must not also press whatever is underneath. It
          holds nothing focusable, so aria-hidden is enough. */}
      <div id="intro" className="intro" aria-hidden="true">
        <div className="intro-box">
          <span className="intro-mask">
            <span id="intro-mark" className="intro-mark font-logo">
              {site.name}
            </span>
          </span>
          <span id="intro-line" className="intro-line" />
          <span id="intro-count" className="intro-count">
            000
          </span>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
      <IntroHandoff />
    </>
  );
}
