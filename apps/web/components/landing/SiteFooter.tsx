/**
 * @module web/components/landing/SiteFooter
 * @description The public site footer: logo and tagline, product, resources
 * and contact link columns, the licence line and a large faint stamp that
 * turns as the footer scrolls into view. Anchors into the landing page use
 * `/#…` so they work from other pages too.
 */
import Logo from "@nimbus/ui/Logo";
import Link from "next/link";
import { Seal } from "./parts";

/** Renders the footer. */
export default function SiteFooter() {
  return (
    <footer>
      <Seal className="seal-foot" />
      <div className="wrap">
        <div className="foot">
          <div>
            <Link href="/" aria-label="Nimbus home">
              <Logo size={30} />
            </Link>
            <p>The workspace that listens, and remembers.</p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li>
                <Link href="/#features">Features</Link>
              </li>
              <li>
                <Link href="/#meetings">Meetings</Link>
              </li>
              <li>
                <Link href="/#demo">Demo</Link>
              </li>
              <li>
                <Link href="/#faq">FAQ</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Resources</h4>
            <ul>
              <li>
                <Link href="/docs">Docs</Link>
              </li>
              <li>
                <a href="https://github.com/tejasnasa/nimbus">Source code</a>
              </li>
              <li>
                <a href="https://github.com/tejasnasa/nimbus/issues">
                  Report a bug
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <Link href="/contact">Email</Link>
              </li>
              <li>
                <a href="https://github.com/tejasnasa">GitHub</a>
              </li>
              <li>
                <a href="https://twitter.com/tejasnasa">X</a>
              </li>
              <li>
                <a href="https://tejasnasa.me">Website</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <span>© 2026 Nimbus · MIT License</span>
          <span>Made by Tejas Nasa</span>
        </div>
      </div>
    </footer>
  );
}
