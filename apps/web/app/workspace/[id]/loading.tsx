/**
 * @module web/app/workspace/[id]/loading
 * @description Route loading screen for the workspace room, matching the
 * loaded layout so nothing jumps: a chat column (one header row with the logo
 * mark and workspace name, message rows, composer) beside a document pane (tab strip) that holds a
 * stamp being pressed while the room opens.
 */
import Logo from "@nimbus/ui/Logo";
import Stamp from "@nimbus/ui/Stamp";
import { Skeleton } from "@nimbus/ui/Skeleton";

/** One message row: an avatar disc and two text lines. */
function MessageRow({ name, line }: { name: string; line: string }) {
  return (
    <div className="grid grid-cols-[30px_1fr] gap-2.5">
      <Skeleton className="size-7.5 rounded-full" />
      <div className="grid gap-1.5">
        <Skeleton className={`h-2.5 ${name}`} />
        <Skeleton className={`h-2.5 ${line}`} />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <main className="grid h-dvh grid-cols-[340px_1fr] overflow-hidden font-sans text-ink max-md:grid-cols-1">
      <aside className="grid min-h-0 grid-rows-[auto_1fr_auto] border-r border-rule bg-sheet-under/60 max-md:hidden">
        <div className="flex items-center gap-2.5 border-b border-rule py-4 pr-4 pl-4.5">
          <Logo size={28} wordmark={false} />
          <Skeleton className="h-5 w-40" />
        </div>
        <div className="grid content-end gap-5 overflow-hidden px-4.5">
          <MessageRow name="w-20" line="w-55" />
          <MessageRow name="w-15" line="w-45" />
          <MessageRow name="w-22" line="w-60" />
          <MessageRow name="w-17" line="w-40" />
        </div>
        <div className="m-3.5 flex items-center gap-2 border border-ink bg-field py-1.5 pr-1.5 pl-3 text-sm text-faint">
          Message…
        </div>
      </aside>
      <section className="grid min-w-0 grid-rows-[auto_1fr] overflow-hidden">
        <div className="flex items-end gap-0.5 border-b border-rule px-5 pt-3">
          {["w-27.5", "w-22.5", "w-25"].map((w) => (
            <span key={w} className="inline-flex h-9.5 items-center px-3.5">
              <Skeleton className={`h-2.5 ${w}`} />
            </span>
          ))}
        </div>
        <div
          role="status"
          className="grid place-items-center bg-sheet-under p-10"
        >
          <div className="grid justify-items-center gap-4.5">
            <div className="press text-ink" aria-hidden="true">
              <Stamp size={120} />
            </div>
            <div className="label caps">Opening your workspace…</div>
          </div>
        </div>
      </section>
    </main>
  );
}
