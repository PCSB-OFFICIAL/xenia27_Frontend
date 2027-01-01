export const PAINT_SWATCHES = [
  { color: "#fcaf17", name: "Strike Gold" },
  { color: "#ff4fa0", name: "Vice Pink" },
  { color: "#22e1ff", name: "Cyber Cyan" },
  { color: "#9e52ff", name: "Leonida Violet" },
  { color: "#ff6b3d", name: "Sunset Coral" },
  { color: "#2ae88b", name: "Acid Mint" },
  { color: "#eb2a47", name: "Crimson" },
  { color: "#262834", name: "Stealth" },
];

export const GLOW_SWATCHES = [
  { color: "#ff1a3c", name: "Crimson" },
  { color: "#ff4fa0", name: "Vice Pink" },
  { color: "#24e2ff", name: "Cyan" },
  { color: "#a44aff", name: "Purple" },
  { color: "#ffb020", name: "Amber" },
  { color: "#2aff88", name: "Green" },
  { color: "#f2f7ff", name: "Ice" },
  { color: "off", name: "Off" },
];

export const BEAM_COLORS = {
  off: "0, 0, 0",
  ice: "215, 240, 255",
  amber: "255, 198, 92",
  pink: "255, 108, 178",
  cyan: "64, 232, 255",
};

export const FINISH_OPTIONS = ["gloss", "matte", "pearl"];
export const LIGHT_OPTIONS = ["off", "ice", "amber", "pink", "cyan"];
export const TINT_OPTIONS = ["stock", "dark", "limo"];
export const STANCE_OPTIONS = ["stock", "low", "slammed"];

export const DEFAULT_BUILD = {
  paint: "#fcaf17",
  paintName: "Strike Gold",
  finish: "gloss",
  glow: "#ff1a3c",
  glowName: "Crimson",
  glowPower: 90,
  lights: "ice",
  tint: "stock",
  stance: "stock",
};

export const LINK_GROUPS = [
  {
    index: "01",
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "Login / Register", href: "/login" },
    ],
  },
  {
    index: "02",
    title: "Connect",
    links: [
      { label: "PICT CSI Website", href: "https://csi.pict.edu/", external: true },
      { label: "Instagram", href: "https://www.instagram.com/csipict/", external: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/pict-csi", external: true },
      { label: "GitHub", href: "https://github.com/PCSB-OFFICIAL", external: true },
    ],
  },
];

export const SOCIAL_LINKS = [
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/csipict/",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/pict-csi",
  },
  {
    key: "github",
    label: "GitHub",
    href: "https://github.com/PCSB-OFFICIAL",
  },
];
