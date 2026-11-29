/**
 * @module web/components/WorkspaceMembershipControls
 * @description The viewer's own place in a workspace, in the Members tab:
 * the owner picks a member to hand ownership to, and anyone else can leave.
 * Both ask for confirmation in a dialog first.
 *
 * @important The owner sees no Leave button, only the note that ownership has
 *            to be transferred first, mirroring the API, which refuses an
 *            owner's leave. Nimbus is never offered as a new owner.
 */
"use client";

import type { Workspace } from "@nimbus/types";
import AlertDialog from "@nimbus/ui/AlertDialog";
import Select from "@nimbus/ui/Select";
import Spinner from "@nimbus/ui/Spinner";
import { useState } from "react";
import { useWorkspaceMembership } from "../hooks/useWorkspaceMembership";

/**
 * @param props.workspace - The workspace and its members.
 * @param props.userId - The signed-in user.
 */
export default function WorkspaceMembershipControls({
  workspace,
  userId,
}: {
  workspace: Workspace;
  userId?: string;
}) {
  const membership = useWorkspaceMembership(workspace.id, userId);
  const [newOwnerId, setNewOwnerId] = useState("");

  const me = workspace.members.find((member) => member.id === userId);
  if (!me) return null;
  const isOwner = me.role === "OWNER";
  const candidates = workspace.members.filter(
    (member) =>
      member.id !== userId && member.id !== process.env.NEXT_PUBLIC_BOT_USERID,
  );
  const newOwner = candidates.find((member) => member.id === newOwnerId);

  return (
    <div
      className="sheet flex flex-wrap items-center justify-between gap-4 !shadow-none px-5 py-4.5"
      data-testid="membership-controls"
    >
      <div className="min-w-0 flex-1 basis-72">
        <div className="font-semibold">Your membership</div>
        <div className="small muted text-sm text-(--ink-soft)">
          {isOwner
            ? "You own this workspace. To leave it, first hand ownership to another member; you will stay on as an admin."
            : "Leaving removes your access to this workspace's chat, documents and meetings. You can rejoin with an invite code."}
        </div>
        {membership.error && (
          <p role="alert" className="mt-2 text-xs text-(--red-pen)">
            {membership.error}
          </p>
        )}
        {membership.notice && (
          <p role="status" className="mt-2 text-xs text-(--pencil)">
            {membership.notice}
          </p>
        )}
      </div>

      {isOwner ? (
        candidates.length === 0 ? (
          <p className="text-xs text-(--pencil)">
            Invite someone first: there is nobody to hand ownership to yet.
          </p>
        ) : (
          <div className="flex flex-wrap items-end gap-2">
            <Select
              id="new-owner"
              label="New owner"
              value={newOwnerId}
              onChange={setNewOwnerId}
              options={[
                { value: "", label: "Choose a member" },
                ...candidates.map((member) => ({
                  value: member.id,
                  label: member.name,
                })),
              ]}
              className="w-56"
              triggerClassName="h-9 text-xs"
            />
            <AlertDialog
              trigger={
                <button type="button" disabled={!newOwner} className="btn sm">
                  Transfer ownership
                </button>
              }
            >
              <div className="dialog sheet relative z-50 w-[min(500px,calc(100vw-32px))]">
                <div className="dialog-head">
                  <div>
                    <p className="label caps">Your membership</p>
                    <h3 className="h3">
                      Transfer <em>ownership</em>
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    data-alert-dialog-close
                    className="icon-btn"
                  >
                    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm text-(--ink-soft)">
                  Make {newOwner?.name ?? "this member"} the owner of{" "}
                  {workspace.name}? You will become an admin, and only the new
                  owner can give it back.
                </p>
                <div className="dialog-foot">
                  <button type="button" data-alert-dialog-close className="btn">
                    Cancel
                  </button>
                  <button
                    type="button"
                    data-alert-dialog-close
                    aria-busy={membership.loading === "transfer" || undefined}
                    disabled={membership.loading === "transfer"}
                    onClick={() => {
                      if (newOwner) void membership.handleTransfer(newOwner.id);
                    }}
                    className="btn primary"
                  >
                    {membership.loading === "transfer" && <Spinner size={14} />}
                    Transfer
                  </button>
                </div>
              </div>
            </AlertDialog>
          </div>
        )
      ) : (
        <AlertDialog
          trigger={
            <button type="button" className="btn sm danger">
              Leave Workspace
            </button>
          }
        >
          <div className="dialog sheet relative z-50 w-[min(440px,calc(100vw-32px))]">
            <div className="dialog-head">
              <div>
                <p className="label caps">Your membership</p>
                <h3 className="h3">
                  Leave <em>workspace?</em>
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                data-alert-dialog-close
                className="icon-btn"
              >
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <p className="text-sm text-(--ink-soft)">
              Leave {workspace.name}? You will lose access until someone shares
              an invite code with you again.
            </p>
            <div className="dialog-foot">
              <button type="button" data-alert-dialog-close className="btn">
                Cancel
              </button>
              <button
                type="button"
                data-alert-dialog-close
                aria-busy={membership.loading === "leave" || undefined}
                disabled={membership.loading === "leave"}
                onClick={() => void membership.handleLeave()}
                className="btn danger solid"
              >
                {membership.loading === "leave" && <Spinner size={14} />}
                Leave
              </button>
            </div>
          </div>
        </AlertDialog>
      )}
    </div>
  );
}
