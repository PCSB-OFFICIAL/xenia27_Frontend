"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./Navbar.module.css";

const DEFAULT_ITEMS = [
  { id: "home", index: "01", label: "Home", href: "/" },
  {
    id: "events",
    index: "02",
    label: "Events",
    href: "/events",
    badge: "Hackathon · Live",
  },
  { id: "login", index: "03", label: "Login", href: "/login" },
  { id: "register", index: "04", label: "Register", href: "/register" },
  { id: "about", index: "05", label: "About Us", href: "/about" },
  { id: "contact", index: "06", label: "Contact Us", href: "/contact" },
];

const LOCKED_EVENTS = [
  { index: "02", label: "CP" },
  { index: "03", label: "C2C" },
  { index: "04", label: "Event IV" },
  { index: "05", label: "Event V" },
];

export default function Navbar({
  logoSrc,
  logoAlt = "XENIA'27",
  homeHref = "/",
  activeHref = "/",
  items = DEFAULT_ITEMS,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState("main");
  const [shakingEvent, setShakingEvent] = useState(null);

  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const linkRefs = useRef([]);
  const hackathonRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  const triggerLockedFeedback = useCallback((key) => {
    setShakingEvent(null);
    window.requestAnimationFrame(() => {
      setShakingEvent(key);
    });
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate([35, 30, 35]);
    }
    window.setTimeout(() => {
      setShakingEvent((prev) => (prev === key ? null : prev));
    }, 460);
    // Bounce focus back to the last unlocked event (Hackathon)
    window.setTimeout(() => {
      hackathonRef.current?.focus();
    }, 280);
  }, []);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setActiveView("main");
    toggleRef.current?.focus();
  }, []);

  // Lock body scroll & keyboard navigation (Esc, ↑/↓, 1-6 / 1-5)
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      if (activeView === "main") linkRefs.current[0]?.focus();
    }, 120);

    const getActiveItems = () => {
      if (activeView === "events" && menuRef.current) {
        return Array.from(
          menuRef.current.querySelectorAll(
            `.${styles.viewActive} .${styles.link}`
          )
        );
      }
      return linkRefs.current.filter(Boolean);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (activeView === "events") {
          setActiveView("main");
        } else {
          closeMenu();
        }
        return;
      }

      const activeItems = getActiveItems();

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!activeItems.length) return;
        event.preventDefault();
        const activeIdx = activeItems.findIndex(
          (el) => el === document.activeElement
        );
        const nextIdx =
          activeIdx === -1
            ? event.key === "ArrowDown"
              ? 0
              : activeItems.length - 1
            : event.key === "ArrowDown"
              ? (activeIdx + 1) % activeItems.length
              : (activeIdx - 1 + activeItems.length) % activeItems.length;
        activeItems[nextIdx]?.focus();
        if (
          activeView === "events" &&
          nextIdx > 0 &&
          LOCKED_EVENTS[nextIdx - 1]
        ) {
          triggerLockedFeedback(LOCKED_EVENTS[nextIdx - 1].index);
        }
        return;
      }

      if (
        /^[1-9]$/.test(event.key) &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const idx = parseInt(event.key, 10) - 1;
        if (activeItems[idx]) {
          event.preventDefault();
          activeItems[idx]?.focus();
          if (activeView === "events" && idx > 0 && LOCKED_EVENTS[idx - 1]) {
            triggerLockedFeedback(LOCKED_EVENTS[idx - 1].index);
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, activeView, closeMenu, triggerLockedFeedback]);

  // Custom gaming cursor (desktop / fine-pointer only)
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = "none";

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;
    let animId = null;

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.62;
      ringY += (mouseY - ringY) * 0.62;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(mouseX - ringX) > 0.1 || Math.abs(mouseY - ringY) > 0.1) {
        animId = window.requestAnimationFrame(animateRing);
      } else {
        animId = null;
      }
    };

    const handleMove = (event) => {
      if (event.pointerType !== "mouse") return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        dot.classList.add(styles.cursorVisible);
        ring.classList.add(styles.cursorVisible);
      }

      if (!animId) {
        animId = window.requestAnimationFrame(animateRing);
      }
    };

    const handleOver = (event) => {
      if (event.target.closest?.("a, button")) {
        dot.classList.add(styles.cursorDotHover);
        ring.classList.add(styles.cursorRingHover);
      }
    };

    const handleOut = (event) => {
      if (event.target.closest?.("a, button")) {
        dot.classList.remove(styles.cursorDotHover);
        ring.classList.remove(styles.cursorRingHover);
      }
    };

    const handleDown = () => ring.classList.add(styles.cursorRingDown);
    const handleUp = () => ring.classList.remove(styles.cursorRingDown);
    const handleLeave = () => {
      visible = false;
      dot.classList.remove(styles.cursorVisible);
      ring.classList.remove(styles.cursorVisible);
    };

    document.addEventListener("pointermove", handleMove);
    document.addEventListener("pointerover", handleOver);
    document.addEventListener("pointerout", handleOut);
    document.addEventListener("pointerdown", handleDown);
    document.addEventListener("pointerup", handleUp);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      document.body.style.cursor = prevCursor;
      if (animId) window.cancelAnimationFrame(animId);
      document.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerover", handleOver);
      document.removeEventListener("pointerout", handleOut);
      document.removeEventListener("pointerdown", handleDown);
      document.removeEventListener("pointerup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  // Cursor-following ambient spotlight inside open menu
  const handlePointerMove = (event) => {
    if (!isOpen || event.pointerType !== "mouse" || !menuRef.current) return;
    const xPct = (event.clientX / Math.max(window.innerWidth, 1)) * 100;
    const yPct = (event.clientY / Math.max(window.innerHeight, 1)) * 100;
    menuRef.current.style.setProperty("--mx", `${xPct.toFixed(2)}%`);
    menuRef.current.style.setProperty("--my", `${yPct.toFixed(2)}%`);
  };

  const handleLinkClick = (event, item) => {
    if (item.id === "events") {
      event.preventDefault();
      setActiveView("events");
      return;
    }
    setIsOpen(false);
    setActiveView("main");
  };

  return (
    <>
      <div ref={dotRef} className={styles.cursorDot} aria-hidden="true" />
      <div ref={ringRef} className={styles.cursorRing} aria-hidden="true" />

      <header className={styles.navbar} role="banner">
        <Link href={homeHref} className={styles.logo} aria-label="XENIA'27 Home">
          {logoSrc ? (
            <img src={logoSrc} alt={logoAlt} className={styles.logoImg} />
          ) : (
            <span className={styles.wordmark} aria-hidden="true">
              XENIA<span className={styles.wordmarkYear}>&apos;27</span>
            </span>
          )}
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls="xenia-navigation-menu"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span className={styles.toggleBox} aria-hidden="true">
            <span className={styles.bar} />
            <span className={styles.bar} />
            <span className={styles.bar} />
          </span>
        </button>
      </header>

      <nav
        ref={menuRef}
        id="xenia-navigation-menu"
        className={`${styles.menu}${isOpen ? ` ${styles.menuOpen}` : ""}`}
        aria-label="Primary Navigation"
        aria-hidden={!isOpen}
        onPointerMove={handlePointerMove}
      >
        <div className={styles.divider} aria-hidden="true" />

        <div className={styles.body}>
          <div className={styles.views}>
            {/* Main Menu View */}
            <div
              className={`${styles.view}${activeView === "main" ? ` ${styles.viewActive}` : ""}`}
              aria-hidden={activeView !== "main"}
            >
              <ul className={styles.list}>
                {items.map((item, idx) => {
                  const isActive = item.href === activeHref;
                  return (
                    <li key={item.id} className={styles.item}>
                      <Link
                        ref={(el) => {
                          linkRefs.current[idx] = el;
                        }}
                        href={item.href}
                        className={`${styles.link}${isActive ? ` ${styles.linkActive}` : ""}`}
                        onClick={(e) => handleLinkClick(e, item)}
                      >
                        <span className={styles.linkLeft}>
                          <span className={styles.index}>{item.index}</span>
                          <span className={styles.label}>{item.label}</span>
                        </span>
                        <span className={styles.meta}>
                          {item.badge && (
                            <span className={styles.badge}>
                              <span className={styles.liveDot} aria-hidden="true" />
                              {item.badge}
                            </span>
                          )}
                          <svg
                            className={styles.arrow}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14" />
                            <path d="m13 6 6 6-6 6" />
                          </svg>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Events Submenu View */}
            <div
              className={`${styles.view}${activeView === "events" ? ` ${styles.viewActive}` : ""}`}
              aria-hidden={activeView !== "events"}
            >
              <button
                type="button"
                className={styles.backBtn}
                onClick={() => setActiveView("main")}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 12H5" />
                  <path d="m11 18-6-6 6-6" />
                </svg>
                Back to Menu
              </button>
              <p className={styles.subheading}>XENIA &apos;27 · Active Missions</p>

              <ul className={styles.list}>
                <li className={`${styles.item} ${styles.itemFeatured}`}>
                  <Link
                    ref={hackathonRef}
                    href="/events#hackathon"
                    className={styles.link}
                    onClick={() => {
                      setIsOpen(false);
                      setActiveView("main");
                    }}
                  >
                    <span className={styles.linkLeft}>
                      <span className={styles.index}>01</span>
                      <span className={styles.label}>Hackathon</span>
                    </span>
                    <span className={styles.meta}>
                      <span className={styles.badge}>
                        <span className={styles.liveDot} aria-hidden="true" />
                        Live
                      </span>
                      <svg
                        className={styles.arrow}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="m13 6 6 6-6 6" />
                      </svg>
                    </span>
                  </Link>
                </li>

                {LOCKED_EVENTS.map((ev) => (
                  <li
                    key={ev.index}
                    className={`${styles.item} ${styles.itemLocked}${
                      shakingEvent === ev.index ? ` ${styles.isShaking}` : ""
                    }`}
                    aria-disabled="true"
                  >
                    <button
                      type="button"
                      className={`${styles.link} ${styles.linkLocked}`}
                      aria-disabled="true"
                      onClick={() => triggerLockedFeedback(ev.index)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          triggerLockedFeedback(ev.index);
                        }
                      }}
                    >
                      <span className={styles.linkLeft}>
                        <span className={styles.index}>{ev.index}</span>
                        <span className={styles.label}>{ev.label}</span>
                      </span>
                      <span className={styles.lockMeta}>
                        <svg
                          className={styles.lockIcon}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Locked
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
