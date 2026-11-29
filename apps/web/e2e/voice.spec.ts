import type { Page } from "@playwright/test";
import { test, expect, e2eState } from "./fixtures";
import { resolve } from "node:path";

/**
 * A real call between two browsers.
 *
 * Both contexts connect to the LiveKit dev server from `docker-compose.test.yml`
 * through the API's own token route, with Chromium's fake audio device standing
 * in for a microphone, so the whole path is exercised: token, signalling,
 * WebRTC, and the room events the UI renders from. The webhook roster is not
 * asserted here (the dev server has no webhook target); the API suite covers it.
 *
 * @important Needs the `livekit-test` service to be up (`make test-infra-up`).
 */

const room = `/workspace/${e2eState.workspace.slugId}`;

/** The call card's entry button: Start meeting when the call is empty, Join meeting once someone is on it. */
const ENTER_CALL = /^(Start|Join) meeting$/;

/**
 * Inspects the `<audio>` elements the call renders for remote tracks.
 *
 * `audible` samples the stream through an analyser and is true once any sample
 * is non-silent; the fake microphone beeps, so a stream that is attached but
 * carrying nothing never satisfies it.
 */
const remoteAudioState = (page: Page) =>
  page.evaluate(async () => {
    const elements = [...document.querySelectorAll("audio")].filter(
      (el) => el.srcObject instanceof MediaStream,
    );
    const live = elements.some((el) =>
      (el.srcObject as MediaStream)
        .getAudioTracks()
        .some((t) => t.enabled && !t.muted && t.readyState === "live"),
    );
    const playing = elements.some((el) => !el.paused && !el.muted);

    let audible = false;
    const stream = elements[0]?.srcObject as MediaStream | undefined;
    if (stream) {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      for (let i = 0; i < 20 && !audible; i++) {
        await new Promise((r) => setTimeout(r, 100));
        analyser.getFloatTimeDomainData(samples);
        audible = samples.some((s) => Math.abs(s) > 0.001);
      }
      await ctx.close();
    }
    return { count: elements.length, live, playing, audible };
  });

test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  },
});

test.describe("voice call", () => {
  test("two people join, see each other, and each other's mute state", async ({
    browser,
  }) => {
    const open = async (who: "owner" | "member") => {
      const context = await browser.newContext({
        storageState: resolve(import.meta.dirname, `.auth/${who}.json`),
        permissions: ["microphone"],
      });
      const page = await context.newPage();
      await page.goto(room);
      return { context, page };
    };

    const owner = await open("owner");
    const member = await open("member");

    try {
      // The call card is tucked behind the floating dock until opened.
      for (const { page } of [owner, member]) {
        await page.getByTestId("voice-dock-toggle").click();
      }
      await expect(
        owner.page.getByRole("button", { name: ENTER_CALL }),
      ).toBeVisible();
      await expect(
        member.page.getByRole("button", { name: ENTER_CALL }),
      ).toBeVisible();

      await owner.page.getByRole("button", { name: ENTER_CALL }).click();
      await member.page.getByRole("button", { name: ENTER_CALL }).click();

      // Each sees both people, and the Join button has become the call controls.
      for (const { page } of [owner, member]) {
        await expect(page.getByTestId("call-participant")).toHaveCount(2, {
          timeout: 30_000,
        });
        await expect(
          page.getByRole("button", { name: "Leave call" }),
        ).toBeVisible();
        await expect(
          page.getByRole("button", { name: ENTER_CALL }),
        ).toHaveCount(0);
      }

      // Everyone joins muted.
      for (const { page } of [owner, member]) {
        await expect(
          page.locator('[data-testid="call-participant"][data-muted="false"]'),
        ).toHaveCount(0);
      }

      // The member unmutes: the owner's view of the member changes.
      await member.page
        .getByRole("button", { name: "Unmute Microphone" })
        .click();
      await expect(
        member.page.getByRole("button", { name: "Mute Microphone" }),
      ).toBeVisible();
      await expect(
        owner.page.locator(
          '[data-testid="call-participant"][data-muted="false"]',
        ),
      ).toHaveCount(1);

      // The member's microphone is the fake device's beep, so the owner's page
      // must hold a live remote audio stream that is playing and carrying sound.
      await expect
        .poll(() => remoteAudioState(owner.page), { timeout: 30_000 })
        .toMatchObject({ live: true, playing: true, audible: true });

      // And back.
      await member.page
        .getByRole("button", { name: "Mute Microphone" })
        .click();
      await expect(
        owner.page.locator(
          '[data-testid="call-participant"][data-muted="false"]',
        ),
      ).toHaveCount(0);

      // The member leaves: the owner is alone on the call, and the member can
      // join again.
      await member.page.getByRole("button", { name: "Leave call" }).click();
      await expect(owner.page.getByTestId("call-participant")).toHaveCount(1);
      await expect(
        member.page.getByRole("button", { name: ENTER_CALL }),
      ).toBeVisible();
    } finally {
      await owner.context.close();
      await member.context.close();
    }
  });
});
