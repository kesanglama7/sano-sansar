import { Fragment } from "react";

export type SplitWordsSegment = {
  text: string;
  className?: string;
};

type SplitWordsProps = {
  segments: SplitWordsSegment[];
  wordClassName?: string;
};

/**
 * Renders text as one `<span data-split-word>` per word, so GSAP can reveal
 * the words one by one. Rendered on the server; no client JS needed.
 */
export function SplitWords({ segments, wordClassName }: SplitWordsProps) {
  const words = segments.flatMap((segment) =>
    segment.text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, className: segment.className })),
  );

  return words.map(({ word, className }, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span data-split-word className={[wordClassName, className].filter(Boolean).join(" ")}>
        {word}
      </span>
    </Fragment>
  ));
}
