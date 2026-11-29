/**
 * @module web/components/landing/PaperStorm
 * @description "Every call, filed": a stage of scraps from a call (quotes,
 * chat, handwritten asides) around a headline. `LandingMotion` pins the
 * section, gathers the scraps into the centre and files them as one sheet of
 * notes, stamped.
 *
 * @important Without the motion layer (reduced motion, no script) the scraps
 *            are hidden by the landing stylesheet and the stage collapses to
 *            the headline above the finished sheet, so the section still says
 *            what it means. The scraps are decorative and `aria-hidden`.
 */
import type { ReactNode } from "react";
import { Eyebrow, Seal } from "./parts";

const SCRAPS: ReadonlyArray<{
  left: string;
  top: string;
  hand?: boolean;
  tag?: string;
  tone?: string;
  text: ReactNode;
}> = [
  { left: "4%", top: "12%", tag: "PRIYA · 12:04", tone: "p-priya", text: "Let’s ship magic-link sign-in first." },
  { left: "70%", top: "8%", hand: true, text: "who owns the migration??" },
  { left: "76%", top: "30%", tag: "MARCO · 12:06", tone: "p-marco", text: "I can have it behind a flag by Thursday." },
  { left: "8%", top: "62%", tag: "AIKO · JA → EN", tone: "p-aiko", text: "Can we keep Google sign-in too?" },
  { left: "62%", top: "70%", tag: "NIMBUS", text: "Last Tuesday you dropped SMS codes and kept Google sign-in." },
  { left: "30%", top: "80%", hand: true, text: "passwords later?" },
  { left: "22%", top: "4%", tag: "SAM · #product", tone: "p-sam", text: "Pricing copy needs an owner too." },
  { left: "2%", top: "38%", tag: "CHAT", text: <><span className="p-priya">@nimbus</span> write the launch plan</> },
  { left: "80%", top: "52%", hand: true, text: "10% on Tue → all by Fri" },
  { left: "44%", top: "88%", tag: "MARCO · 12:31", tone: "p-marco", text: "Errors stayed flat in staging." },
];

/** Renders the paper storm. */
export default function PaperStorm() {
  return (
    <section className="storm" id="storm" aria-label="From call to notes">
      <div className="storm-stage">
        <div className="storm-title">
          <Eyebrow>Every call, filed</Eyebrow>
          <h2>
            Everything that was said, <em>sorted by the time you hang up.</em>
          </h2>
        </div>
        {SCRAPS.map((scrap) => (
          <div
            key={`${scrap.left}-${scrap.top}`}
            aria-hidden="true"
            className={`sheet scrap${scrap.hand ? " hand-scrap" : ""}`}
            style={{ left: scrap.left, top: scrap.top }}
          >
            <span>
              {scrap.tag && <b className={scrap.tone}>{scrap.tag}</b>}
              {scrap.text}
            </span>
          </div>
        ))}
        <div className="sheet storm-sheet">
          <span className="label">Notes by Nimbus · Auth sync</span>
          <Seal className="seal-storm" />
          <h3>Decided</h3>
          <ul>
            <li>
              <mark>Magic-link sign-in ships first</mark>
            </li>
            <li>Keep Google sign-in</li>
            <li>Marco: magic link behind a flag, Thu</li>
            <li>Aiko: update the sign-in copy</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
