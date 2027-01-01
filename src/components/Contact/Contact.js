import ContactCard from "./ContactCard";
import { CopyToastHost } from "./PhoneAction";
import { PAGE_CONFIG } from "./events";
import styles from "./Contact.module.css";

export default function Contact({ events = [] }) {
  const hasEvents = Array.isArray(events) && events.length > 0;

  return (
    <div className={styles.page}>
      {/* Animated overhead helicopter map background */}
      <div className={styles.bgMap} aria-hidden="true">
        <div className={styles.bgMapPlane} />
        <div className={styles.bgMapOverlay} />
      </div>

      <main className={styles.contactSection} id="contactSection">
        <div className={styles.contactContainer}>
          <div className={styles.headingWrap}>
            <h1 className={styles.contactTitle}>{PAGE_CONFIG.pageTitle}</h1>
            <p className={styles.mobileHint}>{PAGE_CONFIG.mobileHint}</p>
          </div>

          {hasEvents ? (
            <section className={styles.contactGrid} aria-label="Event Contacts">
              {events.map((event, index) => (
                <ContactCard key={event.id} event={event} index={index} />
              ))}
            </section>
          ) : (
            <section className={styles.emptyState} role="status" aria-live="polite">
              <h2 className={styles.emptyTitle}>{PAGE_CONFIG.emptyTitle}</h2>
              <p className={styles.emptyMessage}>{PAGE_CONFIG.emptyMessage}</p>
            </section>
          )}
        </div>
      </main>

      <CopyToastHost />
    </div>
  );
}
