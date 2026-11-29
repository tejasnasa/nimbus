/**
 * @module web/components/landing/FeatureCards
 * @description The landing page's feature section: six index cards (docs,
 * whiteboards, chat, calls, search, export), each a label, a title and a short
 * description above a small illustration drawn from markup.
 *
 * @important The illustrations are decorative with invented names and are
 *            `aria-hidden`. `LandingMotion` deals the `.card`s onto the page
 *            and moves the cursors and pointers inside them by class.
 */
import type { ReactNode } from "react";
import { Eyebrow } from "./parts";

/** One card: label, title, description and its illustration. */
function Card({
  label,
  title,
  figClass,
  figure,
  children,
}: {
  label: string;
  title: string;
  figClass?: string;
  figure: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="sheet card">
      <div className="top">
        <span className="label">{label}</span>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
      <div className={`fig ${figClass ?? ""}`} aria-hidden="true">
        {figure}
      </div>
    </article>
  );
}

/** Renders the features section. */
export default function FeatureCards() {
  return (
    <section className="section" id="features">
      <div className="wrap">
        <div className="section-head">
          <Eyebrow>What&apos;s in a workspace</Eyebrow>
          <h2>
            Everything your team makes, <em>in one live room.</em>
          </h2>
          <p className="lede">
            Docs, whiteboards, chat and calls share one workspace, and every
            change reaches everyone the moment it happens.
          </p>
        </div>
        <div className="cards">
          <Card
            label="Docs"
            title="Write together, live"
            figClass="doc-fig"
            figure={
              <>
                <p>
                  <strong>Launch plan</strong>
                  We ship magic-link sign-in first. Google sign-in stays
                  <span className="cursor p-marco" data-n="Marco" />, and
                  passwords come later in the quarter.
                </p>
                <p>
                  Roll out to 10% of workspaces on Tuesday
                  <span className="cursor p-priya" data-n="Priya" />
                </p>
              </>
            }
          >
            Rich-text docs where every keystroke merges without conflicts.
            Everyone&apos;s cursor shows in their own colour, with their name
            on it.
          </Card>
          <Card
            label="Whiteboards"
            title="Draw on the same board"
            figure={
              <div className="board-fig">
                <svg
                  width="100%"
                  height="100%"
                  style={{ position: "absolute", inset: 0 }}
                >
                  <path
                    d="M62 30 C 110 30, 110 92, 150 92"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M220 92 C 250 92, 250 30, 280 30"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="1.3"
                  />
                </svg>
                <span className="n" style={{ left: 0, top: 14 }}>
                  Idea
                </span>
                <span className="n" style={{ left: "40%", top: 76 }}>
                  Review
                </span>
                <span className="n" style={{ right: 0, top: 14 }}>
                  Ship
                </span>
                <span className="who p-aiko" style={{ left: "28%", top: 118 }}>
                  ↖ Aiko
                </span>
                <span className="who p-sam" style={{ right: "10%", top: 62 }}>
                  ↖ Sam
                </span>
              </div>
            }
          >
            An endless canvas for flows and diagrams, with everyone&apos;s
            pointer moving live.
          </Card>
          <Card
            label="Chat"
            title="Ask @nimbus for a draft"
            figClass="chat-fig"
            figure={
              <>
                <div>
                  <b className="p-marco">Marco</b>so magic link first, Google
                  stays?
                </div>
                <div>
                  <b className="p-priya">Priya</b>yes.{" "}
                  <span className="at">@nimbus</span> write the launch plan
                </div>
                <div className="doing">Nimbus is writing “Launch plan”…</div>
              </>
            }
          >
            Mention Nimbus in chat and it reads the thread, then writes a doc
            or draws a diagram for everyone to edit.
          </Card>
          <Card
            label="Calls"
            title="A call one click away"
            figClass="call-fig"
            figure={
              <>
                <div className="row">
                  <span className="label">In meeting</span>
                  <span className="label">14:49</span>
                </div>
                <div className="people">
                  <span className="p-priya">Priya</span>
                  <span className="p-marco">Marco</span>
                  <span className="p-aiko">Aiko</span>
                </div>
                <div
                  className="row"
                  style={{ justifyContent: "flex-start", gap: 8 }}
                >
                  <span className="act">Mute</span>
                  <span className="act leave">Leave</span>
                </div>
              </>
            }
          >
            Start a voice call from any tab and keep working while you talk.
          </Card>
          <Card
            label="Search"
            title="Find any doc"
            figClass="search-fig"
            figure={
              <>
                <div className="q">rollout▌</div>
                <div className="hit">
                  <b>Launch plan</b>…<mark>rollout</mark> to 10% of workspaces
                  on Tuesday…
                </div>
                <div className="hit">
                  <b>Roadmap board</b>…staged <mark>rollout</mark> → review →
                  ship
                </div>
              </>
            }
          >
            Search every doc and board in the workspace, with the matching
            words highlighted.
          </Card>
          <Card
            label="Export"
            title="Take it with you"
            figClass="export-fig"
            figure={
              <>
                <div className="f">
                  <span>Launch plan.md</span>
                  <span>saved</span>
                </div>
                <div className="f">
                  <span>Roadmap board.png</span>
                  <span>ready</span>
                </div>
              </>
            }
          >
            Download a doc as Markdown or a board as a PNG, whenever you need
            it.
          </Card>
        </div>
      </div>
    </section>
  );
}
