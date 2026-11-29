import { signupSchema } from "@nimbus/types";
import VerifyEmailDialog from "@nimbus/ui/VerifyEmailDialog";
import { UseFormRegister } from "react-hook-form";
import z from "zod";
import {
  AuthDivider,
  AuthError,
  AuthField,
  AuthHeading,
  AuthSubmit,
  PasswordStrengthMeter,
} from "./AuthParts";
import GoogleButton from "./GoogleButton";

/**
 * @module web/components/SignupForm
 * @description Presentational signup card driven by `useSignupForm`: Google
 * OAuth, name + email + password with a strength meter computed from the typed
 * password, a line about the verification email, switch to login, and the
 * `VerifyEmailDialog` for the submitted address. Logic lives in the hook.
 */
/** Controlled props from `useSignupForm` plus view-switch callbacks. */
interface SignupFormProps {
  register: UseFormRegister<z.infer<typeof signupSchema>>;
  firstError?: string;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  openLogin?: () => void;
  showVerifyDialog: boolean;
  setShowVerifyDialog: (open: boolean) => void;
  submittedEmail: string;
  /** The password as typed, for the strength meter. */
  password?: string;
  /**
   * Whether this is the card currently shown. Inactive cards stay mounted for
   * the crossfade but must not be reachable by keyboard or a screen reader.
   */
  isActive?: boolean;
}

export default function SignupForm({
  register,
  firstError,
  isSubmitting,
  onSubmit,
  openLogin,
  showVerifyDialog,
  setShowVerifyDialog,
  submittedEmail,
  password = "",
  isActive = true,
}: SignupFormProps) {
  return (
    <section className="flex w-full max-w-[400px] flex-col gap-5">
      <AuthHeading eyebrow="Sign up · free" title="Create your account" />

      <form
        className="flex flex-col gap-5"
        onSubmit={onSubmit}
        inert={!isActive}
        aria-hidden={isActive ? undefined : true}
      >
        <GoogleButton>Sign up with Google</GoogleButton>
        <AuthDivider />

        <AuthField
          label="Name"
          id="signup-name"
          placeholder="Tejas Nasa"
          {...register("name")}
        />
        <AuthField
          label="Email"
          id="signup-email"
          placeholder="tejas@example.com"
          {...register("email")}
        />
        <div className="flex flex-col gap-2">
          <AuthField
            label="Password"
            id="signup-password"
            type="password"
            placeholder="At least 8 characters"
            aria-describedby="signup-password-strength"
            {...register("password")}
          />
          <PasswordStrengthMeter
            password={password}
            id="signup-password-strength"
          />
        </div>

        {firstError && <AuthError message={firstError} />}
        <AuthSubmit loading={isSubmitting} arrow>
          Create account
        </AuthSubmit>

        <button
          type="button"
          onClick={openLogin}
          className="cursor-pointer text-center text-[13px] text-ink-soft"
        >
          Already have one?{" "}
          <span className="text-ink underline">Sign in</span>
        </button>
        <p className="-mt-2 text-center text-[13px] text-pencil">
          We will send a link to confirm your email.
        </p>
      </form>

      <VerifyEmailDialog
        open={showVerifyDialog}
        email={submittedEmail}
        onClose={() => setShowVerifyDialog(false)}
      />
    </section>
  );
}
