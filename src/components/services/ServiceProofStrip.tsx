// The proof strip under a service page's hero: four short statements between 1px rules, in the
// /partners "at a glance" row (the shared proof bar, .ai-proof-grid), without figures or count up.
// Copy: src/data/service-pages.ts.
export default function ServiceProofStrip({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="svcd-proof-section css-reveal" aria-label="The studio in brief">
      <ul className="ai-proof-grid svcd-proof">
        {items.map((item) => (
          <li key={item} className="ai-proof-col">
            <p className="ai-proof-text">{item}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
