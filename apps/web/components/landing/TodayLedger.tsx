/**
 * @module web/components/landing/TodayLedger
 * @description "Today, in one workspace": a sheet listing a day's sample
 * workspace activity in two columns, each line a time, a person and what they
 * did.
 *
 * @important Illustrative sample copy with invented names, not live data. The
 *            section is labelled for assistive tech once and reads as a plain
 *            ordered list.
 */

const ITEMS: ReadonlyArray<{
  time: string;
  who: string;
  tone?: string;
  verb: string;
  what: string;
}> = [
  { time: "09:12", who: "Priya", tone: "p-priya", verb: "is editing", what: "Launch plan" },
  { time: "10:40", who: "Marco", tone: "p-marco", verb: "moved 3 shapes on", what: "Roadmap board" },
  { time: "12:04", who: "Aiko", tone: "p-aiko", verb: "joined the call in", what: "#design" },
  { time: "12:05", who: "Nimbus", verb: "translated captions", what: "JA → EN" },
  { time: "12:36", who: "Nimbus", verb: "wrote notes for", what: "Auth sync" },
  { time: "14:10", who: "Sam", tone: "p-sam", verb: "assigned", what: "Update pricing copy" },
];

/** Renders the ledger. */
export default function TodayLedger() {
  return (
    <section className="ledger" aria-label="Today in a workspace">
      <div className="wrap">
        <div className="sheet ledger-sheet">
          <div className="day">Today, in&nbsp;one workspace</div>
          <ol>
            {ITEMS.map((item) => (
              <li key={item.time}>
                <time>{item.time}</time>
                <span>
                  <b className={item.tone}>{item.who}</b> {item.verb}{" "}
                  <i>{item.what}</i>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
