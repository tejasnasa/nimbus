/**
 * @module web/app/page
 * @description Public marketing landing page (static, no data fetching): the
 * shared site navbar, hero with a sheet of sample meeting notes, the day's
 * ledger, the pinned paper storm, feature cards, the meetings procedure,
 * sketch-to-diagram, demo, bring-your-own-keys statement, team essentials,
 * FAQ, closing call to action and footer. Entry point for logged-out visitors
 * (`/`).
 *
 * @important Every product illustration on this page is decorative markup with
 *            sample content (`aria-hidden`), not an image or live data. The
 *            page is a server component so the root layout's metadata applies;
 *            the scroll animation lives in the small `LandingMotion` client
 *            component and is the only script it adds.
 */
import ByokSection from "../components/landing/ByokSection";
import CtaSection from "../components/landing/CtaSection";
import DemoSection from "../components/landing/DemoSection";
import FaqSection from "../components/landing/FaqSection";
import FeatureCards from "../components/landing/FeatureCards";
import HeroNotes from "../components/landing/HeroNotes";
import LandingMotion from "../components/landing/LandingMotion";
import MeetingSteps from "../components/landing/MeetingSteps";
import PaperStorm from "../components/landing/PaperStorm";
import SiteFooter from "../components/landing/SiteFooter";
import SketchToDiagram from "../components/landing/SketchToDiagram";
import TeamsSection from "../components/landing/TeamsSection";
import TodayLedger from "../components/landing/TodayLedger";
import SiteNavbar from "../components/SiteNavbar";
import "./landing.css";

/** Renders the landing page. */
export default function LandingPage() {
  return (
    <div className="landing font-sans text-ink">
      <SiteNavbar />
      <main id="top">
        <HeroNotes />
        <TodayLedger />
        <PaperStorm />
        <FeatureCards />
        <MeetingSteps />
        <SketchToDiagram />
        <DemoSection />
        <ByokSection />
        <TeamsSection />
        <FaqSection />
        <CtaSection />
      </main>
      <SiteFooter />
      <LandingMotion />
    </div>
  );
}
