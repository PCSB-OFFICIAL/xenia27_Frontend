import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata = {
  title: "404 — Page Not Found | Xenia '27",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.content}>
        <p className={styles.kicker}>SIGNAL LOST · ERROR</p>
        <h1 className={styles.code}>404</h1>
        <h2 className={styles.title}>Wrong turn in the city.</h2>
        <p className={styles.copy}>
          This route doesn&apos;t exist on Xenia &apos;27. Head back to the main map.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primaryBtn}>
            Back to Home
          </Link>
          <Link href="/contact" className={styles.secondaryLink}>
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
}
