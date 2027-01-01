import { EmailLink, PhoneAction } from "./PhoneAction";
import styles from "./Contact.module.css";

function sanitizeTel(phone) {
  return phone.replace(/[^\d+]/g, "");
}

function buildMailtoHref(email, eventTitle) {
  const subject = encodeURIComponent(`Xenia '27: ${eventTitle}`).replace(/'/g, "%27");
  return `mailto:${email}?subject=${subject}`;
}

function BadgePersonSvg() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="14" r="6.8" fill="var(--badge-cutout)" />
      <path
        d="M7.5 40 C7.5 29.8 13.1 24 20 24 C26.9 24 32.5 29.8 32.5 40 Z"
        fill="var(--badge-cutout)"
      />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
      <circle cx="8" cy="4.8" r="2.9" />
      <path d="M2.2 14.5C2.2 11.1 4.8 9.2 8 9.2s5.8 1.9 5.8 5.3H2.2z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="currentColor" aria-hidden="true">
      <path d="M3.65 1.5c.35-.35.92-.35 1.27 0l1.9 1.9c.34.34.36.89.04 1.25L5.7 5.95a.65.65 0 0 0-.08.76 9.3 9.3 0 0 0 3.67 3.67.65.65 0 0 0 .76-.08l1.3-1.16c.36-.32.91-.3 1.25.04l1.9 1.9c.35.35.35.92 0 1.27l-1.18 1.18c-.78.78-1.95 1.07-3.03.67-2.6-.96-4.96-2.8-6.64-4.98A11.8 11.8 0 0 1 1.8 5.71c-.4-1.08-.11-2.25.67-3.03L3.65 1.5z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="1.75" y="3" width="12.5" height="10" rx="1.2" />
      <path d="M2.2 4l5.8 4.4L13.8 4" strokeLinejoin="round" />
    </svg>
  );
}

export default function ContactCard({ event, index }) {
  const mailtoHref = buildMailtoHref(event.email, event.title);
  const contacts = Array.isArray(event.contacts) ? event.contacts : [];

  return (
    <article
      id={event.id}
      className={styles.card}
      style={{ "--card-index": index }}
      aria-label={event.title}
    >
      <div className={styles.cardHeader}>
        <div className={styles.cardIcon} aria-hidden="true">
          <span className={`${styles.badgeSquare} ${styles.badgePink}`}>
            <BadgePersonSvg />
          </span>
          <span className={`${styles.badgeSquare} ${styles.badgePurple}`}>
            <BadgePersonSvg />
          </span>
        </div>
        <h2 className={styles.eventTitle} data-text={event.title}>
          {event.title}
        </h2>
      </div>

      <div className={styles.contactDetails}>
        {contacts.map((contact, contactIndex) => {
          const telHref = `tel:${sanitizeTel(contact.phone)}`;
          const labelName = contact.name || "name";
          const contactLabel = `${event.title} contact ${contactIndex + 1}`;

          return (
            <PhoneAction
              key={`${event.id}-contact-${contactIndex}`}
              phone={contact.phone}
              eventTitle={event.title}
              contactLabel={contactLabel}
            >
              <span className={styles.personMeta}>
                <span className={styles.inlineIcon} aria-hidden="true">
                  <PersonIcon />
                </span>
                <span>{labelName}</span>
              </span>
              <span className={styles.rowDash} aria-hidden="true">
                &ndash;
              </span>
              <a
                href={telHref}
                className={styles.phoneLink}
                aria-label={`Call ${contactLabel} at ${contact.phone} (hold on mobile to copy)`}
              >
                <span className={`${styles.inlineIcon} ${styles.inlineIconCall}`} aria-hidden="true">
                  <PhoneIcon />
                </span>
                <span className={styles.phoneNumber}>{contact.phone}</span>
              </a>
            </PhoneAction>
          );
        })}

        <EmailLink
          href={mailtoHref}
          email={event.email}
          subject={`Xenia '27: ${event.title}`}
          className={styles.emailLink}
          ariaLabel={`Email ${event.title} contact at ${event.email}`}
        >
          <span className={styles.inlineIcon} aria-hidden="true">
            <MailIcon />
          </span>
          <span className={styles.emailText}>{event.email}</span>
        </EmailLink>
      </div>
    </article>
  );
}
