/**
 * @module ui/components/Button
 * @description Primary button with size variants, optional aspect-ratio lock,
 * and a loading state that swaps in a spinner and disables interaction. It is
 * an ink-filled paper button: a 1px ink border, two-pixel corners and a hard
 * highlighter offset shadow on hover. Callers restyle it into the outlined,
 * ghost or danger forms through `className`.
 */
import Spinner from "./Spinner";

/** Props extending the native button attributes with Nimbus variants. */
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Visual size preset (padding + text size). Defaults to `"md"`. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Optional CSS `aspect-ratio` lock; when set, horizontal padding is removed. */
  ratio?: number;
  /** When true, shows a spinner and disables the button. */
  loading?: boolean;
};

const sizes = {
  xs: "px-2.5 py-1 text-xs",
  sm: "px-4 py-2 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

/** Pixel size of the pending mark for each size preset. */
const spinnerSizes = { xs: 10, sm: 12, md: 16, lg: 20 };

/**
 * Primary action button.
 *
 * @param props.className - Additional Tailwind classes appended after the base styles.
 * @param props.size - Size preset controlling padding and text size.
 * @param props.ratio - Optional aspect-ratio lock for square/icon buttons.
 * @param props.loading - Shows a spinner and forces `disabled` while true.
 */
export default function Button({
  className = "",
  size = "md",
  ratio,
  style,
  loading = false,
  ...props
}: Props) {
  const base = sizes[size];

  return (
    <button
      {...props}
      style={{
        ...style,
        ...(ratio && { aspectRatio: ratio }),
      }}
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
      className={`bg-(--primary) text-(--primary-foreground) border border-(--ink) hover:shadow-[3px_3px_0_var(--hl)] rounded-(--r) transition-all duration-200 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink) inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap disabled:opacity-50 disabled:shadow-none disabled:cursor-default ${base} ${ratio ? "px-0" : ""} ${className}`}
    >
      {loading && <Spinner size={spinnerSizes[size]} />}
      {props.children}
    </button>
  );
}
