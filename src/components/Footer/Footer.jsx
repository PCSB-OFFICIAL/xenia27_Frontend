"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BEAM_COLORS,
  DEFAULT_BUILD,
  FINISH_OPTIONS,
  GLOW_SWATCHES,
  LIGHT_OPTIONS,
  LINK_GROUPS,
  PAINT_SWATCHES,
  SOCIAL_LINKS,
  STANCE_OPTIONS,
  TINT_OPTIONS,
} from "./footerConfig";
import styles from "./Footer.module.css";

const STORAGE_KEY = "csi_footer_3_build_v1";
const MOBILE_QUERY = "(max-width: 1080px)";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const cap = (value) => value.charAt(0).toUpperCase() + value.slice(1);

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsv(r, g, b) {
  const nr = r / 255;
  const ng = g / 255;
  const nb = b / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  if (d !== 0) {
    if (max === nr) h = (ng - nb) / d + (ng < nb ? 6 : 0);
    else if (max === ng) h = (nb - nr) / d + 2;
    else h = (nr - ng) / d + 4;
    h /= 6;
  }
  return [h, s, v];
}

function hsvToRgb(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  let r = 0;
  let g = 0;
  let b = 0;
  switch (i % 6) {
    case 0:
      r = v;
      g = t;
      b = p;
      break;
    case 1:
      r = q;
      g = v;
      b = p;
      break;
    case 2:
      r = p;
      g = v;
      b = t;
      break;
    case 3:
      r = p;
      g = q;
      b = v;
      break;
    case 4:
      r = t;
      g = p;
      b = v;
      break;
    default:
      r = v;
      g = p;
      b = q;
      break;
  }
  return [r * 255, g * 255, b * 255];
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function SocialIcon({ name }) {
  if (name === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "linkedin") {
    return (
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

export default function Footer() {
  const [build, setBuild] = useState(DEFAULT_BUILD);
  const [activeTab, setActiveTab] = useState("paint");
  const [collapsed, setCollapsed] = useState(false);
  const [hintHidden, setHintHidden] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [rippleActive, setRippleActive] = useState(false);

  const stageRef = useRef(null);
  const carRef = useRef(null);
  const carLiftRef = useRef(null);
  const carBodyRef = useRef(null);
  const rippleRef = useRef(null);
  const paintCanvasRef = useRef(null);
  const reflCanvasRef = useRef(null);
  const dropAnimRef = useRef(null);
  const rippleTimerRef = useRef(null);
  const resetTimerRef = useRef(null);

  const engineRef = useRef({
    mode: "loading",
    origData: null,
    workingImageData: null,
    paintIndices: [],
    paintWeights: [],
  });

  const physicsRef = useRef({
    xPct: 28,
    yPct: 80,
    held: false,
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
    dragVx: 0,
    lastClientX: 0,
    tiltDeg: 0,
    landingAt: 0,
    isMobile: false,
    reducedMotion: false,
  });

  const updateBuild = useCallback((patch) => {
    setBuild((prev) => {
      const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  // Load saved car build after mount
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          setBuild({ ...DEFAULT_BUILD, ...JSON.parse(saved) });
        }
      } catch {
        // Ignore storage access errors
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const renderPaint = useCallback((currentBuild) => {
    const paintCanvas = paintCanvasRef.current;
    const reflCanvas = reflCanvasRef.current;
    const engine = engineRef.current;
    if (engine.mode !== "canvas" || !engine.origData || !engine.workingImageData) return;
    if (!paintCanvas || !reflCanvas) return;

    const paintCtx = paintCanvas.getContext("2d");
    const reflCtx = reflCanvas.getContext("2d");
    if (!paintCtx || !reflCtx) return;

    const dst = engine.workingImageData.data;
    const isStockGold = currentBuild.paint.toLowerCase() === DEFAULT_BUILD.paint.toLowerCase();

    if (isStockGold && currentBuild.finish === "gloss") {
      dst.set(engine.origData);
      paintCtx.putImageData(engine.workingImageData, 0, 0);
      reflCtx.putImageData(engine.workingImageData, 0, 0);
      return;
    }

    const [tr, tg, tb] = hexToRgb(currentBuild.paint);
    const [th, ts, tv] = rgbToHsv(tr, tg, tb);
    const isDarkPaint = tv < 0.32;
    const isLightNeutral = ts < 0.14 && tv > 0.65;
    const satMult =
      currentBuild.finish === "matte" ? 0.82 : currentBuild.finish === "pearl" ? 1.1 : 1.02;
    const valScale = isDarkPaint
      ? 0.32 + tv * 0.65
      : isLightNeutral
        ? 1.08
        : 0.96 + (tv - 0.8) * 0.25;

    dst.set(engine.origData);
    for (let k = 0; k < engine.paintIndices.length; k += 1) {
      const p = engine.paintIndices[k];
      const wt = engine.paintWeights[k];
      const r = engine.origData[p];
      const g = engine.origData[p + 1];
      const b = engine.origData[p + 2];

      const [, os, ov] = rgbToHsv(r, g, b);
      const ns = Math.min(1, ts * (isDarkPaint ? 0.38 : 0.45 + 0.55 * os) * satMult);
      const nv = Math.min(1, ov * valScale * (currentBuild.finish === "pearl" ? 1.04 : 1.0));
      const [nr, ng, nb] = hsvToRgb(th, ns, nv);

      dst[p] = r * (1 - wt) + nr * wt;
      dst[p + 1] = g * (1 - wt) + ng * wt;
      dst[p + 2] = b * (1 - wt) + nb * wt;
    }

    paintCtx.putImageData(engine.workingImageData, 0, 0);
    reflCtx.putImageData(engine.workingImageData, 0, 0);
  }, []);

  // Load pixel-accurate HSV paint mask once
  useEffect(() => {
    let active = true;
    const paintCanvas = paintCanvasRef.current;
    const reflCanvas = reflCanvasRef.current;
    if (!paintCanvas || !reflCanvas) return;

    Promise.all([
      loadImage("/images/footer/csi-car.webp"),
      loadImage("/images/footer/csi-paint-mask.webp"),
    ])
      .then(([carImg, maskImg]) => {
        if (!active) return;
        const imgW = carImg.naturalWidth || 1100;
        const imgH = carImg.naturalHeight || 453;
        paintCanvas.width = imgW;
        paintCanvas.height = imgH;
        reflCanvas.width = imgW;
        reflCanvas.height = imgH;

        const paintCtx = paintCanvas.getContext("2d");
        const reflCtx = reflCanvas.getContext("2d");
        if (!paintCtx || !reflCtx) return;

        paintCtx.drawImage(carImg, 0, 0, imgW, imgH);
        reflCtx.drawImage(carImg, 0, 0, imgW, imgH);

        const tmp = document.createElement("canvas");
        tmp.width = imgW;
        tmp.height = imgH;
        const tctx = tmp.getContext("2d");
        if (!tctx) return;
        tctx.drawImage(maskImg, 0, 0, imgW, imgH);

        const carPixels = paintCtx.getImageData(0, 0, imgW, imgH);
        const maskPixels = tctx.getImageData(0, 0, imgW, imgH).data;

        const paintIndices = [];
        const paintWeights = [];
        for (let i = 0; i < imgW * imgH; i += 1) {
          const a = maskPixels[i * 4 + 3];
          if (a > 2) {
            paintIndices.push(i * 4);
            paintWeights.push(a / 255);
          }
        }

        engineRef.current = {
          mode: "canvas",
          origData: new Uint8ClampedArray(carPixels.data),
          workingImageData: carPixels,
          paintIndices,
          paintWeights,
        };
        setCanvasReady(true);
      })
      .catch(() => {
        engineRef.current.mode = "css-fallback";
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    renderPaint(build);
  }, [build, canvasReady, renderPaint]);

  const applyFloorPosition = useCallback((xPct, yPct) => {
    const car = carRef.current;
    const state = physicsRef.current;
    state.xPct = xPct;
    state.yPct = yPct;
    if (!car) return;

    const scale = state.isMobile
      ? clamp(0.76 + (yPct - 56) * 0.0085, 0.72, 1.08)
      : clamp(0.68 + (yPct - 52) * 0.0112, 0.62, 1.16);
    car.style.left = `${xPct.toFixed(2)}%`;
    car.style.top = `${yPct.toFixed(2)}%`;
    car.style.setProperty("--depth-scale", scale.toFixed(3));
  }, []);

  const triggerRipple = useCallback((xPct, yPct) => {
    const ripple = rippleRef.current;
    if (!ripple || physicsRef.current.reducedMotion) return;
    ripple.style.left = `${xPct.toFixed(2)}%`;
    ripple.style.top = `${yPct.toFixed(2)}%`;
    setRippleActive(false);
    window.requestAnimationFrame(() => {
      setRippleActive(true);
    });
  }, []);

  const triggerBounce = useCallback(() => {
    const state = physicsRef.current;
    state.landingAt = performance.now();
    triggerRipple(state.xPct, state.yPct);
  }, [triggerRipple]);

  // Physics loop & responsive parking spots
  useEffect(() => {
    const mobileMql = window.matchMedia(MOBILE_QUERY);
    const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = physicsRef.current;

    state.isMobile = mobileMql.matches;
    state.reducedMotion = reducedMql.matches;

    const initial = state.isMobile ? { x: 48, y: 80 } : { x: 28, y: 80 };
    applyFloorPosition(initial.x, initial.y);

    const onMobileChange = () => {
      state.isMobile = mobileMql.matches;
      const spot = state.isMobile ? { x: 48, y: 80 } : { x: 28, y: 80 };
      setIsResetting(true);
      applyFloorPosition(spot.x, spot.y);
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setIsResetting(false), 540);
    };

    const onReducedChange = () => {
      state.reducedMotion = reducedMql.matches;
    };

    mobileMql.addEventListener("change", onMobileChange);
    reducedMql.addEventListener("change", onReducedChange);

    let rafId = 0;
    const tick = (now) => {
      const carBody = carBodyRef.current;
      if (carBody && !state.reducedMotion) {
        const t = now / 1000;
        let ty = 0;
        let rot = 0;
        let sx = 1;
        let sy = 1;

        if (state.held) {
          rot = 2.8 * Math.sin(21 * t);
          ty = 2.4 * Math.sin(27 * t);
          state.tiltDeg += (state.dragVx - state.tiltDeg) * 0.16;
          state.dragVx *= 0.85;
          rot += state.tiltDeg * 0.55;
        } else {
          state.tiltDeg *= 0.8;
          ty = 1.15 * Math.sin(2.0 * t);

          const age = (now - state.landingAt) / 1000;
          if (state.landingAt > 0 && age >= 0 && age < 0.42) {
            const decay = Math.exp(-age * 5.2);
            const wave = Math.sin((age / 0.32) * Math.PI * 2);
            ty += wave * decay * 15;
            sx = 1 + wave * decay * 0.032;
            sy = 1 - wave * decay * 0.048;
            rot += wave * decay * 1.15;
          }
        }

        carBody.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      mobileMql.removeEventListener("change", onMobileChange);
      reducedMql.removeEventListener("change", onReducedChange);
      clearTimeout(rippleTimerRef.current);
      clearTimeout(resetTimerRef.current);
      dropAnimRef.current?.cancel();
    };
  }, [applyFloorPosition]);

  const handleCarPointerDown = (event) => {
    if (event.button !== 0 || !stageRef.current || !carRef.current) return;
    event.preventDefault();

    setIsResetting(false);
    dropAnimRef.current?.cancel();
    dropAnimRef.current = null;

    const stageRect = stageRef.current.getBoundingClientRect();
    const state = physicsRef.current;
    const anchorX = stageRect.left + (state.xPct / 100) * stageRect.width;
    const anchorY = stageRect.top + (state.yPct / 100) * stageRect.height;

    state.held = true;
    state.pointerId = event.pointerId;
    state.offsetX = event.clientX - anchorX;
    state.offsetY = event.clientY - anchorY;
    state.lastClientX = event.clientX;
    state.dragVx = 0;
    state.landingAt = 0;

    setHintHidden(true);
    setIsHolding(true);
    try {
      carRef.current.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer capture error
    }

    if (!state.reducedMotion && typeof carBodyRef.current?.animate === "function") {
      carBodyRef.current.animate(
        [
          { transform: "scale(1, 1)" },
          { transform: "scale(0.91, 1.11)", offset: 0.45 },
          { transform: "scale(1, 1)" },
        ],
        { duration: 300, easing: "ease-out" },
      );
    }
  };

  const handleCarPointerMove = (event) => {
    const state = physicsRef.current;
    if (!state.held || event.pointerId !== state.pointerId || !stageRef.current) return;
    const stageRect = stageRef.current.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const bounds = state.isMobile
      ? { minX: 24, maxX: 76, minY: 56, maxY: 88 }
      : { minX: 12, maxX: 86, minY: 52, maxY: 90 };

    const rawX = ((event.clientX - state.offsetX - stageRect.left) / stageRect.width) * 100;
    const rawY = ((event.clientY - state.offsetY - stageRect.top) / stageRect.height) * 100;
    state.dragVx = clamp((event.clientX - state.lastClientX) * 0.45, -14, 14);
    state.lastClientX = event.clientX;
    applyFloorPosition(clamp(rawX, bounds.minX, bounds.maxX), clamp(rawY, bounds.minY, bounds.maxY));
  };

  const releaseCar = () => {
    const state = physicsRef.current;
    if (!state.held) return;
    state.held = false;
    state.pointerId = null;
    state.dragVx = 0;
    setIsHolding(false);

    const carLift = carLiftRef.current;
    if (!carLift || state.reducedMotion) return;

    const startTranslate = window.getComputedStyle(carLift).translate;
    const fromVal = startTranslate && startTranslate !== "none" ? startTranslate : "0px -104px";
    dropAnimRef.current?.cancel();
    dropAnimRef.current = carLift.animate(
      [{ translate: fromVal }, { translate: "0px 0px" }],
      { duration: 220, easing: "ease-in" },
    );

    state.landingAt = performance.now() + 220;
    const { xPct, yPct } = state;
    clearTimeout(rippleTimerRef.current);
    rippleTimerRef.current = setTimeout(() => {
      if (!physicsRef.current.held) triggerRipple(xPct, yPct);
    }, 215);
  };

  const handleCarKeyDown = (event) => {
    const state = physicsRef.current;
    const step = event.shiftKey ? 5 : 2.5;
    const bounds = state.isMobile
      ? { minX: 24, maxX: 76, minY: 56, maxY: 88 }
      : { minX: 12, maxX: 86, minY: 52, maxY: 90 };

    if (event.key === "ArrowLeft") {
      applyFloorPosition(clamp(state.xPct - step, bounds.minX, bounds.maxX), state.yPct);
    } else if (event.key === "ArrowRight") {
      applyFloorPosition(clamp(state.xPct + step, bounds.minX, bounds.maxX), state.yPct);
    } else if (event.key === "ArrowUp") {
      applyFloorPosition(state.xPct, clamp(state.yPct - step, bounds.minY, bounds.maxY));
    } else if (event.key === "ArrowDown") {
      applyFloorPosition(state.xPct, clamp(state.yPct + step, bounds.minY, bounds.maxY));
    } else {
      return;
    }

    event.preventDefault();
    setHintHidden(true);
    state.landingAt = performance.now();
  };

  const handleResetPosition = () => {
    const state = physicsRef.current;
    const spot = state.isMobile ? { x: 48, y: 80 } : { x: 28, y: 80 };
    setIsResetting(true);
    applyFloorPosition(spot.x, spot.y);
    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setIsResetting(false);
      triggerRipple(spot.x, spot.y);
      state.landingAt = performance.now();
    }, 520);
  };

  const handleRandomize = () => {
    const p = PAINT_SWATCHES[Math.floor(Math.random() * PAINT_SWATCHES.length)];
    const validGlows = GLOW_SWATCHES.filter((g) => g.color !== "off");
    const g = validGlows[Math.floor(Math.random() * validGlows.length)];
    const lights = LIGHT_OPTIONS.filter((l) => l !== "off");

    updateBuild({
      paint: p.color,
      paintName: p.name,
      finish: FINISH_OPTIONS[Math.floor(Math.random() * FINISH_OPTIONS.length)],
      glow: g.color,
      glowName: g.name,
      glowPower: 90,
      lights: lights[Math.floor(Math.random() * lights.length)],
      tint: TINT_OPTIONS[Math.floor(Math.random() * TINT_OPTIONS.length)],
      stance: STANCE_OPTIONS[Math.floor(Math.random() * STANCE_OPTIONS.length)],
    });
    triggerBounce();
  };

  const handleBackToTop = (event) => {
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const footerVars = useMemo(() => {
    const isStockGold = build.paint.toLowerCase() === DEFAULT_BUILD.paint.toLowerCase();
    const [gr, gg, gb] =
      build.glow === "off" ? [255, 26, 60] : hexToRgb(build.glow);
    return {
      "--paint-color": build.paint,
      "--paint-fallback-opacity": !canvasReady && !isStockGold ? "0.92" : "0",
      "--glow-rgb": `${gr}, ${gg}, ${gb}`,
      "--glow-opacity":
        build.glow === "off" || build.glowPower <= 0
          ? "0"
          : (build.glowPower / 100).toFixed(2),
      "--beam-rgb": BEAM_COLORS[build.lights] || BEAM_COLORS.ice,
      "--beam-opacity": build.lights === "off" ? "0" : "0.78",
    };
  }, [build, canvasReady]);

  const glowText = build.glow === "off" ? "Glow Off" : `${build.glowName} Glow`;
  const buildSummary = `${build.paintName} • ${cap(build.finish)} • ${glowText}`;

  return (
    <footer
      className={styles["csi-footer"]}
      id="site-footer"
      role="contentinfo"
      data-finish={build.finish}
      data-tint={build.tint}
      data-lights={build.lights}
      data-stance={build.stance}
      style={footerVars}
    >
      <div className={styles["garage-bg-layer"]} aria-hidden="true" />
      <div className={styles["garage-scrim"]} aria-hidden="true" />
      <div className={styles["footer-top-beam"]} aria-hidden="true" />
      <div className={styles["footer-ambient-glow"]} aria-hidden="true" />
      <div className={styles["footer-grain"]} aria-hidden="true" />

      <div
        ref={stageRef}
        className={`${styles["garage-stage"]}${isHolding ? ` ${styles["is-holding"]}` : ""}`}
        aria-label="Interactive CSI garage floor"
      >
        <div
          ref={rippleRef}
          className={`${styles["landing-ripple"]}${rippleActive ? ` ${styles["is-active"]}` : ""}`}
          aria-hidden="true"
        />

        <div
          ref={carRef}
          className={`${styles["car-actor"]}${isResetting ? ` ${styles["is-resetting"]}` : ""}`}
          role="img"
          tabIndex={0}
          data-held={isHolding ? "true" : undefined}
          aria-label="Draggable customizable CSI car. Press and drag to pick up and drop anywhere in the garage, or use arrow keys to park."
          onPointerDown={handleCarPointerDown}
          onPointerMove={handleCarPointerMove}
          onPointerUp={releaseCar}
          onPointerCancel={releaseCar}
          onLostPointerCapture={releaseCar}
          onKeyDown={handleCarKeyDown}
        >
          <div className={styles["car-floor-fx"]} aria-hidden="true">
            <div className={styles["car-reflection"]}>
              <canvas ref={reflCanvasRef} width={1100} height={453} />
            </div>
            <div className={styles["car-underglow"]} />
            <div className={styles["car-contact-shadow"]} />
          </div>

          <div ref={carLiftRef} className={styles["car-lift"]}>
            <div ref={carBodyRef} className={styles["car-body"]}>
              <div className={styles["headlight-beams"]} aria-hidden="true">
                <span className={`${styles["hl-beam"]} ${styles["hl-beam--left"]}`} />
                <span className={`${styles["hl-beam"]} ${styles["hl-beam--right"]}`} />
                <span className={`${styles["hl-flare"]} ${styles["hl-flare--left"]}`} />
                <span className={`${styles["hl-flare"]} ${styles["hl-flare--right"]}`} />
              </div>

              <Image
                src="/images/footer/csi-car.webp"
                alt="Custom CSI sedan with preserved CSI livery"
                width={1100}
                height={453}
                unoptimized
                className={styles["car-sprite"]}
                draggable={false}
              />

              <canvas
                ref={paintCanvasRef}
                className={`${styles["car-paint-canvas"]}${canvasReady ? ` ${styles["is-ready"]}` : ""}`}
                width={1100}
                height={453}
                aria-hidden="true"
              />

              <div className={styles["car-paint-fallback"]} aria-hidden="true" />
              <div className={styles["car-window-tint"]} aria-hidden="true" />
              <div className={styles["car-pearl-sheen"]} aria-hidden="true" />
              <div className={styles["car-neon-rim"]} aria-hidden="true" />
            </div>
          </div>
        </div>

        <div
          className={`${styles["drag-hint"]}${hintHidden ? ` ${styles["is-hidden"]}` : ""}`}
          aria-hidden="true"
        >
          <span className={styles["drag-hint-dot"]} />
          <span>Catch &amp; drop car</span>
        </div>
      </div>

      <div className={styles["footer-container"]}>
        <section
          className={`${styles["customizer-dock"]}${collapsed ? ` ${styles["is-collapsed"]}` : ""}`}
          aria-label="CSI Car Customizer"
        >
          <div className={styles["dock-header"]}>
            <div className={styles["dock-brand"]}>
              <span className={styles["dock-dot"]} aria-hidden="true" />
              <span className={styles["dock-title"]}>CSI CUSTOMS</span>
            </div>

            <div className={styles["dock-tabs"]} role="tablist" aria-label="Customization categories">
              {["paint", "glow", "lights", "stance"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`${styles["dock-tab"]}${activeTab === tab ? ` ${styles["is-active"]}` : ""}`}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => {
                    setCollapsed(false);
                    setActiveTab(tab);
                  }}
                >
                  {cap(tab)}
                </button>
              ))}
            </div>

            <div className={styles["dock-actions"]}>
              <button
                type="button"
                className={styles["dock-icon-btn"]}
                title="Randomize build"
                aria-label="Randomize car build"
                onClick={handleRandomize}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="16 3 21 3 21 8" />
                  <line x1="4" y1="20" x2="21" y2="3" />
                  <polyline points="21 16 21 21 16 21" />
                  <line x1="15" y1="15" x2="21" y2="21" />
                  <line x1="4" y1="4" x2="9" y2="9" />
                </svg>
              </button>
              <button
                type="button"
                className={`${styles["dock-icon-btn"]} ${styles["toggle-dock-btn"]}`}
                title="Toggle customizer panel"
                aria-expanded={!collapsed}
                aria-label={collapsed ? "Expand customizer panel" : "Collapse customizer panel"}
                onClick={() => setCollapsed((prev) => !prev)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 15 12 9 18 15" />
                </svg>
              </button>
            </div>
          </div>

          <div className={styles["dock-body"]}>
            {activeTab === "paint" && (
              <div className={`${styles["dock-panel"]} ${styles["is-active"]}`} role="tabpanel">
                <div className={styles["control-group"]}>
                  <span className={styles["control-label"]}>Body</span>
                  <div className={styles["swatch-row"]} role="radiogroup" aria-label="Body paint color">
                    {PAINT_SWATCHES.map((sw) => {
                      const active = build.paint.toLowerCase() === sw.color.toLowerCase();
                      return (
                        <button
                          key={sw.color}
                          type="button"
                          className={`${styles.swatch}${active ? ` ${styles["is-active"]}` : ""}`}
                          style={{ "--sw": sw.color }}
                          title={sw.name}
                          aria-label={sw.name}
                          onClick={() => {
                            updateBuild({ paint: sw.color, paintName: sw.name });
                            triggerBounce();
                          }}
                        />
                      );
                    })}
                    <label
                      className={styles["swatch-picker"]}
                      title="Custom body color"
                      aria-label="Pick custom body color"
                    >
                      <input
                        type="color"
                        value={build.paint}
                        onChange={(e) =>
                          updateBuild({
                            paint: e.target.value,
                            paintName: `Custom ${e.target.value.toUpperCase()}`,
                          })
                        }
                      />
                      <span className={styles["swatch-picker-ring"]} aria-hidden="true">
                        +
                      </span>
                    </label>
                  </div>
                </div>

                <div className={styles["control-group"]}>
                  <span className={styles["control-label"]}>Finish</span>
                  <div className={styles["seg-group"]} role="radiogroup" aria-label="Paint finish">
                    {FINISH_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`${styles["seg-btn"]}${build.finish === opt ? ` ${styles["is-active"]}` : ""}`}
                        onClick={() => updateBuild({ finish: opt })}
                      >
                        {cap(opt)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "glow" && (
              <div className={`${styles["dock-panel"]} ${styles["is-active"]}`} role="tabpanel">
                <div className={styles["control-group"]}>
                  <span className={styles["control-label"]}>Neon</span>
                  <div className={styles["swatch-row"]} role="radiogroup" aria-label="Underglow neon color">
                    {GLOW_SWATCHES.map((sw) => {
                      const active = build.glow.toLowerCase() === sw.color.toLowerCase();
                      const isOff = sw.color === "off";
                      return (
                        <button
                          key={sw.color}
                          type="button"
                          className={`${styles.swatch}${isOff ? ` ${styles["swatch--off"]}` : ""}${
                            active ? ` ${styles["is-active"]}` : ""
                          }`}
                          style={isOff ? undefined : { "--sw": sw.color }}
                          title={sw.name}
                          aria-label={sw.name}
                          onClick={() =>
                            updateBuild((prev) => ({
                              ...prev,
                              glow: sw.color,
                              glowName: sw.name,
                              glowPower: !isOff && prev.glowPower === 0 ? 90 : prev.glowPower,
                            }))
                          }
                        >
                          {isOff ? "✕" : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={`${styles["control-group"]} ${styles["control-group--slider"]}`}>
                  <span className={styles["control-label"]}>Power</span>
                  <input
                    type="range"
                    className={styles["neon-slider"]}
                    min={0}
                    max={100}
                    value={build.glowPower}
                    aria-label="Underglow brightness"
                    onChange={(e) => updateBuild({ glowPower: Number(e.target.value) })}
                  />
                  <span className={styles["slider-value"]}>{build.glowPower}%</span>
                </div>
              </div>
            )}

            {activeTab === "lights" && (
              <div className={`${styles["dock-panel"]} ${styles["is-active"]}`} role="tabpanel">
                <div className={styles["control-group"]}>
                  <span className={styles["control-label"]}>Beams</span>
                  <div className={styles["seg-group"]} role="radiogroup" aria-label="Headlight beams">
                    {LIGHT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`${styles["seg-btn"]}${build.lights === opt ? ` ${styles["is-active"]}` : ""}`}
                        onClick={() => updateBuild({ lights: opt })}
                      >
                        {cap(opt)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles["control-group"]}>
                  <span className={styles["control-label"]}>Tint</span>
                  <div className={styles["seg-group"]} role="radiogroup" aria-label="Window tint">
                    {TINT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`${styles["seg-btn"]}${build.tint === opt ? ` ${styles["is-active"]}` : ""}`}
                        onClick={() => updateBuild({ tint: opt })}
                      >
                        {cap(opt)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "stance" && (
              <div className={`${styles["dock-panel"]} ${styles["is-active"]}`} role="tabpanel">
                <div className={styles["control-group"]}>
                  <span className={styles["control-label"]}>Ride</span>
                  <div className={styles["seg-group"]} role="radiogroup" aria-label="Ride height stance">
                    {STANCE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`${styles["seg-btn"]}${build.stance === opt ? ` ${styles["is-active"]}` : ""}`}
                        onClick={() => {
                          updateBuild({ stance: opt });
                          triggerBounce();
                        }}
                      >
                        {cap(opt)}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className={styles["dock-reset-btn"]}
                  onClick={() => {
                    updateBuild(DEFAULT_BUILD);
                    triggerBounce();
                  }}
                >
                  Reset to Stock
                </button>
              </div>
            )}

            <div className={styles["dock-status"]}>
              <span className={styles["dock-status-label"]}>{buildSummary}</span>
              <span className={styles["dock-status-badge"]}>CSI LOCKED</span>
            </div>
          </div>
        </section>

        <div className={styles["footer-main"]}>
          <div className={styles["footer-garage-spacer"]} aria-hidden="true" />

          <nav className={styles["footer-links-zone"]} aria-label="Footer Navigation">
            <div className={styles["links-grid"]}>
              {LINK_GROUPS.map((group) => (
                <div key={group.index} className={styles["link-group"]}>
                  <h2 className={styles["link-group-title"]}>
                    <span className={styles["group-index"]}>{group.index}</span>
                    {group.title}
                  </h2>
                  <ul className={styles["link-list"]}>
                    {group.links.map((link) => (
                      <li key={link.label}>
                        {link.external ? (
                          <a href={link.href} target="_blank" rel="noopener noreferrer">
                            {link.label}
                          </a>
                        ) : (
                          <Link href={link.href}>{link.label}</Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className={styles["links-social-strip"]}>
              <div className={styles["brand-lockup"]}>
                <span className={styles["brand-mark"]} aria-hidden="true">
                  XENIA &apos;27
                </span>
                <span className={styles["brand-divider"]} aria-hidden="true" />
                <span className={styles["brand-tagline"]}>PICT CSI Flagship Fest</span>
              </div>

              <ul className={styles["social-row"]} aria-label="Social media links">
                {SOCIAL_LINKS.map((item) => (
                  <li key={item.key}>
                    <a
                      className={styles["social-link"]}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                    >
                      <SocialIcon name={item.key} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className={styles["footer-bottom"]}>
          <div>
            <p className={styles.copyright}>
              &copy; 2027 <strong>PICT CSI · Xenia &apos;27</strong>. All rights reserved.
            </p>
            <p className={styles.disclaimer}>
              Xenia &apos;27 is a student event by PICT CSI. Not affiliated with or endorsed by
              Rockstar Games.
            </p>
          </div>

          <div className={styles["footer-bottom-right"]}>
            <span className={styles["edition-tag"]}>PCSB &times; XENIA &apos;27</span>
            <button
              type="button"
              className={styles["utility-pill"]}
              aria-label="Reset CSI car back to default parking spot"
              onClick={handleResetPosition}
            >
              RESET POS
            </button>
            <a
              href="#main-content"
              className={`${styles["utility-pill"]} ${styles["utility-pill--accent"]}`}
              aria-label="Back to top"
              onClick={handleBackToTop}
            >
              <span>TOP</span>
              <svg
                viewBox="0 0 16 16"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 13V3" />
                <path d="M3.5 7.5 8 3l4.5 4.5" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
