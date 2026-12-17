"use client";

import { useEffect, useRef, useState } from "react";
import IntentLink from "@/components/IntentLink";
import Button from "@/components/ui/Button";
import { PLACEMENTS } from "@/lib/project-planner/content";
import { startHref } from "@/lib/project-planner/start-links";
import NextPageLink from "@/components/layout/NextPageLink";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { STUDIO_EMAIL } from "@/lib/constants/contact";
import { BUDGET_OPTIONS } from "@/lib/lead";
import { resolveCampaign, sessionStore } from "@/lib/campaign";
import { readLeadSource } from "@/lib/lead-source";
import { contactEvent, trackOnce } from "@/lib/analytics";
import { createSubmissionKeeper } from "@/lib/submission-id";
import { NOMINATION_SERVICES, isNomination } from "@/lib/initiatives/nominations";
import { FORM_COPY, PARTNER_SERVICES, contactThanks, isIntroduction, isPartnership, messageOptional, messagePlaceholder } from "@/lib/partners/forms";
import { useHeldHeight } from "@/lib/use-held-height";
import { SwapLabel } from "@/components/forms/FormAnswer";
import HearAboutFields from "./HearAboutFields";
import { IntroductionFields, PartnershipFields } from "./ReferralFields";
import "./contact.css";

export default function ContactClient({ initialService = "" }: { initialService?: string }) {
  // The service that was sent, which picks the thank you; null until then.
  const [submitted, setSubmitted] = useState<string | null>(null);
  // A suggestion, nomination, introduction or partnership needs no budget, and asks its own questions instead.
  const [service, setService] = useState(initialService);
  const nominating = isNomination(service);
  const introducing = isIntroduction(service);
  const partnering = isPartnership(service);
  const [permissionError, setPermissionError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  // A ref, not state: a second submit can arrive before the disabled button renders.
  const inFlight = useRef(false);
  // The submission id: the same for retries of the same content, so n8n can drop a duplicate.
  const [submission] = useState(() => createSubmissionKeeper());
  // The form's box keeps the height it had when sent, so the thank you that replaces the form never
  // moves the page below it; the thank you then takes focus.
  const [boxRef, boxStyle, holdBox] = useHeldHeight<HTMLDivElement>();
  const answerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (submitted !== null) answerRef.current?.focus();
  }, [submitted]);
  // After a send that could not be confirmed, the disabled button has dropped focus: give it back, so
  // the keyboard carries on from the button and not from the top of the page.
  useEffect(() => {
    if (error && !submitting && document.activeElement === document.body) {
      formRef.current?.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus({ preventScroll: true });
    }
  }, [error, submitting]);

  // Browsers match :focus-visible on text fields and selects even after a mouse click. The focus
  // ring is for keyboard users, so a pointer press holds it back until the next Tab.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const onPointer = () => form.setAttribute("data-pointer-focus", "");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") form.removeAttribute("data-pointer-focus");
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [submitted]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const permission = formData.get("permission") === "on";
    if (introducing && !permission) {
      setPermissionError(true);
      document.getElementById("contact-permission")?.focus();
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    holdBox();
    setSubmitting(true);
    setError(false);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      service: formData.get("service"),
      budget: formData.get("budget"),
      message: formData.get("message"),
      who: formData.get("who"),
      contact: formData.get("contact"),
      permission,
      businessName: formData.get("businessName"),
      partnerType: formData.get("partnerType"),
      website: formData.get("website"),
      hearAbout: formData.get("hearAbout"),
      recommendedBy: formData.get("recommendedBy"),
      // Campaign tags and a partner's ?ref= code: this page's, otherwise the visit's first touch.
      attribution: resolveCampaign(window.location.search, sessionStore()),
      // Where this session began: landing page, referring domain, campaign tags (session only).
      leadSource: readLeadSource(sessionStore()),
      honeypot: formData.get("honeypot"),
    };
    // One id per submission, kept for a retry of the same content: n8n receives it as submissionId,
    // and its analytics event is sent once, whatever happens after.
    const id = submission.idFor(data);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, submissionId: id }),
      });
      if (!res.ok) throw new Error("Failed");
      submission.done();
      setSubmitted(String(data.service || ""));
      // Only once the submission is accepted, and never for the bot trap. A lead only for a
      // prospective client; nominations, suggestions and partner applications have their own events.
      // No contact details or message.
      if (!data.honeypot) {
        const { name, params } = contactEvent(String(data.service || ""), data.attribution.referralCode);
        trackOnce(name, id, params);
      }
    } catch {
      setError(true);
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* ── HERO (~50vh) ── */}
      <section
        className="flex flex-col justify-end px-[var(--page-px)]"
        style={{ minHeight: "50vh", paddingTop: "var(--hero-pt)", paddingBottom: 80 }}
      >
        <p
          data-hero-label
          className="font-[var(--sans)] text-[11px] uppercase tracking-[0.15em] text-[color:var(--text-label)]"
        >
          (Contact)
        </p>

        <h1
          data-hero-heading
          className="font-[var(--sans)] font-medium tracking-[-0.02em] text-[color:var(--text-primary)] mt-4 overflow-hidden max-w-[800px]"
          style={{ fontSize: "clamp(32px, 4vw, 56px)", lineHeight: 1.15 }}
        >
          Start a conversation.
        </h1>

        <p
          data-hero-sub
          className="font-[var(--sans)] font-normal text-[16px] leading-[1.75] text-[color:var(--text-primary)] max-w-[600px] mt-6"
          style={{ opacity: 0.7 }}
        >
          Whether you are building a new brand or refining an existing one, the first step is the same. Tell us about your project.
        </p>

        {/* data-hero-sub: it moves with the intro above it (move only), so the two never touch mid entrance. */}
        <p data-hero-sub className="font-[var(--sans)] font-normal text-[14px] leading-[1.65] text-[color:var(--text-secondary)] mt-4">
          {PLACEMENTS.contactLead}{" "}
          <IntentLink href={startHref("contact")} className="underline underline-offset-4">{PLACEMENTS.contactLink}</IntentLink>
        </p>
      </section>

      {/* ── TWO-COLUMN LAYOUT ── */}
      <section className="contact-columns px-[var(--page-px)] pb-20">
        {/* LEFT: Form */}
        <div className="contact-col-left" ref={boxRef} style={boxStyle}>
          {submitted !== null ? (
            <p
              ref={answerRef}
              tabIndex={-1}
              className="form-answer font-[var(--sans)] font-normal text-[16px] leading-[1.75] text-[color:var(--text-primary)]"
              style={{ opacity: 0.7 }}
            >
              {contactThanks(submitted)}
            </p>
          ) : (
            <>
              {/* post to /api/lead: a submit before JavaScript loads can never fall back to GET and put details in the URL */}
              <form ref={formRef} method="post" action="/api/lead" onSubmit={handleSubmit} className="flex flex-col gap-8" data-clarity-mask="True">
                <div>
                  <label htmlFor="contact-name" className="contact-label">{introducing ? FORM_COPY.yourName : "Name"}</label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    className="contact-input"
                  />
                  <span className="focus-line" />
                </div>
                <div>
                  <label htmlFor="contact-email" className="contact-label">{introducing ? FORM_COPY.yourEmail : "Email"}</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    className="contact-input"
                  />
                  <span className="focus-line" />
                </div>
                <div>
                  <label htmlFor="contact-service" className="contact-label">Service interest</label>
                  <select
                    id="contact-service"
                    name="service"
                    className="contact-input"
                    value={service}
                    onChange={(e) => {
                      setService(e.target.value);
                      setPermissionError(false);
                    }}
                  >
                    <option value="" disabled>Select a service</option>
                    <option value="Brand Identity">Brand Identity and Visual Design</option>
                    <option value="Visual Media">Visual Media and Content Production</option>
                    <option value="Digital Design">Digital Design and Experience</option>
                    <option value="Creative Strategy">Creative Strategy and Systems</option>
                    <option value="Multiple Services">Multiple Services</option>
                    <option value="Not sure">Not sure yet</option>
                    <option value={NOMINATION_SERVICES.parallel}>{NOMINATION_SERVICES.parallel}</option>
                    <option value={NOMINATION_SERVICES.commons}>{NOMINATION_SERVICES.commons}</option>
                    <option value={PARTNER_SERVICES.introduction}>{PARTNER_SERVICES.introduction}</option>
                    <option value={PARTNER_SERVICES.partnership}>{PARTNER_SERVICES.partnership}</option>
                  </select>
                  <span className="focus-line" />
                </div>
                {introducing && <IntroductionFields permissionError={permissionError} onPermission={() => setPermissionError(false)} />}
                {partnering && <PartnershipFields />}
                {!nominating && !introducing && !partnering && (
                  <div>
                    <label htmlFor="contact-budget" className="contact-label">Budget range (CAD), optional</label>
                    <select
                      id="contact-budget"
                      name="budget"
                      className="contact-input"
                      defaultValue=""
                    >
                      <option value="" disabled>Select a range</option>
                      {BUDGET_OPTIONS.map((range) => (
                        <option key={range} value={range}>{range}</option>
                      ))}
                    </select>
                    <span className="focus-line" />
                  </div>
                )}
                <div>
                  <label htmlFor="contact-message" className="contact-label">
                    Message{messageOptional(service) && <> {FORM_COPY.optional}</>}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required={!messageOptional(service)}
                    rows={5}
                    className="contact-textarea"
                    placeholder={messagePlaceholder(service)}
                  />
                  <span className="focus-line" />
                </div>
                <HearAboutFields idPrefix="contact" />
                <div style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, overflow: "hidden" }} aria-hidden="true">
                  <label htmlFor="contact-honeypot">Do not fill this field</label>
                  <input id="contact-honeypot" type="text" name="honeypot" tabIndex={-1} autoComplete="off" />
                </div>
                <div>
                  <Button type="submit" variant="primary" disabled={submitting}>
                    <SwapLabel busy={submitting} idle="Send message" busyLabel="Sending..." />
                  </Button>
                  {/* Under the button, only when it happens: rare, so no space is kept for it at rest
                      (owner decision, Dec 2026), and it pushes what is below it down. */}
                  {error && (
                    <p role="alert" className="form-error">
                      We could not confirm your message arrived. Please try again; it will not reach us twice. Or
                      email us directly at{" "}
                      <a href={`mailto:${STUDIO_EMAIL}`} className="underline">
                        {STUDIO_EMAIL}
                      </a>
                      .
                    </p>
                  )}
                </div>
              </form>
            </>
          )}
        </div>

        {/* RIGHT: Book a call */}
        <div className="contact-col-right">
          <h2
            className="font-[var(--sans)] font-medium tracking-[-0.02em] text-[color:var(--text-primary)]"
            style={{ fontSize: "clamp(24px, 2.5vw, 28px)", lineHeight: 1.2 }}
          >
            Prefer to talk?
          </h2>

          <p
            className="font-[var(--sans)] font-normal text-[15px] leading-[1.65] text-[color:var(--text-secondary)] mt-4"
          >
            Book a discovery call. We will discuss your brand, your goals, and whether we are the right fit.
          </p>

          <Button href={DISCOVERY_CALL_URL} className="mt-6" data-cursor="link" target="_blank" rel="noopener noreferrer">
            Book a discovery call
          </Button>

          <div className="mt-8">
            <p
              className="font-[var(--sans)] font-normal text-[14px] text-[color:var(--text-secondary)]"
            >
              Or email us directly
            </p>
            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="contact-email-link font-[var(--sans)] font-normal text-[14px] text-[color:var(--text-secondary)] hover:underline"
              data-cursor="link"
            >
              {STUDIO_EMAIL}
            </a>
          </div>
        </div>
      </section>

      <NextPageLink current="/contact" />
    </>
  );
}
