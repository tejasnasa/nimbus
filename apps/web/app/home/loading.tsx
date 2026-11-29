/**
 * @module web/app/home/loading
 * @description Dashboard loading skeleton mirroring the home layout (the same top bar as `Navbar`,
 * greeting, heading with filter and actions, 6-card grid with staggered
 * shimmer delays). Shown while the server component streams.
 */
import Logo from "@nimbus/ui/Logo";
import { Skeleton } from "@nimbus/ui/Skeleton";

export default function Loading() {
  return (
    <div className="min-h-dvh font-sans text-ink">
      <header className="border-b border-(--rule) bg-(--paper)/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-10">
          <Logo size={28} />
          <div className="flex items-center gap-3.5">
            <span className="text-sm text-(--ink-soft)">Docs</span>
            <Skeleton className="h-9.5 w-9.5 sm:w-36" />
          </div>
        </div>
      </header>

      <main
        role="status"
        aria-label="Loading your workspaces"
        className="mx-auto grid max-w-330 gap-7.5 px-5 pt-12 pb-16 sm:px-[4vw]"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="grid gap-2.5">
            <Skeleton className="h-3 w-44" />
            <Skeleton className="h-12 w-72 sm:h-16 sm:w-120" />
          </div>
          <div className="flex gap-2.5">
            <Skeleton className="h-10.5 w-40" />
            <Skeleton className="h-10.5 w-40" />
          </div>
        </div>

        <div className="flex items-center justify-between border-b-[1.5px] border-ink pb-3">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-8 w-56" />
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-55"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
