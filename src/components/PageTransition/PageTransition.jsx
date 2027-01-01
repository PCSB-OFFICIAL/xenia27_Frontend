"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./PageTransition.module.css";

const FADE_IN_MS = 250;
const FADE_OUT_MS = 350;

function isMotionReduced() {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem("xenia-motion");
    if (saved === "off") return true;
    if (saved === "on") return false;
  } catch {
    // Ignore storage access errors in private browsing.
  }
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

function shouldInterceptClick(event, currentPathname) {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

  const anchor = event.target.closest?.("a[href]");
  if (!anchor) return null;
  if (anchor.hasAttribute("download")) return null;
  const target = anchor.getAttribute("target");
  if (target && target !== "_self") return null;

  const rawHref = anchor.getAttribute("href") || "";
  if (
    !rawHref ||
    rawHref.startsWith("#") ||
    rawHref.startsWith("mailto:") ||
    rawHref.startsWith("tel:")
  ) {
    return null;
  }

  let url;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }

  if (url.origin !== window.location.origin) return null;
  if (url.pathname === currentPathname && url.search === window.location.search) return null;

  return `${url.pathname}${url.search}${url.hash}`;
}

export default function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const coverRef = useRef(null);
  const timerRef = useRef(null);
  const navigatingRef = useRef(false);
  const isPopStateRef = useRef(false);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // Intercept internal link clicks to fade dark cover in (0.25s) before route swap.
  useEffect(() => {
    const onPopState = () => {
      isPopStateRef.current = true;
    };

    const onClick = (event) => {
      if (isMotionReduced()) return;
      const href = shouldInterceptClick(event, pathnameRef.current);
      if (!href || navigatingRef.current) return;

      const cover = coverRef.current;
      if (!cover) return;

      event.preventDefault();
      navigatingRef.current = true;
      isPopStateRef.current = false;
      cover.dataset.phase = "in";

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        router.push(href, { scroll: false });
      }, FADE_IN_MS);
    };

    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onClick, true);
      clearTimeout(timerRef.current);
    };
  }, [router]);

  // Fade cover out (0.35s) once the new route renders, resetting scroll on forward nav.
  useEffect(() => {
    const cover = coverRef.current;
    if (!cover || !navigatingRef.current) return;

    navigatingRef.current = false;
    if (!isPopStateRef.current && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    isPopStateRef.current = false;

    const rafId = window.requestAnimationFrame(() => {
      cover.dataset.phase = "out";
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (coverRef.current) coverRef.current.dataset.phase = "idle";
      }, FADE_OUT_MS);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return <div ref={coverRef} className={styles.cover} data-phase="idle" aria-hidden="true" />;
}
