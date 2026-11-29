/**
 * @module web/components/landing/HeroNotes
 * @description The landing hero: the pitch with its two calls to action
 * beside a sheet of sample meeting notes (quotes, decisions and owned action
 * items) with a margin note and a stamp.
 *
 * @important The notes sheet is a decorative illustration with invented names,
 *            so it is `aria-hidden`; the heading and lede carry the message.
 *            The canvas is the pen trail `LandingMotion` draws on; it stays
 *            empty without it. Elements are targeted by class from that
 *            component, so renaming them here means renaming them there.
 */
import { DemoCta, Eyebrow, Seal, StartCta } from "./parts";

/** Check mark drawn inside a ticked action-item box. */
function Tick() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 9.5 L7.5 14 L16 2" />
    </svg>
  );
}

/** Renders the hero. */
export default function HeroNotes() {
  return (
    <section className="hero">
      <canvas className="pen" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <Eyebrow>Docs · whiteboards · chat · calls</Eyebrow>
          <h1>
            The workspace that listens, and{" "}
            <em className="underlined">
              remembers.
              <svg
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M4 13 C 60 6, 120 4, 180 9 S 270 15, 296 7" />
              </svg>
            </em>
          </h1>
          <p className="lede">
            Live docs, whiteboards and chat for your team, with an assistant in
            every call. Captions in each person&apos;s language, notes with
            decisions and owners when you hang up, and answers the moment you
            ask out loud.
          </p>
          <div className="ctas">
            <StartCta />
            <DemoCta />
          </div>
        </div>

        <div className="notes-stack" aria-hidden="true">
          <span className="margin-note">we decided this!</span>
          <div className="under under-1" />
          <div className="under under-2" />
          <article className="sheet notes">
            <Seal className="seal-hero" />
            <div className="notes-head">
              <h3>Auth sync</h3>
              <span className="label">Notes by Nimbus</span>
            </div>
            <dl className="meta">
              <dt>WHEN</dt>
              <dd>Tue 12:04 to 12:36, #product</dd>
              <dt>WHO</dt>
              <dd>
                <span className="p-priya">Priya</span>,{" "}
                <span className="p-marco">Marco</span>,{" "}
                <span className="p-aiko">Aiko</span>
              </dd>
            </dl>
            <div className="ruled">
              <div className="line quote">
                <b className="p-priya">PRIYA</b>Let’s ship magic-link sign-in
                first.
              </div>
              <div className="line quote">
                <b className="p-aiko">AIKO</b>Can we keep Google sign-in too?{" "}
                <span className="label">JA → EN</span>
              </div>
              <div className="line quote">
                <b>NIMBUS</b>Last Tuesday you kept Google sign-in.
              </div>
            </div>
            <h4>Decisions</h4>
            <div className="ruled">
              <div className="line">
                <mark>Magic-link sign-in ships first</mark>
              </div>
              <div className="line">Keep Google sign-in</div>
            </div>
            <h4>Action items</h4>
            <div className="ruled">
              <div className="line todo">
                <span>
                  <span className="box">
                    <Tick />
                  </span>
                  Magic link behind a flag
                </span>
                <span className="owner p-marco">Marco, Thu</span>
              </div>
              <div className="line todo">
                <span>
                  <span className="box">
                    <Tick />
                  </span>
                  Update the sign-in copy
                </span>
                <span className="owner p-aiko">Aiko</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
