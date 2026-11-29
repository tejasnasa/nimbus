/**
 * @module ui/components/Textarea
 * @description Multi-line input in the paper boxed style: a cream fill, a ruled
 * border and the shared ink focus outline. The height is fixed per `size` and the field is not resizable, so
 * `size` decides how much of a long answer is visible while it is being
 * written.
 */
import { TextareaHTMLAttributes } from "react";

/** Fixed height per size. */
const heights = {
  sm: "h-32",
  lg: "h-56",
} as const;

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  /** Writing surface height. Defaults to `"sm"`. */
  size?: keyof typeof heights;
};

/**
 * Multi-line text input.
 *
 * Pass-through wrapper around `<textarea>` — all native props are forwarded
 * unchanged; resizing is disabled via `resize-none`.
 *
 * The height is a prop rather than something a caller overrides with
 * `className`: both sizes are the same utility, so which one won would come
 * down to rule order in the generated stylesheet rather than to the order they
 * appear in the attribute.
 *
 * @param props.size - Height preset; `"lg"` suits long-form input.
 */
export default function Textarea({ className, size = "sm", ...props }: Props) {
  return (
    <textarea
      {...props}
      className={`bg-(--field) ${heights[size]} rounded-(--r) px-3 py-2.5 text-[15px] leading-normal text-(--ink) border border-(--rule-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink) focus-visible:border-(--ink) transition-colors duration-200 resize-none placeholder:text-(--faint) ${className ?? ""}`}
    ></textarea>
  );
}
