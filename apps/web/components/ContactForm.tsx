/**
 * @module web/components/ContactForm
 * @description The public contact form, set as a ruled letter: category, name,
 * email, message, and an off-screen honeypot. Owns its own form state through
 * `useContactForm`, and swaps itself for a "Message sent" sheet once the
 * message is accepted — there is no toast in this app, so the confirmation is
 * rendered state.
 *
 * The category is a radio group of chips rather than a dropdown, driven through
 * `watch`/`setValue` because it is not a native input.
 */
"use client";
import { CONTACT_CATEGORIES, CONTACT_CATEGORY_LABELS } from "@nimbus/types";
import Stamp from "@nimbus/ui/Stamp";
import Spinner from "@nimbus/ui/Spinner";
import Link from "next/link";
import { useContactForm, type ContactValues } from "../hooks/useContactForm";
import { AuthError, AuthField } from "./AuthParts";

/** What to ask for, per category, as the message placeholder. */
const PLACEHOLDERS: Record<ContactValues["category"], string> = {
  bug: "What happened, and what did you expect instead?",
  feature: "What would you like Nimbus to do?",
  question: "What would you like to know?",
  other: "What’s on your mind?",
};

/**
 * @param props.prefill - Name/email seeded from the session, when there is one.
 */
export default function ContactForm({
  prefill,
}: {
  prefill?: { name?: string | null; email?: string | null };
}) {
  const {
    register,
    watch,
    setValue,
    errors,
    firstError,
    isSubmitting,
    sent,
    onSubmit,
    sendAnother,
  } = useContactForm(prefill);
  const category = watch("category");

  if (sent) {
    return (
      <div
        role="status"
        className="sheet relative grid justify-items-start gap-3.5 overflow-hidden p-8 sm:p-10"
      >
        <span className="label caps">After sending</span>
        <h2 className="h3">Message sent</h2>
        <p className="m-0 text-ink-soft">
          Thanks for writing in. You&apos;ll get a reply at the address you
          gave.
        </p>
        <div className="mt-1 flex flex-wrap gap-2.5">
          <button type="button" onClick={sendAnother} className="btn sm">
            Send another
          </button>
          <Link href="/" className="btn sm">
            Back home
          </Link>
        </div>
        <div
          aria-hidden="true"
          className="absolute top-5 right-6 -rotate-12 text-red-pen opacity-85"
        >
          <Stamp size={84} />
        </div>
      </div>
    );
  }

  return (
    <form
      className="sheet ruled relative grid gap-6 p-7 sm:p-10"
      onSubmit={onSubmit}
      noValidate
    >
      <div className="grid gap-2.5">
        <span id="contact-category-label" className="text-[13px] font-medium">
          Category
        </span>
        <div
          role="radiogroup"
          aria-labelledby="contact-category-label"
          aria-invalid={errors.category ? true : undefined}
          className="flex flex-wrap gap-2"
        >
          {CONTACT_CATEGORIES.map((value) => {
            const on = category === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() =>
                  setValue("category", value, { shouldValidate: true })
                }
                className={`inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none ${
                  on
                    ? "border-ink bg-ink text-sheet"
                    : "border-rule-strong bg-field text-ink-soft hover:border-ink"
                }`}
              >
                {CONTACT_CATEGORY_LABELS[value]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        <div className="min-w-50 flex-[1_1_200px]">
          <AuthField
            id="name"
            label="Name"
            placeholder="Ada Lovelace"
            {...register("name")}
          />
        </div>
        <div className="min-w-50 flex-[1_1_200px]">
          <AuthField
            id="email"
            label="Email"
            type="email"
            placeholder="ada@example.com"
            {...register("email")}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          rows={7}
          placeholder={PLACEHOLDERS[category ?? "bug"]}
          className="textarea min-h-45 border-ink! bg-transparent!"
          {...register("message")}
        />
      </div>

      {firstError && <AuthError message={firstError} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13px] text-pencil">
          We only use your email to reply.
        </span>
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting || undefined}
          className="btn primary"
        >
          {isSubmitting && <Spinner />}
          Send message
          {!isSubmitting && (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12l16-8-6 16-2.5-6.5z" />
            </svg>
          )}
        </button>
      </div>

      {/*
        Off-screen rather than `hidden` or `display: none`: bots commonly skip
        fields whose computed style hides them, and this one has to stay in the
        DOM for a parser to fill it. It is `aria-hidden` and untabbable, so no
        keyboard or screen-reader user can reach it. Whether it was filled is
        decided on the server.
      */}
      <div className="absolute top-0 left-[-9999px]" aria-hidden="true">
        <label htmlFor="nimbus_hp">Leave this field empty</label>
        <input
          id="nimbus_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("nimbus_hp")}
        />
      </div>
    </form>
  );
}
