/**
 * @module ui/components/Stamp
 * @description The full Nimbus ring stamp: two rings (a heavy outer edge and a
 * light inner guide), the voice-to-written line in the centre and a short
 * promise set in monospace around the ring. Drawn in `currentColor`, so a
 * parent can tint it ink, red pen or paper.
 * @important The ring text is laid on a `<textPath>` stretched with
 * `textLength` to fill the ring once, whatever the string. Each instance needs
 * its own path id, because SVG ids are document-global; `useId` supplies one
 * unless the caller passes `id`. Below about 40px the ring text stops being
 * legible and the small mark in `Logo` is the better choice.
 */
import { useId } from "react";

/** Props for {@link Stamp}. */
type Props = {
  /** Stamp size in pixels. Defaults to 96. */
  size?: number;
  /** Text set around the ring. Defaults to the Nimbus promise. */
  ringText?: string;
  /** Unique id for the ring path; generated when omitted. */
  id?: string;
  /** Extra classes for the SVG element. */
  className?: string;
};

/** Default text around the ring; the trailing separator closes the loop. */
const DEFAULT_RING_TEXT = "NIMBUS · SAID AND DONE · ";

/**
 * Renders the ring stamp.
 *
 * @param props.size - Width and height in pixels.
 * @param props.ringText - Text around the ring.
 * @param props.id - Unique id for the ring's text path.
 * @param props.className - Additional classes for the SVG.
 */
export default function Stamp({
  size = 96,
  ringText = DEFAULT_RING_TEXT,
  id,
  className = "",
}: Props) {
  const generated = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pathId = id ?? `stamp-ring-${generated}`;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="32" cy="32" r="29" strokeWidth="2.6" />
        <circle cx="32" cy="32" r="19.5" strokeWidth="1.6" />
        <path
          strokeWidth="3.2"
          d="M20 32 C 21.5 24, 23 24, 24.5 32 S 27.5 40, 29 32 S 32 27, 33.5 32 C 35 35, 36 33, 37.5 32 L 42 32"
        />
      </g>
      <path id={pathId} fill="none" d="M32 8.5 A 23.5 23.5 0 1 1 31.99 8.5" />
      <text
        fontSize="6.6"
        fontWeight="500"
        fill="currentColor"
        style={{
          fontFamily: "var(--font-plex-mono), ui-monospace, monospace",
        }}
      >
        <textPath href={`#${pathId}`} textLength="145" lengthAdjust="spacing">
          {ringText}
        </textPath>
      </text>
      <circle fill="currentColor" cx="43.5" cy="32" r="2.2" />
    </svg>
  );
}
