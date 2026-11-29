/**
 * @module web/components/landing/ByokSection
 * @description The "Bring your own keys, see every call" section: the three
 * promises beside a printed usage statement with a month total, a table of
 * sample requests and an "under cap" stamp.
 *
 * @important The rows, costs and cap are illustrative sample figures, not
 *            data. The statement is real table markup so it reads properly in
 *            assistive tech; `LandingMotion` counts the total up from zero and
 *            looks for the `.total` element's first text node, so keep the
 *            amount as that node.
 */
import { Eyebrow } from "./parts";

const USAGE: ReadonlyArray<{
  feature: string;
  provider: string;
  amount: string;
  cost: string;
}> = [
  { feature: "Sketch to diagram", provider: "OpenAI", amount: "1 image", cost: "$0.0031" },
  { feature: "Caption translation", provider: "Groq", amount: "940 tokens", cost: "$0.0002" },
  { feature: "Chat draft", provider: "DeepSeek", amount: "3.1k tokens", cost: "$0.0009" },
  { feature: "Live captions", provider: "OpenRouter", amount: "58 s audio", cost: "$0.0006" },
  { feature: "Voice answer", provider: "OpenRouter", amount: "1.2k tokens", cost: "$0.0004" },
];

const PROMISES = [
  "Keys are encrypted and scoped to one workspace",
  "Tokens, audio seconds, latency and cost for every call",
  "An optional monthly spend cap, so there are no surprises",
];

/** Renders the bring-your-own-keys section. */
export default function ByokSection() {
  return (
    <section className="section" id="keys">
      <div className="wrap split" style={{ alignItems: "start" }}>
        <div>
          <div className="section-head" style={{ margin: 0 }}>
            <Eyebrow>Your models, your bill</Eyebrow>
            <h2>
              Bring your own keys, <em>see every call.</em>
            </h2>
            <p className="lede">
              Workspace admins add keys for OpenAI, Groq, DeepSeek or
              OpenRouter, and pick the model for each feature. Every request
              lands in a usage log with its cost.
            </p>
          </div>
          <ul className="checks">
            {PROMISES.map((promise) => (
              <li key={promise}>{promise}</li>
            ))}
          </ul>
        </div>

        <div className="sheet statement">
          <header>
            <div>
              <span className="label">Usage statement</span>
              <h3>This month</h3>
            </div>
            <div className="total">
              $4.33<small>of a $20.00 cap</small>
            </div>
          </header>
          <div className="tablewrap">
            <table>
              <caption className="sr-only">
                Sample usage for one month, by feature
              </caption>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">Provider</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Cost</th>
                </tr>
              </thead>
              <tbody>
                {USAGE.map((row) => (
                  <tr key={row.feature}>
                    <td>{row.feature}</td>
                    <td>{row.provider}</td>
                    <td>{row.amount}</td>
                    <td>{row.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="cap-line">
            <span>Spend cap: $20.00 a month</span>
            <span className="stamp">under cap</span>
          </div>
        </div>
      </div>
    </section>
  );
}
