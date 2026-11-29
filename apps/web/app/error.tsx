/**
 * @module web/app/error
 * @description The error boundary for every route under the root layout: when
 * a page throws while rendering or loading data, this replaces it with an
 * error report sheet, a retry button, a way home, and the error's digest so a
 * report can be matched to the server log.
 *
 * @important Must stay a client component; Next.js passes `reset`, a function.
 *            The message itself is never shown, because in production Next.js
 *            replaces server errors' messages and a client error's message may
 *            not be meant for users.
 */
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FallbackShell } from "../components/AuthParts";

/**
 * Renders the error page.
 *
 * @param props.error - The thrown error; `digest` is set for server errors.
 * @param props.reset - Re-renders the segment that failed.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <FallbackShell
      illustration={
        <div className="sheet relative grid max-w-130 -rotate-1 gap-3 px-10 py-9">
          <div className="label caps">Error report</div>
          <div className="ruled font-mono text-[15px] leading-8 text-ink-soft">
            <div>loading this page</div>
            <div className="text-red-pen">something went wrong</div>
            {error.digest && <div className="text-faint">ref {error.digest}</div>}
          </div>
          <svg
            viewBox="0 0 120 30"
            width="260"
            height="40"
            aria-hidden="true"
            className="mt-1 text-red-pen"
          >
            <path
              d="M2 20 C 20 4, 30 28, 46 14 S 70 2, 80 18 S 104 26, 118 8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      }
    >
      <span className="label caps">Something broke</span>
      <h1 className="h1">
        The pen <em>slipped.</em>
      </h1>
      <p className="m-0 max-w-[46ch] text-[17px] text-ink-soft">
        That page failed to load. Trying again usually fixes it.
      </p>
      <div className="mt-1.5 flex flex-wrap gap-2.5">
        <button type="button" onClick={reset} className="btn primary">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />
          </svg>
          Try again
        </button>
        <Link href="/" className="btn">
          Go home
        </Link>
      </div>
      <p className="m-0 text-[13px] text-pencil">
        Keeps happening?{" "}
        <Link href="/contact" className="underline">
          Tell us
        </Link>
        {error.digest ? ` and mention ref ${error.digest}.` : "."}
      </p>
    </FallbackShell>
  );
}
