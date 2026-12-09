"use client";
// A client component (its links send industry_link_click): the parts both /work views and the homepage
// share around the project lists. The invitation row under the matches (the question, "(Your market)"
// industry links and "Plan your project"), and the Studio Associates tier's head ("From Studio
// Associates", its line and "Who they are"), followed by whichever rows or cards the view draws.

import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { ASSOCIATES_HREF, TIER } from "@/lib/associates";
import type { IndustryLink } from "@/data/industries";
import "@/components/associates/associates.css";

// "(Your market)": the industry pages for the chosen business type, under the invitation's question.
function Market({ market, from }: { market: IndustryLink[]; from: "work" | "home" }) {
  if (market.length === 0) return null;
  return (
    <div className="wi-market">
      <p className="editorial-label wi-market-label">(Your market)</p>
      <ul className="wi-market-links">
        {market.map((m) => (
          <li key={m.slug}>
            <IntentLink href={`/industries/${m.slug}`} className="wi-market-link" data-cursor="link" onClick={() => track("industry_link_click", { industry: m.slug, from })}>
              <span className="wi-market-text">How we work with {m.linkPhrase}</span>
            </IntentLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The invitation row: the business type's question (else the discipline's), its market links and
// "Plan your project" to /start.
export function Invite({ question, market, from }: { question: string; market: IndustryLink[]; from: "work" | "home" }) {
  return (
    <div className="wi-invite">
      <div className="wi-invite-main">
        <p className="wi-invite-question">{question}</p>
        <Market market={market} from={from} />
      </div>
      <IntentLink href="/start" className="wi-invite-link" data-cursor="link">
        Plan your project
      </IntentLink>
    </div>
  );
}

// "From Studio Associates": an h2 in the "Other work" style, the line, "Who they are", then the
// view's rows or cards. Never matched, never counted.
export function Tier({ children }: { children: React.ReactNode }) {
  return (
    <div className="wi-assoc">
      <h2 className="editorial-label wi-other">{TIER.heading}</h2>
      <p className="wi-assoc-line">{TIER.line}</p>
      <p className="wi-assoc-link">
        <IntentLink href={ASSOCIATES_HREF} className="as-link" data-cursor="link">
          <span className="as-link-text">{TIER.link}</span>
        </IntentLink>
      </p>
      {children}
    </div>
  );
}
