/**
 * @module web/components/SiteNavbar
 * @description The public site's top bar, shared by the landing page, the
 * contact page and the docs: the stamp logo, section links, Docs, Contact, a
 * Sign in button and a primary "Start free" button, on a blurred paper strip
 * with a hairline rule. Below `md` the links collapse into a menu button.
 *
 * The bar is sticky on every page. The `variant` prop is kept for the docs
 * layout, which marks its bar so its own sticky columns can sit beneath it.
 *
 * @important The section links are `/#…` rather than `#…`, and go through
 *            `next/link`, so from the docs or contact page they land on the
 *            right section of the landing page (a full page load to a hash does
 *            not, because the landing page's layout is still settling when the
 *            browser jumps); on the landing page itself they only scroll.
 * @important The bar is 4rem tall; the docs layout offsets its own sticky
 *            columns by that. The `logo` class and the empty `progress` bar
 *            are hooks for the landing page's scroll animation and carry no
 *            styling elsewhere.
 */
"use client";
import Logo from "@nimbus/ui/Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/#features", label: "Product" },
  { href: "/#demo", label: "Demo" },
  { href: "/docs", label: "Docs" },
  { href: "/contact", label: "Contact" },
] as const;

const LINK_CLASS =
  "underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

/**
 * Renders the public top bar.
 *
 * @param props.variant - `page` for the standard bar, `docs` when the bar sits
 *                        above the documentation layout.
 */
export default function SiteNavbar({
  variant = "page",
}: {
  variant?: "page" | "docs";
}) {
  const pathname = usePathname() ?? "";
  const [openAt, setOpenAt] = useState<string | null>(null);
  // Keyed on the pathname so the menu closes itself after every navigation.
  const open = openAt === pathname;

  const isCurrent = (href: string) =>
    href !== "/" && !href.startsWith("/#") && pathname.startsWith(href);

  return (
    <header
      data-variant={variant}
      className="sticky top-0 z-20 border-b border-rule bg-paper/90 font-sans"
    >
      <div className="progress" aria-hidden="true" />
      <nav
        aria-label="Site"
        className="mx-auto flex h-16 w-full max-w-295 items-center justify-between gap-4 px-5 sm:px-10"
      >
        <Link
          href="/"
          aria-label="Nimbus home"
          className="logo text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <Logo size={28} />
        </Link>

        <div className="hidden items-center gap-6 text-sm text-ink-soft md:flex">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href) ? "page" : undefined}
              className={`${LINK_CLASS} ${isCurrent(href) ? "text-ink underline" : ""}`}
            >
              {label}
            </Link>
          ))}
          <Link href="/login" className="btn sm">
            Sign in
          </Link>
          <Link href="/login" className="btn sm primary">
            Start free
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-(--r) border border-ink text-ink md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpenAt(open ? null : pathname)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div
          id="site-menu"
          className="sheet mx-5 mb-4 flex flex-col gap-1 p-3 text-[15px] md:hidden sm:mx-10"
        >
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-(--r) px-3 py-2.5 text-ink hover:bg-sheet-under"
            >
              {label}
            </Link>
          ))}
          <div className="mt-1 flex gap-2">
            <Link href="/login" className="btn sm flex-1">
              Sign in
            </Link>
            <Link href="/login" className="btn sm primary flex-1">
              Start free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
