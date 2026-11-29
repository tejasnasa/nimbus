import Link from "next/link";
import OptionMenu from "./OptionsMenu";
import Options from "./icons/Options";
import Delete from "./icons/Delete";
import Clipboard from "./icons/Clipboard";
import Duplicate from "./icons/Duplicate";
import { timeAgo } from "@nimbus/utils";
import { Workspace } from "@nimbus/types";
/**
 * @module ui/components/WorkspaceCard
 * @description Clickable workspace summary card linking to
 * `/workspace/[slugId]`: a sheet with the viewer's role as a handwritten
 * badge, the name in serif with its last word italic, the description, and a
 * dashed footer with a member avatar stack, member count and relative update
 * time, plus a menu (copy invite code / delete).
 * The menu click is stop-propagated so it never triggers navigation.
 */
import { getAvatarForUser } from "../utils/getAvatarForUser";

/** Role badge colours: the owner signs in ink, an admin in a person blue, a member in pencil. */
const ROLE_COLORS: Record<string, string> = {
  OWNER: "text-(--ink)",
  ADMIN: "text-(--marco)",
  MEMBER: "text-(--pencil)",
};

const MAX_AVATARS = 3;

/**
 * Workspace summary card.
 *
 * @param props.workspace - Workspace DTO with members and invite code.
 * @param props.deleteWorkspace - Delete handler invoked from the card menu.
 * @param props.currentUserId - Viewer id; when it matches a member, that
 *   member's role is shown as a chip.
 */
export default function WorkspaceCard({
  workspace,
  deleteWorkspace,
  currentUserId,
}: {
  workspace: Workspace;
  deleteWorkspace: (workspaceId: string) => Promise<void>;
  currentUserId?: string;
}) {
  const members = workspace.members ?? [];
  const role = currentUserId
    ? members.find((m) => m.id === currentUserId)?.role
    : undefined;
  const shown = members.slice(0, MAX_AVATARS);
  const extra = members.length - shown.length;
  const cut = workspace.name.lastIndexOf(" ");
  const lead = cut === -1 ? "" : `${workspace.name.slice(0, cut)} `;
  const last = cut === -1 ? workspace.name : workspace.name.slice(cut + 1);

  return (
    <Link
      id={workspace.slugId.toString()}
      href={`/workspace/${workspace.slugId}`}
      className="group sheet relative grid min-h-55 grid-rows-[auto_auto_1fr_auto] gap-3.5 px-6 pt-6 pb-4.5 text-(--ink) transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink) motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {role && (
            <span className={`badge ${ROLE_COLORS[role] ?? ROLE_COLORS.MEMBER}`}>
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </span>
          )}
        </div>
        <div
          className="-mt-2 -mr-3"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <OptionMenu
            trigger={
              <button
                aria-label="Workspace options"
                className="rounded-(--r) p-2 text-(--ink-soft) transition-colors hover:cursor-pointer hover:text-(--ink)"
              >
                <Options />
              </button>
            }
            size="sm"
            direction="left"
            className="w-44"
            items={[
              {
                label: "Copy Invite Code",
                icon: <Clipboard />,
                onClick: () =>
                  navigator.clipboard.writeText(workspace.inviteCode),
              },
              { label: "Duplicate", icon: <Duplicate />, disabled: true },
              {
                label: "Delete",
                destructive: true,
                icon: <Delete />,
                onClick: () => deleteWorkspace(workspace.id),
              },
            ]}
          />
        </div>
      </div>

      <div>
        <h2 className="font-serif text-[22px] leading-[1.2] tracking-[-0.01em]">
          {lead}
          <em>{last}</em>
        </h2>
        <p className="mt-1.5 line-clamp-2 min-h-10 text-[13px] leading-normal text-(--ink-soft)">
          {workspace.description}
        </p>
      </div>

      <div />

      <div className="flex items-center justify-between gap-3 border-t border-dashed border-(--rule-strong) pt-3">
        <div className="flex items-center gap-2.5">
          <div className="flex">
            {shown.map((member, i) => (
              <img
                key={member.id}
                src={member.image || getAvatarForUser(member.id)}
                alt=""
                className={`size-6 rounded-full border-2 border-(--sheet) object-cover ${i ? "-ml-2" : ""}`}
              />
            ))}
            {extra > 0 && (
              <span className="-ml-2 flex size-6 items-center justify-center rounded-full border-2 border-(--sheet) bg-(--sheet-under) text-[10px] font-semibold text-(--ink-soft)">
                +{extra}
              </span>
            )}
          </div>
          <span className="label">
            {members.length} {members.length === 1 ? "member" : "members"}
            <span aria-hidden="true"> · </span>
            {timeAgo(workspace.updatedAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
