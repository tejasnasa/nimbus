/**
 * @module ui/components/LogoSpinner
 * @description Loading indicator built from the Nimbus mark: the small stamp
 * turns slowly in ink. The label is announced to
 * screen readers through `role="status"` and is visually hidden unless
 * `showLabel` is set. `centered` turns it into a block that sits in the middle
 * of its container, for a panel that has nothing else to show yet.
 * @important Under `prefers-reduced-motion` the stamp pulses instead of turning.
 */

/** Props for {@link LogoSpinner}. */
type Props = {
  /** What is loading, read out by assistive technology. */
  label: string;
  /** Mark size in pixels. Defaults to 28. */
  size?: number;
  /** Render the label beside the mark as well. Defaults to false. */
  showLabel?: boolean;
  /** Fill the container's width and centre the mark. Defaults to false. */
  centered?: boolean;
  /** Extra classes for the wrapper element. */
  className?: string;
};

/**
 * Renders the turning stamp as a status region.
 *
 * @param props.label - Accessible description of what is loading.
 * @param props.size - Mark size in pixels.
 * @param props.showLabel - Show the label text next to the mark.
 * @param props.centered - Centre the mark in a full-width block.
 * @param props.className - Additional classes for the wrapper.
 */
export default function LogoSpinner({
  label,
  size = 28,
  showLabel = false,
  centered = false,
  className = "",
}: Props) {
  return (
    <span
      role="status"
      className={`items-center gap-2.5 text-sm text-(--ink) ${
        centered ? "flex w-full justify-center py-8" : "inline-flex"
      } ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <g className="origin-center animate-[spin_9s_linear_infinite] motion-reduce:animate-pulse">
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
        </g>
      </svg>
      <span className={showLabel ? "" : "sr-only"}>{label}</span>
    </span>
  );
}
