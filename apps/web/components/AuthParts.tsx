/**
 * @module web/components/AuthParts
 * @description Presentational building blocks shared by the sign-in, signup,
 * password-reset, email-verified, contact and fallback screens: the logo link,
 * the form heading (eyebrow plus serif title with an italic last word), the
 * labelled underline field, the primary submit button, the "or" divider, the
 * inline error line, the password strength meter, the status-page shell and the
 * two-column fallback shell. Also the boxed input recipe used by dialogs.
 *
 * @important Free of hooks and event handlers on purpose, so server components
 * (the status pages) can render it. Anything interactive lives in its own
 * client module (`PasswordField`, `GoogleButton`). `authInputClass` is the
 * boxed field used inside dialogs and settings; auth screens use the underline
 * field through `AuthField`.
 */
import Logo from "@nimbus/ui/Logo";
import Spinner from "@nimbus/ui/Spinner";
import Link from "next/link";
import type { InputHTMLAttributes, ReactNode } from "react";
import { scorePassword } from "../lib/passwordStrength";

/** Classes for a boxed text input: a filled field with a ruled, square edge. */
export const authInputClass =
  "min-h-11 w-full rounded-(--r) border border-rule-strong bg-field px-3 text-[15px] text-ink outline-none transition-shadow placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** Classes for the full-width primary action, usable on `button` and `Link`. */
export const authPrimaryClass = "btn primary block";

/** Right-pointing arrow used on primary actions. */
export function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Logo link back to the marketing home page. */
export function AuthLogoLink({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Nimbus home"
      className="w-fit text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <Logo size={28} />
    </Link>
  );
}

/**
 * Form or page heading: an optional mono eyebrow over a serif title whose last
 * word is set in italics, with an optional supporting line beneath.
 *
 * @param props.title - The heading text.
 * @param props.eyebrow - Small caps label above the title.
 * @param props.as - Heading level; forms use `h2`, standalone pages `h1`.
 * @param props.children - Supporting copy under the heading.
 */
export function AuthHeading({
  title,
  eyebrow,
  as: Tag = "h2",
  children,
}: {
  title: string;
  eyebrow?: string;
  as?: "h1" | "h2";
  children?: ReactNode;
}) {
  const cut = title.lastIndexOf(" ");
  const lead = cut === -1 ? "" : `${title.slice(0, cut)} `;
  const last = cut === -1 ? title : title.slice(cut + 1);

  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <span className="label caps">{eyebrow}</span>}
      <Tag className="h2 mt-1">
        {lead}
        <em>{last}</em>
      </Tag>
      {children && <p className="m-0 text-ink-soft">{children}</p>}
    </div>
  );
}

/** Props for {@link AuthField}. */
type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Input id; also the label's `htmlFor`. */
  id: string;
  /** Visible label text. */
  label: string;
  /** Optional element shown at the label's right edge (e.g. a link). */
  labelAside?: ReactNode;
  /** Optional element overlaid at the input's right edge. */
  trailing?: ReactNode;
};

/**
 * Labelled underline text input. Extra props (including react-hook-form's
 * `register` spread and its `ref`) go to the `<input>`.
 */
export function AuthField({
  id,
  label,
  labelAside,
  trailing,
  className = "",
  style,
  ...input
}: AuthFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <label htmlFor={id} className="font-medium text-ink">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative flex">
        <input
          id={id}
          {...input}
          style={{ ...style, ...(trailing ? { paddingRight: 44 } : null) }}
          className={`input ${className}`}
        />
        {trailing}
      </div>
    </div>
  );
}

/**
 * Primary submit button with an optional trailing arrow and a loading state.
 *
 * @param props.loading - Shows a spinner and disables the button.
 * @param props.arrow - Shows the trailing arrow icon.
 */
export function AuthSubmit({
  loading = false,
  arrow = false,
  children,
}: {
  loading?: boolean;
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading || undefined}
      className={authPrimaryClass}
    >
      {loading && <Spinner />}
      {children}
      {arrow && !loading && <ArrowRight />}
    </button>
  );
}

/**
 * Hairline divider between credential fields and OAuth.
 *
 * @param props.children - Divider text; defaults to "OR WITH EMAIL".
 */
export function AuthDivider({ children = "OR WITH EMAIL" }: { children?: string }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[11px] font-medium tracking-widest text-pencil">
      <span className="flex-1 border-t border-rule-strong" />
      {children}
      <span className="flex-1 border-t border-rule-strong" />
    </div>
  );
}

/** Inline form error: a red-pen line with a small cross. */
export function AuthError({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[12.5px] text-red-pen">
      <svg
        viewBox="0 0 24 24"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0"
        aria-hidden="true"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

const METER_COLORS = ["bg-red-pen", "bg-hl", "bg-ink", "bg-green-pen"];

/**
 * Four-segment strength meter computed from the typed password.
 *
 * @param props.password - The password as typed.
 * @param props.id - Id for the status text, so the input can reference it with `aria-describedby`.
 */
export function PasswordStrengthMeter({
  password,
  id,
}: {
  password: string;
  id?: string;
}) {
  const { score, label } = scorePassword(password);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 transition-colors duration-200 motion-reduce:transition-none ${
              i < score ? METER_COLORS[score - 1] : "bg-rule"
            }`}
          />
        ))}
      </div>
      <span id={id} className="text-xs text-pencil">
        {label}
      </span>
    </div>
  );
}

/**
 * Full-page shell for single-column status screens: a top bar with the logo
 * and a vertically centred content column.
 *
 * @param props.maxWidth - Tailwind max-width class for the content column.
 * @param props.centered - Centres the text and children horizontally.
 */
export function StatusShell({
  children,
  maxWidth = "max-w-[400px]",
  centered = false,
}: {
  children: ReactNode;
  maxWidth?: string;
  centered?: boolean;
}) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden font-sans text-ink">
      <header className="flex h-16 items-center px-5 sm:px-10">
        <AuthLogoLink />
      </header>
      <div className="flex flex-1 items-center justify-center px-5 pb-20 sm:px-10">
        <div
          className={`flex w-full ${maxWidth} flex-col gap-6 ${centered ? "items-center text-center" : ""}`}
        >
          {children}
        </div>
      </div>
    </main>
  );
}

/**
 * Two-column shell for the fallback pages (not found, error): a topbar with the
 * logo and a Docs link above an illustration column and a message column.
 *
 * @param props.illustration - Left column: a stamp, a torn sheet or a report.
 * @param props.children - Right column: label, heading, copy and actions.
 * @param props.logoHref - Where the logo links; `/` by default.
 */
export function FallbackShell({
  illustration,
  children,
  logoHref = "/",
}: {
  illustration: ReactNode;
  children: ReactNode;
  logoHref?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col font-sans text-ink">
      <header className="topbar">
        <AuthLogoLink href={logoHref} />
        <nav aria-label="Site">
          <Link href="/docs" className="hover:underline">
            Docs
          </Link>
        </nav>
      </header>
      <main className="mx-auto grid w-full max-w-295 flex-1 items-center gap-10 px-5 py-12 sm:px-10 md:grid-cols-2 md:gap-16">
        <div className="min-w-0">{illustration}</div>
        <div className="grid min-w-0 gap-5">{children}</div>
      </main>
    </div>
  );
}
