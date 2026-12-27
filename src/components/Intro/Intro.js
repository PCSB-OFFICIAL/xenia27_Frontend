"use client";

import { useEffect, useState } from "react";
import Loader from "@/components/Loader/Loader";
import IntroVideo from "./IntroVideo";

const VIDEO_SRC = "/videos/intro.mp4";

// Give up on whatever has not loaded by now and go straight to the page.
const MAX_WAIT_MS = 20000;

const waitForPage = (signal) =>
  new Promise((resolve) => {
    if (document.readyState === "complete") return resolve();
    window.addEventListener("load", resolve, { once: true, signal });
    signal.addEventListener("abort", resolve, { once: true });
  });

// Downloads the whole file, so playback never stops to buffer.
const downloadVideo = async (signal) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  try {
    const response = await fetch(VIDEO_SRC, { signal });
    return response.ok ? URL.createObjectURL(await response.blob()) : null;
  } catch {
    return null; // no video: the loader fades to the page
  }
};

// Loader until the video is downloaded -> slow fade into the video -> page.
export default function Intro() {
  const [videoUrl, setVideoUrl] = useState(null);
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let active = true;
    let url = null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), MAX_WAIT_MS);

    Promise.all([downloadVideo(controller.signal), waitForPage(controller.signal)]).then(
      ([downloaded]) => {
        clearTimeout(timeout);
        if (!active) {
          if (downloaded) URL.revokeObjectURL(downloaded);
          return;
        }
        url = downloaded;
        setVideoUrl(downloaded);
        setReady(true);
      },
    );

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  const handleVideoDone = () => {
    URL.revokeObjectURL(videoUrl); // free the downloaded file
    setVideoUrl(null);
  };

  return (
    <>
      {videoUrl && <IntroVideo src={videoUrl} playing={revealed} onDone={handleVideoDone} />}
      <Loader ready={ready} onLeave={() => setRevealed(true)} />
    </>
  );
}
