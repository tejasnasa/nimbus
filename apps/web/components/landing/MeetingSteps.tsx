/**
 * @module web/components/landing/MeetingSteps
 * @description The "Nimbus in your meetings" section: a numbered procedure of
 * four steps (listens, captions, answers, writes it up), each with a short
 * explanation and a sample line, under a rule that `LandingMotion` draws as
 * the section scrolls in.
 *
 * @important The steps are a real sequence, so they are an ordered list in
 *            reading order; the roman numerals are decoration and hidden from
 *            assistive tech, which numbers the list itself.
 */
import type { ReactNode } from "react";
import { Eyebrow } from "./parts";

const STEPS: ReadonlyArray<{
  numeral: string;
  title: string;
  text: string;
  tag: string;
  tone?: string;
  sample: ReactNode;
}> = [
  {
    numeral: "i.",
    title: "Listens",
    text: "Start Nimbus in a call and it transcribes each person on their own track, so every line has a name on it.",
    tag: "MARCO",
    tone: "p-marco",
    sample: "I can have it behind a flag by Thursday.",
  },
  {
    numeral: "ii.",
    title: "Captions",
    text: "Everyone reads along live, and each viewer picks the language their captions arrive in.",
    tag: "ES",
    sample: "¿Mantenemos también el acceso con Google?",
  },
  {
    numeral: "iii.",
    title: "Answers",
    text: "Say “Nimbus, …” or hold Ask. It answers out loud from this and earlier meetings, and stops when someone talks over it.",
    tag: "NIMBUS",
    sample: "“Last Tuesday you kept Google sign-in.”",
  },
  {
    numeral: "iv.",
    title: "Writes it up",
    text: "When the call ends you get notes, decisions and owned action items. Late joiners can ask it to catch them up.",
    tag: "ACTION",
    sample: "Marco: magic link behind a flag, Thu",
  },
];

/** Renders the meetings section. */
export default function MeetingSteps() {
  return (
    <section className="section" id="meetings">
      <div className="wrap">
        <div className="section-head">
          <Eyebrow>Nimbus in your meetings</Eyebrow>
          <h2>
            It joins the call, <em>and does the follow-up.</em>
          </h2>
        </div>
        <div className="proc-line" aria-hidden="true" />
        <ol className="procedure">
          {STEPS.map((step) => (
            <li className="step" key={step.title}>
              <span className="num" aria-hidden="true">
                {step.numeral}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <div className="ex">
                <small className={step.tone}>{step.tag}</small>
                {step.sample}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
