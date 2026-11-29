"use client";

/**
 * @module web/components/CaptionSettingsPanel
 * @description The workspace settings "Captions" tab: how live captions look
 * for this viewer during a call (text size, high contrast, how many lines stay
 * on screen) and the language to read them in, with a preview drawn the way the
 * captions bar will draw it, plus whether this viewer hears Nimbus's voice. Changes apply at once, including to a captions bar
 * already on screen, which tells the server the new language mid-call.
 *
 * @important The choice belongs to the viewer, not the workspace: it is kept
 *            per user in this browser and nobody else sees it. Picking a
 *            language only changes what this viewer reads; the call's other
 *            participants, and the stored transcript, are unaffected.
 */
import Select from "@nimbus/ui/Select";
import { CAPTION_LANGUAGES } from "@nimbus/utils";
import {
  CAPTION_SIZE_CLASS,
  captionSurfaceClass,
  useCaptionPrefs,
  type CaptionSize,
} from "../hooks/useCaptionPrefs";

const SIZES: { value: CaptionSize; label: string }[] = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
];

/** The picker's value for "no translation". */
const ORIGINAL = "original";

const LANGUAGE_OPTIONS = [
  { value: ORIGINAL, label: "Original (no translation)" },
  ...CAPTION_LANGUAGES.map(({ code, label }) => ({ value: code, label })),
];

const SAMPLE_LINES = [
  { speaker: "Ada", text: "Shall we go through the launch checklist?" },
  { speaker: "Grace", text: "Sure, the docs are ready for review." },
  { speaker: "Ada", text: "Great, I'll share the timeline next." },
  { speaker: "Nimbus", text: "I've noted three action items so far." },
  { speaker: "Grace", text: "Can we move the demo to Thursday?" },
  { speaker: "Ada", text: "Thursday works, let's lock it in." },
];

/**
 * @param props.userId - The signed-in user whose caption choice is edited.
 */
export default function CaptionSettingsPanel({ userId }: { userId: string }) {
  const { prefs, update } = useCaptionPrefs(userId);

  const surface = captionSurfaceClass(prefs.highContrast);

  return (
    <div data-testid="caption-settings-panel">
      <p className="mb-2 text-sm text-(--ink-soft)">
        Saved in this browser, and only affects what you see.
      </p>

      <div className="row">
        <div>
          <div className="k">Caption size</div>
          <div className="v">Applies only on this device.</div>
        </div>
        <div className="seg" role="group" aria-label="Text size">
          {SIZES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={prefs.size === value}
              data-testid={`caption-size-${value}`}
              onClick={() => update({ size: value })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="row cursor-pointer">
        <div>
          <div className="k">High contrast (ink on paper)</div>
          <div className="v">
            A paper card with a heavy ink border instead of the ink bar.
          </div>
        </div>
        <input
          type="checkbox"
          className="size-4 accent-(--ink)"
          data-testid="caption-high-contrast"
          checked={prefs.highContrast}
          onChange={(e) => update({ highContrast: e.target.checked })}
        />
      </label>

      <div className="row">
        <p className="v">How many caption lines stay on screen.</p>
        <Select
          id="caption-lines"
          label="Lines on screen"
          value={String(prefs.lines)}
          onChange={(value) => update({ lines: value === "6" ? 6 : 3 })}
          options={[
            { value: "3", label: "3 lines" },
            { value: "6", label: "6 lines" },
          ]}
          className="w-44"
        />
      </div>

      <div className="row">
        <div>
          <div className="v">
            Captions are translated for you; others see their own language.
            Until a translation arrives you see the original, and hovering or
            focusing a translated line shows what was said.
          </div>
        </div>
        <Select
          id="caption-language"
          label="Caption language"
          value={prefs.language ?? ORIGINAL}
          onChange={(value) =>
            update({ language: value === ORIGINAL ? null : value })
          }
          options={LANGUAGE_OPTIONS}
          className="w-64 shrink-0"
        />
      </div>

      <label className="row cursor-pointer">
        <div>
          <div className="k">
            Mute Nimbus&apos;s voice for me
          </div>
          <div className="v">Its answers still show in captions.</div>
        </div>
        <input
          type="checkbox"
          className="size-4 accent-(--ink)"
          data-testid="caption-mute-assistant"
          checked={prefs.muteAssistant}
          onChange={(e) => update({ muteAssistant: e.target.checked })}
        />
      </label>

      <div className="mt-4 space-y-2">
        <h2 className="label caps">Preview</h2>
        <div
          data-testid="caption-preview"
          className={`rounded-(--r) px-5 py-3.5 font-serif ${surface}`}
        >
          <div
            className={`flex flex-col gap-1 ${CAPTION_SIZE_CLASS[prefs.size]}`}
          >
            {SAMPLE_LINES.slice(-prefs.lines).map((line, index) => (
              <p key={index} data-testid="caption-preview-line">
                <span className="font-mono text-[0.75em] font-medium uppercase tracking-[0.08em] opacity-70">
                  {line.speaker}:{" "}
                </span>
                {line.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
