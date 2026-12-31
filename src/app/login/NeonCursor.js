"use client";

import { useEffect, useRef } from "react";
import "./neon-cursor.css";

export default function NeonCursor() {
  const hudRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const starsRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    const hud = hudRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const stars = starsRef.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let x = 0, y = 0, rx = 0, ry = 0, heat = 0;
    let timer = null;
    let cursorFrame = 0;

    const hide = () => root.classList.remove("hud-on");

    const drawStars = () => {
      if (stars) stars.textContent = heat ? "★".repeat(heat) + "☆".repeat(5 - heat) : "";
    };

    const cool = () => {
      heat--;
      drawStars();
      if (heat > 0) timer = setTimeout(cool, 500);
    };

    const loop = () => {
      cursorFrame = 0;
      const k = calm ? 1 : 0.22;
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      if (dot) dot.style.transform = `translate(${x}px, ${y}px)`;
      if (ring) ring.style.transform = `translate(${rx}px, ${ry}px)`;
      if (root.classList.contains("hud-on") && (Math.abs(x - rx) > 0.25 || Math.abs(y - ry) > 0.25)) {
        cursorFrame = requestAnimationFrame(loop);
      }
    };

    const scheduleCursor = () => {
      if (!cursorFrame) cursorFrame = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      if (e.pointerType !== "mouse") return hide();
      if (!root.classList.contains("hud-on")) {
        rx = e.clientX;
        ry = e.clientY;
      }
      x = e.clientX;
      y = e.clientY;

      if (e.target.closest("input, textarea, select, [contenteditable], iframe")) {
        return hide();
      }
      root.classList.add("hud-on");
      if (ring) {
        ring.classList.toggle("lock", !!e.target.closest("a, button, summary, label, [role=button]"));
      }
      scheduleCursor();
    };

    const onDown = (e) => {
      if (e.pointerType !== "mouse" || !hud) return;
      const w = document.createElement("i");
      w.className = "wave";
      w.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
      hud.appendChild(w);
      setTimeout(() => w.remove(), 500);
      heat = Math.min(5, heat + 1);
      drawStars();
      clearTimeout(timer);
      timer = setTimeout(cool, 1500);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    root.addEventListener("mouseleave", hide);

    return () => {
      hide();
      clearTimeout(timer);
      if (cursorFrame) cancelAnimationFrame(cursorFrame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      root.removeEventListener("mouseleave", hide);
    };
  }, []);

  return (
    <div id="hud" ref={hudRef} aria-hidden="true">
      <div className="ring" ref={ringRef}>
        <i className="spin" />
        <i className="box" />
        <div className="stars" ref={starsRef} />
      </div>
      <i className="dot" ref={dotRef} />
    </div>
  );
}