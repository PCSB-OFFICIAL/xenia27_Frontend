"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./IntroVideo.module.css";

// Same picture twice: browsers take the first one they can decode.
const SOURCES = [
  { src: "/videos/intro.av1.mp4", type: 'video/mp4; codecs="av01.0.08M.08"' },
  { src: "/videos/intro.mp4", type: "video/mp4" },
];

// Go to the page if playback makes no progress for this long.
const STALL_MS = 5000;

// Full-screen video. Buffers behind the loader, calls `onReady` once it can play
// through, plays once when `playing`, then fades out and calls `onDone`.
export default function IntroVideo({ playing, onReady, onDone }) {
  const videoRef = useRef(null);
  const bufferedRef = useRef(false);
  const [ended, setEnded] = useState(false);

  // Also runs before `playing`, out of sight: iOS only buffers after play().
  useEffect(() => {
    videoRef.current?.play()?.catch((error) => {
      if (error.name === "AbortError") return; // our own pause() below
      // No playable file, or autoplay refused: go to the page.
      if (playing) setEnded(true);
      else onDone();
    });
  }, [playing, onDone]);

  useEffect(() => {
    if (!playing) return;
    const video = videoRef.current;
    if (!video) return;
    let timeout;
    const restart = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        // Browsers pause muted video in background tabs; that is not a stall.
        if (document.hidden) restart();
        else setEnded(true);
      }, STALL_MS);
    };
    restart();
    video.addEventListener("timeupdate", restart);
    document.addEventListener("visibilitychange", restart);
    return () => {
      clearTimeout(timeout);
      video.removeEventListener("timeupdate", restart);
      document.removeEventListener("visibilitychange", restart);
    };
  }, [playing]);

  const handleBuffered = (event) => {
    if (playing || bufferedRef.current) return;
    bufferedRef.current = true;
    event.currentTarget.pause();
    event.currentTarget.currentTime = 0;
    onReady();
  };

  return (
    <div
      className={styles.cover}
      data-ended={ended}
      onTransitionEnd={(e) => {
        if (ended && e.target === e.currentTarget) onDone();
      }}
    >
      {/* Browsers only autoplay muted video, so the files carry no audio. */}
      <video
        ref={videoRef}
        className={styles.video}
        muted
        playsInline
        preload="auto"
        aria-label="XENIA'27 intro"
        onCanPlayThrough={handleBuffered}
        onEnded={() => setEnded(true)}
        onError={(e) => {
          // React also bubbles errors from <source>. Unless it was the last one,
          // the browser moves on to the next file by itself.
          if (e.target !== e.currentTarget && e.target.nextElementSibling) return;
          if (playing) setEnded(true);
          else onDone();
        }}
      >
        {SOURCES.map((source) => (
          <source key={source.src} {...source} />
        ))}
      </video>
      {playing && (
        <button type="button" className={styles.skip} onClick={() => setEnded(true)}>
          Skip intro
        </button>
      )}
    </div>
  );
}
