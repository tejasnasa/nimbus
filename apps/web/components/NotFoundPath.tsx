/**
 * @module web/components/NotFoundPath
 * @description A torn ruled sheet echoing the address that could not be found,
 * read from the current pathname, struck through in red pen with a handwritten
 * hint beneath.
 */
"use client";
import { usePathname } from "next/navigation";

/** The requested path, e.g. `/workspace/482`, struck through. */
export default function NotFoundPath() {
  const pathname = usePathname();

  return (
    <div className="sheet ruled torn px-9.5 py-8.5 text-[15px] leading-8">
      <div className="strike break-all font-mono text-sm">{pathname}</div>
      <div className="hand text-2xl text-priya">
        check the link? it may have moved.
      </div>
    </div>
  );
}
