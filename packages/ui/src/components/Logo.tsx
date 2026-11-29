/**
 * @module ui/components/Logo
 * @description The Nimbus mark: the small stamp (an ink ring around a voice
 * line that settles into a written line, ending in a full stop) optionally
 * followed by the italic serif wordmark "nimbus". Everything is drawn in
 * `currentColor`, so the logo takes the colour of the text around it.
 */

/** Props for {@link Logo}. */
type Props = {
  /** Mark size in pixels (the wordmark scales with it). Defaults to 30. */
  size?: number;
  /** Whether to render the "nimbus" wordmark beside the mark. Defaults to true. */
  wordmark?: boolean;
  /** Extra classes for the wrapper element. */
  className?: string;
};

/**
 * Brand mark with an optional wordmark. Decorative on its own: the wordmark
 * is the accessible name when shown.
 *
 * @param props.size - Mark size in pixels.
 * @param props.wordmark - Show the wordmark text.
 * @param props.className - Additional classes for the wrapper.
 */
export default function Logo({
  size = 30,
  wordmark = true,
  className = "",
}: Props) {
  return (
    // A block-level flex box: an inline one sits on the text baseline and its
    // line box adds descender space underneath, pushing the mark off-centre.
    <span className={`flex w-fit items-center gap-2.25 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="shrink-0"
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="32" cy="32" r="27" strokeWidth="5" />
          <path
            strokeWidth="5"
            d="M15 32 C 17 21, 19 21, 21.5 32 S 26 43, 28.5 32 S 33 25, 35.5 32 C 37.5 36, 39 34, 41 32 L 46 32"
          />
        </g>
        <circle fill="currentColor" cx="48" cy="32" r="3.2" />
      </svg>
      {wordmark && (
        <span
          className="font-serif font-medium italic tracking-[-0.02em] leading-none"
          style={{ fontSize: Math.round(size * 0.86) }}
        >
          nimbus
        </span>
      )}
    </span>
  );
}
