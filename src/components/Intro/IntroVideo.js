"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./IntroVideo.module.css";

// Full-screen video that plays once when `playing`, then fades out to the page.
export default function IntroVideo({ src, playing, onDone }) {
  const videoRef = useRef(null);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (!playing) return;
    // If the browser refuses to autoplay, go to the page instead of sticking.
    videoRef.current.play().catch(() => setEnded(true));
  }, [playing]);

  return (
    <div
      className={styles.cover}
      data-ended={ended}
      onTransitionEnd={() => ended && onDone()}
    >
      {/* Browsers only autoplay muted video. */}
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        muted
        playsInline
        preload="auto"
        aria-label="XENIA'27 intro"
        onEnded={() => setEnded(true)}
        // Broken before it was ever shown: there is nothing to fade, just remove it.
        onError={() => (playing ? setEnded(true) : onDone())}
      />
    </div>
  );
}
