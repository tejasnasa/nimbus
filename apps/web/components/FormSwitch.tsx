/**
 * @module web/components/FormSwitch
 * @description Auth screen: a quote panel (the sign-in or sign-up promise) next
 * to a column of form cards (login, signup and forgot-password) switched with
 * a crossfade grid-stack transition. Shows a desktop-only notice on small
 * screens. Owns both form hooks so state persists across view switches.
 *
 * @important Renders its columns as direct children of the page's flex
 * container (`app/login/page.tsx`), so the two must change together. All three
 * form cards stay mounted and are hidden with opacity and `inert`; each card's
 * heading stays outside its `inert` form so it remains findable.
 */
"use client";
import Stamp from "@nimbus/ui/Stamp";
import { useState } from "react";
import { useLoginForm } from "../hooks/useLoginForm";
import { useSignupForm } from "../hooks/useSignupForm";
import { SignInPanel, SignUpPanel } from "./AuthPanels";
import ForgotPasswordForm from "./ForgotPasswordForm";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

export default function FormSwitch() {
  const [formType, setFormType] = useState<"login" | "signup" | "forgot">(
    "login",
  );
  const {
    register: signupRegister,
    firstError: signupFirstError,
    isSubmitting: signupIsSubmitting,
    onSubmit: signupOnSubmit,
    showVerifyDialog,
    setShowVerifyDialog,
    submittedEmail,
    password: signupPassword,
  } = useSignupForm();
  const {
    register: loginRegister,
    firstError: loginFirstError,
    isSubmitting: loginIsSubmitting,
    onSubmit: loginOnSubmit,
    unverifiedEmail,
    resendState,
    resendVerification,
  } = useLoginForm();

  const cardClass = (view: typeof formType, hidden: string) =>
    `[grid-area:1/1] flex items-center justify-center transition-all duration-500 ease-out motion-reduce:transition-none ${
      formType === view
        ? "z-10 translate-y-0 scale-100 opacity-100"
        : `pointer-events-none z-0 scale-[0.98] opacity-0 ${hidden}`
    }`;

  return (
    <>
      <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-4 p-8 text-center md:hidden">
        <Stamp size={72} className="text-ink" />
        <h1 className="h2">
          Desktop <em>only</em>
        </h1>
        <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
          Nimbus is designed for desktop browsers. Please switch to a larger
          screen for the best experience.
        </p>
      </div>

      <div className="relative hidden min-w-0 flex-1 md:block">
        <div
          className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${
            formType === "signup" ? "opacity-0" : "opacity-100"
          }`}
          aria-hidden={formType === "signup" ? true : undefined}
        >
          <SignInPanel />
        </div>
        <div
          className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${
            formType === "signup" ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={formType === "signup" ? undefined : true}
        >
          <SignUpPanel />
        </div>
      </div>

      <div className="sheet hidden w-140 shrink-0 items-center justify-center rounded-none! border-y-0! border-r-0! p-10 shadow-none! md:grid">
        <div className="grid w-full max-w-100 items-center">
          <div className={cardClass("login", "-translate-y-4")}>
            <LoginForm
              register={loginRegister}
              firstError={loginFirstError}
              isSubmitting={loginIsSubmitting}
              onSubmit={loginOnSubmit}
              openSignup={() => setFormType("signup")}
              openForgotPassword={() => setFormType("forgot")}
              unverifiedEmail={unverifiedEmail}
              resendState={resendState}
              onResendVerification={() => void resendVerification()}
              isActive={formType === "login"}
            />
          </div>
          <div className={cardClass("forgot", "-translate-y-4")}>
            <ForgotPasswordForm
              openLogin={() => setFormType("login")}
              isActive={formType === "forgot"}
            />
          </div>
          <div className={cardClass("signup", "translate-y-4")}>
            <SignupForm
              register={signupRegister}
              firstError={signupFirstError}
              isSubmitting={signupIsSubmitting}
              onSubmit={signupOnSubmit}
              openLogin={() => setFormType("login")}
              showVerifyDialog={showVerifyDialog}
              setShowVerifyDialog={setShowVerifyDialog}
              submittedEmail={submittedEmail}
              password={signupPassword}
              isActive={formType === "signup"}
            />
          </div>
        </div>
      </div>
    </>
  );
}
