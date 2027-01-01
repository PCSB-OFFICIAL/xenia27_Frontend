"use client";

import { useState } from "react";
import { markRatio, markUrl } from "./xeniaMark";
import styles from "./Loader.module.css";

// Loops until `ready`, finishes the current sweep, then slowly fades away.
// `onLeave` fires as the fade starts.
export default function Loader({ ready, onLeave }) {
  const [phase, setPhase] = useState("loading"); // loading -> leaving -> done

  if (phase === "done") return null;

  const handleSweepEnd = () => {
    if (!ready || phase !== "loading") return;
    setPhase("leaving");
    onLeave?.();
  };

  return (
    <div
      className={styles.loader}
      data-phase={phase}
      role="status"
      onTransitionEnd={(e) => {
        if (phase === "leaving" && e.target === e.currentTarget) setPhase("done");
      }}
    >
      <span className="sr-only">Loading XENIA&apos;27</span>
      <div
        className={styles.mark}
        style={{ "--mark": markUrl, aspectRatio: markRatio }}
        aria-hidden="true"
      >
        <div className={styles.glow} />
        <div className={styles.outline}>
          <div className={styles.sweep} onAnimationIteration={handleSweepEnd} />
        </div>
      </div>
      <noscript>
        <style>{`.${styles.loader}{display:none}html{overflow:visible!important}`}</style>
      </noscript>
    </div>
  );
}
