"use client";
// "Send your brief to the studio." Client component: inline validation and form state.
// Contact details leave the browser only from here, and only when the visitor presses send.
// Sending never moves the page (Dec 2026, as on /contact and /careers): the form's box keeps the
// height it had when sent, the success line appears at its top and takes focus, "Sending..." keeps the
// button's size, and the could not confirm line shows under the button only when it happens. Shared by
// /start and the homepage (04) Start sheet.

import { useEffect, useRef, useState } from "react";
import IntentLink from "@/components/IntentLink";
import { SwapLabel } from "@/components/forms/FormAnswer";
import { useHeldHeight } from "@/lib/use-held-height";
import { SEND } from "@/lib/project-planner/content";
import { NOTE_LIMIT } from "@/lib/project-planner/config";
import HearAboutFields from "@/components/contact/HearAboutFields";
import { EMAIL_PATTERN, type Contact, type Heard } from "./events";

type Status = "idle" | "sending" | "error";
type Send = (contact: Contact, honeypot: string, heard: Heard) => Promise<boolean>;

const FIELDS = [
  { key: "name", label: SEND.name, required: true, autoComplete: "name", type: "text" },
  { key: "email", label: SEND.email, required: true, autoComplete: "email", type: "email" },
  { key: "company", label: SEND.company, required: false, autoComplete: "organization", type: "text" },
  { key: "location", label: SEND.location, required: false, autoComplete: "off", type: "text" },
] as const;

// The box: the form, or once it is sent, the success line at the top of the same height.
export default function PlannerSendForm({ onSend }: { onSend: Send }) {
  const [boxRef, boxStyle, holdBox] = useHeldHeight<HTMLDivElement>();
  const [sent, setSent] = useState(false);
  const answerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (sent) answerRef.current?.focus();
  }, [sent]);

  return (
    <div ref={boxRef} style={boxStyle}>
      {sent ? (
        <div className="pp-send">
          <p ref={answerRef} tabIndex={-1} className="pp-note pp-send-answer form-answer">{SEND.success}</p>
        </div>
      ) : (
        <SendForm onSend={onSend} onHold={holdBox} onSent={() => setSent(true)} />
      )}
    </div>
  );
}

function SendForm({ onSend, onHold, onSent }: { onSend: Send; onHold: () => void; onSent: () => void }) {
  const [values, setValues] = useState({ name: "", email: "", company: "", location: "", note: "" });
  const [insights, setInsights] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [heard, setHeard] = useState<Heard>({ hearAbout: "", recommendedBy: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "email", string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const sending = status === "sending";
  const buttonRef = useRef<HTMLButtonElement>(null);

  // After a send that could not be confirmed, the disabled button has dropped focus: give it back, so
  // the keyboard carries on from the button and not from the top of the page.
  useEffect(() => {
    if (status === "error" && document.activeElement === document.body) buttonRef.current?.focus({ preventScroll: true });
  }, [status]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const name = values.name.trim();
    const email = values.email.trim();
    const next: typeof errors = {};
    if (!name) next.name = SEND.nameRequired;
    if (!email) next.email = SEND.emailRequired;
    else if (!EMAIL_PATTERN.test(email)) next.email = SEND.emailInvalid;
    setErrors(next);
    if (next.name || next.email) return;
    onHold();
    setStatus("sending");
    const ok = await onSend({ name, email, company: values.company.trim(), location: values.location.trim(), note: values.note.trim(), marketingConsent: insights }, honeypot, heard);
    if (ok) onSent();
    else setStatus("error");
  }

  return (
    <form className="pp-send" onSubmit={submit} noValidate data-clarity-mask="True">
      <h3 className="pp-send-heading" tabIndex={-1} id="pp-send-heading">{SEND.heading}</h3>
      <p className="pp-text">{SEND.text}</p>
      {FIELDS.map((f) => {
        const error = f.key === "name" || f.key === "email" ? errors[f.key] : undefined;
        return (
          <div key={f.key} className="pp-field">
            <label className="contact-label" htmlFor={`pp-send-${f.key}`}>{f.label} {!f.required && <span className="pp-muted">{SEND.optional}</span>}</label>
            <input
              id={`pp-send-${f.key}`}
              type={f.type}
              className="contact-input"
              autoComplete={f.autoComplete}
              maxLength={f.key === "email" ? 254 : 120}
              value={values[f.key]}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              aria-required={f.required || undefined}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `pp-send-${f.key}-error` : undefined}
              disabled={sending}
            />
            {error && <p id={`pp-send-${f.key}-error`} className="form-error" role="alert">{error}</p>}
          </div>
        );
      })}
      <div className="pp-field">
        <label className="contact-label" htmlFor="pp-send-note">{SEND.note} <span className="pp-muted">{SEND.optional}</span></label>
        <textarea id="pp-send-note" className="contact-input pp-textarea" rows={4} maxLength={NOTE_LIMIT} value={values.note} onChange={(e) => setValues((v) => ({ ...v, note: e.target.value }))} aria-describedby="pp-send-note-count" disabled={sending} />
        <p id="pp-send-note-count" className="pp-small">{SEND.noteLimit(NOTE_LIMIT - values.note.length)}</p>
      </div>
      <HearAboutFields idPrefix="pp-send" fieldClass="pp-field pp-hear" disabled={sending} onChange={setHeard} />
      <div className="pp-honeypot" aria-hidden="true">
        <label htmlFor="pp-send-url">Leave empty</label>
        <input id="pp-send-url" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>
      <label className="pp-tick">
        <input type="checkbox" checked={insights} onChange={(e) => setInsights(e.target.checked)} disabled={sending} />
        <span>{SEND.insights}</span>
      </label>
      <p className="pp-small">{SEND.smallPrint} <IntentLink href="/privacy" className="pp-link">{SEND.privacyLink}</IntentLink>.</p>
      <button ref={buttonRef} type="submit" className="btn-primary pp-btn" disabled={sending} aria-busy={sending}>
        <SwapLabel busy={sending} idle={SEND.button} busyLabel={SEND.sending} />
      </button>
      {/* Under the button only when it happens: no space is kept for it at rest. */}
      {status === "error" && <p className="form-error" role="alert">{SEND.failure}</p>}
    </form>
  );
}
