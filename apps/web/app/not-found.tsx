/**
 * @module web/app/not-found
 * @description The site-wide 404: any address that matches no route, and any
 * `notFound()` call without a closer `not-found` of its own. A large "404" with
 * the stamp for its zero beside the struck-through address, with the way home
 * and the docs.
 */
import Stamp from "@nimbus/ui/Stamp";
import type { Metadata } from "next";
import Link from "next/link";
import { FallbackShell } from "../components/AuthParts";
import NotFoundPath from "../components/NotFoundPath";

export const metadata: Metadata = {
  title: "Page not found - Nimbus",
  robots: { index: false },
};

/** Renders the 404 page. */
export default function NotFound() {
  return (
    <FallbackShell
      illustration={
        <div
          aria-hidden="true"
          className="relative font-serif text-[clamp(120px,22vw,260px)] leading-[0.8] font-light tracking-[-0.05em] text-ink italic"
        >
          4
          <span className="inline-block size-[0.8em] translate-y-2.5 align-baseline [&>svg]:size-full">
            <Stamp />
          </span>
          4
        </div>
      }
    >
      <span className="label caps">Page not found</span>
      <h1 className="h1">
        Nothing was <em>written</em> here.
      </h1>
      <NotFoundPath />
      <div className="mt-3 flex flex-wrap gap-2.5">
        <Link href="/home" className="btn primary">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
          </svg>
          Your workspaces
        </Link>
        <Link href="/docs" className="btn">
          Search the docs
        </Link>
      </div>
    </FallbackShell>
  );
}
