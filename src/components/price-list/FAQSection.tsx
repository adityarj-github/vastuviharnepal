import styles from "./PriceListHome.module.css";

interface FAQSectionProps {
  id: string;
  description: string;
  revealText?: boolean;
  items: { question: string; answer: string }[];
}

export function FAQSection({ id, description, items, revealText }: FAQSectionProps) {
  const headingId = `${id}-heading`;

  return (
    <div className={styles.faqSectionWrap}>
      <section className={styles.faqSection} aria-labelledby={headingId}>
        <div className={styles.sectionHeader}>
          <div className={styles.headerRow}>
            <h2 id={headingId} className={styles.heading} data-site-reveal={revealText ? "text" : undefined}>Frequently Asked Questions</h2>
            <p className={styles.description} data-site-reveal={revealText ? "text" : undefined}>{description}</p>
          </div>
        </div>

        <div className={styles.faqsList}>
          {items.map(({ question, answer }) => (
            <details key={question} className={styles.faqItem} name={id} data-motion-accordion>
              <summary className={styles.faqSummary}>
                <span className={styles.faqQuestion}>{question}</span>
                <span className={styles.faqToggleIcon} aria-hidden="true" />
              </summary>
              <div className={styles.faqAnswer}>
                <p>{answer}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
