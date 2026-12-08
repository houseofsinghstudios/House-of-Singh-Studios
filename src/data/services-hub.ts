// The /services hub's words beyond the service blocks: the line under the intro and the questions
// (Search Growth Plan, PR 1, owner approved). Answers write links as [visible text](/path)
// (InlineLinks); the FAQPage structured data carries the same words as plain text. The agency phrase
// appears in a few visible places only (tests/service-subpages.test.ts counts them).

export const HUB_LINE =
  "Comparing branding agencies in Toronto? This is what working with a studio looks like: four services, one senior contact, one connected system.";

export const HUB_FAQS: { question: string; answer: string }[] = [
  {
    question: "Do you offer the same services as a branding agency?",
    answer:
      "Yes: brand strategy, brand identity, packaging, websites and photography, built to work as one system. The difference is that we are a studio, so you have one senior contact from the first call to the final file, with specialists from our network brought in when a project needs them.",
  },
  {
    question: "Which service should we start with?",
    answer:
      "Most businesses start with brand identity, because the website, packaging and photography all build on it. If you are not sure, [plan your project](/start?from=services_faq) in two minutes and we come to the call prepared.",
  },
  {
    question: "Do you work with businesses outside Toronto?",
    answer:
      "Yes. We work across the GTA, including Mississauga, Brampton, Oakville, Vaughan and Markham, and with clients across Canada and the United States.",
  },
];
