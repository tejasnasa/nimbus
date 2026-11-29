/**
 * @module web/components/landing/TeamsSection
 * @description The "Built for teams" section: three ruled columns on roles,
 * access that ends when membership does, and the open-source licence.
 */
import { Eyebrow } from "./parts";

const POINTS: ReadonlyArray<{ title: string; text: string }> = [
  {
    title: "Clear roles",
    text: "One owner, admins who manage people and keys, and members who just get to work. Invite anyone with a code you can rotate.",
  },
  {
    title: "Access that ends on time",
    text: "Remove someone and they lose live access straight away, not at their next login. Every realtime action is checked against membership.",
  },
  {
    title: "Open source",
    text: "MIT licensed and on GitHub. Read every line, file an issue, or send a pull request.",
  },
];

/** Renders the "built for teams" section. */
export default function TeamsSection() {
  return (
    <section className="section" id="teams">
      <div className="wrap">
        <div className="section-head">
          <Eyebrow>Built for teams</Eyebrow>
          <h2>
            The boring parts, <em>done properly.</em>
          </h2>
        </div>
        <div className="trio">
          {POINTS.map((point) => (
            <div key={point.title}>
              <h3>{point.title}</h3>
              <p>{point.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
