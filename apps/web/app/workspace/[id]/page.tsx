import Logo from "@nimbus/ui/Logo";
import { headers } from "next/headers";
import Link from "next/link";
import { getAiStatus } from "../../../api/ai";
import { getDocuments } from "../../../api/document";
import { getMessages } from "../../../api/message";
import { getVoiceRoster } from "../../../api/voice";
import { getWorkspace } from "../../../api/workspace";
import Chat from "../../../components/Chat";
import DocEditor from "../../../components/DocEditor";
import { DocEditorRefProvider } from "../../../components/DocEditorRefContext";
import VoiceDock from "../../../components/VoiceDock";
import VoiceOverlay from "../../../components/VoiceOverlay";
import WorkspaceSettingsButton from "../../../components/WorkspaceSettingsButton";
import { WorkspaceSettingsProvider } from "../../../components/WorkspaceSettingsContext";
import { authClient } from "../../../lib/auth-client";
/**
 * @module web/app/workspace/[id]/page
 * @description Workspace room (server component): loads workspace, messages,
 * and documents in parallel-by-await, then composes the two-pane layout —
 * Chat sidebar (one header row with the logo mark, the workspace name and the settings gear, then the description and messages) beside `DocEditor` — inside
 * `VoiceProvider` (call room + identity) + `MeetingProvider` (assistant meeting) + `DocEditorRefProvider` (add-tab
 * bridge) + `WorkspaceSettingsProvider` (the one settings dialog, openable on any tab from the gear, the chat banner and the call card), with a global `VoiceOverlay` and the floating `VoiceDock` call card. AI status is fetched alongside so the
 * chat composer renders in the right enabled/disabled state on first paint.
 * Guarded by `proxy.ts`.
 */
import { MeetingProvider } from "../../../providers/MeetingProvider";
import { VoiceProvider } from "../../../providers/VoiceProvider";

/**
 * @param props.params - Route params; `id` is the workspace slugId.
 */
export default async function Workspace({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workspaceData = await getWorkspace(id);
  const messages = await getMessages(workspaceData.id);
  const documents = await getDocuments(workspaceData.id);
  const initialAiStatus = await getAiStatus(workspaceData.id);
  const initialRoster = await getVoiceRoster(workspaceData.id);
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  return (
    <VoiceProvider
      userId={session!.user.id}
      userName={session!.user.name}
      userImage={session!.user.image ?? null}
      workspaceId={workspaceData.id}
      initialRoster={initialRoster}
    >
      <MeetingProvider workspaceId={workspaceData.id}>
        <DocEditorRefProvider>
          <WorkspaceSettingsProvider
            workspace={workspaceData}
            documents={documents}
            initialAiStatus={initialAiStatus}
            userId={session!.user.id}
          >
            <main className="h-dvh flex bg-(--paper) font-sans text-(--ink) overflow-hidden relative">
              <VoiceOverlay />
              <VoiceDock />
              <section
                aria-label="Chat"
                className="flex w-85 shrink-0 flex-col min-h-0 overflow-hidden border-r border-(--rule) bg-(--sheet-under)/60 font-sans"
              >
                <div className="border-b border-(--rule) py-4 pr-4 pl-4.5">
                  <div className="flex items-center gap-2.5">
                    <Link
                      href="/"
                      aria-label="All workspaces"
                      className="flex shrink-0"
                    >
                      <Logo size={28} wordmark={false} />
                    </Link>
                    <h1 className="h3 min-w-0 flex-1 truncate text-[21px] leading-none">
                      {workspaceData.name}
                    </h1>
                    <WorkspaceSettingsButton />
                  </div>
                  {workspaceData.description && (
                    <p className="mt-2 text-[13px] leading-normal text-(--pencil)">
                      {workspaceData.description}
                    </p>
                  )}
                </div>
                <div className="flex-1 min-h-0">
                  <Chat
                    userId={session!.user?.id}
                    messages={messages}
                    wsid={workspaceData.id}
                    initialAiStatus={initialAiStatus}
                  />
                </div>
              </section>
              <DocEditor
                documents={documents}
                user={{
                  id: session!.user.id,
                  name: session!.user.name,
                  image: session!.user.image ?? null,
                }}
              />
            </main>
          </WorkspaceSettingsProvider>
        </DocEditorRefProvider>
      </MeetingProvider>
    </VoiceProvider>
  );
}
