/**
 * @module web/app/docs/layout
 * @description Shell for every `/docs` page: the sticky site header, the
 * search button, the sidebar grouped by docs folder (a dropdown on phones) on
 * a ruled left edge, and the content column. Public; `proxy.ts` only guards
 * `/home`, `/workspace` and `/settings`.
 *
 * @important The site header is 4rem tall and sticky, so the sidebar's sticky
 *            offset below is 4rem; change them together.
 */
import SiteNavbar from "../../components/SiteNavbar";
import { DocsNav } from "../../components/docs/DocsNav";
import { DocsSearch } from "../../components/docs/DocsSearch";
import { KeepHashInView } from "../../components/docs/KeepHashInView";
import { listDocSections } from "../../lib/docs";
import "./docs.css";

/** Wraps docs pages with the docs header and the docs sidebar. */
export default function DocsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const sections = listDocSections();

  return (
    <div className="min-h-dvh font-sans text-ink">
      <SiteNavbar variant="docs" />
      <KeepHashInView />
      <div className="mx-auto flex max-w-360 flex-col lg:flex-row lg:items-start">
        <aside className="px-5 pt-6 sm:px-10 lg:sticky lg:top-16 lg:w-67.5 lg:shrink-0 lg:border-r lg:border-rule lg:px-6 lg:py-8">
          <div className="mb-5">
            <DocsSearch />
          </div>
          <DocsNav sections={sections} />
        </aside>
        <div className="min-w-0 flex-1 px-5 sm:px-10 lg:px-12">{children}</div>
      </div>
    </div>
  );
}
