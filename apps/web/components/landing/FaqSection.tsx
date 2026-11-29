/**
 * @module web/components/landing/FaqSection
 * @description The FAQ: a heading column with a link to the contact page and a
 * list of questions, each a native disclosure (`details`/`summary`) with the
 * first open by default.
 *
 * @important Native disclosures give keyboard operation, `aria-expanded`
 *            semantics and find-in-page for free, and need no client state, so
 *            this stays a server component. The "Q." marker is decoration and
 *            hidden from assistive tech.
 */
import Link from "next/link";
import { Eyebrow } from "./parts";

const FAQS = [
  {
    q: "Is Nimbus free to use?",
    a: "Yes, you can start for free. Docs, whiteboards, chat and calls work out of the box, and every new account gets ten free minutes of the meeting assistant. After that, a workspace admin adds a model key and you pay your provider directly.",
  },
  {
    q: "Do I need an AI key to use calls?",
    a: "No. Calls work without any key. The meeting assistant is optional, so a workspace without a voice key still gets plain calls and every other feature.",
  },
  {
    q: "Which AI providers can I use?",
    a: "OpenAI, Groq, DeepSeek and OpenRouter. Admins add keys per workspace and choose which model each feature uses.",
  },
  {
    q: "Does Nimbus record our meetings?",
    a: "No audio or video is recorded. Nimbus turns what is said into text, which becomes your captions, notes and the record it answers questions from.",
  },
  {
    q: "Which languages do captions support?",
    a: "Each viewer chooses the language their captions are translated into, so a team can speak in one language and read in several.",
  },
  {
    q: "Can Nimbus edit my existing whiteboards?",
    a: "Not yet. It creates new diagrams, from a chat prompt, a photo of a sketch, or a meeting.",
  },
  {
    q: "Is Nimbus open source?",
    a: "Yes. Nimbus is MIT licensed, and the code is on GitHub.",
  },
];

/** Renders the FAQ section. */
export default function FaqSection() {
  return (
    <section className="section" id="faq">
      <div className="wrap faq">
        <div className="section-head" style={{ margin: 0, alignContent: "start" }}>
          <Eyebrow>FAQ</Eyebrow>
          <h2>
            Questions, <em>answered.</em>
          </h2>
          <p className="lede">
            Something else on your mind?{" "}
            <Link href="/contact" style={{ textDecoration: "underline" }}>
              Get in touch
            </Link>
            .
          </p>
        </div>
        <div>
          {FAQS.map((faq, i) => (
            <details key={faq.q} open={i === 0}>
              <summary>
                <span className="q" aria-hidden="true">
                  Q.
                </span>
                {faq.q}
              </summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
