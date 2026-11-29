/**
 * @module web/components/VoiceDock
 * @description Floating call entry point in the bottom-right corner of the
 * workspace. The call is presented as a meeting: collapsed, the pill reads
 * "Start meeting" when nobody is on the call and "Join meeting" (with the head
 * count) when someone is, and "In meeting" with the mute state once joined.
 * Opening it reveals the full call card (`VoiceControls`). Opening and closing
 * the card never joins or leaves the call, so it can be tucked away mid-call.
 *
 * The card header reads "Meeting" before the call and "In meeting" (with a live
 * dot) during it. Beside it sit a "Captions" button (during a call) that opens
 * the workspace settings on the Captions tab, and an "Open meetings" button that
 * opens them on the Meetings tab, where past meetings, notes and action items
 * live. Both are offered only where a settings dialog exists to open.
 */
"use client";

import CaretDown from "@nimbus/ui/icons/CaretDown";
import Headphones from "@nimbus/ui/icons/Headphones";
import MicrophoneOff from "@nimbus/ui/icons/MicrophoneOff";
import { ConnectionState } from "livekit-client";
import { useState } from "react";
import { useVoice } from "../providers/VoiceProvider";
import VoiceControls from "./VoiceControls";
import { useOptionalWorkspaceSettings } from "./WorkspaceSettingsContext";

/** Floating pill that expands into the voice call card. */
export default function VoiceDock() {
  const [open, setOpen] = useState(false);
  const { connectionState, isMuted, voiceUsers } = useVoice();
  const settings = useOptionalWorkspaceSettings();
  const inCall = connectionState !== ConnectionState.Disconnected;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2 font-sans">
      {open && (
        <section
          aria-label="Meeting"
          data-testid="voice-card"
          className="sheet box-border flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col gap-4 p-4.5 animate-fade-in"
        >
          <header className="flex items-center justify-between">
            <h2 className="label caps flex items-center gap-2">
              {inCall && (
                <span className="lp-live size-2 rounded-full bg-(--red-pen)" />
              )}
              {inCall ? "In meeting" : "Meeting"}
            </h2>
            <div className="flex items-center gap-1">
              {settings && inCall && (
                <button
                  type="button"
                  aria-label="Caption settings"
                  title="Caption settings"
                  onClick={() => settings.open("Captions")}
                  className="btn sm ghost"
                >
                  Captions
                </button>
              )}
              {settings && (
                <button
                  type="button"
                  aria-label="Open meetings"
                  onClick={() => settings.open("Meetings")}
                  className="btn sm ghost"
                >
                  Meetings <span aria-hidden="true">→</span>
                </button>
              )}
              <button
                type="button"
                aria-label="Hide meeting"
                onClick={() => setOpen(false)}
                className="icon-btn !size-8"
              >
                <CaretDown className="h-4 w-4" />
              </button>
            </div>
          </header>
          <VoiceControls />
        </section>
      )}

      {!open && (
        <button
          type="button"
          data-testid="voice-dock-toggle"
          onClick={() => setOpen(true)}
          className="inline-flex h-11.5 items-center gap-2.5 rounded-full bg-(--ink) px-4 text-sm text-(--sheet) shadow-[0_14px_30px_-14px_var(--ink)] hover:cursor-pointer hover:shadow-[3px_3px_0_var(--hl)]"
        >
          {inCall ? (
            <>
              <span className="lp-live size-2 rounded-full bg-(--hl)" />
              In meeting
              {isMuted && (
                <>
                  <MicrophoneOff className="h-3.5 w-3.5 text-(--hl)" />
                  <span className="sr-only">muted</span>
                </>
              )}
            </>
          ) : (
            <>
              <Headphones className="h-3.5 w-3.5" />
              {voiceUsers.length > 0 ? "Join meeting" : "Start meeting"}
              {voiceUsers.length > 0 && (
                <span className="rounded-full bg-(--sheet) px-1.5 text-[11px] font-semibold text-(--ink)">
                  {voiceUsers.length}
                </span>
              )}
            </>
          )}
        </button>
      )}
    </div>
  );
}
