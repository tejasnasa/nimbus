/**
 * @module web/components/landing/CtaSection
 * @description The closing call to action: a ruled sheet with the headline,
 * one supporting line, the two buttons and a large stamp that lands on it as
 * the sheet scrolls into view.
 */
import { DemoCta, Eyebrow, Seal, StartCta } from "./parts";

/** Renders the closing call to action. */
export default function CtaSection() {
  return (
    <section className="section" id="start" style={{ paddingTop: 24 }}>
      <div className="wrap">
        <div className="sheet ruled cta-sheet">
          <Eyebrow>Your next meeting</Eyebrow>
          <Seal className="seal-cta" />
          <h2>
            already has a <em>note-taker.</em>
          </h2>
          <p className="lede">
            Create a workspace, invite your team, and let Nimbus handle the
            follow-up.
          </p>
          <div className="ctas">
            <StartCta />
            <DemoCta />
          </div>
        </div>
      </div>
    </section>
  );
}
