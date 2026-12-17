// Under question 1 only, after the way to the call: what the intro screen said before every entry
// began to open on question 1 (Dec 2026), word for word. Rendered inside the ProjectPlanner client flow;
// no hooks.
import IntentLink from "@/components/IntentLink";
import { INTRO } from "@/lib/project-planner/content";

export default function PlannerFirstNotes() {
  return (
    <div className="pp-first-notes">
      <p className="pp-text">{INTRO.trust}</p>
      <p className="pp-small">
        {INTRO.privacy} <IntentLink href="/privacy" className="pp-link">{INTRO.privacyLink}</IntentLink>.
      </p>
      <p className="pp-small">{INTRO.writeLead} <IntentLink href="/contact" className="pp-link">{INTRO.writeLink}</IntentLink></p>
      <p className="pp-small">{INTRO.pulseLead} <IntentLink href="/brand-pulse" className="pp-link">{INTRO.pulseLink}</IntentLink></p>
    </div>
  );
}
