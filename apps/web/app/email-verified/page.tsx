/**
 * @module web/app/email-verified/page
 * @description Landing page for the verification link in the signup email.
 * better-auth redirects here on success and appends `?error=<CODE>` when the
 * link could not be used, so the page renders the verified state, the expired
 * state (`TOKEN_EXPIRED`), or a generic invalid-link state (any other code).
 * The verified state is a ruled sheet with a green stamp; the failure states are
 * a sheet with a red-pen edge.
 */
import Stamp from "@nimbus/ui/Stamp";
import Link from "next/link";
import { ArrowRight, AuthHeading, StatusShell } from "../../components/AuthParts";

export default async function EmailVerified({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const expired = error === "TOKEN_EXPIRED";

  return (
    <StatusShell maxWidth="max-w-140">
      {error ? (
        <section className="sheet grid gap-4 border-l-[3px]! border-l-red-pen! p-8.5">
          <AuthHeading
            as="h1"
            eyebrow={expired ? "Link expired" : "Link not valid"}
            title={expired ? "This link has expired" : "This link didn't work"}
          >
            {expired
              ? "Verification links only last a while. Sign in with your email and password and we'll send you a fresh one."
              : "The link is invalid or has already been used. Sign in with your email and password and we'll send you a fresh one if you still need to verify."}
          </AuthHeading>
          <div>
            <Link href="/login" className="btn sm">
              Back to sign in
            </Link>
          </div>
        </section>
      ) : (
        <section className="sheet ruled relative grid -rotate-[0.6deg] gap-4.5 px-8 pt-14 pb-12 sm:px-14">
          <div
            aria-hidden="true"
            className="absolute -top-10 -right-8 -rotate-14 text-green-pen"
          >
            <Stamp size={150} />
          </div>
          <AuthHeading
            as="h1"
            eyebrow="Email confirmed"
            title="You are verified."
          >
            Your email is confirmed. Your first workspace is a click away.
          </AuthHeading>
          <div className="mt-2 flex flex-wrap gap-2.5">
            <Link href="/home" className="btn primary">
              Open Nimbus
              <ArrowRight />
            </Link>
            <Link href="/docs" className="btn">
              Read the docs
            </Link>
          </div>
        </section>
      )}
    </StatusShell>
  );
}
