"use client";

import Stamp from "@nimbus/ui/Stamp";
import { useEffect, useRef } from "react";

/**
 * @module web/components/AiGenOverlay
 * @description Full-pane status for a `generating:*` tab, on the ruled sheet.
 * While Nimbus works a stamp presses down above the title, three step pills
 * (Reading, Reasoning, then Writing or Drawing) follow the stage, and a
 * "Working notes" tape shows the model's reasoning stream as it arrives. A
 * document also shows writing lines drawing themselves on a ruled sheet (the
 * app has no partial text to show, so the lines only signal activity); a
 * whiteboard shows the notes alone. Done is a green slammed stamp and a note
 * that the document opens in place; failed is a red ring, the step that
 * stopped, what happened, and Dismiss. All motion stops under
 * `prefers-reduced-motion`.
 */
/** Generation progress for one `generating:*` tab. */
export type AIGenerationState = {
  tabId: string;
  type: "MARKDOWN" | "CANVAS";
  label: string;
  thinkingTokens: string;
  stage: "starting" | "thinking" | "error" | "complete";
  status: string;
  errorMessage?: string;
  /** The stage the generation was in when it failed; marks the failed pill. */
  failedStage?: "starting" | "thinking";
};

interface Props {
  state: AIGenerationState;
  onDismissError: () => void;
}

/** Position of each stage in the step pills; `complete` is past them all. */
const STAGE_INDEX = {
  starting: 0,
  thinking: 1,
  error: 0,
  complete: 3,
} as const;

/** Widths of the placeholder writing lines, in percent. */
const WRITING_LINES = [92, 86, 60, 96, 88, 74, 90, 52] as const;

/**
 * @param props.state - Generation snapshot (stage drives mark, pills, notes).
 * @param props.onDismissError - Removes the failed GENERATING tab.
 */
export function AiGenOverlay({ state, onDismissError }: Props) {
  const notesRef = useRef<HTMLDivElement>(null);
  const isMarkdown = state.type === "MARKDOWN";
  const failed = state.stage === "error";
  const complete = state.stage === "complete";
  const running = !failed && !complete;
  const stageIndex = STAGE_INDEX[state.stage];
  const failedIndex = failed
    ? STAGE_INDEX[state.failedStage ?? "starting"]
    : -1;
  const verb = isMarkdown ? "writing" : "drawing";
  const showNotes = isMarkdown
    ? state.thinkingTokens.length > 0
    : state.stage !== "error";

  useEffect(() => {
    if (notesRef.current) {
      notesRef.current.scrollTop = notesRef.current.scrollHeight;
    }
  }, [state.thinkingTokens]);

  const steps = [
    "Reading",
    "Reasoning",
    isMarkdown ? "Writing" : "Drawing",
  ] as const;

  return (
    <div className="relative grid h-full content-start justify-items-center gap-5.5 overflow-y-auto bg-(--sheet-under) px-6 pt-9 pb-10 font-sans animate-fade-in md:px-10">
      <div className="grid justify-items-center gap-3 text-center">
        {failed ? (
          <svg
            width="84"
            height="84"
            viewBox="0 0 64 64"
            aria-hidden="true"
            className="ws-shake text-(--red-pen)"
          >
            <circle
              cx="32"
              cy="32"
              r="27"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeDasharray="120 50"
              strokeLinecap="round"
            />
            <path
              d="M32 19v16M32 43h.01"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        ) : complete ? (
          <div className="slam text-(--green-pen)">
            <Stamp size={96} />
          </div>
        ) : (
          <div className="pressing text-(--ink)">
            <Stamp size={96} />
          </div>
        )}
        <p className="label caps">
          {failed ? "Nimbus stopped" : complete ? "Done" : `Nimbus is ${verb}`}
        </p>
        <h2 className="h2">
          {failed ? (
            <>
              Couldn&apos;t {isMarkdown ? "write" : "draw"}{" "}
              <em>“{state.label}”</em>
            </>
          ) : complete ? (
            <>
              <em>“{state.label}”</em> is ready
            </>
          ) : (
            <em>{state.label}</em>
          )}
        </h2>
        <p role="status" className="text-[14.5px] text-(--ink-soft)">
          {complete
            ? "It opens in place of this screen."
            : state.errorMessage || state.status || "Preparing generation..."}
        </p>
        <ul
          className="flex flex-wrap justify-center gap-2.5"
          aria-label="Progress"
        >
          {steps.map((label, i) => {
            const passed = !failed ? stageIndex > i : failedIndex > i;
            const current = !failed && stageIndex === i;
            const stopped = failedIndex === i;
            const tone = stopped
              ? "border-(--red-pen) text-(--red-pen)"
              : current
                ? "border-(--ink) bg-(--ink) text-(--sheet)"
                : passed
                  ? "border-(--ink) text-(--ink)"
                  : "border-(--rule-strong) text-(--pencil)";
            return (
              <li
                key={label}
                aria-current={current ? "step" : undefined}
                className={`inline-flex h-8 items-center gap-2 rounded-full border px-3.5 text-[13.5px] transition-colors duration-300 ${current ? "" : "bg-(--field)"} ${tone}`}
              >
                <span
                  className="grid size-3.25 place-items-center rounded-(--r) border-[1.5px] border-current"
                  aria-hidden="true"
                >
                  {passed && (
                    <svg
                      viewBox="0 0 24 24"
                      width="9"
                      height="9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 12.5l5 5L20 6.5" />
                    </svg>
                  )}
                  {stopped && (
                    <svg
                      viewBox="0 0 24 24"
                      width="9"
                      height="9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  )}
                </span>
                {label}
              </li>
            );
          })}
        </ul>
      </div>

      {failed && (
        <div className="grid w-full max-w-130 justify-items-center gap-4">
          <div className="sheet w-full border-l-3 border-l-(--red-pen) p-5 text-left">
            <p className="label caps text-(--red-pen)">What happened</p>
            <p className="mt-1.5 text-[14px]">
              Nothing was added to the workspace. Ask @nimbus again in chat to
              try again.
            </p>
          </div>
          <button type="button" className="btn" onClick={onDismissError}>
            Dismiss
          </button>
        </div>
      )}

      {running && (
        <div
          className={`grid w-full max-w-245 items-start gap-6 ${isMarkdown && showNotes ? "md:grid-cols-[1fr_330px]" : ""}`}
        >
          {isMarkdown && (
            <article
              aria-hidden="true"
              className="sheet ruled min-h-105 px-12 py-9"
            >
              <p className="label caps mb-5.5">
                Draft · lines appear as it writes
              </p>
              <p className="mb-6.5 font-serif text-[30px] leading-[1.1]">
                <em>{state.label}</em>
              </p>
              {WRITING_LINES.map((width, i) => (
                <div
                  key={i}
                  className={`write-line ${i % 3 === 2 ? "soft" : ""}`}
                  style={{ width: `${width}%`, animationDelay: `${i * 0.35}s` }}
                />
              ))}
            </article>
          )}
          {showNotes && (
            <aside className="sheet mx-auto w-full max-w-130 overflow-hidden md:mx-0">
              <div className="flex items-center justify-between border-b border-dashed border-(--rule-strong) px-4 py-3">
                <h3 className="label caps">Working notes</h3>
                <span className="label">
                  {isMarkdown ? "reasoning" : "planning the diagram"}
                </span>
              </div>
              <div
                ref={notesRef}
                className="scrollbar-thin h-80 overflow-y-auto px-4 py-3.5"
              >
                <pre className="whitespace-pre-wrap font-mono text-[12.5px] leading-[1.75] text-(--ink-soft)">
                  {state.thinkingTokens || "Waiting for reasoning…"}
                  {state.thinkingTokens.length > 0 && (
                    <span className="animate-typewriter-blink text-(--ink)">
                      |
                    </span>
                  )}
                </pre>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
