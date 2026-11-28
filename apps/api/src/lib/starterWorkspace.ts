/**
 * @module api/lib/starterWorkspace
 * @description Gives a new person a workspace of their own, named
 * "{First name}'s workspace", so the dashboard is never empty on their first
 * visit. It is the ordinary `createWorkspace`, so it comes with the usual
 * blank canvas, blank document and Nimbus as admin.
 *
 * @important Called once the address is known to be real: from better-auth's
 *            `afterEmailVerification` for email sign-ups, and from the user
 *            `create.after` hook for accounts that arrive already verified
 *            (Google). An unverified sign-up gets nothing, so abandoned or
 *            fake addresses leave no workspaces behind.
 *
 * @important Never throws. A failure is logged and the sign-up or
 *            verification carries on, because the person can still create a
 *            workspace by hand. It also does nothing for someone who already
 *            belongs to a workspace, so a repeated hook (an email change runs
 *            `afterEmailVerification` again) cannot hand out a second one.
 *
 * @important The workspace controller and `lib/env` are imported lazily, on
 *            first use. `lib/auth` imports this module, and loading `lib/env`
 *            validates the whole environment, which would make importing the
 *            auth config alone fail wherever the full environment is absent.
 */
import { prisma } from "@nimbus/db";

/** Longest workspace name the validation schema accepts. */
const NAME_MAX = 25;
const SUFFIX = "'s workspace";

/**
 * The starter workspace's name: the first word of the person's name, cut so
 * the whole name fits the workspace name limit.
 *
 * @param name - The person's display name.
 * @returns "{First name}'s workspace", or "My workspace" when the name is blank.
 */
export function starterWorkspaceName(name: string | null | undefined): string {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  if (!first) return "My workspace";
  return `${first.slice(0, NAME_MAX - SUFFIX.length)}${SUFFIX}`;
}

/**
 * Creates the person's starter workspace unless they already belong to one.
 *
 * @param user - The verified user (`id` and `name` are all it reads).
 * @returns Resolves when done; never rejects.
 */
export async function ensureStarterWorkspace(user: {
  id: string;
  name?: string | null;
}): Promise<void> {
  try {
    const [{ env }, { createWorkspace }] = await Promise.all([
      import("./env.js"),
      import("../controllers/workspace.controller.js"),
    ]);
    if (user.id === env.BOT_USERID) return;

    const existing = await prisma.workspaceMember.count({
      where: { userId: user.id },
    });
    if (existing > 0) return;

    const response = await createWorkspace(
      starterWorkspaceName(user.name),
      "",
      user.id,
    );
    if (!response.success) {
      console.error(
        `[workspace] Could not create the starter workspace for ${user.id}: ${response.message}`,
      );
    }
  } catch (error) {
    console.error(
      `[workspace] Could not create the starter workspace for ${user.id}:`,
      error instanceof Error ? error.name : error,
    );
  }
}
