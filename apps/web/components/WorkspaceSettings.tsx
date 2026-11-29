"use client";

import { AiWorkspaceStatusDTO, Workspace } from "@nimbus/types";
import AlertDialog from "@nimbus/ui/AlertDialog";
import Avatar from "@nimbus/ui/Avatar";
import Button from "@nimbus/ui/Button";
import Delete from "@nimbus/ui/icons/Delete";
import Error from "@nimbus/ui/icons/Error";
import Input from "@nimbus/ui/Input";
import OptionMenu from "@nimbus/ui/OptionsMenu";
import SettingTabs from "@nimbus/ui/SettingTabs";
import Spinner from "@nimbus/ui/Spinner";
import Textarea from "@nimbus/ui/Textarea";
import { avatarFor } from "../lib/nimbusAvatar";
import { BOXED_INPUT } from "../lib/boxedField";
import { useState, type ReactNode } from "react";
import { ClientDocument } from "../api/document";
import { useUpdateWorkspaceSettingsForm } from "../hooks/useUpdateWorkspaceSettingsForm";
import { useLiveDocuments } from "../hooks/useLiveDocuments";
import { useWorkspaceDocuments } from "../hooks/useWorkspaceDocuments";
import { useWorkspaceAiStatus } from "../hooks/useWorkspaceAiStatus";
import { useWorkspaceMembers } from "../hooks/useWorkspaceMembers";
import { useWorkspacePermissions } from "../hooks/useWorkspacePermissions";
/**
 * @module web/components/WorkspaceSettings
 * @description Workspace settings modal: a paper rail of tabs
 * (`SettingTabs`) beside a content column with the active tab's title and a
 * close button. Tabs: General (rename form, dirty-gated save, the invite code
 * with copy and regenerate, and the owner-only delete in a dashed danger
 * panel), Members (a table with a role OptionMenu and remove confirmations,
 * then the viewer's own membership card), Documents (an All, Documents,
 * Whiteboards filter, a keyword search box, the `NewDocumentDialog` button,
 * and per-doc rename, download and delete; the list follows `document:*`
 * events live), AI (workspace provider keys, models, assistant switches and
 * spend cap for admins; a read-only summary for members), Usage (admins only:
 * the AI call log, nested under AI), Meetings (every member: the calls Nimbus
 * joined with their notes, action items and transcripts, searchable, in the
 * viewer's caption language where translations are stored;
 * `initialTab="Meetings"` lands here from the call card), Captions (its own
 * tab: the viewer's live caption look and language, when a user is given) and
 * Permissions (a read-only table of who may do what, taken from the rules the
 * API enforces).
 * New docs, and any doc clicked in the Documents list, open via the
 * `DocEditorRefContext` add-tab bridge, which also reopens a closed tab.
 *
 * @important The Permissions tab states rules; it cannot change them. Each
 *            row mirrors a check in the API controllers (role gates on
 *            documents, invite codes, members, AI keys, ownership), so a row
 *            here must change with the controller that enforces it.
 */
import CaptionSettingsPanel from "./CaptionSettingsPanel";
import { useDocEditorRef } from "./DocEditorRefContext";
import DocumentRow from "./DocumentRow";
import DocumentSearch from "./DocumentSearch";
import NewDocumentDialog from "./NewDocumentDialog";
import WorkspaceAiPanel from "./WorkspaceAiPanel";
import WorkspaceMeetingsPanel from "./WorkspaceMeetingsPanel";
import WorkspaceMembershipControls from "./WorkspaceMembershipControls";
import WorkspaceUsagePanel from "./WorkspaceUsagePanel";

/** Which kinds of document the Documents list shows. */
type DocFilter = "ALL" | "MARKDOWN" | "CANVAS";

/** Who may do what, as the API enforces it. */
const PERMISSION_RULES: { action: string; note: string; who: string }[] = [
  {
    action: "Chat, write, draw and join the call",
    note: "Includes creating documents and whiteboards, and asking @nimbus.",
    who: "Every member",
  },
  {
    action: "Start the meeting assistant",
    note: "Uses the workspace key or the person's free minutes.",
    who: "Every member",
  },
  {
    action: "Delete documents",
    note: "Removed documents cannot be brought back.",
    who: "Admins and the owner",
  },
  {
    action: "Rename the workspace",
    note: "Name and description.",
    who: "Admins and the owner",
  },
  {
    action: "Rotate the invite code",
    note: "A new code stops the old one working.",
    who: "Admins and the owner",
  },
  {
    action: "Change roles and remove members",
    note: "Only the owner can make someone an admin.",
    who: "Admins and the owner",
  },
  {
    action: "Manage AI keys and the spend cap",
    note: "Add, remove, choose models.",
    who: "Admins and the owner",
  },
  {
    action: "Transfer ownership or delete the workspace",
    note: "The previous owner becomes an admin.",
    who: "Owner only",
  },
];

/**
 * @param props.workspace - Workspace under edit (seeds the rename form).
 * @param props.documents - Document list for the Documents tab.
 * @param props.initialTab - Label of the tab to open first (for example `"AI"`
 *                           when the chat banner sends an admin here).
 * @param props.initialAiStatus - The server-fetched AI status, so the
 *                                admin-only tabs are there from the first render.
 * @param props.userId - The signed-in user; enables their Captions tab.
 */
export default function WorkspaceSettings({
  workspace,
  documents,
  initialTab,
  initialAiStatus,
  userId,
}: {
  workspace: Workspace;
  documents: ClientDocument[];
  initialTab?: string;
  initialAiStatus?: AiWorkspaceStatusDTO;
  userId?: string;
}) {
  // One status fetch feeds the AI tab and decides whether Usage is offered.
  // Seeded from the server so the tab list does not change under the user.
  const aiStatus = useWorkspaceAiStatus(workspace.id, initialAiStatus);
  const canManageAi =
    aiStatus.state.kind === "ready" && aiStatus.state.status.canManage;

  const { register, firstError, isSubmitting, isDirty, onSubmit } =
    useUpdateWorkspaceSettingsForm(workspace);

  const {
    handleUpdateRole,
    handleRemoveMember,
    loading: memberLoading,
    error: memberError,
    notice: memberNotice,
  } = useWorkspaceMembers(workspace.id);

  const addTabRef = useDocEditorRef();
  const liveDocuments = useLiveDocuments(documents);
  const [docFilter, setDocFilter] = useState<DocFilter>("ALL");

  const onDocumentCreated = (doc: ClientDocument) => {
    liveDocuments.add(doc);
    if (addTabRef.current) {
      addTabRef.current(doc);
    }
  };

  const {
    handleDeleteDocument,
    handleRenameDocument,
    handleDownloadDocument,
    loading: docLoading,
    error: docDeleteError,
    notice: docDeleteNotice,
  } = useWorkspaceDocuments({
    onDeleted: liveDocuments.remove,
    onRenamed: liveDocuments.rename,
  });

  const {
    handleRegenerateInviteCode,
    handleDeleteWorkspace,
    handleCopyInviteCode,
    loading: permissionLoading,
    error: permissionError,
    notice: permissionNotice,
  } = useWorkspacePermissions(workspace.id);

  const markdownCount = liveDocuments.documents.filter(
    (doc) => doc.type === "MARKDOWN",
  ).length;
  const canvasCount = liveDocuments.documents.length - markdownCount;
  const shownDocuments = liveDocuments.documents.filter(
    (doc) => docFilter === "ALL" || doc.type === docFilter,
  );

  return (
    <div
      role="dialog"
      aria-label="Workspace settings"
      className="sheet relative z-50 flex h-[min(720px,calc(100vh-64px))] w-[min(1040px,calc(100vw-32px))] overflow-hidden font-sans text-(--ink)"
    >
      <SettingTabs
        defaultTab={initialTab}
        eyebrow="Workspace settings"
        heading={
          <div className="flex flex-col gap-1">
            <span className="label caps truncate">{workspace.name}</span>
            <h1 className="text-xs text-(--pencil)">Settings</h1>
          </div>
        }
        headerAction={
          <button
            type="button"
            aria-label="Close settings"
            data-alert-dialog-close
            className="icon-btn"
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        }
        tabs={[
          {
            label: "General",
            description: "Name, description and the invite code.",
            content: (
              <div className="flex flex-col gap-6">
                <form
                  onSubmit={onSubmit}
                  aria-busy={isSubmitting || undefined}
                  className="flex max-w-130 flex-col gap-4.5"
                >
                  <div className="field">
                    <label htmlFor="title">Workspace name</label>
                    <Input
                      placeholder="Tejas's Workspace"
                      id="title"
                      className={BOXED_INPUT}
                      {...register("name")}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="description">Description</label>
                    <Textarea
                      placeholder="Describe your workspace..."
                      id="description"
                      className="w-full"
                      {...register("description")}
                    />
                  </div>

                  {firstError && (
                    <div role="alert" className="warn flex items-center gap-2">
                      <Error className="size-4 shrink-0 text-(--red-pen)" />
                      <span className="text-xs">{firstError}</span>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      className="!h-10.5 px-4.5 font-medium hover:cursor-pointer"
                      disabled={!isDirty || isSubmitting}
                      loading={isSubmitting}
                    >
                      Save Changes
                    </Button>
                  </div>
                </form>

                <hr className="hair border-0 border-t border-(--rule)" />

                <div className="flex flex-col gap-3">
                  <InlineMessages
                    scope="permissions"
                    error={permissionError}
                    notice={permissionNotice}
                  />
                  <div>
                    <div className="label caps mb-2.5">Invite code</div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        data-testid="invite-code"
                        className="rounded-(--r) border-[1.5px] border-dashed border-(--ink) bg-(--field) px-4 py-2.5 font-mono text-[20px] tracking-[0.14em] select-all"
                      >
                        {workspace.inviteCode}
                      </span>
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() =>
                          handleCopyInviteCode(workspace.inviteCode)
                        }
                      >
                        Copy Invite Code
                      </button>
                      <button
                        type="button"
                        className="btn sm ghost"
                        onClick={handleRegenerateInviteCode}
                        disabled={permissionLoading === "regenerate"}
                        aria-busy={permissionLoading === "regenerate" || undefined}
                      >
                        {permissionLoading === "regenerate" && (
                          <Spinner size={13} />
                        )}
                        Regenerate
                      </button>
                    </div>
                    <p className="mt-2 text-[13px] text-(--pencil)">
                      Anyone with the code can join as a member. A new code
                      stops the old one working.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-(--r) border border-dashed border-(--red-pen) px-5 py-4.5">
                  <div>
                    <div className="font-semibold text-(--red-pen)">
                      Delete workspace
                    </div>
                    <div className="text-sm text-(--ink-soft)">
                      Every document, message and meeting note goes with it.
                      Owner only.
                    </div>
                  </div>
                  <ConfirmDialog
                    trigger={
                      <button type="button" className="btn danger">
                        <Delete className="size-4" />
                        Delete Workspace
                      </button>
                    }
                    eyebrow="Owner only"
                    title="Delete workspace"
                    description="All messages, documents, meeting notes and member data will be permanently removed for everyone. This action cannot be undone."
                    confirmLabel="Delete Forever"
                    confirmText={workspace.name}
                    loading={permissionLoading === "delete"}
                    onConfirm={handleDeleteWorkspace}
                  />
                </div>
              </div>
            ),
          },
          {
            label: "Members",
            description: `Who is in ${workspace.name} and what they can do. Owners and admins can change roles; only the owner can make someone an admin.`,
            content: (
              <div className="flex flex-col gap-5">
                <InlineMessages
                  scope="members"
                  error={memberError}
                  notice={memberNotice}
                />
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Person</th>
                      <th>Role</th>
                      <th>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.members.map((member) => (
                      <tr key={member.id}>
                        <td>
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar
                              user={{
                                image: avatarFor(member.id, member.image),
                                name: member.name,
                              }}
                              classname="size-9.5 shrink-0 [&>img]:rounded-full"
                            />
                            <div className="min-w-0">
                              <div className="truncate font-medium">
                                {member.name}
                                {member.id === userId && (
                                  <span className="label ml-1.5">(you)</span>
                                )}
                              </div>
                              <div className="text-xs text-(--pencil)">
                                {member.role}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <OptionMenu
                            trigger={
                              <Button
                                size="sm"
                                className="!border-(--rule-strong) !bg-(--field) !text-[11px] uppercase !text-(--ink) hover:!shadow-none"
                                loading={memberLoading === member.id}
                              >
                                {member.role}
                              </Button>
                            }
                            size="sm"
                            direction="left"
                            items={[
                              {
                                label: "Owner",
                                onClick: () =>
                                  handleUpdateRole(member.id, "OWNER"),
                              },
                              {
                                label: "Admin",
                                onClick: () =>
                                  handleUpdateRole(member.id, "ADMIN"),
                              },
                              {
                                label: "Member",
                                onClick: () =>
                                  handleUpdateRole(member.id, "MEMBER"),
                              },
                            ]}
                          />
                        </td>
                        <td className="text-right">
                          <ConfirmDialog
                            trigger={
                              <button
                                aria-label={`Remove ${member.name}`}
                                className="icon-btn"
                              >
                                <Delete className="size-4 text-(--red-pen)" />
                              </button>
                            }
                            eyebrow="Members"
                            title={`Remove ${member.name}?`}
                            description="They leave the call right away and lose access to this workspace. Their messages and edits stay."
                            confirmLabel="Remove"
                            loading={memberLoading === member.id}
                            onConfirm={() => handleRemoveMember(member.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <WorkspaceMembershipControls
                  workspace={workspace}
                  userId={userId}
                />
              </div>
            ),
          },
          {
            label: "Documents",
            description: `Every document and whiteboard in ${workspace.name}.`,
            content: (
              <div className="flex flex-col gap-4">
                <InlineMessages
                  scope="documents"
                  error={docDeleteError}
                  notice={docDeleteNotice}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div role="group" aria-label="Show" className="seg">
                    {(
                      [
                        ["ALL", `All · ${liveDocuments.documents.length}`],
                        ["MARKDOWN", `Documents · ${markdownCount}`],
                        ["CANVAS", `Whiteboards · ${canvasCount}`],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={docFilter === value}
                        onClick={() => setDocFilter(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <NewDocumentDialog
                    workspaceId={workspace.id}
                    onCreated={onDocumentCreated}
                  />
                </div>
                <DocumentSearch workspaceId={workspace.id} />
                <div className="flex flex-col">
                  {shownDocuments.map((document) => (
                    <DocumentRow
                      key={document.id}
                      document={document}
                      busy={docLoading === document.id}
                      onRename={(title) =>
                        handleRenameDocument(document.id, title)
                      }
                      onDownload={() =>
                        void handleDownloadDocument(document.id, document.label)
                      }
                      onOpen={() => addTabRef.current?.(document)}
                    >
                      <ConfirmDialog
                        trigger={
                          <button
                            type="button"
                            aria-label={`Delete "${document.label}"`}
                            className="icon-btn !size-8 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
                          >
                            <Delete className="size-4 text-(--red-pen)" />
                          </button>
                        }
                        eyebrow="Documents"
                        title={`Delete “${document.label}”?`}
                        description="It closes for everyone who has it open. This cannot be undone."
                        confirmLabel="Delete"
                        loading={docLoading === document.id}
                        onConfirm={() => handleDeleteDocument(document.id)}
                      />
                    </DocumentRow>
                  ))}
                </div>
              </div>
            ),
          },
          {
            label: "AI",
            description:
              "Free tier for everyone, or bring your own key. Keys are sealed per workspace and checked when you save them.",
            content: (
              <WorkspaceAiPanel workspaceId={workspace.id} status={aiStatus} />
            ),
          },
          ...(canManageAi
            ? [
                {
                  label: "Usage",
                  description: "Every AI call, with its cost.",
                  nested: true,
                  content: <WorkspaceUsagePanel workspaceId={workspace.id} />,
                },
              ]
            : []),
          {
            label: "Meetings",
            description:
              "Every call with the assistant, its notes, and what people said they would do.",
            content: (
              <WorkspaceMeetingsPanel
                workspaceId={workspace.id}
                userId={userId}
                members={workspace.members}
              />
            ),
          },
          ...(userId
            ? [
                {
                  label: "Captions",
                  description: "How live captions look for you.",
                  content: <CaptionSettingsPanel userId={userId} />,
                },
              ]
            : []),
          {
            label: "Permissions",
            description: `Who can do what in ${workspace.name}. The owner can always do everything.`,
            content: (
              <div className="flex flex-col gap-6">
                <div data-testid="permission-rules">
                  {PERMISSION_RULES.map((rule) => (
                    <div key={rule.action} className="row">
                      <div>
                        <div className="k">{rule.action}</div>
                        <div className="v">{rule.note}</div>
                      </div>
                      <span className="chip shrink-0">{rule.who}</span>
                    </div>
                  ))}
                </div>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div className="sheet !shadow-none px-4 py-3.5">
                    <span className="badge">Owner</span>
                    <p className="mt-2.5 text-[13px] text-(--ink-soft)">
                      Exactly one. Deletes the workspace, transfers ownership.
                    </p>
                  </div>
                  <div className="sheet !shadow-none px-4 py-3.5">
                    <span className="badge text-(--marco)">Admin</span>
                    <p className="mt-2.5 text-[13px] text-(--ink-soft)">
                      Renames, rotates the code, manages members, documents and
                      AI keys.
                    </p>
                  </div>
                  <div className="sheet !shadow-none px-4 py-3.5">
                    <span className="badge text-(--pencil)">Member</span>
                    <p className="mt-2.5 text-[13px] text-(--ink-soft)">
                      Writes, draws, talks, and can leave any time.
                    </p>
                  </div>
                </div>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}

/**
 * Splits a sentence so its last word is set in italics, as every dialog title
 * does.
 *
 * @param title - The dialog title.
 */
function TitleWithEmphasis({ title }: { title: string }) {
  const cut = title.lastIndexOf(" ");
  if (cut < 0) return <em>{title}</em>;
  return (
    <>
      {title.slice(0, cut + 1)}
      <em>{title.slice(cut + 1)}</em>
    </>
  );
}

/**
 * A confirmation dialog for a destructive action: a trigger, a title and
 * explanation, Cancel, and a red confirm button. Confirming and cancelling both
 * close the dialog. With `confirmText` the red button stays disabled until that
 * text has been typed exactly.
 *
 * @param props.trigger - Element that opens the dialog.
 * @param props.eyebrow - Small line above the title.
 * @param props.title - Dialog heading.
 * @param props.description - What will happen.
 * @param props.confirmLabel - Text of the destructive button.
 * @param props.confirmText - Text the user must type before confirming.
 * @param props.loading - Shows a spinner on the destructive button.
 * @param props.onConfirm - Runs the action.
 */
function ConfirmDialog({
  trigger,
  eyebrow,
  title,
  description,
  confirmLabel,
  confirmText,
  loading,
  onConfirm,
}: {
  trigger: ReactNode;
  eyebrow?: string;
  title: string;
  description: string;
  confirmLabel: string;
  confirmText?: string;
  loading: boolean;
  onConfirm: () => void;
}) {
  const [typed, setTyped] = useState("");
  const locked = confirmText !== undefined && typed !== confirmText;

  return (
    <AlertDialog trigger={trigger}>
      <div className="dialog sheet relative z-50 w-[min(480px,calc(100vw-32px))]">
        <div className="dialog-head">
          <div>
            {eyebrow && <p className="label caps">{eyebrow}</p>}
            <h3 className="h3">
              <TitleWithEmphasis title={title} />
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
        <p className="text-sm text-(--ink-soft)">{description}</p>
        {confirmText !== undefined && (
          <div className="field">
            <label htmlFor="confirm-text">
              Type{" "}
              <span className="mono bg-(--sheet-under) px-1.5">
                {confirmText}
              </span>{" "}
              to confirm
            </label>
            <input
              id="confirm-text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              className="input boxed"
            />
          </div>
        )}
        <div className="dialog-foot">
          <button type="button" data-alert-dialog-close className="btn">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || locked}
            aria-busy={loading || undefined}
            data-alert-dialog-close
            className="btn danger solid"
          >
            {loading && <Spinner size={14} />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </AlertDialog>
  );
}

/**
 * Inline result line for a settings tab: an error in the red-pen tone, or a
 * neutral confirmation. Renders nothing when there is neither. Rendered inline
 * because this app has no toast and does not use `alert()`.
 */
function InlineMessages({
  scope,
  error,
  notice,
}: {
  scope: string;
  error: string | null;
  notice: string | null;
}) {
  if (error) {
    return (
      <div
        role="alert"
        data-testid={`${scope}-error`}
        className="warn flex items-center gap-2"
      >
        <Error className="size-4 shrink-0 text-(--red-pen)" />
        <span className="text-xs">{error}</span>
      </div>
    );
  }
  if (notice) {
    return (
      <p role="status" data-testid={`${scope}-notice`} className="note !text-xs">
        {notice}
      </p>
    );
  }
  return null;
}
