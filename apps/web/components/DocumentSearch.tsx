/**
 * @module web/components/DocumentSearch
 * @description The search box at the top of the settings Documents tab and its
 * results: title, type and an excerpt with the matched words highlighted.
 * Choosing a result opens the document in the editor through
 * `useOpenDocument` and closes the settings dialog, the same way a meeting's
 * notes open from the Meetings tab.
 *
 * @important Excerpts are rendered through `MarkedSnippet`, as text and
 *            `<mark>` elements only; document text never becomes markup.
 */
"use client";

import Spinner from "@nimbus/ui/Spinner";
import { useState, type FormEvent } from "react";
import { useDocumentSearch } from "../hooks/useDocumentSearch";
import { useOpenDocument } from "../hooks/useOpenDocument";
import MarkedSnippet from "./MarkedSnippet";
import { useOptionalWorkspaceSettings } from "./WorkspaceSettingsContext";

/** @param props.workspaceId - The workspace cuid to search. */
export default function DocumentSearch({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const { state, search, clear } = useDocumentSearch(workspaceId);
  const opener = useOpenDocument();
  const settings = useOptionalWorkspaceSettings();
  const [text, setText] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void search(text);
  };

  const open = async (documentId: string) => {
    if (await opener.open(documentId)) settings?.close();
  };

  return (
    <div className="space-y-3" data-testid="document-search">
      <form onSubmit={submit} role="search" className="flex items-center gap-2">
        <input
          type="search"
          aria-label="Search documents"
          placeholder="Search documents"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (!e.target.value.trim()) clear();
          }}
          className="input boxed min-w-0 flex-1 !h-10 text-sm"
        />
        <button
          type="submit"
          className="btn sm"
        >
          Search
        </button>
        {state.kind !== "idle" && (
          <button
            type="button"
            onClick={() => {
              setText("");
              clear();
            }}
            className="btn sm ghost"
          >
            Clear
          </button>
        )}
      </form>

      {state.kind === "loading" && (
        <div className="flex justify-center py-3">
          <Spinner label="Searching…" size={20} />
        </div>
      )}
      {state.kind === "error" && (
        <p role="alert" className="text-xs text-(--red-pen)">
          {state.message}
        </p>
      )}
      {opener.error && (
        <p role="alert" className="text-xs text-(--red-pen)">
          {opener.error}
        </p>
      )}
      {state.kind === "done" &&
        (state.hits.length === 0 ? (
          <p role="status" className="text-xs text-(--pencil)">
            No documents match “{state.query}”.
          </p>
        ) : (
          <ul aria-label="Search results" className="space-y-1">
            {state.hits.map((hit) => (
              <li key={hit.documentId}>
                <button
                  type="button"
                  data-testid="document-hit"
                  onClick={() => void open(hit.documentId)}
                  disabled={opener.opening !== null}
                  className="flex w-full items-start gap-3 rounded-(--r) border border-(--rule) bg-(--field) p-3 text-left transition-colors hover:border-(--ink) hover:cursor-pointer"
                >
                  <div
                    className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-(--r) border border-(--rule-strong) font-mono text-[9px] font-semibold text-(--ink)"
                  >
                    {hit.type === "MARKDOWN" ? "DOC" : "BRD"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {hit.title}
                      <span className="ml-2 text-xs font-normal text-(--pencil)">
                        {hit.type === "MARKDOWN" ? "Document" : "Whiteboard"}
                      </span>
                    </div>
                    <MarkedSnippet snippet={hit.snippet} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
