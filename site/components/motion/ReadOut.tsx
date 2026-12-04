import { Fragment } from "react";

/**
 * A line split into word spans for the scroll read-out (spec 2026-12-04
 * §5.5). The words and the spaces between them stay one text flow, so
 * the line's text is unchanged and screen readers read it in one go.
 * Fully visible until ScrollScrub arms its parent ([data-scrub="read"]).
 */
export function ReadOut({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="read-word">{word}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
