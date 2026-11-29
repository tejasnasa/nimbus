/**
 * @module web/components/landing/DemoSection
 * @description The "One meeting, start to notes" section: a 16:10 stage for
 * the product demo beside a table of contents with dot leaders listing the
 * chapters the video covers.
 *
 * @important No demo video is published yet, so the stage is a decorative
 *            frame with a plain-text note, not a playable control. When a video
 *            exists, replace the frame's contents with its embed; a dead play
 *            button would promise something the page cannot do. The chapter
 *            timestamps are the planned running order, not seekable links.
 */
import { Eyebrow } from "./parts";

const CHAPTERS: ReadonlyArray<{ title: string; time: string }> = [
  { title: "Joining a call", time: "0:00" },
  { title: "Live, translated captions", time: "0:24" },
  { title: "Asking Nimbus out loud", time: "1:10" },
  { title: "Notes and action items", time: "1:52" },
];

/** Renders the demo section. */
export default function DemoSection() {
  return (
    <section className="section" id="demo">
      <div className="wrap">
        <div className="section-head">
          <Eyebrow>Demo</Eyebrow>
          <h2>
            One meeting, <em>start to notes.</em>
          </h2>
          <p className="lede">
            A real call in a real workspace: captions, a question to Nimbus,
            and the notes it writes when everyone hangs up.
          </p>
        </div>
        <div className="demo-grid">
          <div className="film">
            <div className="soon">
              <div className="playbtn" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 16 16">
                  <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
                </svg>
              </div>
              <span>Demo video coming soon</span>
            </div>
          </div>
          <div className="sheet toc">
            <h4>In this video</h4>
            <ol>
              {CHAPTERS.map((chapter) => (
                <li key={chapter.title}>
                  <span>{chapter.title}</span>
                  <time>{chapter.time}</time>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
