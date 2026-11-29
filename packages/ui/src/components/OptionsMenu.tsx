/**
 * @module ui/components/OptionsMenu
 * @description Generic click-to-toggle dropdown: any `trigger` node opens a
 * positioned menu of label/icon items with destructive and disabled variants.
 * Closes on outside click or after an item is picked.
 */
"use client";
import { useState, useRef, useEffect } from "react";

/** Single dropdown row; `disabled` rows are non-interactive headers. */
interface OptionItem {
  label: string;
  icon?: React.ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

interface OptionMenuProps {
  trigger: React.ReactNode;
  items: OptionItem[];
  size: "sm" | "lg";
  direction: "left" | "right";
  className?: string;
}

/**
 * Dropdown context menu.
 *
 * @param props.trigger - Clickable element toggling the menu.
 * @param props.items - Rows; `destructive` tints red, `disabled` greys out.
 * @param props.size - Density preset (`sm` compact, `lg` comfortable).
 * @param props.direction - Menu alignment relative to the trigger.
 */
export default function OptionMenu({
  trigger,
  items,
  size,
  direction,
  className,
}: OptionMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Guard: close on outside click — the trigger toggle and menu live in the
  // same ref container, so any mousedown outside it means dismissal.
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>

      {open && (
        <div
          className={`absolute z-50 mt-1 rounded-(--r) border border-(--rule-strong) bg-(--sheet) shadow-[0_18px_40px_-20px_#4a3a1066] p-1 ${direction === "left" ? "right-0" : "left-0"} ${className || ""}`}
          style={{ animation: "scale-in 0.15s ease-out" }}
        >
          {items.map((item, i) => (
            <button
              key={i}
              disabled={item.disabled}
              onClick={() => {
                item.onClick?.();
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2.5 rounded-(--r) px-3 py-2 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 hover:cursor-pointer
                ${size === "sm" && "text-xs"}
                ${size === "lg" && "text-sm"}
                ${
                  item.destructive
                    ? "text-(--red-pen) hover:bg-(--red-pen)/10"
                    : "text-(--ink) hover:bg-(--sheet-under)"
                }`}
            >
              {item.icon && (
                <span
                  className={`shrink-0
                    ${size === "sm" && "w-4 h-4"}
                    ${size === "lg" && "w-5 h-5"}`}
                >
                  {item.icon}
                </span>
              )}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
