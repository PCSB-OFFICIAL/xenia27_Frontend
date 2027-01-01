"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Contact.module.css";

const HOLD_DURATION_MS = 500;
const MOVE_CANCEL_PX = 10;
const TOAST_EVENT = "contact-copy-toast";

async function copyToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback
    }
  }

  const temp = document.createElement("textarea");
  temp.value = text;
  temp.setAttribute("readonly", "");
  temp.style.position = "fixed";
  temp.style.top = "-9999px";
  document.body.appendChild(temp);
  temp.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  document.body.removeChild(temp);
  return copied;
}

function emitToast(message) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }));
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
      <path d="M3 10.5H2.5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1V3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
    >
      <path d="M2.8 8.5L6.2 12L13.2 4.5" strokeLinecap="square" />
    </svg>
  );
}

export function PhoneAction({ phone, eventTitle, contactLabel, children }) {
  const [isHolding, setIsHolding] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const label = contactLabel || eventTitle;
  const holdTimerRef = useRef(null);
  const resetTimerRef = useRef(null);
  const startPointRef = useRef({ x: 0, y: 0 });
  const copiedDuringHoldRef = useRef(false);

  useEffect(() => {
    return () => {
      clearTimeout(holdTimerRef.current);
      clearTimeout(resetTimerRef.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyToClipboard(phone);
    if (!ok) {
      emitToast({ badge: "", detail: "Could not copy number" });
      return;
    }

    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(25);
    }

    setIsCopied(true);
    emitToast({ badge: "Number COPIED !", detail: "" });

    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setIsCopied(false);
    }, 1800);
  }

  function cancelHold() {
    clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
    setIsHolding(false);
  }

  function handleTouchStart(event) {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    startPointRef.current = { x: touch.clientX, y: touch.clientY };
    copiedDuringHoldRef.current = false;

    setIsHolding(true);
    holdTimerRef.current = setTimeout(() => {
      copiedDuringHoldRef.current = true;
      setIsHolding(false);
      handleCopy();
    }, HOLD_DURATION_MS);
  }

  function handleTouchMove(event) {
    if (!holdTimerRef.current || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const movedX = Math.abs(touch.clientX - startPointRef.current.x);
    const movedY = Math.abs(touch.clientY - startPointRef.current.y);
    if (movedX > MOVE_CANCEL_PX || movedY > MOVE_CANCEL_PX) {
      cancelHold();
    }
  }

  function handleContextMenu(event) {
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      event.preventDefault();
    }
  }

  function handleClickCapture(event) {
    if (copiedDuringHoldRef.current) {
      event.preventDefault();
      event.stopPropagation();
      copiedDuringHoldRef.current = false;
    }
  }

  const rowClasses = [
    styles.phoneRow,
    isHolding ? styles.isHolding : "",
    isCopied ? styles.isCopied : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rowClasses}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={cancelHold}
      onTouchCancel={cancelHold}
      onContextMenu={handleContextMenu}
      onClickCapture={handleClickCapture}
    >
      {children}
      <button
        type="button"
        className={`${styles.copyBtn} ${isCopied ? styles.copyBtnCopied : ""}`}
        aria-label={`Copy ${label} phone number ${phone}`}
        title="Copy number"
        onClick={(event) => {
          event.stopPropagation();
          handleCopy();
        }}
      >
        <span className={styles.copyBtnIcon}>
          {isCopied ? <CheckIcon /> : <CopyIcon />}
        </span>
        <span className={styles.copyBtnLabel}>{isCopied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

function encodeSubject(subject) {
  return encodeURIComponent(subject).replace(/'/g, "%27");
}

export function EmailLink({ email, subject, className, ariaLabel, children }) {
  const encodedSubject = encodeSubject(subject);
  const mailtoHref = `mailto:${email}?subject=${encodedSubject}`;

  function handleClick(event) {
    // Preserve native modifier clicks (Ctrl/Cmd/Shift/Alt/middle-click) and mobile mailto: app behavior
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return;
    }

    event.preventDefault();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodedSubject}`;
    window.open(gmailUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <a href={mailtoHref} className={className} aria-label={ariaLabel} onClick={handleClick}>
      {children}
    </a>
  );
}

export function CopyToastHost() {
  const [toast, setToast] = useState({ id: 0, badge: "", detail: "" });
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    function handleToast(event) {
      const payload =
        typeof event.detail === "string"
          ? { badge: "", detail: event.detail }
          : event.detail;

      setToast((prev) => ({
        id: prev.id + 1,
        badge: payload.badge || "",
        detail: payload.detail || "",
      }));
      setIsVisible(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 2200);
    }

    window.addEventListener(TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast);
      clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div
      className={`${styles.copyToast} ${isVisible ? styles.copyToastVisible : ""}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {toast.badge ? (
        <span
          key={toast.id}
          className={`${styles.fxPop} ${isVisible ? styles.fxPopActive : ""}`}
          role="img"
          aria-label={toast.badge}
        >
          {Array.from(toast.badge).map((char, idx) => (
            <b key={idx} aria-hidden="true" style={{ "--i": idx }}>
              {char === " " ? "\u00A0" : char}
            </b>
          ))}
        </span>
      ) : toast.detail ? (
        <span>{toast.detail}</span>
      ) : null}
    </div>
  );
}
