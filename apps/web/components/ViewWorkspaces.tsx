"use client";

import { Workspace } from "@nimbus/types";
import WorkspaceCard from "@nimbus/ui/WorkspaceCard";
import Stamp from "@nimbus/ui/Stamp";
import { useState, useSyncExternalStore } from "react";
import CreateWorkspaceCard from "./CreateWorkspaceCard";

/**
 * @module web/components/ViewWorkspaces
 * @description Dashboard body: today's date, the "Welcome back" greeting, the
 * join and create actions, the "Your workspaces" heading with its All / My
 * filter (My = OWNER role), and a responsive grid of `WorkspaceCard`s ending in
 * the dashed "A new room" tile. When the filter leaves nothing to show, a ruled
 * sheet takes the grid's place; when there are no workspaces at all, a blank
 * page with a stamp invites the first one.
 *
 * @important The date label is rendered only in the browser (the server
 *            snapshot is empty) so it always shows the visitor's own day
 *            instead of the server's, with no hydration mismatch.
 */

const FILTERS = ["All workspaces", "My workspaces"] as const;

const noSubscribe = () => () => {};
const todayLabel = () =>
  new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

/** The visitor's local date, such as "Sunday, 29 November", or empty on the server. */
function useToday() {
  return useSyncExternalStore(noSubscribe, todayLabel, () => "");
}

/**
 * @param props.workspaces - All member workspaces.
 * @param props.id - Current user (OWNER check for the My filter).
 * @param props.deleteWorkspace - Delete handler for cards.
 * @param props.firstName - Given name for the greeting; omitted when unknown.
 */
export default function ViewWorkspaces({
  workspaces,
  id,
  deleteWorkspace,
  firstName,
}: {
  workspaces: Workspace[];
  id: string;
  deleteWorkspace: (workspaceId: string) => Promise<void>;
  firstName?: string;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>(FILTERS[0]);
  const today = useToday();

  const owned = workspaces.filter((ws) =>
    ws.members.some((m) => m.id === id && m.role === "OWNER"),
  );
  const filteredWorkspaces = filter === "My workspaces" ? owned : workspaces;
  const counts = { "All workspaces": workspaces.length, "My workspaces": owned.length };

  if (workspaces.length === 0) {
    return (
      <div className="sheet ruled relative mx-auto mt-10 grid w-full max-w-160 -rotate-[0.6deg] gap-4 px-8 py-12 sm:px-14">
        <div
          aria-hidden="true"
          className="absolute -top-8.5 -right-7.5 -rotate-12 text-ink opacity-90"
        >
          <Stamp size={110} />
        </div>
        <span className="label caps">No workspaces yet</span>
        <h1 className="h1 text-[clamp(36px,4vw,48px)]">
          A blank <em>page,</em> {firstName ?? "friend"}.
        </h1>
        <p className="m-0 text-base leading-8 text-ink-soft">
          Start a room for your team. It comes with a document, a whiteboard and
          a call that takes notes. Or join one with an invite code.
        </p>
        <div className="mt-2 flex flex-wrap gap-2.5">
          <CreateWorkspaceCard />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="label caps min-h-3">{today}</div>
          <h1 className="h1 mt-2">
            Welcome back
            {firstName ? (
              <>
                , <em>{firstName}.</em>
              </>
            ) : (
              "."
            )}
          </h1>
          <p className="mt-2.5 mb-0 text-ink-soft">
            You are in {workspaces.length}{" "}
            {workspaces.length === 1 ? "workspace" : "workspaces"}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <CreateWorkspaceCard />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-ink pb-3">
        <h2 className="h3">
          Your <em>workspaces</em>
        </h2>
        <div role="group" aria-label="Filter workspaces" className="seg">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              aria-label={option}
              onClick={() => setFilter(option)}
              className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {option === "All workspaces" ? "All" : option}
              <span aria-hidden="true"> · {counts[option]}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredWorkspaces.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-6">
          {filteredWorkspaces.map((ws, i) => (
            <div
              key={ws.id}
              className="animate-slide-up flex flex-col *:flex-1"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <WorkspaceCard
                workspace={ws}
                deleteWorkspace={deleteWorkspace}
                currentUserId={id}
              />
            </div>
          ))}
          <CreateWorkspaceCard placement="card" />
        </div>
      ) : (
        <div className="sheet ruled p-12 text-center text-[15px] text-ink-soft">
          You don&apos;t own a workspace yet. Create one to get started.
        </div>
      )}
    </>
  );
}
