"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CREW_CARDS,
  EDITION_TILES,
  FACTS,
  MODE_CHIPS,
  ROUTE_STOPS,
  TERMINAL_TEXT,
} from "./aboutData";
import styles from "./AboutStory.module.css";

const WIDE_QUERY = "(min-width: 1024px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_QUERY = "(hover: hover) and (pointer: fine)";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function subscribeMedia(query, onChange) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(query);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function useMediaQuery(query, fallback = false) {
  return useSyncExternalStore(
    useCallback((cb) => subscribeMedia(query, cb), [query]),
    () => (typeof window !== "undefined" ? window.matchMedia(query).matches : fallback),
    () => fallback,
  );
}

function subscribeMotionPref(onChange) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener("xenia:motion-change", onChange);
  return () => {
    mql.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener("xenia:motion-change", onChange);
  };
}

function getMotionPref() {
  if (typeof window === "undefined") return false;
  try {
    const navbarPref = window.localStorage.getItem("xenia-motion");
    if (navbarPref === "off") return true;
    if (navbarPref === "on") return false;
    const saved = window.localStorage.getItem("motion");
    if (saved === "reduced") return true;
    if (saved === "full") return false;
  } catch {
    // Ignore storage access errors in private browsing modes.
  }
  return window.matchMedia(REDUCED_QUERY).matches;
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeMotionPref, getMotionPref, () => false);
}

function SplitTitle({ id, lines, accent, as = "h2", seen, reduced }) {
  const Tag = as;
  const lineList = lines.split("\n");
  const fullText = `${lineList.join(" ")} ${accent}`;
  let charIndex = 0;

  const renderWords = (text, isAccent = false) =>
    text.split(" ").map((word, wIdx) => (
      <span
        key={`${isAccent ? "a" : "l"}-${wIdx}-${word}`}
        className={`${styles.wordWrap}${isAccent ? ` ${styles.accentWord}` : ""}`}
        aria-hidden="true"
      >
        {[...word].map((ch, cIdx) => {
          const delay = charIndex * 0.035;
          charIndex += 1;
          return (
            <span
              key={cIdx}
              className={`${styles.char}${!seen && !reduced ? ` ${styles.charHidden}` : ""}`}
              style={{ transitionDelay: `${delay}s` }}
            >
              {ch}
            </span>
          );
        })}
        {"\u00A0"}
      </span>
    ));

  return (
    <Tag id={id} className={styles.title} aria-label={fullText}>
      {lineList.map((line, idx) => (
        <span key={idx}>
          {renderWords(line)}
          <br aria-hidden="true" />
        </span>
      ))}
      {renderWords(accent, true)}
    </Tag>
  );
}

function StatValue({ item, active, reduced }) {
  const [display, setDisplay] = useState(item.text ?? String(item.value));

  useEffect(() => {
    if (item.text || !active || reduced) return;
    let rafId = 0;
    const start = performance.now();
    const duration = 900;

    const step = (now) => {
      const progress = clamp((now - start) / duration, 0, 1);
      const current = Math.round(item.from + (item.value - item.from) * progress);
      setDisplay(String(current));
      if (progress < 1) rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, item.from, item.text, item.value, reduced]);

  return <strong className={styles.factValue}>{item.text ?? display}</strong>;
}

function ParachuteCrate({ innerRef }) {
  return (
    <svg
      ref={innerRef}
      className={styles.dropCrate}
      viewBox="0 0 80 100"
      aria-hidden="true"
      stroke="#140d22"
      strokeWidth="2.5"
      strokeLinejoin="round"
    >
      <path
        d="M4 36Q8 4 40 4t36 32q-12-8-24 0-12-8-24 0-12-8-24 0z"
        fill="#FF5CA8"
      />
      <path
        d="M4 36 28 68M28 36l6 32M52 36l-6 32M76 36 52 68"
        fill="none"
        stroke="#fff5fa"
        strokeWidth="1.5"
      />
      <rect x="22" y="66" width="36" height="30" rx="3" fill="#A874FF" />
      <text
        x="40"
        y="86"
        textAnchor="middle"
        fill="#fff"
        stroke="none"
        style={{ font: "700 15px sans-serif" }}
      >
        X27
      </text>
    </svg>
  );
}

function CodeTerminal({ active, reduced }) {
  const [typedLen, setTypedLen] = useState(0);

  useEffect(() => {
    if (reduced || !active) return;
    let timerId = 0;

    const tick = (current) => {
      const next = current >= TERMINAL_TEXT.length ? 0 : current + 1;
      setTypedLen(next);
      timerId = window.setTimeout(
        () => tick(next),
        next === TERMINAL_TEXT.length ? 2500 : 48,
      );
    };

    timerId = window.setTimeout(() => tick(0), 250);
    return () => window.clearTimeout(timerId);
  }, [active, reduced]);

  const text = reduced ? TERMINAL_TEXT : TERMINAL_TEXT.slice(0, typedLen);

  return (
    <div className={styles.dev} aria-hidden="true">
      <b className={styles.devGlyph}>&lt;/&gt;</b>
      <b className={styles.devGlyph}>&#123; &#125;</b>
      <b className={styles.devGlyph}>&gt;_</b>
      <div className={styles.term}>
        <div className={styles.termHeader}>
          <i />
          <i />
          <i />
          <span>xenia.py</span>
        </div>
        <pre className={styles.termBody}>{text}</pre>
      </div>
    </div>
  );
}

export default function AboutStory() {
  const isWide = useMediaQuery(WIDE_QUERY, false);
  const reducedMotion = usePrefersReducedMotion();
  const hasFinePointer = useMediaQuery(FINE_QUERY, false);
  const isHorizontal = isWide && !reducedMotion;

  const [seenPanels, setSeenPanels] = useState(() => new Set([0]));
  const [visitedPanels, setVisitedPanels] = useState(() => new Set([0]));
  const [activeIndex, setActiveIndex] = useState(0);
  const [cueHidden, setCueHidden] = useState(false);
  const [mode, setMode] = useState(0);
  const [flippedIds, setFlippedIds] = useState(() => new Set());
  const [activeShot, setActiveShot] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef(null);
  const panelRefs = useRef([]);
  const flightLayerRef = useRef(null);
  const planeRef = useRef(null);
  const dropRefs = useRef([]);
  const routePathRef = useRef(null);
  const routeStopsRef = useRef(null);
  const routeYouRef = useRef(null);
  const glowRef = useRef(null);
  const photoParallaxRef = useRef(null);
  const tileParallaxRefs = useRef([]);
  const dialogRef = useRef(null);
  const activeIndexRef = useRef(activeIndex);
  const metricsRef = useRef({
    vw: 1,
    dist: 1,
    lefts: [0, 0, 0, 0, 0, 0],
    anchors: [0, 0, 0, 0, 0, 0],
    barW: 1,
    len: 1,
  });
  const dragRef = useRef(null);

  // Slide 1: Flying pink plane dropping 3 X27 parachute crates
  useEffect(() => {
    if (reducedMotion) return;
    const layer = flightLayerRef.current;
    const plane = planeRef.current;
    const drops = dropRefs.current.filter(Boolean);
    if (!layer || !plane || !drops.length || typeof plane.animate !== "function") return;

    const anims = [];
    const runFlight = () => {
      anims.forEach((a) => a.cancel());
      anims.length = 0;

      const W = layer.clientWidth;
      const H = layer.clientHeight;
      if (!W || !H) return;

      const small = W < 1024;
      const pw = small ? Math.min(W * (W <= 600 ? 0.56 : 0.44), H * 0.6) : Math.min(480, Math.max(220, W * 0.3));
      const ph = pw * 0.42;
      plane.style.width = `${pw}px`;

      const y = small ? 82 : Math.max(84, H * 0.12);
      const END = small ? W + pw * 0.5 : W * 0.88 + 40;
      const x1 = END - pw;
      const FLY = small ? 3600 : 4200;
      const FALL = 2800;
      const timeAt = (x) => (FLY * (x + pw)) / Math.max(1, x1 + pw);
      const at = (x, yy, r = 0) => `translate(${x}px, ${yy}px) rotate(${r}deg)`;

      const dropStops = small ? [0.18, 0.44, 0.7] : [0.22, 0.4, 0.58];
      const releases = dropStops.map((f) => Math.max(0, timeAt(W * f - pw / 2)));
      const EXIT = releases[2] + FALL;
      const TOTAL = EXIT + 900;
      const off = (t) => clamp(t / TOTAL, 0, 1);
      const fade = small ? 0.7 : 0.78;

      anims.push(
        plane.animate(
          [
            { transform: at(-pw, y, -2), opacity: 1 },
            { transform: at(-pw + (x1 + pw) * fade, y, -2), opacity: 1, offset: fade },
            { transform: at(x1, y, -2), opacity: 0 },
          ],
          { duration: FLY, fill: "forwards" },
        ),
      );

      drops.forEach((drop, idx) => {
        const x = W * dropStops[idx] - 32;
        const t = releases[idx];
        const y0 = y + ph * 0.6;
        const y1 = H * (0.68 + (idx % 2) * 0.06);
        const kf = (time, dx, f, r, op) => ({
          transform: at(x + dx, y0 + (y1 - y0) * f, r),
          opacity: op,
          offset: off(time),
        });
        anims.push(
          drop.animate(
            [
              kf(0, 0, 0, 0, 0),
              kf(t, 0, 0, 0, 0),
              kf(t + 80, 0, 0, 0, 1),
              kf(t + FALL * 0.35, 14, 0.35, 8, 1),
              kf(t + FALL * 0.7, -12, 0.7, -6, 1),
              kf(t + FALL, 0, 1, 0, 1),
              kf(EXIT, 0, 1, 0, 1),
              kf(TOTAL, 0, 1, 0, 0),
            ],
            { duration: TOTAL, fill: "forwards" },
          ),
        );
      });
    };

    const initId = window.requestAnimationFrame(runFlight);
    return () => {
      window.cancelAnimationFrame(initId);
      anims.forEach((a) => a.cancel());
    };
  }, [reducedMotion]);

  const toRoute = useCallback((scrollPos) => {
    const { anchors } = metricsRef.current;
    let i = 0;
    while (i < 4 && scrollPos > anchors[i + 1]) i += 1;
    const span = Math.max(1, anchors[i + 1] - anchors[i]);
    return (i + clamp((scrollPos - anchors[i]) / span, 0, 1)) / 5;
  }, []);

  const toScrollPos = useCallback((fraction) => {
    const { anchors } = metricsRef.current;
    const x = clamp(fraction, 0, 1) * 5;
    const i = Math.min(4, Math.floor(x));
    return anchors[i] + (x - i) * (anchors[i + 1] - anchors[i]);
  }, []);

  const drawHorizontal = useCallback(() => {
    const track = trackRef.current;
    if (!track || !isHorizontal) return;
    const { vw, dist, lefts, barW, len } = metricsRef.current;
    const cur = track.scrollLeft;
    const frac = toRoute(cur);

    if (routePathRef.current) {
      routePathRef.current.style.strokeDashoffset = String(len * (1 - frac));
    }
    if (routeYouRef.current) {
      routeYouRef.current.style.transform = `translateX(${frac * Math.max(0, barW - 34)}px)`;
    }

    let currentIdx = 0;
    const newlySeen = [];
    lefts.forEach((left, n) => {
      const rel = left - cur;
      if (rel < vw * 0.65) {
        currentIdx = n;
        newlySeen.push(n);
      }
      const delta = clamp(rel, -vw, vw);
      if (n === 2 && photoParallaxRef.current) {
        photoParallaxRef.current.style.translate = `${delta * -0.14}px`;
      }
      if (n === 3) {
        tileParallaxRefs.current.forEach((tile, k) => {
          if (tile) tile.style.translate = `${delta * [-0.2, 0, 0.2][k % 3] * 0.35}px`;
        });
      }
    });

    const nextActive = cur > dist - 2 ? 5 : currentIdx;
    setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
    setVisitedPanels((prev) => {
      if (prev.has(nextActive)) return prev;
      const next = new Set(prev);
      next.add(nextActive);
      return next;
    });
    setSeenPanels((prev) => {
      if (newlySeen.every((n) => prev.has(n))) return prev;
      const next = new Set(prev);
      newlySeen.forEach((n) => next.add(n));
      return next;
    });
    if (cur > 5) setCueHidden(true);
  }, [isHorizontal, toRoute]);

  const measureHorizontal = useCallback(() => {
    const track = trackRef.current;
    if (!track || !isHorizontal) return;
    const panels = panelRefs.current.filter(Boolean);
    if (!panels.length) return;

    const vw = track.clientWidth || 1;
    const dist = Math.max(1, track.scrollWidth - vw);
    const firstLeft = panels[0].offsetLeft;
    const lefts = panels.map((p) => p.offsetLeft - firstLeft);
    const anchors = lefts.map((l) => Math.min(l, dist));
    const barW = routeStopsRef.current?.offsetWidth || 1;
    const len = routePathRef.current?.getTotalLength?.() || 1;

    metricsRef.current = { vw, dist, lefts, anchors, barW, len };
    if (routePathRef.current) {
      routePathRef.current.style.strokeDasharray = String(len);
    }
    drawHorizontal();
  }, [drawHorizontal, isHorizontal]);

  useEffect(() => {
    if (!isHorizontal) {
      if (photoParallaxRef.current) photoParallaxRef.current.style.translate = "";
      tileParallaxRefs.current.forEach((tile) => {
        if (tile) tile.style.translate = "";
      });
      return;
    }

    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          drawHorizontal();
        });
      }
    };

    const onWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const panel = event.target.closest?.(`.${styles.panel}`);
      if (panel && panel.scrollHeight > panel.clientHeight) {
        const atTop = panel.scrollTop <= 0 && event.deltaY < 0;
        const atBottom =
          panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1 && event.deltaY > 0;
        if (!atTop && !atBottom) return;
      }
      event.preventDefault();
      track.scrollLeft += event.deltaY;
    };

    const initId = window.requestAnimationFrame(measureHorizontal);
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", measureHorizontal);
    document.fonts?.ready?.then(measureHorizontal);

    return () => {
      window.cancelAnimationFrame(initId);
      if (rafId) window.cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", measureHorizontal);
    };
  }, [drawHorizontal, isHorizontal, measureHorizontal]);

  useEffect(() => {
    if (isHorizontal) return;
    const panels = panelRefs.current.filter(Boolean);
    if (!panels.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = panels.indexOf(entry.target);
          if (idx === -1) return;
          setSeenPanels((prev) => (prev.has(idx) ? prev : new Set(prev).add(idx)));
          setVisitedPanels((prev) => (prev.has(idx) ? prev : new Set(prev).add(idx)));
          setActiveIndex(idx);
          if (idx > 0) setCueHidden(true);
        });
      },
      { threshold: 0.25 },
    );

    panels.forEach((panel) => observer.observe(panel));
    return () => observer.disconnect();
  }, [isHorizontal]);

  const goToPanel = useCallback(
    (index) => {
      const targetIdx = clamp(index, 0, ROUTE_STOPS.length - 1);
      if (isHorizontal && trackRef.current) {
        trackRef.current.scrollTo({
          left: metricsRef.current.anchors[targetIdx] ?? 0,
          behavior: "smooth",
        });
      } else {
        panelRefs.current[targetIdx]?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    },
    [isHorizontal, reducedMotion],
  );

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (!isHorizontal) return;
    const onKeyDown = (event) => {
      if (dialogRef.current?.open) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToPanel(activeIndexRef.current + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPanel(activeIndexRef.current - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToPanel, isHorizontal]);

  useEffect(() => {
    if (!isHorizontal) return;

    const onPointerMove = (event) => {
      if (dragRef.current && trackRef.current) {
        if (dragRef.current.arrow) {
          const { barW } = metricsRef.current;
          const frac = (event.clientX - dragRef.current.boxLeft - 17) / Math.max(1, barW - 34);
          trackRef.current.scrollLeft = toScrollPos(frac);
        } else {
          trackRef.current.scrollLeft =
            dragRef.current.startScroll + (dragRef.current.startX - event.clientX) * 1.4;
        }
      }
      if (hasFinePointer && !reducedMotion && glowRef.current) {
        glowRef.current.style.opacity = "1";
        glowRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }
    };

    const onPointerUp = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [hasFinePointer, isHorizontal, reducedMotion, toScrollPos]);

  const handleViewportPointerDown = (event) => {
    if (!isHorizontal || event.pointerType !== "mouse" || event.button !== 0) return;
    if (event.target.closest?.("button, a")) return;
    event.preventDefault();
    dragRef.current = {
      arrow: false,
      startX: event.clientX,
      startScroll: trackRef.current?.scrollLeft ?? 0,
    };
    setIsDragging(true);
  };

  const handleArrowPointerDown = (event) => {
    if (!isHorizontal || event.pointerType !== "mouse") return;
    event.stopPropagation();
    event.preventDefault();
    const rect = routeStopsRef.current?.getBoundingClientRect();
    dragRef.current = { arrow: true, boxLeft: rect?.left ?? 0 };
    setIsDragging(true);
  };

  const toggleCard = (id) => {
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openShot = (index) => {
    setActiveShot(index);
    dialogRef.current?.showModal();
  };

  const stepShot = (delta) => {
    setActiveShot((prev) => (prev + delta + EDITION_TILES.length) % EDITION_TILES.length);
  };

  const activeMode = MODE_CHIPS[mode] || MODE_CHIPS[0];
  const statusText =
    visitedPanels.size >= ROUTE_STOPS.length
      ? "Route complete"
      : `${visitedPanels.size} of ${ROUTE_STOPS.length} stops visited`;

  return (
    <div
      className={`${styles.aboutPage}${isHorizontal ? ` ${styles.pinned}` : ""}${
        reducedMotion ? ` ${styles.reduced}` : ""
      }`}
    >
      <main id="about-story">
        <div
          className={`${styles.storyViewport}${isDragging ? ` ${styles.dragging}` : ""}`}
          onPointerDown={handleViewportPointerDown}
        >
          <div ref={trackRef} className={styles.storyTrack}>
            {/* Panel 1: Opening + Collage + Flying Plane */}
            <section
              ref={(el) => {
                panelRefs.current[0] = el;
              }}
              id="panel-opening"
              className={`${styles.panel} ${styles.panelOpening}`}
              aria-labelledby="opening-title"
            >
              <div className={styles.mobileRoute} aria-hidden="true" />
              <div ref={flightLayerRef} className={styles.flightLayer} aria-hidden="true">
                <div ref={planeRef} className={styles.plane}>
                  <Image
                    src="/images/about/plane.webp"
                    alt=""
                    width={800}
                    height={333}
                    unoptimized
                    className={styles.planeImg}
                  />
                </div>
                {[0, 1, 2].map((idx) => (
                  <ParachuteCrate
                    key={idx}
                    innerRef={(el) => {
                      dropRefs.current[idx] = el;
                    }}
                  />
                ))}
              </div>

              <div className={styles.openingPhoto}>
                <Image
                  src="/images/about/opening-collage.webp"
                  alt="Xenia and PICT CSI illustrated collage"
                  width={1109}
                  height={1200}
                  loading="eager"
                  className={styles.openingPhotoImg}
                />
              </div>

              <div className={`${styles.panelContent} ${styles.openingContent}`}>
                <div className={styles.kicker}>PICT CSI &times; Xenia &apos;27 &middot; 01 / 06</div>
                <SplitTitle
                  id="opening-title"
                  as="h1"
                  lines={"Welcome\nto"}
                  accent="Xenia."
                  seen={seenPanels.has(0)}
                  reduced={reducedMotion}
                />
                <p className={styles.bodyCopy}>
                  A city of ideas, innovation and competition. Follow the route and discover the
                  people and community behind Xenia.
                </p>
                <div className={`${styles.scrollCue}${cueHidden ? ` ${styles.scrollCueHidden}` : ""}`}>
                  <span className={styles.scrollCueArrow} aria-hidden="true">
                    {isHorizontal ? "→" : "↓"}
                  </span>
                  {isHorizontal ? "Scroll sideways to explore" : "Scroll down to explore"}
                </div>
              </div>
            </section>

            {/* Panel 2: What is Xenia? + Mode Cutout Artworks */}
            <section
              ref={(el) => {
                panelRefs.current[1] = el;
              }}
              id="panel-xenia"
              className={`${styles.panel} ${styles.panelXenia}`}
              aria-labelledby="xenia-title"
            >
              <div className={styles.mobileRoute} aria-hidden="true" />
              <div className={styles.panelContent}>
                <div className={styles.kicker}>The flagship event &middot; 02 / 06</div>
                <SplitTitle
                  id="xenia-title"
                  lines="What is"
                  accent="Xenia?"
                  seen={seenPanels.has(1)}
                  reduced={reducedMotion}
                />
                <p className={styles.bodyCopy}>
                  Xenia is PICT CSI&apos;s annual technical fest, open to other colleges, mixing
                  technical and non-technical events. It brings bright minds together to compete,
                  learn and connect.
                </p>
                <div className={styles.chips} role="group" aria-label="Highlight a side of Xenia">
                  {MODE_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      className={`${styles.missionChip}${
                        mode === chip.id ? ` ${styles.missionChipActive}` : ""
                      }`}
                      aria-pressed={mode === chip.id}
                      onClick={() => setMode(chip.id)}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.xeniaArtwork}>
                <Image
                  key={activeMode.id}
                  src={activeMode.image}
                  alt={activeMode.alt}
                  width={activeMode.width}
                  height={activeMode.height}
                  unoptimized
                  className={`${styles.modeArt} ${styles[activeMode.scaleClass]}`}
                />
              </div>
            </section>

            {/* Panel 3: Meet PICT CSI */}
            <section
              ref={(el) => {
                panelRefs.current[2] = el;
              }}
              id="panel-pict-csi"
              className={`${styles.panel} ${styles.panelPict}`}
              aria-labelledby="pict-title"
            >
              <div className={styles.mobileRoute} aria-hidden="true" />
              <div className={styles.panelContent}>
                <div className={styles.kicker}>The organisation &middot; 03 / 06</div>
                <SplitTitle
                  id="pict-title"
                  lines="Meet"
                  accent="PICT CSI"
                  seen={seenPanels.has(2)}
                  reduced={reducedMotion}
                />
                <p className={styles.bodyCopy}>
                  PICT CSI Student Branch (PCSB) was established in 2016 under the Computer Society
                  of India. We help students research, share knowledge, sharpen their skills and
                  step into the IT community.
                </p>
                <div className={styles.factRow}>
                  {FACTS.map((fact) => (
                    <div key={fact.label} className={styles.fact}>
                      <StatValue item={fact} active={seenPanels.has(2)} reduced={reducedMotion} />
                      <span className={styles.factLabel}>{fact.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div
                ref={photoParallaxRef}
                className={`${styles.panelPhoto} ${styles.pictImageBox}`}
                role="img"
                aria-label="Placeholder for an original PICT CSI group photograph"
              >
                <div className={styles.pictImageLabel}>
                  <span aria-hidden="true">+</span>
                  <strong>PICT CSI GROUP PHOTO</strong>
                  <small>Coming soon</small>
                </div>
              </div>
            </section>

            {/* Panel 4: Past editions */}
            <section
              ref={(el) => {
                panelRefs.current[3] = el;
              }}
              id="panel-editions"
              className={`${styles.panel} ${styles.panelEditions}`}
              aria-labelledby="editions-title"
            >
              <div className={styles.mobileRoute} aria-hidden="true" />
              <div className={`${styles.panelContent} ${styles.editionsContent}`}>
                <div className={styles.kicker}>The journey so far &middot; 04 / 06</div>
                <SplitTitle
                  id="editions-title"
                  lines="Past"
                  accent="editions."
                  seen={seenPanels.has(3)}
                  reduced={reducedMotion}
                />
                <p className={styles.bodyCopy}>
                  Every edition adds another chapter to the Xenia story. Select a photo to open it,
                  then flip through the years.
                </p>
              </div>
              <div className={styles.editionGrid} aria-label="Past editions photo placeholders">
                {EDITION_TILES.map((tile, idx) => (
                  <button
                    key={tile.id}
                    ref={(el) => {
                      tileParallaxRefs.current[idx] = el;
                    }}
                    type="button"
                    className={styles.editionTile}
                    onClick={() => openShot(idx)}
                  >
                    <span className={styles.editionLabel}>{tile.label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Panel 5: Meet the team */}
            <section
              ref={(el) => {
                panelRefs.current[4] = el;
              }}
              id="panel-team"
              className={`${styles.panel} ${styles.panelTeam}`}
              aria-labelledby="team-title"
            >
              <div className={styles.mobileRoute} aria-hidden="true" />
              <div className={styles.panelContent}>
                <div className={styles.kicker}>The people behind it &middot; 05 / 06</div>
                <SplitTitle
                  id="team-title"
                  lines="Meet"
                  accent="the team."
                  seen={seenPanels.has(4)}
                  reduced={reducedMotion}
                />
                <p className={styles.bodyCopy}>
                  Xenia is brought together by the people who plan, build and run the experience.
                  Flip a card to meet them.
                </p>
              </div>
              <div className={styles.crew}>
                {CREW_CARDS.map((card, idx) => {
                  const flipped = flippedIds.has(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      className={`${styles.card}${flipped ? ` ${styles.cardFlipped}` : ""}${
                        !seenPanels.has(4) && !reducedMotion ? ` ${styles.cardHidden}` : ""
                      }`}
                      style={{ transitionDelay: `${idx * 0.06}s` }}
                      aria-pressed={flipped}
                      onClick={() => toggleCard(card.id)}
                    >
                      <span className={`${styles.cardFace} ${styles.cardFront}`}>{card.role}</span>
                      <span className={`${styles.cardFace} ${styles.cardBack}`}>{card.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Panel 6: Next stop + Code Terminal */}
            <section
              ref={(el) => {
                panelRefs.current[5] = el;
              }}
              id="panel-next"
              className={`${styles.panel} ${styles.panelNext}`}
              aria-labelledby="next-title"
            >
              <div className={styles.mobileRoute} aria-hidden="true" />
              <div className={styles.panelContent}>
                <div className={styles.kicker}>Your next move &middot; 06 / 06</div>
                <SplitTitle
                  id="next-title"
                  lines="Pick your"
                  accent="event."
                  seen={seenPanels.has(5)}
                  reduced={reducedMotion}
                />
                <p className={styles.bodyCopy}>
                  Your story in Xenia starts with a choice. Find your event and reach its
                  coordinator.
                </p>
                <Link className={styles.ctaLink} href="/contact">
                  Contact Us
                </Link>
              </div>

              <CodeTerminal active={seenPanels.has(5)} reduced={reducedMotion} />
            </section>
          </div>

          {/* Desktop horizontal GPS route navigation */}
          <div className={styles.routeUi} aria-label="About Us story navigation">
            <svg
              className={styles.routeSvg}
              viewBox="0 0 1000 55"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path className={styles.routeBase} d="M8 26.5 H992" />
              <path ref={routePathRef} className={styles.routeProgress} d="M8 26.5 H992" />
            </svg>
            <div ref={routeStopsRef} className={styles.routeStops}>
              {ROUTE_STOPS.map((stop, idx) => {
                const isCurrent = activeIndex === idx;
                const isVisited = visitedPanels.has(idx);
                const pulse = isCurrent && idx === 5 && !reducedMotion;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    className={`${styles.routeStop}${isVisited ? ` ${styles.routeStopVisited}` : ""}${
                      isCurrent ? ` ${styles.routeStopCurrent}` : ""
                    }${pulse ? ` ${styles.routeStopPulse}` : ""}`}
                    aria-label={stop.ariaLabel}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => goToPanel(idx)}
                  >
                    <span className={styles.routeStopLabel}>{stop.label}</span>
                  </button>
                );
              })}
            </div>
            <i
              ref={routeYouRef}
              className={styles.routeYou}
              aria-hidden="true"
              onPointerDown={handleArrowPointerDown}
            />
            <div className={styles.routeMeta} role="status">
              {statusText}
            </div>
          </div>
        </div>
      </main>

      <div ref={glowRef} className={styles.glow} aria-hidden="true" />

      <dialog ref={dialogRef} className={styles.dialog} aria-label="Past editions photo">
        <div className={styles.shot}>{EDITION_TILES[activeShot]?.label}</div>
        <p className={styles.dialogNote}>Photo and year coming soon</p>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.chip} onClick={() => stepShot(-1)}>
            Previous
          </button>
          <button type="button" className={styles.chip} onClick={() => stepShot(1)}>
            Next
          </button>
          <button
            type="button"
            className={`${styles.chip} ${styles.chipActive}`}
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </div>
      </dialog>
    </div>
  );
}
