/**
 * @module ui/components/Input
 * @description Styled single-line text input in the paper underline style: no
 * box, a 1.5px ink rule underneath, and the shared 2px ink focus outline.
 * Callers add a fill, a full border and padding for the boxed variant.
 */
import { InputHTMLAttributes } from "react";

/**
 * Single-line text input.
 *
 * Pass-through wrapper around `<input>` — all native props (type, value,
 * onChange, placeholder, …) are forwarded unchanged.
 */
export default function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-11 rounded-none border-0 border-b-[1.5px] border-(--ink) bg-transparent px-0.5 text-[15.5px] text-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink) transition-colors duration-200 placeholder:text-(--faint) disabled:opacity-60 ${className}`}
    />
  );
}
