"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  addProtocol,
  setWorkerUrl,
} from "maplibre-gl";
import { Protocol } from "pmtiles";
import "maplibre-gl/dist/maplibre-gl.css";
import styles from "./EventMap.module.css";

// Hosted by a third party, not by us. If it goes offline the pins still show on
// a plain background.
const TILES = "pmtiles://https://map-tiles.b-cdn.net/assets/gtavi/night_v4.pmtiles";
const TILE_BOUNDS = [-1.40625, 0, 0, 1.4061088354351563];
const PAN_LIMITS = [
  [-2.6, -0.6],
  [1.2, 2],
];
const SEA = "#272962";

addProtocol("pmtiles", new Protocol().tile);
// The library looks for its worker next to its own file, which bundling moves.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

// Keeps pins and their labels clear of the navbar and the screen edges.
const getPadding = () =>
  window.matchMedia("(min-width: 900px)").matches
    ? { top: 150, right: 140, bottom: 90, left: 140 }
    : { top: 130, right: 62, bottom: 110, left: 62 };

const getBounds = (events) =>
  events.reduce((bounds, { lng, lat }) => bounds.extend([lng, lat]), new LngLatBounds());

const motionReduced = () => {
  try {
    const pref = window.localStorage.getItem("xenia-motion"); // navbar toggle
    if (pref) return pref === "off";
  } catch {
    // Storage blocked: fall back to the system setting.
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export default function MapCanvas({ events, activeId, onSelect }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const pinsRef = useRef(new Map());
  const zoomedInRef = useRef(false);
  const [failed, setFailed] = useState(false);
  const [popupNode] = useState(() => document.createElement("div"));
  const active = events.find((event) => event.id === activeId);

  useEffect(() => {
    let map;
    try {
      map = new MapLibreMap({
        container: boxRef.current,
        style: {
          version: 8,
          sources: {
            city: {
              type: "raster",
              url: TILES,
              tileSize: 256,
              bounds: TILE_BOUNDS,
              attribution: "Map imagery: Rockstar Games",
            },
          },
          layers: [
            { id: "sea", type: "background", paint: { "background-color": SEA } },
            { id: "city", type: "raster", source: "city" },
          ],
        },
        bounds: getBounds(events),
        fitBoundsOptions: { padding: getPadding() },
        maxBounds: PAN_LIMITS,
        minZoom: 9,
        maxZoom: 15,
        dragRotate: false,
        touchPitch: false,
        // Plain scrolling moves the page; Ctrl+scroll or two fingers moves the map.
        cooperativeGestures: true,
        attributionControl: { compact: true },
      });
    } catch {
      // No WebGL in this browser.
      queueMicrotask(() => setFailed(true));
      return;
    }
    map.touchZoomRotate.disableRotation();
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    map.on("click", () => onSelect(null));
    mapRef.current = map;

    const pins = pinsRef.current;
    events.forEach(({ id, title, color, lng, lat }) => {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = styles.pin;
      pin.style.setProperty("--pin", color);
      const label = document.createElement("span");
      label.className = styles.pinLabel;
      label.textContent = title;
      pin.append(label);
      pin.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelect(id);
      });
      new Marker({ element: pin, anchor: "bottom" }).setLngLat([lng, lat]).addTo(map);
      pin.setAttribute("aria-label", title); // replaces the library's "Map marker"
      pins.set(id, pin);
    });

    return () => {
      pins.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [events, onSelect]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const duration = motionReduced() ? 0 : 900;
    const padding = getPadding();

    if (!active) {
      // Card closed: back to all the pins.
      if (zoomedInRef.current) map.fitBounds(getBounds(events), { padding, duration });
      zoomedInRef.current = false;
      return;
    }

    zoomedInRef.current = true;
    const pin = pinsRef.current.get(active.id);
    const position = [active.lng, active.lat];

    pin.dataset.active = "true";
    const popup = new Popup({
      offset: 46,
      className: styles.popup,
      closeOnClick: false,
      focusAfterOpen: false,
      maxWidth: "280px",
    })
      .setLngLat(position)
      .setDOMContent(popupNode)
      .addTo(map);
    popup.getElement().style.setProperty("--pin", active.color);
    const handleClose = () => onSelect(null);
    popup.on("close", handleClose);

    map.easeTo({
      center: position,
      zoom: Math.max(map.getZoom(), 13),
      // Centre it in the part of the map that nothing covers.
      offset: [(padding.left - padding.right) / 2, (padding.top - padding.bottom) / 2],
      duration,
    });

    return () => {
      delete pin.dataset.active;
      popup.off("close", handleClose);
      popup.remove();
    };
  }, [active, events, onSelect, popupNode]);

  if (failed) {
    return (
      <p className={styles.fallback}>
        This browser can&apos;t show the map. You can still find every event on the{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    );
  }

  return (
    <>
      <div ref={boxRef} className={styles.canvas} />
      {active &&
        createPortal(
          <>
            <h2 className={styles.popupTitle}>{active.title}</h2>
            <div className={styles.popupLinks}>
              <Link href="/login" className={styles.register}>
                Register
              </Link>
              <Link href={`/contact#${active.id}`} className={styles.contact}>
                Contact
              </Link>
            </div>
          </>,
          popupNode,
        )}
    </>
  );
}
