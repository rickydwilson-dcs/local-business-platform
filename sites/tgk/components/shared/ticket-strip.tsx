export interface TicketStripProps {
  items: string[];
  label?: string;
}

/** Dashed "job ticket" strip of short facts (`.ticket`). */
export function TicketStrip({ items, label = 'At a glance' }: TicketStripProps) {
  return (
    <section className="ticket" aria-label={label}>
      <div className="wrap">
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
