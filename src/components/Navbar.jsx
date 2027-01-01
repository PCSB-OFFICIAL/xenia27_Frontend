"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

const NAV_ITEMS = [
  { id: "home", index: "01", label: "Home", href: "/" },
  { id: "about", index: "02", label: "About Us", href: "/about" },
  { id: "contact", index: "03", label: "Contact Us", href: "/contact" },
  { id: "login", index: "04", label: "Login", href: "/login" },
];

function normalizePath(path) {
  if (!path) return "";
  const cleaned = path.replace(/\/+$/, "");
  return cleaned || "/";
}

function isRouteActive(itemHref, currentPath) {
  const normalizedItem = normalizePath(itemHref);
  const normalizedCurrent = normalizePath(currentPath);
  if (!normalizedItem || !normalizedCurrent) return false;
  if (normalizedItem === "/") return normalizedCurrent === "/";
  return (
    normalizedCurrent === normalizedItem ||
    normalizedCurrent.startsWith(`${normalizedItem}/`)
  );
}

const MOTION_STORAGE_KEY = "xenia-motion";
const MOTION_CHANGE_EVENT = "xenia-motion-change";

function subscribeMotion(onChange) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  mql?.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener(MOTION_CHANGE_EVENT, onChange);
  return () => {
    mql?.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(MOTION_CHANGE_EVENT, onChange);
  };
}

function getMotionEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (saved === "off") return false;
    if (saved === "on") return true;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export default function Navbar({
  logoSrc,
  logoAlt = "XENIA'27",
  homeHref = "/",
  activeHref,
  skipHref = "#main-content",
  items = NAV_ITEMS,
}) {
  const pathname = usePathname();
  const currentHref = activeHref ?? pathname ?? "";
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const motionEnabled = useSyncExternalStore(subscribeMotion, getMotionEnabled, () => true);

  const toggleRef = useRef(null);
  const linkRefs = useRef([]);
  const motionBtnRef = useRef(null);
  const lastScrollY = useRef(0);
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const handleToggleMotion = () => {
    const next = !motionEnabled;
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next ? "on" : "off");
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new Event(MOTION_CHANGE_EVENT));
  };

  // Hide navbar on scroll down, show on scroll up
  useEffect(() => {
    lastScrollY.current = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (isOpenRef.current) {
          setIsHidden(false);
          return;
        }

        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        if (currentY <= 40) {
          setIsHidden(false);
        } else if (delta > 6) {
          setIsHidden(true);
        } else if (delta < -6) {
          setIsHidden(false);
        }

        lastScrollY.current = currentY;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Lock body scroll, Escape key & strict focus trap when menu is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      linkRefs.current[0]?.focus();
    }, 80);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key === "Tab") {
        const focusables = [
          toggleRef.current,
          ...linkRefs.current.slice(0, items.length).filter(Boolean),
          motionBtnRef.current,
        ].filter(Boolean);

        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeMenu, items.length]);

  const reducedClass = motionEnabled ? "" : ` ${styles.reducedMotion}`;

  return (
    <>
      <a href={skipHref} className={styles.skipLink}>
        Skip to content
      </a>

      <header
        className={`${styles.navbar}${isHidden && !isOpen ? ` ${styles.navbarHidden}` : ""}${reducedClass}`}
        role="banner"
      >
        <Link href={homeHref} className={styles.logo} aria-label="XENIA'27 Home">
          {logoSrc ? (
            <Image
              src={logoSrc}
              alt={logoAlt}
              width={160}
              height={48}
              loading="eager"
              className={styles.logoImg}
            />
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
          onClick={() => {
            setIsHidden(false);
            setIsOpen((prev) => !prev);
          }}
        >
          <span className={styles.toggleBox} aria-hidden="true">
            <span className={styles.bar} />
            <span className={styles.bar} />
          </span>
        </button>
      </header>

      <nav
        id="xenia-navigation-menu"
        className={`${styles.menu}${isOpen ? ` ${styles.menuOpen}` : ""}${reducedClass}`}
        aria-label="Primary Navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className={styles.menuBg} aria-hidden="true">
          <Image
            src="/images/menu-bg.webp"
            alt=""
            fill
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center top" }}
          />
        </div>
        <div className={styles.menuBgScrim} aria-hidden="true" />
        <div className={styles.divider} aria-hidden="true" />

        <div className={styles.body}>
          {/* Left 60%: Navigation Links */}
          <ul className={styles.list}>
            {items.map((item, idx) => {
              const isActive = isRouteActive(item.href, currentHref);
              return (
                <li key={item.id} className={styles.item}>
                  <Link
                    ref={(el) => {
                      linkRefs.current[idx] = el;
                    }}
                    href={item.href}
                    className={`${styles.link}${isActive ? ` ${styles.linkActive}` : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className={styles.linkLeft}>
                      <span className={styles.index}>{item.index}</span>
                      <span className={styles.label}>{item.label}</span>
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
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right 40%: Motion Toggle */}
          <aside className={styles.controls} aria-label="Display preferences">
            <p className={styles.controlsLabel}>Preferences</p>
            <p className={styles.controlsDesc}>
              Control menu transitions and animations for comfortable viewing.
            </p>
            <button
              ref={motionBtnRef}
              type="button"
              className={styles.motionToggle}
              aria-pressed={!motionEnabled}
              onClick={handleToggleMotion}
            >
              <span>Motion: {motionEnabled ? "On" : "Off"}</span>
              <span
                className={`${styles.motionTrack}${motionEnabled ? ` ${styles.motionTrackActive}` : ""}`}
                aria-hidden="true"
              >
                <span className={styles.motionThumb} />
              </span>
            </button>
          </aside>
        </div>
      </nav>
    </>
  );
}
