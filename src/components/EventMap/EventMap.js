"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { EVENTS } from "@/components/Contact/events";
import { LOCATIONS } from "./locations";
import styles from "./EventMap.module.css";

// The map library only works in the browser and is large, so it loads separately.
const MapCanvas = dynamic(() => import("./MapCanvas"), { ssr: false });

const MAP_EVENTS = EVENTS.filter(({ id }) => LOCATIONS[id]).map(({ id, title }) => ({
  id,
  title,
  ...LOCATIONS[id],
}));

export default function EventMap() {
  const [activeId, setActiveId] = useState(null);

  return (
    <main className={styles.page}>
      <h1 className="sr-only">Xenia &apos;27 event map</h1>
      <MapCanvas events={MAP_EVENTS} activeId={activeId} onSelect={setActiveId} />
      <div className={styles.shade} aria-hidden="true" />
    </main>
  );
}
