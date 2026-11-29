/**
 * @module ui/components/SettingTabs
 * @description Settings modal body: a full-height navigation column on the
 * left (an optional heading above vertical tab buttons) and a content column on
 * the right with its own header (the active tab's title and description) and a
 * slot for a close control. Used by WorkspaceSettings.
 *
 * The rail is a paper strip with the selected tab in ink; the content column
 * opens with a small mono eyebrow, the tab's title in serif and one line of
 * description, with the close control pinned to the corner.
 */
"use client";
import { useState, type ReactNode } from "react";

/** One tab: its nav label, panel and optional header copy. */
interface SettingTab {
  label: string;
  content: ReactNode;
  /** One line under the title in the content header. */
  description?: string;
  /** Indents the nav entry and sets it in a smaller size (a sub-section). */
  nested?: boolean;
}

/** Label/content pairs; content is rendered lazily for the active tab only. */
interface SettingTabsProps {
  tabs: SettingTab[];
  /** Label of the tab shown first. Unknown or absent means the first tab. */
  defaultTab?: string;
  /** Heading block at the top of the nav column. */
  heading?: ReactNode;
  /** Control pinned to the right of the content header, e.g. a close button. */
  headerAction?: ReactNode;
  /** Small mono line above the active tab's title. */
  eyebrow?: string;
}

/**
 * Vertical tab navigation for settings panels.
 *
 * @param props.tabs - Ordered tabs; the active index starts at 0.
 * @param props.defaultTab - Label of the tab to open first, when it exists.
 * @param props.heading - Optional heading above the nav entries.
 * @param props.headerAction - Optional control at the end of the content header.
 * @param props.eyebrow - Optional small line above the active tab's title.
 */
export default function SettingTabs({
  tabs,
  defaultTab,
  heading,
  headerAction,
  eyebrow,
}: SettingTabsProps) {
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      tabs.findIndex((tab) => tab.label === defaultTab),
    ),
  );
  const current = tabs[active];

  return (
    <div className="flex h-full min-h-0 w-full">
      <nav
        aria-label="Settings sections"
        className="flex w-57.5 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-(--rule) bg-(--sheet-under)/50 px-3.5 py-6"
      >
        {heading && <div className="px-2.5 pb-4">{heading}</div>}
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setActive(i)}
            aria-current={active === i ? "page" : undefined}
            className={`flex min-h-9.5 items-center rounded-(--r) pr-3 text-left transition-colors duration-150 cursor-pointer ${
              tab.nested ? "pl-6.5 text-[13px]" : "pl-3 text-sm"
            } ${
              active === i
                ? "bg-(--ink) text-(--sheet)"
                : "text-(--ink-soft) hover:bg-(--sheet-under) hover:text-(--ink)"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 px-9 pt-7 pb-2">
          <div className="flex min-w-0 flex-col gap-0.75">
            {eyebrow && <p className="label caps">{eyebrow}</p>}
            <h2 className="mt-1.5 truncate font-serif text-[32px] font-normal leading-[1.1] tracking-[-0.015em]">
              {current?.label}
            </h2>
            {current?.description && (
              <p className="mt-1.5 max-w-[60ch] text-[14px] text-(--ink-soft)">
                {current.description}
              </p>
            )}
          </div>
          {headerAction}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-9 py-5 scrollbar-thin">
          {current?.content}
        </div>
      </div>
    </div>
  );
}
