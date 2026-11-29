"use client";

import { useForgotPasswordForm } from "../hooks/useForgotPasswordForm";
import { AuthError, AuthField, AuthHeading, AuthSubmit } from "./AuthParts";

/**
 * @module web/components/ForgotPasswordForm
 * @description Self-contained reset-request card (owns
 * `useForgotPasswordForm`): email field → `sent` "check your inbox"
 * confirmation sheet with a way back to try another address, and a
 * back-to-login link. Rendered inside `FormSwitch`.
 */
interface ForgotPasswordFormProps {
  openLogin: () => void;
  /**
   * Whether this is the card currently shown. Inactive cards stay mounted for
   * the crossfade but must not be reachable by keyboard or a screen reader.
   */
  isActive?: boolean;
}

function BackToSignIn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </svg>
      Back to login
    </button>
  );
}

export default function ForgotPasswordForm({
  openLogin,
  isActive = true,
}: ForgotPasswordFormProps) {
  const { register, firstError, isSubmitting, onSubmit, sent, email, reset } =
    useForgotPasswordForm();

  if (sent) {
    return (
      <section
        className="flex w-full max-w-[400px] flex-col gap-[22px]"
        inert={!isActive}
        aria-hidden={isActive ? undefined : true}
      >
        <div className="sheet relative grid justify-items-start gap-4 p-8.5">
          <svg
            viewBox="0 0 80 56"
            width="80"
            height="56"
            aria-hidden="true"
            className="text-ink"
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <rect x="2" y="2" width="76" height="52" rx="2" />
              <path d="M2 4l38 28L78 4" />
            </g>
          </svg>
          <AuthHeading title="Check your inbox">
            If an account exists for{" "}
            <b className="font-semibold text-ink">{email}</b>, a reset link has
            been sent.
          </AuthHeading>
          <hr className="dash w-full" />
          <p className="m-0 text-[13px] text-pencil">
            Check spam, or{" "}
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer text-ink underline"
            >
              try another email
            </button>
            .
          </p>
        </div>
        <BackToSignIn onClick={openLogin} />
      </section>
    );
  }

  return (
    <section className="flex w-full max-w-[400px] flex-col gap-[22px]">
      <AuthHeading eyebrow="Account" title="Forgot your password?">
        Enter your email and we will send a link to set a new one.
      </AuthHeading>

      <form
        className="flex flex-col gap-[22px]"
        onSubmit={onSubmit}
        inert={!isActive}
        aria-hidden={isActive ? undefined : true}
      >
        <AuthField
          label="Email"
          id="forgot-email"
          placeholder="tejas@example.com"
          {...register("email")}
        />

        {firstError && <AuthError message={firstError} />}

        <AuthSubmit loading={isSubmitting}>Send reset link</AuthSubmit>
        <BackToSignIn onClick={openLogin} />
      </form>
    </section>
  );
}
