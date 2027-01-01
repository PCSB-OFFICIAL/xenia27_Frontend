export const ROUTE_STOPS = [
  { id: "panel-opening", label: "01 · Opening", ariaLabel: "Go to Opening" },
  { id: "panel-xenia", label: "02 · Xenia", ariaLabel: "Go to What is Xenia" },
  { id: "panel-pict-csi", label: "03 · PICT CSI", ariaLabel: "Go to PICT CSI" },
  { id: "panel-editions", label: "04 · Editions", ariaLabel: "Go to Past editions" },
  { id: "panel-team", label: "05 · Team", ariaLabel: "Go to The team" },
  { id: "panel-next", label: "06 · Next stop", ariaLabel: "Go to Next stop" },
];

export const MODE_CHIPS = [
  {
    id: 0,
    label: "Everything",
    image: "/images/about/mode-everything.webp",
    alt: "Polished silver Xenia keychain representing all events",
    width: 677,
    height: 900,
    scaleClass: "modeArtEverything",
  },
  {
    id: 1,
    label: "Technical",
    image: "/images/about/mode-technical.webp",
    alt: "Futuristic laptop representing technical events",
    width: 1000,
    height: 667,
    scaleClass: "modeArtTechnical",
  },
  {
    id: 2,
    label: "Non-technical",
    image: "/images/about/mode-nontechnical.webp",
    alt: "Creative trophy representing non-technical events",
    width: 864,
    height: 900,
    scaleClass: "modeArtNontechnical",
  },
];

export const FACTS = [
  { value: 2016, from: 1990, label: "Year established" },
  { value: 147, from: 0, label: "First-year members" },
  { text: "PCSB", label: "Student community" },
];

export const EDITION_TILES = [
  { id: "archive", label: "Edition archive" },
  { id: "moments", label: "Event moments" },
  { id: "stage", label: "On stage" },
  { id: "action", label: "In action" },
  { id: "community", label: "Community" },
];

export const CREW_CARDS = [
  { id: "core-1", role: "Core committee", name: "Name coming soon" },
  { id: "core-2", role: "Core committee", name: "Name coming soon" },
  { id: "core-3", role: "Core committee", name: "Name coming soon" },
  { id: "faculty", role: "Faculty coordinator", name: "Name coming soon" },
];

export const TERMINAL_TEXT = [
  ">>> import xenia",
  '>>> club = "PICT CSI"',
  '>>> for skill in ["code", "build", "compete"]:',
  "...     print(skill)",
  "code",
  "build",
  "compete",
  ">>> xenia.pick_event()",
  "Ready. Find your event!",
].join("\n");
