/**
 * @module web/app/global-error
 * @description Last-resort error page for a failure in the root layout itself,
 * where `app/error.tsx` cannot help because it renders inside that layout. It
 * replaces the whole document, so it brings its own `<html>`, `<body>` and
 * global CSS: an ink page with a paper stamp, "Out of ink.", and a reload.
 *
 * @important The root layout's fonts and providers are not mounted here, so
 *            text falls back to the system font stacks behind the font
 *            tokens. Keep this page free of anything that needs a provider.
 */
"use client";

import Stamp from "@nimbus/ui/Stamp";
import Link from "next/link";
import { useEffect } from "react";
import "./globals.css";

/**
 * Renders the full-document error page.
 *
 * @param props.error - The thrown error; `digest` is set for server errors.
 * @param props.reset - Re-renders the root layout.
 */
export default function GlobalError({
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
    <html lang="en">
      <body className="bg-ink!">
        <main className="grid min-h-dvh place-items-center bg-ink px-5 text-sheet">
          <div className="grid max-w-140 justify-items-center gap-5.5 text-center">
            <Stamp size={96} />
            <span className="label caps text-sheet/60!">
              Nimbus could not start
            </span>
            <h1 className="h1 text-sheet">
              Out of <em>ink.</em>
            </h1>
            <p className="m-0 text-[17px] text-sheet/80">
              Something failed before the page could load. Reload to try again;
              if it keeps happening, the service may be down for a moment.
            </p>
            {error.digest && (
              <span className="font-mono text-xs text-sheet/60">
                ref {error.digest}
              </span>
            )}
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={reset}
                className="btn bg-sheet! text-ink! border-sheet!"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />
                </svg>
                Reload
              </button>
              <Link
                href="/contact"
                className="btn border-sheet/40! text-sheet! hover:bg-transparent!"
              >
                Contact us
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
