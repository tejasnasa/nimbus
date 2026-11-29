/**
 * @module web/lib/boxedField
 * @description Class string that turns the shared underline `Input` into the
 * boxed field used inside dialogs and settings panels. The `!` modifiers are
 * needed because the shared component sets its own border utilities and
 * className is appended after them rather than merged.
 */

/** Boxed paper field: hairline border, field fill, two-pixel corners. */
export const BOXED_INPUT =
  "w-full !h-11 !rounded-(--r) !border !border-(--rule-strong) !bg-(--field) !px-3 !text-[15px]";
