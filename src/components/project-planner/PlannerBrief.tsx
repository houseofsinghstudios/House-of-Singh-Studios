// The brief: every section in order. No hooks: the planner's flow owns the state and passes callbacks.
// Two layouts: "page" on /start, and "sheet" in the homepage (04) Start sheet (since 19 Dec 2026), where
// the sheet's answered rows above it are "What you told us" (each one edits its answer), the headline is
// an h3 under the section's h2, there is no Print (it would print the homepage), and at the foot the
// call line sits between choosing a time and sending the brief.
import IntentLink from "@/components/IntentLink";
import { ACTIONS, BRIEF, CALL, OPTIONAL } from "@/lib/project-planner/content";
import { BAND_IDS, type ActionId, type BandId, type Brief, type Optional } from "@/lib/project-planner/types";
import { IMPORTANT_DATE_LIMIT, WEBSITE_LIMIT } from "@/lib/project-planner/config";
import OptionList from "./OptionList";

export interface CaseStudyLink {
  title: string;
  slug: string;
  workDelivered: string[];
}

interface Props {
  brief: Brief;
  optional: Optional;
  related: CaseStudyLink[];
  bookingHref: string;
  onEditStep: (step: number) => void;
  onOptional: (patch: Optional) => void;
  onAction: (action: ActionId) => void;
  onEdit: () => void;
  onPrint: () => void;
  onStartAgain: () => void;
  announcement: string;
  variant?: "page" | "sheet";
}

function Section({ title, children, sheet = false }: { title: string; children: React.ReactNode; sheet?: boolean }) {
  const Title = sheet ? "h4" : "h3";
  return (
    <section className="pp-section">
      <Title className="pp-label">{title}</Title>
      {children}
    </section>
  );
}

function ActionButton({ action, primary, href, onAction }: { action: ActionId; primary: boolean; href: string; onAction: (a: ActionId) => void }) {
  const cls = `${primary ? "btn-primary" : "btn-secondary"} pp-btn`;
  if (action === "book") {
    return <a href={href} className={cls} target="_blank" rel="noopener noreferrer" onClick={() => onAction("book")}>{ACTIONS.book}</a>;
  }
  return <button type="button" className={cls} onClick={() => onAction(action)}>{ACTIONS[action]}</button>;
}

function OptionalDetails({ optional, onOptional }: Pick<Props, "optional" | "onOptional">) {
  return (
    <details className="pp-optional" data-clarity-mask="True">
      <summary className="pp-summary">{OPTIONAL.toggle}</summary>
      <fieldset className="pp-fieldset">
        <legend className="pp-legend-small">{OPTIONAL.investmentQuestion} <span className="pp-muted">{OPTIONAL.optional}</span></legend>
        <OptionList name="pp-band" type="radio" options={BAND_IDS.map((id) => ({ id, label: OPTIONAL.bands[id] }))} selected={optional.investment ? [optional.investment] : []} onToggle={(id) => onOptional({ investment: id as BandId })} />
        <p className="pp-small">{OPTIONAL.currency}</p>
      </fieldset>
      <div className="pp-field">
        <label className="contact-label" htmlFor="pp-website">{OPTIONAL.website} <span className="pp-muted">{OPTIONAL.optional}</span></label>
        <input id="pp-website" className="contact-input" autoComplete="url" maxLength={WEBSITE_LIMIT} value={optional.website ?? ""} onChange={(e) => onOptional({ website: e.target.value })} />
      </div>
      <div className="pp-field">
        <label className="contact-label" htmlFor="pp-date">{OPTIONAL.importantDate} <span className="pp-muted">{OPTIONAL.optional}</span></label>
        <input id="pp-date" className="contact-input" maxLength={IMPORTANT_DATE_LIMIT} placeholder={OPTIONAL.importantDatePlaceholder} value={optional.importantDate ?? ""} onChange={(e) => onOptional({ importantDate: e.target.value })} />
      </div>
    </details>
  );
}

// The foot: the optional details, the call first and the brief second, then the quiet links.
function BriefFoot(p: Props & { sheet: boolean }) {
  const { brief, sheet } = p;
  const callLine = <p className="pp-small pp-call-line">{CALL.line}</p>;
  return (
    <div className="pp-no-print">
      <OptionalDetails optional={p.optional} onOptional={p.onOptional} />
      {/* The planner ends in the call: choosing a time first, sending the brief second. */}
      <div className="pp-actions">
        <ActionButton action={brief.actions.primary} primary href={p.bookingHref} onAction={p.onAction} />
        {sheet && callLine}
        {brief.actions.secondary && <ActionButton action={brief.actions.secondary} primary={false} href={p.bookingHref} onAction={p.onAction} />}
      </div>
      {!sheet && callLine}
      <nav className="pp-quiet-links" aria-label={BRIEF.nextTitle}>
        <button type="button" className="pp-quiet" onClick={p.onEdit}>{ACTIONS.edit}</button>
        {!sheet && <button type="button" className="pp-quiet" onClick={p.onPrint}>{ACTIONS.print}</button>}
        <button type="button" className="pp-quiet" onClick={p.onStartAgain}>{ACTIONS.startAgain}</button>
      </nav>
    </div>
  );
}

export default function PlannerBrief(p: Props) {
  const { brief } = p;
  const sheet = p.variant === "sheet";
  const Headline = sheet ? "h3" : "h2";
  const related = brief.relatedWork ? p.related.filter((c) => c.workDelivered.includes(brief.relatedWork!.deliveredType)).slice(0, 2) : [];
  return (
    <article className="pp-brief">
      <p className="pp-label">{brief.intro}</p>
      <Headline className="pp-headline" tabIndex={-1}>{brief.headline}</Headline>
      <p className="pp-announce" role="status" aria-live="polite">{p.announcement}</p>
      {/* The call, seen without scrolling: the same link, with the brief's notes, as at the foot. */}
      <div className="pp-actions pp-actions-top pp-no-print">
        <ActionButton action="book" primary href={p.bookingHref} onAction={p.onAction} />
      </div>

      {/* In the sheet, its answered rows above are this list, each one a button that edits it. */}
      {!sheet && (
        <Section title={BRIEF.toldTitle}>
          <ul className="pp-chips">
            {brief.told.map((t) => (
              <li key={t.question} className="pp-chip">
                <span className="pp-chip-q">{t.question}</span>
                <span className="pp-chip-a">{t.answer}</span>
                <button type="button" className="pp-quiet pp-no-print" onClick={() => p.onEditStep(t.step)} aria-label={`${BRIEF.editAnswer} ${t.question}`}>{BRIEF.editAnswer}</button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section sheet={sheet} title={brief.firstPhase.title}>
        <ul className="pp-list">{brief.firstPhase.items.map((i) => <li key={i}>{i}</li>)}</ul>
      </Section>

      {brief.alsoRequested.length > 0 && (
        <Section sheet={sheet} title={BRIEF.alsoTitle}>
          <ul className="pp-list">{brief.alsoRequested.map((x) => <li key={x.service}><strong>{x.label}</strong>. {x.note}</li>)}</ul>
          {brief.dependencyNote && <p className="pp-text">{brief.dependencyNote}</p>}
        </Section>
      )}

      <Section sheet={sheet} title={BRIEF.successTitle}><p className="pp-text">{brief.success}</p></Section>

      <Section sheet={sheet} title={BRIEF.toConfirmTitle}>
        <ul className="pp-list">{brief.toConfirm.map((i) => <li key={i}>{i}</li>)}</ul>
      </Section>

      {brief.timelines && (
        <Section sheet={sheet} title={brief.timelines.title}>
          <p className="pp-text">
            {brief.timelines.text} <span className="pp-muted">{brief.timelines.label}</span>
          </p>
        </Section>
      )}

      {related.length > 0 && (
        <Section sheet={sheet} title={brief.relatedWork!.title}>
          <ul className="pp-list">{related.map((c) => <li key={c.slug}><IntentLink href={`/work/${c.slug}`} className="pp-link">{c.title}</IntentLink></li>)}</ul>
        </Section>
      )}

      <Section sheet={sheet} title={brief.nextSteps.title}><p className="pp-text">{brief.nextSteps.text}</p></Section>

      <BriefFoot {...p} sheet={sheet} />
    </article>
  );
}
