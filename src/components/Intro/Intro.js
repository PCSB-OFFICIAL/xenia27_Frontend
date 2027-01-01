"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Loader from "@/components/Loader/Loader";
import IntroVideo from "./IntroVideo";

// Switches the intro video on or off. Its files live in public/videos/.
const VIDEO_ENABLED = false;

// Give up on whatever has not loaded by now and go straight to the page.
const MAX_WAIT_MS = 8000;

// Session storage lasts until the tab closes, so the video plays once per visit.
const SEEN_KEY = "xenia-intro-seen";

const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false; // storage blocked: play it
  }
};

const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage blocked: it will play again next time.
  }
};

// The navbar's Motion toggle wins over the system setting.
const motionAllowed = () => {
  try {
    const pref = window.localStorage.getItem("xenia-motion");
    if (pref === "off") return false;
    if (pref === "on") return true;
  } catch {
    // Ignore storage access errors in private browsing.
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

// Decided once per page load, so marking it seen does not cut off the video.
let playVideo;
const shouldPlayVideo = () => (playVideo ??= VIDEO_ENABLED && !wasSeen() && motionAllowed());

const subscribe = () => () => {};
const onServer = () => false;

// Loader until the video can play through -> slow fade into the video -> page.
export default function Intro() {
  const wantsVideo = useSyncExternalStore(subscribe, shouldPlayVideo, onServer);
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
    if (video === "ready") markSeen();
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
