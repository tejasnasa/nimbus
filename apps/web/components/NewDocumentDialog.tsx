"use client";

import AlertDialog from "@nimbus/ui/AlertDialog";
import Error from "@nimbus/ui/icons/Error";
import Spinner from "@nimbus/ui/Spinner";
import { useRef, useState } from "react";
import type { ClientDocument } from "../api/document";
import {
  CHAT_IMAGE_ACCEPT,
  useChatImageUpload,
} from "../hooks/useChatImageUpload";
import { useWorkspaceDocumentForm } from "../hooks/useWorkspaceDocumentForm";
import { chatTimeContext } from "../lib/chatClock";
import { socket } from "../lib/socket";
import { authInputClass } from "./AuthParts";

/**
 * @module web/components/NewDocumentDialog
 * @description The "New document" button and modal on the settings Documents
 * tab. The modal has two modes: **Blank** (a title and a type, posted to the
 * document API, then opened through `onCreated`) and **From an image** (a
 * dropzone that uploads a photo of a sketch and asks Nimbus to draw it as a
 * whiteboard). The type is fixed to a whiteboard in image mode, since that is
 * what Nimbus produces from a picture.
 *
 * @important "From an image" has no code path of its own: it uploads the picture
 *            and posts the same chat message a member would type, so the bot,
 *            the quota and the generation overlay behave exactly as they do from
 *            the composer. The create form closes the dialog by clicking the
 *            hidden `close-doc-dialog` button (see `useWorkspaceDocumentForm`).
 */

/** The chat message the image mode posts alongside the uploaded picture. */
const IMAGE_TO_DIAGRAM_MESSAGE = "@nimbus turn this into a diagram";

type Mode = "blank" | "image";
type DocType = "MARKDOWN" | "CANVAS";

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "blank", label: "Blank", hint: "Start from nothing" },
  {
    id: "image",
    label: "From an image",
    hint: "Turn a sketch into a board",
  },
];

const TYPES: { id: DocType; label: string; hint: string }[] = [
  { id: "MARKDOWN", label: "Document", hint: "Rich text, written together live." },
  { id: "CANVAS", label: "Whiteboard", hint: "Shapes, arrows, sticky notes." },
];

/**
 * @param props.workspaceId - Workspace the document is created in.
 * @param props.onCreated - Receives the created document so it can be listed
 *                          and opened in the editor.
 */
export default function NewDocumentDialog({
  workspaceId,
  onCreated,
}: {
  workspaceId: string;
  onCreated: (doc: ClientDocument) => void;
}) {
  const [mode, setMode] = useState<Mode>("blank");
  const [type, setType] = useState<DocType>("MARKDOWN");
  const [dragging, setDragging] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imageUpload = useChatImageUpload(workspaceId);

  const {
    register,
    firstError,
    isSubmitting,
    onSubmit,
    setValue: setFormValue,
  } = useWorkspaceDocumentForm(workspaceId, onCreated);

  const handleImageToDiagram = async (file: File | undefined) => {
    if (!file) return;
    const imageUrl = await imageUpload.upload(file);
    if (!imageUrl) return;
    socket.emit("message:send", {
      workspaceId,
      content: IMAGE_TO_DIAGRAM_MESSAGE,
      imageUrl,
      ...chatTimeContext(),
    });
    imageUpload.reset();
    document.getElementById("close-doc-dialog")?.click();
  };

  const pickType = (next: DocType) => {
    setType(next);
    setFormValue("type", next);
  };

  const isImage = mode === "image";
  const uploading = imageUpload.state.status === "uploading";

  return (
    <AlertDialog
      trigger={
        <button type="button" className="btn sm primary">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New document
        </button>
      }
    >
      <div
        aria-label="New document"
        className="dialog sheet relative z-50 w-[min(560px,calc(100vw-32px))]"
      >
        <div className="dialog-head">
          <div>
            <p className="label caps">Documents</p>
            <h2 className="h3">
              New <em>document</em>
            </h2>
            <p className="mt-1.5 text-sm text-(--ink-soft)">
              Start blank, or turn a photo of a sketch into a board.
            </p>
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

        <div role="tablist" className="seg w-fit">
          {MODES.map((m) => {
            const on = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-pressed={on}
                title={m.hint}
                onClick={() => {
                  setMode(m.id);
                  if (m.id === "image") pickType("CANVAS");
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="grid gap-5">
          <input type="hidden" {...register("workspaceId")} />
          <input type="hidden" {...register("type")} />

          {!isImage && (
            <div className="field animate-fade-in">
              <label htmlFor="docTitle">Title</label>
              <input
                id="docTitle"
                placeholder="My Awesome Document"
                className={authInputClass}
                {...register("title")}
              />
            </div>
          )}

          <div className="grid gap-2">
            <span className="text-[13px] font-medium">Type</span>
            <div className="grid grid-cols-2 gap-3">
              {TYPES.map((t) => {
                const on = t.id === type;
                const locked = isImage && t.id === "MARKDOWN";
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={isImage}
                    onClick={() => pickType(t.id)}
                    className={`opt disabled:cursor-not-allowed ${locked ? "opacity-50" : ""}`}
                  >
                    <span className="radio" aria-hidden="true" />
                    <span>
                      <span className="block font-semibold">{t.label}</span>
                      <span className="block text-[13px] text-(--ink-soft)">
                        {t.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept={CHAT_IMAGE_ACCEPT}
            className="hidden"
            data-testid="doc-image-input"
            onChange={(e) => {
              void handleImageToDiagram(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {isImage && (
            <div className="grid gap-2 animate-fade-in">
              <button
                type="button"
                data-testid="doc-from-image"
                disabled={uploading}
                aria-busy={uploading || undefined}
                onClick={() => imageInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  void handleImageToDiagram(e.dataTransfer.files?.[0]);
                }}
                className={`flex h-42.5 flex-col items-center justify-center gap-2.5 rounded-(--r) border-[1.5px] border-dashed border-(--rule-strong) text-center transition-colors hover:cursor-pointer disabled:cursor-wait ${
                  dragging ? "bg-(--hl)/20" : "bg-(--field)"
                }`}
              >
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-(--ink)"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="16" rx="1" />
                  <circle cx="9" cy="10" r="2" />
                  <path d="M21 16l-5-5-9 9" />
                </svg>
                <span className="inline-flex items-center gap-2 text-[15px] font-medium">
                  {uploading ? (
                    <>
                      <Spinner size={16} />
                      Uploading…
                    </>
                  ) : (
                    <>
                      Drop a photo of a sketch, or{" "}
                      <span className="underline">browse</span>
                    </>
                  )}
                </span>
                <span className="px-6 text-xs text-(--pencil)">
                  Nimbus reads the boxes, arrows and labels and draws them as a
                  board.
                </span>
              </button>
              {imageUpload.state.status === "error" && (
                <p role="alert" className="text-xs text-(--red-pen)">
                  {imageUpload.state.message}
                </p>
              )}
            </div>
          )}

          {!isImage && (
            <div className="note flex items-start gap-2.5 !border-(--hl) !bg-(--hl)/15">
              <svg className="icon mt-0.5" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
              </svg>
              <div>
                <b>Or ask in chat.</b> “@nimbus write a launch plan” makes one
                for you.
              </div>
            </div>
          )}

          {!isImage && firstError && (
            <div role="alert" className="warn flex items-center gap-2">
              <Error className="size-4 shrink-0 text-(--red-pen)" />
              <span className="text-xs">{firstError}</span>
            </div>
          )}

          <div className="dialog-foot">
            <button type="button" data-alert-dialog-close className="btn">
              Cancel
            </button>
            {isImage ? (
              <button
                type="button"
                disabled={uploading}
                onClick={() => imageInputRef.current?.click()}
                className="btn primary"
              >
                Draw from image
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting || undefined}
                className="btn primary"
              >
                {isSubmitting && <Spinner size={14} />}
                Create
              </button>
            )}
            <button
              type="button"
              id="close-doc-dialog"
              data-alert-dialog-close
              className="hidden"
            ></button>
          </div>
        </form>
      </div>
    </AlertDialog>
  );
}
