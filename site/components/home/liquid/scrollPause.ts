/**
 * Pause while scrolling (perf Phase 3, demo behind `?perf&scrollpause`).
 *
 * While the page scrolls, the liquid holds its last frame, and it carries
 * on about RESUME_MS after scrolling stops. A held frame is a still
 * layer, so during a scroll the GPU composites the page over a picture
 * instead of a canvas that changes 30 times a second. The liquid moves
 * slowly enough that the pause reads as a breath, not a stop.
 *
 * Calls `onChange` only when the state flips. Returns the cleanup.
 */
export const RESUME_MS = 150;

export function watchScrolling(onChange: (scrolling: boolean) => void): () => void {
  let scrolling = false;
  let timer = 0;
  const settle = () => {
    timer = 0;
    scrolling = false;
    onChange(false);
  };
  const onScroll = () => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(settle, RESUME_MS);
    if (!scrolling) {
      scrolling = true;
      onChange(true);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    if (timer) window.clearTimeout(timer);
  };
}
