"use client";

import Stamp from "@nimbus/ui/Stamp";
import Link from "next/link";
import {
  AuthError,
  AuthField,
  AuthHeading,
  AuthSubmit,
  PasswordStrengthMeter,
} from "./AuthParts";
/**
 * @module web/components/ResetPasswordForm
 * @description Self-contained new-password card (owns
 * `useResetPasswordForm(token)`): password + confirm fields with a strength
 * meter computed from the typed password → `done` sheet with a green stamp, a
 * sign-in link and the auto-redirect to login.
 */
import { useResetPasswordForm } from "../hooks/useResetPasswordForm";

/**
 * @param props.token - Reset token from the emailed link (from the page's search params).
 */
export default function ResetPasswordForm({ token }: { token: string }) {
  const { register, firstError, isSubmitting, onSubmit, done, password } =
    useResetPasswordForm(token);

  if (done) {
    return (
      <section className="sheet relative grid justify-items-start gap-4 p-8.5">
        <div
          aria-hidden="true"
          className="absolute top-5 right-6 -rotate-10 text-green-pen"
        >
          <Stamp size={84} />
        </div>
        <AuthHeading eyebrow="All set" title="Password updated">
          You can sign in with your new password. Redirecting you to
          login&hellip;
        </AuthHeading>
        <Link href="/login" className="btn primary">
          Sign in
        </Link>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-[22px]">
      <AuthHeading eyebrow="Account" title="Set a new password" />

      <form className="flex flex-col gap-[22px]" onSubmit={onSubmit}>
        <div className="flex flex-col gap-2">
          <AuthField
            label="New password"
            id="new-password"
            type="password"
            placeholder="At least 8 characters"
            aria-describedby="new-password-strength"
            {...register("password")}
          />
          <PasswordStrengthMeter
            password={password}
            id="new-password-strength"
          />
        </div>
        <AuthField
          label="Confirm password"
          id="confirm-password"
          type="password"
          placeholder="Type it again"
          {...register("confirmPassword")}
        />

        {firstError && <AuthError message={firstError} />}

        <AuthSubmit loading={isSubmitting}>Update password</AuthSubmit>
        <p className="m-0 text-[13px] text-pencil">
          Updating signs you out everywhere else.
        </p>
      </form>
    </section>
  );
}
