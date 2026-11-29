/**
 * @module ui/components/Spinner
 * @description Small inline loading mark for buttons, form submits and saves:
 * the small stamp (ring and voice line) turning slowly in `currentColor`, so it
 * takes the colour of the text beside it. Decorative by default
 * (`aria-hidden`); pass `label` to expose a polite status to assistive tech.
 * @important Under `prefers-reduced-motion` the mark pulses instead of turning.
 */

/** Props for {@link Spinner}. */
type Props = {
  /** Mark size in pixels. Defaults to 16. */
  size?: number;
  /** Accessible description of what is pending; omit for a purely decorative mark. */
  label?: string;
  /** Extra classes for the SVG, e.g. a margin. */
  className?: string;
};

/**
 * Renders the turning stamp.
 *
 * @param props.size - Width and height in pixels.
 * @param props.label - Screen-reader text; when set the mark is a `status`.
 * @param props.className - Additional classes for the wrapper.
 */
export default function Spinner({ size = 16, label, className = "" }: Props) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      className={`inline-flex shrink-0 ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="animate-[spin_2.4s_linear_infinite] motion-reduce:animate-pulse"
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="32" cy="32" r="27" strokeWidth="6" />
          <path
            strokeWidth="6"
            d="M15 32 C 17 21, 19 21, 21.5 32 S 26 43, 28.5 32 S 33 25, 35.5 32 C 37.5 36, 39 34, 41 32 L 46 32"
          />
        </g>
        <circle fill="currentColor" cx="48" cy="32" r="4" />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
