import type { Page } from "@playwright/test";
import { test, expect, e2eState, openDocument } from "./fixtures";

/**
 * Seeing other people in a document.
 *
 * The owner and the member open the same document in separate browser contexts
 * and the owner must see the member: a named caret in the Markdown editor, and
 * the member's pointer on the canvas.
 *
 * @important Excalidraw paints collaborator pointers onto its `<canvas>`, so
 *            there is no DOM node for them. The canvas test therefore asserts
 *            on the "Also editing" avatars, which are built from the same
 *            `canvas:pointer` events and only appear once a pointer has arrived.
 */

const room = `/workspace/${e2eState.workspace.slugId}`;
const MEMBER_NAME = "E2E Member";

const markdownBody = (p: Page) => p.locator(".milkdown .ProseMirror").first();
const canvas = (p: Page) => p.locator(".excalidraw");

test.describe("presence", () => {
  test("a member's caret and name appear in the owner's markdown editor", async ({
    page,
    memberPage,
  }) => {
    for (const p of [page, memberPage]) {
      await p.goto(room);
      await openDocument(p, "E2E Document", markdownBody(p));
    }

    const memberEditor = markdownBody(memberPage);
    await expect(memberEditor).toHaveAttribute("contenteditable", "true", {
      timeout: 30_000,
    });
    await memberEditor.click();
    await memberPage.keyboard.type("hello from the member");

    const cursor = page.locator(".milkdown .ProseMirror-yjs-cursor");
    await expect(cursor).toContainText(MEMBER_NAME, { timeout: 30_000 });
    await expect(markdownBody(page)).toContainText("hello from the member");
    await expect(page.getByTestId("presence-avatar")).toHaveAttribute(
      "title",
      MEMBER_NAME,
    );
  });

  test("a member's pointer on the canvas shows them as present to the owner", async ({
    page,
    memberPage,
  }) => {
    for (const p of [page, memberPage]) {
      await p.goto(room);
      await openDocument(p, "E2E Canvas", canvas(p));
    }

    const surface = memberPage.locator(".excalidraw canvas.interactive");
    await expect(surface).toBeVisible();
    const box = (await surface.boundingBox())!;

    // Pointer events are dropped until the board has its server state, so keep
    // moving until the owner sees the member.
    await expect
      .poll(
        async () => {
          await memberPage.mouse.move(box.x + 100, box.y + 100);
          await memberPage.mouse.move(box.x + 300, box.y + 200, { steps: 10 });
          await memberPage.mouse.move(box.x + 200, box.y + 300, { steps: 10 });
          return page
            .getByTestId("presence-avatar")
            .evaluateAll((els) => els.map((el) => el.getAttribute("title")));
        },
        { timeout: 30_000 },
      )
      .toContain(MEMBER_NAME);

    await expect(page.getByTestId("presence-avatars")).toHaveAttribute(
      "aria-label",
      `Also editing: ${MEMBER_NAME}`,
    );
  });
});
