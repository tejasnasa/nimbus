/**
 * @module web/app/workspace/[id]/not-found
 * @description Shown when a workspace cannot be loaded. The API answers 404
 * for a missing workspace and for one the viewer is not a member of (so a
 * workspace's existence is never leaked), which is why the copy covers both.
 * A tilted placeholder sheet for a private room carries a red "NOT FOUND" mark.
 */
import Link from "next/link";
import { FallbackShell } from "../../../components/AuthParts";

export default function NotFound() {
  return (
    <FallbackShell
      logoHref="/home"
      illustration={
        <div
          aria-hidden="true"
          className="sheet relative grid max-w-130 -rotate-[1.5deg] gap-4 p-9 sm:p-11"
        >
          <div className="label caps">Workspace</div>
          <div className="h2 text-pencil">Private room</div>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2.5 w-27.5 bg-rule" />
            ))}
          </div>
          <div className="grid h-35 place-items-center border-[1.5px] border-dashed border-rule-strong text-pencil">
            <svg
              viewBox="0 0 24 24"
              width="34"
              height="34"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="11" width="14" height="10" rx="1" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>
          <div className="absolute -right-5.5 -bottom-6.5 -rotate-10 border-2 border-red-pen bg-sheet px-3.5 py-1.5 font-mono text-[13px] leading-none font-semibold tracking-[0.12em] text-red-pen">
            NOT FOUND
          </div>
        </div>
      }
    >
      <span className="label caps">Workspace not found</span>
      <h1 className="h1">
        This room is <em>closed</em>, or not yours.
      </h1>
      <p className="m-0 max-w-[46ch] text-[17px] text-ink-soft">
        It may have been deleted, you may no longer be a member, or the link is
        wrong. If someone sent it to you, ask them for an invite code.
      </p>
      <div className="mt-1.5 flex flex-wrap gap-2.5">
        <Link href="/home" className="btn primary">
          Back to your workspaces
        </Link>
      </div>
    </FallbackShell>
  );
}
