export interface FaqEntry {
  q: string;
  a: string;
}

/** `<div class="faqs">` of native `<details>`; the first is open by default. */
export function FaqList({ items, firstOpen = true }: { items: FaqEntry[]; firstOpen?: boolean }) {
  return (
    <div className="faqs">
      {items.map((f, i) => (
        <details key={f.q} open={firstOpen && i === 0}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** The "Questions" section (`.sd-faq`) shared by service and location pages. */
export function FaqSection({ items }: { items: FaqEntry[] }) {
  return (
    <section className="sd-faq" aria-labelledby="faq-h">
      <div className="wrap two">
        <div>
          <h2 id="faq-h" className="display">
            Questions
          </h2>
          <p className="lead">Can&apos;t see yours? Ring 01323 589 700.</p>
        </div>
        <FaqList items={items} />
      </div>
    </section>
  );
}
