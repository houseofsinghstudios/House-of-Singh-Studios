// The dark call to action that closes a pillar or sub page: the page's heading, Book a discovery
// call, and Plan your project into the planner with the page's services and placement.
import Button from "@/components/ui/Button";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";

export default function ServiceCta({ heading, planHref }: { heading: string; planHref: string }) {
  return (
    <section
      className="css-reveal"
      style={{
        background: "var(--text-primary)",
        color: "var(--bg)",
        padding: "clamp(80px, 10vw, 120px) var(--page-px)",
      }}
    >
      <div className="cta-centered">
        <p className="cta-label">(Next step)</p>
        <h2 className="cta-heading" style={{ fontSize: "clamp(28px, 3.5vw, 40px)", whiteSpace: "normal" }}>{heading}</h2>
        <p className="cta-sub">
          Book a discovery call. We will scope your project and recommend
          the right approach.
        </p>
        <div className="cta-buttons">
          <Button href={DISCOVERY_CALL_URL} variant="primary-inverted" data-cursor="link" target="_blank" rel="noopener noreferrer">
            Book a discovery call
          </Button>
          <Button href={planHref} variant="secondary-inverted" data-cursor="link">
            Plan your project
          </Button>
        </div>
      </div>
    </section>
  );
}
