/**
 * @module web/components/landing/parts
 * @description Small presentational pieces shared by the landing page's
 * sections: the section eyebrow, the primary and secondary calls to action
 * and the stamp seal pressed onto sheets. Free of hooks and handlers so server
 * components can render them.
 */
import Stamp from "@nimbus/ui/Stamp";
import Link from "next/link";
import type { ReactNode } from "react";

/** Section label in small mono type. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="label">{children}</span>;
}

/** Right-pointing arrow used on the primary action. */
function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The primary call to action: sign up. */
export function StartCta() {
  return (
    <Link href="/login" className="btn primary">
      Start for free
      <Arrow />
    </Link>
  );
}

/** The secondary call to action, which scrolls to the demo. */
export function DemoCta() {
  return (
    <Link href="/#demo" className="btn">
      Watch demo
    </Link>
  );
}

/**
 * A rubber stamp pressed onto a sheet. Its position, size and tint come from
 * the landing stylesheet's `seal-*` classes; `LandingMotion` slams it in.
 *
 * @param props.className - The `seal-*` placement class.
 */
export function Seal({ className }: { className: string }) {
  return (
    <div className={`seal ${className}`} aria-hidden="true">
      <Stamp size={124} />
    </div>
  );
}
