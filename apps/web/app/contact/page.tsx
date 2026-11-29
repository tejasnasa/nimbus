/**
 * @module web/app/contact/page
 * @description Public contact page (server component): the "Write to us"
 * introduction with links to the issue tracker and the docs beside a ruled
 * letter form, prefilled from the session when there is one and rendered
 * either way. `/contact` is in neither list in `proxy.ts`, so it is reachable
 * signed out and does not bounce a signed-in visitor.
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import ContactForm from "../../components/ContactForm";
import SiteNavbar from "../../components/SiteNavbar";
import { authClient } from "../../lib/auth-client";

export const metadata: Metadata = {
  title: "Contact - Nimbus",
  description:
    "Report a bug, request a feature, or ask a question about Nimbus.",
};

const OPTION =
  "sheet flex max-w-105 items-center gap-3.5 px-4 py-3.5 text-ink transition-shadow hover:shadow-[3px_3px_0_var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default async function ContactPage() {
  let prefill: { name: string; email: string } | undefined;

  try {
    const { data: session } = await authClient.getSession({
      fetchOptions: { headers: await headers() },
    });

    if (session) {
      prefill = { name: session.user.name, email: session.user.email };
    }
  } catch {
    // The prefill is a convenience, not a requirement: a session read that
    // fails has to leave a usable form behind rather than an error page, since
    // this is the page someone reaches for when something is broken. The
    // submit path reports its own failures.
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip font-sans text-ink">
      <SiteNavbar />

      <main className="mx-auto grid w-full max-w-295 flex-1 items-start gap-12 px-5 py-12 sm:px-10 md:grid-cols-2 md:gap-16 md:py-18">
        <div className="grid min-w-0 gap-5.5">
          <span className="label caps">Contact</span>
          <h1 className="h1">
            Write to <em>us.</em>
          </h1>
          <p className="m-0 max-w-[44ch] text-lg text-ink-soft">
            Questions, a bug, or a team that wants to try it. Messages go
            straight to my inbox, and I read every one.
          </p>

          <div className="grid gap-3 pt-2">
            <a
              href="https://github.com/tejasnasa/nimbus/issues"
              target="_blank"
              rel="noopener noreferrer"
              className={OPTION}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 19c-4.5 1.4-4.5-2.5-6.5-3M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
              </svg>
              <span className="grid gap-0.5">
                <span className="text-[15px] font-medium">Open an issue</span>
                <span className="text-[13px] text-pencil">
                  For bugs you can reproduce
                </span>
              </span>
            </a>
            <Link href="/docs" className={OPTION}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 5h16v11H8l-4 4z" />
              </svg>
              <span className="grid gap-0.5">
                <span className="text-[15px] font-medium">Read the docs</span>
                <span className="text-[13px] text-pencil">
                  How it all fits together
                </span>
              </span>
            </Link>
          </div>
        </div>

        <section aria-label="Contact form" className="min-w-0">
          <ContactForm prefill={prefill} />
        </section>
      </main>
    </div>
  );
}
