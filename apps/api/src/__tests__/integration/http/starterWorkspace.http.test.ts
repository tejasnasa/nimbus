/**
 * @module api/__tests__/integration/http/starterWorkspace
 * @description A new person's starter workspace, driven through the real
 * better-auth endpoints: nothing at sign-up, "{First name}'s workspace" once
 * the emailed link is followed (with the usual canvas, document and Nimbus),
 * straight away for an account that arrives verified, never a second one,
 * and a failure that never breaks the sign-up.
 */
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../../app";
import { auth } from "../../../lib/auth";
import { env } from "../../../lib/env";
import {
  ensureStarterWorkspace,
  starterWorkspaceName,
} from "../../../lib/starterWorkspace";
import {
  TEST_PASSWORD,
  addMember,
  closeTestResources,
  createUser,
  createWorkspace,
  getResendSendMock,
  resetDatabase,
  testPrisma,
} from "@testhelpers";

const app = createApp();

afterAll(closeTestResources);

/** Signs up by email and returns the token from the verification email. */
async function signUp(email: string, name: string): Promise<string> {
  const sendMock = getResendSendMock();
  sendMock.mockClear();
  const res = await request(app)
    .post("/api/auth/sign-up/email")
    .send({ email, password: TEST_PASSWORD, name });
  expect(res.status).toBe(200);

  const payload = sendMock.mock.calls[0]![0] as { html: string };
  const token = payload.html.match(/verify-email\?token=([^&"\s<]+)/)?.[1];
  expect(token, "expected a verification link in the email").toBeTruthy();
  return token!;
}

/** The workspaces a user belongs to, with their role and the documents. */
function workspacesOf(userId: string) {
  return testPrisma.workspaceMember.findMany({
    where: { userId },
    include: {
      workspace: { include: { documents: true, members: true } },
    },
  });
}

describe("starter workspace", () => {
  beforeEach(resetDatabase);

  it("creates nothing while the address is unverified", async () => {
    await signUp("ada@example.test", "Ada Lovelace");

    const user = await testPrisma.user.findUniqueOrThrow({
      where: { email: "ada@example.test" },
    });
    expect(await workspacesOf(user.id)).toEqual([]);
  });

  it("creates '{First name}'s workspace' when the emailed link is followed", async () => {
    const token = await signUp("ada@example.test", "Ada Lovelace");

    const verified = await request(app).get(
      `/api/auth/verify-email?token=${token}`,
    );
    expect(verified.status).toBeLessThan(400);

    const user = await testPrisma.user.findUniqueOrThrow({
      where: { email: "ada@example.test" },
    });
    const memberships = await workspacesOf(user.id);
    expect(memberships).toHaveLength(1);
    const [membership] = memberships;
    expect(membership!.role).toBe("OWNER");
    expect(membership!.workspace.name).toBe("Ada's workspace");
    expect(membership!.workspace.documents.map((d) => d.type).sort()).toEqual([
      "CANVAS",
      "MARKDOWN",
    ]);
    expect(membership!.workspace.members).toContainEqual(
      expect.objectContaining({
        userId: env.BOT_USERID,
        role: "ADMIN",
      }),
    );
  });

  it("does not create a second one when the link is followed again", async () => {
    const token = await signUp("ada@example.test", "Ada Lovelace");

    await request(app).get(`/api/auth/verify-email?token=${token}`);
    await request(app).get(`/api/auth/verify-email?token=${token}`);

    const user = await testPrisma.user.findUniqueOrThrow({
      where: { email: "ada@example.test" },
    });
    expect(await workspacesOf(user.id)).toHaveLength(1);
  });

  it("creates it straight away for an account that arrives verified", async () => {
    // The path a Google sign-up takes: better-auth creates the user with the
    // provider's verified flag set, so there is no verification step to wait for.
    const ctx = await auth.$context;
    const user = await ctx.internalAdapter.createUser({
      email: "grace@example.test",
      name: "Grace Hopper",
      emailVerified: true,
    });

    const memberships = await workspacesOf(user.id);
    expect(memberships).toHaveLength(1);
    expect(memberships[0]!.workspace.name).toBe("Grace's workspace");
  });
});

describe("ensureStarterWorkspace", () => {
  beforeEach(resetDatabase);

  it("leaves someone who already belongs to a workspace alone", async () => {
    const owner = await createUser();
    const member = await createUser();
    const ws = await createWorkspace(owner.id);
    await addMember(ws.id, member.id, "MEMBER");

    await ensureStarterWorkspace(member);

    expect(await workspacesOf(member.id)).toHaveLength(1);
  });

  it("never gives Nimbus a workspace", async () => {
    await ensureStarterWorkspace({ id: env.BOT_USERID, name: "Nimbus" });

    expect(
      await testPrisma.workspaceMember.count({
        where: { userId: env.BOT_USERID },
      }),
    ).toBe(0);
  });

  it("swallows a failure instead of throwing", async () => {
    await expect(
      ensureStarterWorkspace({ id: "no-such-user", name: "Ghost" }),
    ).resolves.toBeUndefined();
    expect(await testPrisma.workspace.count()).toBe(0);
  });
});

describe("starterWorkspaceName", () => {
  it("uses the first word of the name", () => {
    expect(starterWorkspaceName("  Ada   Lovelace ")).toBe("Ada's workspace");
  });

  it("cuts a long first name so the result fits the 25-character limit", () => {
    const name = starterWorkspaceName("Bartholomewsworth Smith");
    expect(name).toBe("Bartholomewsw's workspace");
    expect(name).toHaveLength(25);
  });

  it("falls back when the name is blank", () => {
    expect(starterWorkspaceName("   ")).toBe("My workspace");
    expect(starterWorkspaceName(null)).toBe("My workspace");
  });
});
