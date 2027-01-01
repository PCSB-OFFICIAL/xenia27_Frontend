"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Loader from "@/components/Loader/Loader";
import IntroVideo from "./IntroVideo";

// Set to true once compressed video files are placed in public/videos/.
const VIDEO_ENABLED = false;

// Give up on whatever has not loaded by now and go straight to the page.
const MAX_WAIT_MS = 8000;

const subscribe = () => () => {};
const motionAllowed = () => {
  if (!VIDEO_ENABLED) return false;
  try {
    const pref = window.localStorage.getItem("xenia-motion");
    if (pref === "off") return false;
    if (pref === "on") return true;
  } catch {
    // Ignore storage access errors in private browsing.
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};
const onServer = () => false;

// Loader until the video can play through -> slow fade into the video -> page.
export default function Intro() {
  const wantsVideo = useSyncExternalStore(subscribe, motionAllowed, onServer);
  const [video, setVideo] = useState("buffering"); // buffering -> ready -> gone
  const [pageLoaded, setPageLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timeout = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);

    new Promise((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", resolve, { once: true, signal });
    }).then(() => !signal.aborted && setPageLoaded(true));

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, []);

  const handleVideoReady = useCallback(() => setVideo("ready"), []);
  const handleVideoDone = useCallback(() => setVideo("gone"), []);

  const handleLoaderLeave = () => {
    setRevealed(true);
    setVideo((v) => (v === "buffering" ? "gone" : v)); // too slow: skip it
  };

  return (
    <>
      {wantsVideo && video !== "gone" && (
        <IntroVideo playing={revealed} onReady={handleVideoReady} onDone={handleVideoDone} />
      )}
      <Loader
        ready={timedOut || (pageLoaded && (!wantsVideo || video !== "buffering"))}
        onLeave={handleLoaderLeave}
      />
    </>
  );
}
