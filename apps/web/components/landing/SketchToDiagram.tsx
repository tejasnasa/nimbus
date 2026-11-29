/**
 * @module web/components/landing/SketchToDiagram
 * @description The "Snap the whiteboard, get a diagram" section: a hand-drawn
 * sign-up flow on a napkin beside the clean, typeset diagram it becomes. Both
 * drawings are inline SVG; `LandingMotion` draws the napkin strokes with the
 * scroll and then sets the diagram.
 *
 * @important Both drawings are decorative (`aria-hidden` on their wrapper) and
 *            carry their meaning in the section's heading and copy. Handwriting
 *            uses Caveat and the typeset diagram Plex Sans through the font
 *            variables, so SVG text follows the page's loaded fonts.
 */
import { Eyebrow } from "./parts";

const HAND_FONT = "var(--font-caveat), 'Segoe Print', cursive";
const SANS_FONT = "var(--font-plex-sans), system-ui, sans-serif";

/** Renders the sketch-to-diagram section. */
export default function SketchToDiagram() {
  return (
    <section className="section" id="sketch">
      <div className="wrap split">
        <div className="section-head" style={{ margin: 0 }}>
          <Eyebrow>Sketch to diagram</Eyebrow>
          <h2>
            Snap the whiteboard, <em>get a diagram.</em>
          </h2>
          <p className="lede">
            Drop a photo of a sketch into chat. Nimbus reads the boxes, arrows
            and labels, and turns them into a clean whiteboard your team can
            keep editing.
          </p>
        </div>
        <div className="sketchpair" aria-hidden="true">
          <div className="sheet napkin">
            <svg
              viewBox="0 0 200 250"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M42 28 C 88 24, 140 26, 158 31 C 160 48, 158 60, 156 70 C 112 73, 70 72, 40 69 C 38 54, 39 40, 42 28Z" />
              <text x="100" y="56" textAnchor="middle" fontFamily={HAND_FONT} fontSize="24" fontWeight="600" fill="var(--ink)" stroke="none">
                sign up
              </text>
              <path d="M100 74 C 98 88, 101 98, 99 110 M92 102 L99 112 L107 101" />
              <path d="M36 118 C 80 114, 150 116, 164 121 C 166 138, 164 152, 162 162 C 120 165, 72 164, 34 160 C 33 146, 34 130, 36 118Z" />
              <text x="100" y="146" textAnchor="middle" fontFamily={HAND_FONT} fontSize="24" fontWeight="600" fill="var(--ink)" stroke="none">
                verify email
              </text>
              <path d="M98 166 C 101 180, 97 190, 100 202 M92 194 L100 204 L106 193" />
              <path d="M48 208 C 90 204, 138 206, 152 210 C 153 224, 152 232, 150 240 C 112 242, 76 242, 46 238 C 45 228, 46 218, 48 208Z" />
              <text x="99" y="231" textAnchor="middle" fontFamily={HAND_FONT} fontSize="24" fontWeight="600" fill="var(--ink)" stroke="none">
                workspace!
              </text>
            </svg>
          </div>
          <div className="to">
            becomes
            <br />→
          </div>
          <div className="sheet typeset">
            <svg viewBox="0 0 200 250" fill="none">
              <rect x="40" y="26" width="120" height="44" rx="2" stroke="var(--ink)" strokeWidth="1.5" />
              <text x="100" y="53" textAnchor="middle" fontFamily={SANS_FONT} fontSize="13.5" fill="var(--ink)">
                Sign up
              </text>
              <path d="M100 70 V112 M95 106 L100 112 L105 106" stroke="var(--ink)" strokeWidth="1.3" />
              <rect x="40" y="114" width="120" height="44" rx="2" stroke="var(--ink)" strokeWidth="1.5" />
              <text x="100" y="141" textAnchor="middle" fontFamily={SANS_FONT} fontSize="13.5" fill="var(--ink)">
                Verify email
              </text>
              <path d="M100 158 V200 M95 194 L100 200 L105 194" stroke="var(--ink)" strokeWidth="1.3" />
              <rect x="40" y="202" width="120" height="44" rx="2" fill="var(--ink)" />
              <text x="100" y="229" textAnchor="middle" fontFamily={SANS_FONT} fontSize="13.5" fill="var(--sheet)">
                Workspace
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
