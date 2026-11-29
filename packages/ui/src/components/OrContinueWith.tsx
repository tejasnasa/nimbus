/**
 * @module ui/components/OrContinueWith
 * @description Horizontal "or" divider separating credential fields from
 * OAuth buttons on the login/signup forms.
 */
export default function OrContinueWith() {
  return (
    <div className="flex items-center gap-3 w-full my-1">
      <div className="h-px flex-1 bg-(--rule-strong)" />
      <span className="font-mono text-[11.5px] text-(--pencil) uppercase tracking-[0.1em] font-medium">
        or
      </span>
      <div className="h-px flex-1 bg-(--rule-strong)" />
    </div>
  );
}
