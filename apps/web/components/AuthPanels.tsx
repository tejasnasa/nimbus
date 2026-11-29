/**
 * @module web/components/AuthPanels
 * @description The quote side of the sign-in screen: a serif promise over a
 * slightly tilted ruled note, with a faint oversized stamp pressed into the
 * corner. One panel per view: sign-in (also used for forgot-password) shows the
 * "notes are already here" promise with a note of ticked decisions, sign-up
 * shows a three-line checklist to start a room.
 *
 * @important Purely decorative copy and sample notes, so the note is
 *            `aria-hidden`; the heading is the panel's one `h1`. The panels are
 *            siblings the switcher fades between, so each renders its own
 *            heading and stays mounted.
 */
import Stamp from "@nimbus/ui/Stamp";
import Link from "next/link";
import type { ReactNode } from "react";
import { AuthLogoLink } from "./AuthParts";

/** A ticked or open checkbox line on the note. */
function NoteLine({ done, children }: { done?: boolean; children: ReactNode }) {
  return (
    <div className="flex gap-2.5 text-[15px] leading-8">
      <span className="mt-2 inline-grid size-3.75 shrink-0 place-items-center rounded-(--r) border-[1.5px] border-ink">
        {done && (
          <svg
            viewBox="0 0 24 24"
            width="11"
            height="11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
        )}
      </span>
      <span>{children}</span>
    </div>
  );
}

/**
 * One quote panel.
 *
 * @param props.heading - The serif promise, with `<em>`/`<mark>` for emphasis.
 * @param props.note - The ruled note's lines.
 * @param props.signature - Handwritten line under the note.
 */
function Panel({
  heading,
  note,
  signature,
}: {
  heading: ReactNode;
  note: ReactNode;
  signature: string;
}) {
  return (
    <div className="relative grid h-full min-h-dvh grid-rows-[auto_1fr_auto] overflow-hidden px-14 py-10">
      <AuthLogoLink />
      <div className="max-w-130 self-center">
        <div className="label caps mb-4.5">
          Nimbus · the workspace that listens
        </div>
        <h1 className="h1 mb-8.5 text-[clamp(40px,4vw,52px)]">{heading}</h1>
        <div
          className="sheet ruled relative max-w-117.5 -rotate-[1.2deg] px-8.5 pt-7.5 pb-6.5"
          aria-hidden="true"
        >
          {note}
          <div className="hand mt-1.5 -rotate-2 text-[22px] text-priya">
            {signature}
          </div>
        </div>
      </div>
      <div className="text-[13px] text-pencil">
        Docs, whiteboards, chat and calls in one room.{" "}
        <Link href="/docs" className="underline">
          How it works
        </Link>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-7.5 -bottom-10 -rotate-14 text-ink opacity-10"
      >
        <Stamp size={420} />
      </div>
    </div>
  );
}

/** The sign-in (and forgot-password) panel. */
export function SignInPanel() {
  return (
    <Panel
      heading={
        <>
          The meeting ends.
          <br />
          The <mark>notes</mark> are already here.
        </>
      }
      note={
        <>
          <NoteLine done>Thursday: ship the signup flow</NoteLine>
          <NoteLine done>Sam owns the press kit</NoteLine>
          <NoteLine>Priya checks the free tier copy</NoteLine>
        </>
      }
      signature="— notes from Tuesday's call"
    />
  );
}

/** The sign-up panel. */
export function SignUpPanel() {
  return (
    <Panel
      heading={
        <>
          Start a room.
          <br />
          Everyone writes <em>in it.</em>
        </>
      }
      note={
        <>
          <NoteLine>Make a workspace</NoteLine>
          <NoteLine>Invite the team</NoteLine>
          <NoteLine>Start the call</NoteLine>
        </>
      }
      signature="takes about a minute"
    />
  );
}
