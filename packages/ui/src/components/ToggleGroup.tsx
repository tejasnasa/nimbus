/**
 * @module ui/components/ToggleGroup
 * @description Single-select segmented control: exactly one option is active
 * at a time, defaulting to the first. Reports changes via `onChange`.
 */
"use client";
import { useState } from "react";

/** Segmented-control props. */
interface ToggleGroupProps {
  options: string[];
  onChange?: (selected: string) => void;
}

/**
 * Single-select toggle button group.
 *
 * @param props.options - Labels to render; `options[0]` is initially selected.
 * @param props.onChange - Called with the newly selected option.
 */
export default function ToggleGroup({ options, onChange }: ToggleGroupProps) {
  const [selected, setSelected] = useState<string>(options[0] ?? "");

  // `options` can change while `selected` still names an older entry, so the
  // rendered value is derived rather than trusted from state.
  const active = options.includes(selected) ? selected : (options[0] ?? "");

  function toggle(option: string) {
    setSelected(option);
    onChange?.(option);
  }

  return (
    <div className="flex items-center w-fit rounded-(--r) border border-(--ink)">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => toggle(option)}
          className={`px-3.5 py-1.75 text-[13.5px] rounded-(--r) transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink)
            ${
              active === option
                ? "bg-(--primary) text-(--primary-foreground)"
                : "hover:bg-(--muted) text-(--pencil) hover:text-(--ink)"
            }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
