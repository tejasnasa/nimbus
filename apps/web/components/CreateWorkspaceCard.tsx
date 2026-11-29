"use client";

import AlertDialog from "@nimbus/ui/AlertDialog";
import Spinner from "@nimbus/ui/Spinner";
import { useWorkspaceForm } from "../hooks/useWorkspaceForm";
import { useWorkspaceJoinForm } from "../hooks/useWorkspaceJoinForm";
import { AuthError } from "./AuthParts";
/**
 * @module web/components/CreateWorkspaceCard
 * @description Dashboard "Join with a code" and "New workspace" actions, each
 * opening an `AlertDialog` — create (name/description via `useWorkspaceForm`)
 * and join-by-invite-code (via `useWorkspaceJoinForm`). The default placement
 * is the toolbar pair of buttons; the `card` placement is the dashed "A new
 * room" tile at the end of the grid and opens the create dialog only.
 */

const panelClass =
  "sheet relative z-50 grid w-[min(480px,calc(100vw-2rem))] gap-5 p-7 font-sans";

/** Title, eyebrow and close button shared by both dialogs. */
function DialogHeader({
  eyebrow,
  lead,
  last,
}: {
  eyebrow: string;
  lead: string;
  last: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-1.5">
        <span className="label caps">{eyebrow}</span>
        <h2 className="h3 text-[26px]">
          {lead} <em>{last}</em>
        </h2>
      </div>
      <button
        type="button"
        data-alert-dialog-close
        aria-label="Close"
        className="inline-grid size-9 cursor-pointer place-items-center rounded-(--r) border border-transparent text-ink-soft transition-colors hover:border-rule-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}

/** Cancel / confirm row shared by both dialogs. */
function DialogActions({
  cta,
  loading,
}: {
  cta: string;
  loading: boolean;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-2.5">
      <button type="button" data-alert-dialog-close className="btn">
        Cancel
      </button>
      <button
        type="submit"
        disabled={loading}
        aria-busy={loading || undefined}
        className="btn primary"
      >
        {loading && <Spinner />}
        {cta}
      </button>
    </div>
  );
}

/**
 * Join and create actions for the dashboard.
 *
 * @param props.placement - `toolbar` for the two header buttons, `card` for the
 *                          dashed tile that opens the create dialog.
 */
export default function CreateWorkspaceCard({
  placement = "toolbar",
}: {
  placement?: "toolbar" | "card";
}) {
  const {
    register: creationRegister,
    firstError: creationFirstError,
    isSubmitting: creationIsSubmitting,
    onSubmit: creationOnSubmit,
  } = useWorkspaceForm();
  const {
    register: joinRegister,
    firstError: joinFirstError,
    isSubmitting: joinIsSubmitting,
    onSubmit: joinOnSubmit,
  } = useWorkspaceJoinForm();

  const createTrigger =
    placement === "card" ? (
      <button
        type="button"
        className="newcard grid min-h-55 w-full cursor-pointer place-items-center rounded-(--r) border-[1.5px] border-dashed border-rule-strong p-6 text-center text-ink-soft transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span className="grid justify-items-center gap-1">
          <svg
            viewBox="0 0 24 24"
            width="26"
            height="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="h3 mt-2 text-ink">
            A new <em>room</em>
          </span>
          <span className="text-[13px] text-pencil">
            or paste an invite code
          </span>
        </span>
      </button>
    ) : (
      <button type="button" className="btn primary">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        New workspace
      </button>
    );

  return (
    <>
      {placement === "toolbar" && (
        <AlertDialog
          trigger={
            <button type="button" className="btn">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="8" cy="15" r="4" />
                <path d="M11 12l9-9M17 6l3 3M14 9l2 2" />
              </svg>
              Join with a code
            </button>
          }
        >
          <div className={panelClass}>
            <DialogHeader eyebrow="Have a code?" lead="Join" last="workspace" />
            <form onSubmit={joinOnSubmit} className="grid gap-5">
              <div className="field">
                <label htmlFor="inviteCode">Invite code</label>
                <input
                  id="inviteCode"
                  placeholder="Paste invite code here"
                  className="input boxed font-mono tracking-[0.12em]"
                  aria-invalid={joinFirstError ? true : undefined}
                  {...joinRegister("inviteCode")}
                />
                {joinFirstError && <AuthError message={joinFirstError} />}
              </div>
              <DialogActions cta="Join workspace" loading={joinIsSubmitting} />
            </form>
          </div>
        </AlertDialog>
      )}

      <AlertDialog trigger={createTrigger}>
        <div className={panelClass}>
          <DialogHeader
            eyebrow="New workspace"
            lead="Create"
            last="workspace"
          />
          <form onSubmit={creationOnSubmit} className="grid gap-5">
            <div className="field">
              <label htmlFor="title">Name</label>
              <input
                id="title"
                placeholder="Tejas's Workspace"
                className="input boxed"
                aria-invalid={creationFirstError ? true : undefined}
                {...creationRegister("name")}
              />
            </div>
            <div className="field">
              <div className="flex items-baseline gap-1.5">
                <label htmlFor="description" className="text-[13px] font-medium">
                  Description
                </label>
                <span className="text-[13px] text-pencil">· optional</span>
              </div>
              <textarea
                id="description"
                rows={3}
                placeholder="Describe your workspace..."
                className="textarea"
                {...creationRegister("description")}
              />
            </div>
            <p className="m-0 text-[13px] leading-normal text-ink-soft">
              It starts with a blank doc, a blank whiteboard, and Nimbus as a
              member.
            </p>
            {creationFirstError && <AuthError message={creationFirstError} />}
            <DialogActions
              cta="Create workspace"
              loading={creationIsSubmitting}
            />
          </form>
        </div>
      </AlertDialog>
    </>
  );
}
