"use client";

import { useEffect, useRef, useState } from "react";
import "./neon-cursor.css";

export default function NeonCursor() {
  const hudRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const fxRef = useRef(null);
  const [stars, setStars] = useState(0);
  const [chopperKey, setChopperKey] = useState(0);
  const [wantedBanner, setWantedBanner] = useState(0);

  useEffect(() => {
    const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const root = document.documentElement;
    const hud = hudRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const fx = fxRef.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let x = 0, y = 0, rx = 0, ry = 0, heat = 0;
    let timer = null;
    let cursorFrame = 0;

    const hide = () => root.classList.remove("hud-on");

    const cool = () => {
      heat = Math.max(0, heat - 1);
      setStars(heat);
      if (heat > 0) timer = setTimeout(cool, 900);
    };

    const spawnFire = (cx, cy) => {
      if (!fx) return;

      // Shockwave fire ring
      const ringEl = document.createElement("span");
      ringEl.className = "fire-ring";
      ringEl.style.left = `${cx}px`;
      ringEl.style.top = `${cy}px`;
      fx.appendChild(ringEl);
      setTimeout(() => ringEl.remove(), 480);

      // 16 fiery sparks bursting outward & upward
      for (let i = 0; i < 16; i++) {
        const spark = document.createElement("span");
        spark.className = "fire-spark";
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
        const dist = 35 + Math.random() * 65;
        const size = 8 + Math.random() * 12;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 28; // bias upward like flames
        const dur = (0.45 + Math.random() * 0.3).toFixed(2) + "s";

        spark.style.left = `${cx - size / 2}px`;
        spark.style.top = `${cy - size / 2}px`;
        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;
        spark.style.setProperty("--dx", `${dx}px`);
        spark.style.setProperty("--dy", `${dy}px`);
        spark.style.setProperty("--dur", dur);

        fx.appendChild(spark);
        setTimeout(() => spark.remove(), 800);
      }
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
      if (!isDesktop || e.pointerType !== "mouse") return hide();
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
        ring.classList.toggle(
          "lock",
          !!e.target.closest("a, button, summary, label, [role=button], [data-dino]")
        );
      }
      scheduleCursor();
    };

    const onDown = (e) => {
      if (isDesktop && e.pointerType === "mouse" && hud) {
        const w = document.createElement("i");
        w.className = "wave";
        w.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
        hud.appendChild(w);
        setTimeout(() => w.remove(), 500);
      }

      const dino = e.target.closest("[data-dino]");
      if (dino) {
        // Trigger dino bounce + glow recoil
        dino.classList.remove("dino-hit");
        void dino.offsetWidth;
        dino.classList.add("dino-hit");

        // Trigger fire burst at click point
        spawnFire(e.clientX, e.clientY);

        // Increase wanted stars 1 -> 5
        heat = Math.min(5, heat + 1);
        setStars(heat);
        clearTimeout(timer);

        if (heat === 5) {
          setChopperKey((k) => k + 1);setWantedBanner((b) => b + 1);
          timer = setTimeout(cool, 5500);
        } else {
          timer = setTimeout(cool, 5500);
        }
      }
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
    <>
    {wantedBanner > 0 && (
  <div
    key={`wanted-${wantedBanner}`}
    className="gta-banner-wrap"
    aria-live="assertive"
   onAnimationEnd={(e) => {
  if (e.animationName === "gtaFade") setWantedBanner(0);
}}
  >
    <div className="gta-banner wanted">
      <div className="gta-banner-title">WANTED</div>
      <div className="gta-banner-sub">★★★★★ CHOPPER DISPATCHED</div>
    </div>
  </div>
)}
      <div id="hud" ref={hudRef} aria-hidden="true">
        <div className="ring" ref={ringRef}>
          <i className="spin" />
          <i className="box" />
        </div>
        <i className="dot" ref={dotRef} />
      </div>

      <div className="fx-layer" ref={fxRef} aria-hidden="true" />

      {stars > 0 && (
        <div className={`wanted-hud ${stars === 5 ? "wanted-max" : ""}`} aria-live="polite">
          <span className="wanted-label">
            {stars === 5 ? "5★ CHOPPER INBOUND" : "WANTED LEVEL"}
          </span>
          <div className="wanted-stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`wanted-star ${n <= stars ? "active" : ""}`}>
                ★
              </span>
            ))}
          </div>
        </div>
      )}

      {chopperKey > 0 && (
        <div
         key={`chopper-${chopperKey}`}
          className="chopper"
          aria-hidden="true"
          onAnimationEnd={() => setChopperKey(0)}
        >
          <div className="chopper-beam" />
         <svg className="chopper-body" width="240" height="100" viewBox="0 0 240 100" fill="none">
  {/* Rotor motion blur disc + spinning blades */}
  <ellipse cx="128" cy="18" rx="92" ry="4" fill="#FF5CA8" fillOpacity="0.18" />
  <g className="chopper-rotor">
    <rect x="36" y="16" width="184" height="4" rx="2" fill="#FF5CA8" />
    <rect x="64" y="17" width="128" height="2" rx="1" fill="#FFF3B0" />
  </g>
  {/* Rotor mast & hub */}
  <rect x="124" y="18" width="8" height="13" rx="2" fill="#A874FF" />
  <rect x="116" y="29" width="24" height="6" rx="2" fill="#23193A" stroke="#A874FF" strokeWidth="1.5" />

  {/* Tail boom, vertical fin & shrouded tail rotor */}
  <path d="M22 39 L94 42 L94 54 L26 48 Z" fill="#14152B" stroke="#A874FF" strokeWidth="2" />
  <path d="M18 22 L32 39 L24 56 L12 52 Z" fill="#1B1633" stroke="#FF5CA8" strokeWidth="2" />
  <circle cx="20" cy="38" r="10" fill="#0B0C1A" stroke="#FF5CA8" strokeWidth="2" />
  <g className="chopper-tail-rotor">
    <line x1="20" y1="30" x2="20" y2="46" stroke="#7CFF4F" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="12" y1="38" x2="28" y2="38" stroke="#7CFF4F" strokeWidth="2.5" strokeLinecap="round" />
  </g>

  {/* Engine cowling & intake */}
  <path d="M92 34 L152 34 L162 42 L88 42 Z" fill="#1E1838" stroke="#A874FF" strokeWidth="1.8" />
  <rect x="98" y="36" width="14" height="4" rx="1" fill="#FF5CA8" />

  {/* Angular stealth fuselage */}
  <path
    d="M86 42 L166 40 L204 54 L214 63 L194 71 L104 71 L84 60 Z"
    fill="#101122"
    stroke="#FF5CA8"
    strokeWidth="2.4"
    strokeLinejoin="round"
  />
  {/* Armored side panel & X27 stripe */}
  <path d="M96 56 L176 56 L186 64 L102 64 Z" fill="#1C1A36" stroke="#4D6BFF" strokeWidth="1.2" />
  <text x="114" y="62.5" fill="#7CFF4F" fontSize="7" fontWeight="800" fontFamily="monospace" letterSpacing="1.5">
    X-27 PD
  </text>

  {/* Dual tandem cockpit glass */}
  <path d="M148 41 L176 42 L198 54 L154 54 Z" fill="#4D6BFF" fillOpacity="0.65" stroke="#A874FF" strokeWidth="1.5" />
  <line x1="168" y1="42" x2="173" y2="54" stroke="#101122" strokeWidth="2.5" />
  <path d="M156 44 L166 44 L169 51 L159 51 Z" fill="#FFF3B0" fillOpacity="0.22" />

  {/* Tactical stub wing & rocket pod */}
  <path d="M126 54 L148 54 L154 63 L122 63 Z" fill="#23193A" stroke="#FF5CA8" strokeWidth="1.5" />
  <rect x="130" y="61" width="20" height="7" rx="2" fill="#16172D" stroke="#7CFF4F" strokeWidth="1.4" />
  <circle cx="150" cy="64.5" r="2" fill="#FF5CA8" />

  {/* Under-nose FLIR camera & searchlight gimbal */}
  <circle cx="192" cy="72" r="5" fill="#16172D" stroke="#A874FF" strokeWidth="1.8" />
  <circle cx="194" cy="72" r="2.2" fill="#FFF3B0" />

  {/* Police red/blue strobes */}
  <circle className="chopper-strobe-red" cx="128" cy="31" r="4" fill="#FF2A6D" />
  <circle className="chopper-strobe-blue" cx="18" cy="21" r="3.5" fill="#4D6BFF" />

  {/* Heavy landing skids */}
  <path
    d="M114 71 L110 83 M162 71 L166 83 M96 83 L184 83 L192 79"
    stroke="#7CFF4F"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
</svg>
        </div>
      )}
    </>
  );
}