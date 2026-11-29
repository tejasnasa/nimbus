/**
 * @module web/components/Pagination
 * @description Previous / page number / Next control for the settings tables.
 * Renders nothing when there is only one page, so a short list carries no
 * paging chrome.
 */
"use client";

import Spinner from "@nimbus/ui/Spinner";

/**
 * @param props.page - One-based number of the page on screen.
 * @param props.hasPrevious - Whether an earlier page exists.
 * @param props.hasNext - Whether a later page exists.
 * @param props.disabled - Holds both buttons and shows the pending mark, e.g. while a page loads.
 * @param props.onPrevious - Goes back one page.
 * @param props.onNext - Goes forward one page.
 * @param props.testId - Prefix for the control's test ids.
 */
export default function Pagination({
  page,
  hasPrevious,
  hasNext,
  disabled = false,
  onPrevious,
  onNext,
  testId = "pagination",
}: {
  page: number;
  hasPrevious: boolean;
  hasNext: boolean;
  disabled?: boolean;
  onPrevious: () => void;
  onNext: () => void;
  testId?: string;
}) {
  if (!hasPrevious && !hasNext) return null;

  const buttonClass =
    "rounded-(--r) border border-(--rule-strong) px-3 py-1.5 text-xs font-medium transition-colors hover:cursor-pointer hover:bg-(--sheet-under) disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3"
      aria-busy={disabled || undefined}
      data-testid={testId}
    >
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || !hasPrevious}
        onClick={onPrevious}
        data-testid={`${testId}-previous`}
      >
        Previous
      </button>
      <span
        className="font-mono text-xs text-(--pencil)"
        data-testid={`${testId}-page`}
      >
        {disabled && <Spinner size={11} className="mr-1.5 align-[-1px]" />}
        Page {page}
      </span>
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || !hasNext}
        onClick={onNext}
        data-testid={`${testId}-next`}
      >
        Next
      </button>
    </nav>
  );
}
